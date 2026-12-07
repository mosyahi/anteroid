import type { NextRequest } from "next/server";
import {
  daysBetweenIsoDates,
  isValidIsoDate,
} from "@/features/nasa/helpers";
import {
  handleUpstreamError,
  jsonCached,
  jsonError,
} from "@/features/nasa/http";
import { getSpaceWeatherData } from "@/features/nasa/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const startDate = searchParams.get("start_date")?.trim() || null;
  const endDate = searchParams.get("end_date")?.trim() || null;

  if (startDate && !isValidIsoDate(startDate)) {
    return jsonError(
      "Parameter 'start_date' harus berformat YYYY-MM-DD yang valid.",
      "INVALID_START_DATE",
      400
    );
  }

  if (endDate && !isValidIsoDate(endDate)) {
    return jsonError(
      "Parameter 'end_date' harus berformat YYYY-MM-DD yang valid.",
      "INVALID_END_DATE",
      400
    );
  }

  if (startDate && endDate) {
    const span = daysBetweenIsoDates(startDate, endDate);
    if (span < 0 || span > 60) {
      return jsonError(
        "Rentang tanggal DONKI maksimal 60 hari dan end_date tidak boleh lebih awal dari start_date.",
        "INVALID_DATE_RANGE",
        400
      );
    }
  }

  try {
    const data = await getSpaceWeatherData(startDate, endDate);
    // Cache CDN 30 menit, SWR 1 jam
    return jsonCached(data, 1_800, 3_600);
  } catch (err) {
    return handleUpstreamError(
      err,
      "Gagal mengambil data cuaca antariksa NASA DONKI"
    );
  }
}
