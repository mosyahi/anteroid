import { handleUpstreamError, jsonCached } from "@/features/nasa/http";
import { getSatelliteCatalogData } from "@/features/nasa/satellites";

export async function GET() {
  try {
    const data = await getSatelliteCatalogData();
    // Cache CDN 6 jam, SWR 12 jam
    return jsonCached(data, 21_600, 43_200);
  } catch (err) {
    return handleUpstreamError(
      err,
      "Gagal mengambil data katalog TLE satelit"
    );
  }
}
