import { NextRequest, NextResponse } from "next/server";

/**
 * Photon (Komoot) — free, lightweight geocoding. Proxied server-side so we can attach a sane User-Agent policy.
 */
export async function GET(req: NextRequest) {
  const city = req.nextUrl.searchParams.get("city") ?? "Delhi";

  try {
    const q = encodeURIComponent(`${city}, India hostel PG apartment student`);
    const res = await fetch(`https://photon.komoot.io/api/?q=${q}&limit=48`, {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json({ ok: false, features: [], error: "upstream" }, { status: 502 });
    }

    const data = await res.json();
    return NextResponse.json({ ok: true, features: Array.isArray(data.features) ? data.features : [] });
  } catch {
    return NextResponse.json({ ok: false, features: [], error: "failed" }, { status: 500 });
  }
}
