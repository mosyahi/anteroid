import { handleUpstreamError, jsonCached } from "@/features/nasa/http";
import { getIssPositionData } from "@/features/nasa/server";

export async function GET() {
  try {
    const data = await getIssPositionData();
    // Cache CDN 15 detik, SWR 30 detik agar tetap real-time tanpa membebani upstream
    return jsonCached(data, 15, 30);
  } catch (err) {
    return handleUpstreamError(err, "Gagal mengambil posisi real-time ISS");
  }
}
