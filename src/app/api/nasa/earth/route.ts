import type { NextRequest } from "next/server";
import {
  handleUpstreamError,
  jsonCached,
  jsonError,
} from "@/features/nasa/http";
import { getEarthObservationData } from "@/features/nasa/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const limitParam = searchParams.get("limit")?.trim() || "20";

  const limit = Number.parseInt(limitParam, 10);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    return jsonError(
      "Parameter 'limit' harus angka bulat antara 1 sampai 50.",
      "INVALID_LIMIT",
      400
    );
  }

  try {
    const data = await getEarthObservationData(limit);
    // Cache CDN 1 jam, SWR 3 jam
    return jsonCached(data, 3_600, 10_800);
  } catch (err) {
    return handleUpstreamError(
      err,
      "Gagal mengambil data observasi Bumi NASA (EPIC & EONET)"
    );
  }
}
