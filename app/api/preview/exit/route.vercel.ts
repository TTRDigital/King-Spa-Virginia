/* Leaves a draft preview: draft mode off, back to the home page. Built on Vercel only. */
import { draftMode } from "next/headers";

export async function GET(request: Request) {
  (await draftMode()).disable();
  return new Response(null, { status: 307, headers: { Location: new URL("/", request.url).toString(), "Cache-Control": "no-store" } });
}
