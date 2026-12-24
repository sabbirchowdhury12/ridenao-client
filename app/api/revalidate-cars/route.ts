import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

function isAuthorized(request: Request, secret: string) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return false;

  const provided = Buffer.from(token);
  const expected = Buffer.from(secret);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

/** Called by the Express API after a car is created, updated, or deactivated. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ success: false, message: "Revalidation is not configured" }, { status: 503 });
  }

  if (!isAuthorized(request, secret)) {
    return Response.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  // expire: 0 forces a blocking refresh on the next request so an owner sees
  // their change immediately instead of stale content while revalidating.
  revalidateTag("cars", { expire: 0 });

  return Response.json({ success: true, message: "Car cache revalidated" });
}
