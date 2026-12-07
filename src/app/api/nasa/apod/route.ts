import type { NextRequest } from "next/server";
import { isValidIsoDate } from "@/features/nasa/helpers";
import {
  handleUpstreamError,
  jsonCached,
  jsonError,
} from "@/features/nasa/http";
import { getApodData } from "@/features/nasa/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const dateParam = searchParams.get("date")?.trim() || null;
  const countParam = searchParams.get("count")?.trim() || null;

  if (dateParam && !isValidIsoDate(dateParam)) {
    return jsonError(
      "Parameter 'date' harus berformat YYYY-MM-DD yang valid.",
      "INVALID_DATE",
      400
    );
  }

  let count: number | null = null;
  if (countParam) {
    const parsed = Number.parseInt(countParam, 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 10) {
      return jsonError(
        "Parameter 'count' harus berupa angka bulat antara 1 sampai 10.",
        "INVALID_COUNT",
        400
      );
    }
    count = parsed;
  }

  try {
    const data = await getApodData(dateParam, count);
    // Cache CDN 6 jam, SWR 12 jam
    return jsonCached(data, 21_600, 43_200);
  } catch (err) {
    return handleUpstreamError(err, "Gagal mengambil data NASA APOD");
  }
}
