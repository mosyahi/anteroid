import type { NextRequest } from "next/server";
import {
  handleUpstreamError,
  jsonCached,
  jsonError,
} from "@/features/nasa/http";
import { searchNasaMedia } from "@/features/nasa/server";
import type { NasaMediaType } from "@/features/nasa/types";

const ALLOWED_MEDIA_TYPES = new Set<NasaMediaType>(["image", "video", "audio"]);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = (searchParams.get("q") ?? "solar system").trim();
  const rawType = (searchParams.get("media_type") ?? "image")
    .trim()
    .toLowerCase();
  const pageParam = searchParams.get("page")?.trim() || "1";

  if (query.length < 1 || query.length > 100) {
    return jsonError(
      "Parameter 'q' harus berisi 1 sampai 100 karakter.",
      "INVALID_QUERY",
      400
    );
  }

  if (!ALLOWED_MEDIA_TYPES.has(rawType as NasaMediaType)) {
    return jsonError(
      "Parameter 'media_type' harus salah satu dari: image, video, audio.",
      "INVALID_MEDIA_TYPE",
      400
    );
  }

  const page = Number.parseInt(pageParam, 10);
  if (!Number.isInteger(page) || page < 1 || page > 100) {
    return jsonError(
      "Parameter 'page' harus angka bulat antara 1 sampai 100.",
      "INVALID_PAGE",
      400
    );
  }

  try {
    const data = await searchNasaMedia(query, rawType as NasaMediaType, page);
    // Cache CDN 6 jam, SWR 12 jam
    return jsonCached(data, 21_600, 43_200);
  } catch (err) {
    return handleUpstreamError(
      err,
      "Gagal mencari arsip media NASA Image & Video Library"
    );
  }
}
