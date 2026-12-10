import { revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";

/**
 * Sanity webhook target. In Sanity: Manage → API → Webhooks → add
 *   URL:    https://<your-site>/api/revalidate
 *   Method: POST, Header:  Authorization: Bearer <SANITY_REVALIDATE_SECRET>
 * Every publish then refreshes the cached content within seconds.
 */
export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: "Unauthorised" }, { status: 401 });
  }
  revalidateTag(CONTENT_TAG, "max");
  return Response.json({ ok: true, revalidated: CONTENT_TAG });
}
