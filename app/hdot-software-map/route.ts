/* HDOT software map (Nicole, Dec 11 2026): an internal page for the Rawlins team, reached by its address only.
   Not in any menu, the footer, sitemap.xml or search; search engines are told not to list it. */
import { HDOT_SOFTWARE_MAP_HTML } from "@/lib/hdot-software-map-page";

export const dynamic = "force-static";

export function GET() {
  return new Response(HDOT_SOFTWARE_MAP_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
    },
  });
}
