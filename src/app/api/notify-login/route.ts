import { NextRequest, NextResponse } from 'next/server';
import { sendLoginAlertEmail } from '@/lib/adminEmail';

interface LoginWebhookPayload {
  email?: string;
  user_id?: string;
  provider?: string;
  full_name?: string;
  record?: {
    id?: string;
    email?: string;
    raw_app_meta_data?: { provider?: string };
    raw_user_meta_data?: { full_name?: string; name?: string };
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as LoginWebhookPayload & { type?: string };
    // Ignore noisy auth.users UPDATE events (token refreshes / metadata updates)
    if (body.type === 'UPDATE') {
      return NextResponse.json({ ok: true, emailed: false, skipped: 'UPDATE ignored' });
    }
    const rec = body.record;

    const email = String(rec?.email || body.email || '').trim();
    const userId = String(rec?.id || body.user_id || 'unknown').trim();
    const provider = String(
      rec?.raw_app_meta_data?.provider || body.provider || 'auth'
    ).trim();
    const fullName = String(
      rec?.raw_user_meta_data?.full_name ||
        rec?.raw_user_meta_data?.name ||
        body.full_name ||
        ''
    ).trim();

    if (!email && userId === 'unknown') {
      return NextResponse.json({ ok: false, error: 'Missing user info' }, { status: 400 });
    }

    const result = await sendLoginAlertEmail({
      email,
      userId,
      provider,
      fullName: fullName || undefined,
    });

    if (!result.ok) {
      return NextResponse.json(result, { status: 502 });
    }
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unexpected error';
    console.error('[notify-login] Error:', msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
