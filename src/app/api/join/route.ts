import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type JoinBody = {
  eventId?: string;
  go4eventsUrl?: string;
};

export async function POST(req: Request) {
  const gasUrl = process.env.GAS_WEB_APP_URL?.trim();
  if (!gasUrl) {
    return NextResponse.json(
      { ok: false, error: "GAS_WEB_APP_URL is not set" },
      { status: 500 }
    );
  }

  let body: JoinBody = {};
  try {
    body = (await req.json()) as JoinBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const eventId = String(body.eventId ?? "").trim();
  const go4eventsUrl = String(body.go4eventsUrl ?? "").trim();
  if (!eventId && !go4eventsUrl) {
    return NextResponse.json(
      { ok: false, error: "eventId or go4eventsUrl required" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "join",
        eventId,
        go4eventsUrl,
      }),
      redirect: "follow",
    });

    const text = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { ok: false, error: "Sheet did not return JSON. Redeploy Apps Script." },
        { status: 502 }
      );
    }

    if (!data.ok) {
      return NextResponse.json(
        { ok: false, error: String(data.error ?? "Join failed") },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      joiningBase: Number(data.joiningBase ?? 0),
      joinClicks: Number(data.joinClicks ?? 0),
      displayed: Number(data.displayed ?? 0),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not update Google Sheet" },
      { status: 502 }
    );
  }
}