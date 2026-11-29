import { NextRequest, NextResponse } from 'next/server';

const ADMIN_EMAIL = 'gurmeharjuneja@yahoo.com';
const SUPABASE_EDITOR_URL = 'https://supabase.com/dashboard/project/zodwllmkjvddkuvxtasu/editor';

const PLAN_LABELS: Record<string, string> = {
  monthly: '₹50/mo (Monthly Plan)',
  annual: '₹500/yr (Yearly Plan)',
  lifetime: '₹1,500 Lifetime (Lifetime Access)',
};

interface PaymentPayload {
  user_id?: string;
  user_email?: string;
  plan_type?: string;
  amount?: number | string;
  utr_number?: string;
  record?: {
    user_id?: string;
    user_email?: string;
    plan_type?: string;
    amount?: number | string;
    utr_number?: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PaymentPayload;
    // Supports both direct client POST and Supabase Database Webhook (INSERT on payment_requests)
    const data = body.record ?? body;

    const userId = String(data.user_id || 'unknown').trim();
    const userEmail = String(data.user_email || '').trim();
    const planType = String(data.plan_type || 'lifetime').trim();
    const amount = Number(data.amount || 0);
    const utrNumber = String(data.utr_number || '').replace(/\s+/g, '');

    if (!/^\d{12}$/.test(utrNumber)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid 12-digit UTR number.' },
        { status: 400 }
      );
    }

    const planLabel = PLAN_LABELS[planType] || `${planType} (₹${amount})`;
    const safeSqlEmail = userEmail.replace(/'/g, "''");
    const expiryExpr =
      planType === 'monthly'
        ? "now() + INTERVAL '1 month'"
        : planType === 'annual'
          ? "now() + INTERVAL '1 year'"
          : 'NULL';
    const sqlProfileSnippet = `UPDATE profiles SET is_subscribed = true, subscription_plan = '${planType}', subscription_expires_at = ${expiryExpr} WHERE email = '${safeSqlEmail}';`;
    const sqlPaymentSnippet = `UPDATE public.payment_requests SET status = 'approved' WHERE utr_number = '${utrNumber}';`;

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.warn('[notify-payment] RESEND_API_KEY is not set. Payment logged without email:', {
        userEmail,
        userId,
        planLabel,
        utrNumber,
      });
      return NextResponse.json({
        ok: true,
        emailed: false,
        reason: 'RESEND_API_KEY not configured in .env.local',
      });
    }

    const fromAddress =
      process.env.RESEND_FROM_EMAIL || 'RootPrep Payments <onboarding@resend.dev>';

    const textBody = [
      `New RootPrep UPI Payment Received (UTR Verification Pending)`,
      ``,
      `Student Email: ${userEmail || 'N/A'}`,
      `User ID: ${userId}`,
      `Plan & Amount: ${planLabel} (₹${amount})`,
      `12-Digit UTR: ${utrNumber}`,
      ``,
      `Manual Pro Approval (Supabase Table Editor):`,
      `${SUPABASE_EDITOR_URL}`,
      ``,
      `Quick 1-Line SQL Approval:`,
      `${sqlProfileSnippet}`,
      ``,
      `Or mark payment approved (auto-unlocks profile via trigger):`,
      `${sqlPaymentSnippet}`,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0f172a; color: #e2e8f0; border-radius: 16px;">
        <h2 style="margin: 0 0 12px; color: #38bdf8;">New RootPrep Payment (UTR Submitted)</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #94a3b8;">Student Email</td><td style="padding: 6px 0; font-weight: 700; color: #ffffff;">${userEmail || 'N/A'}</td></tr>
          <tr><td style="padding: 6px 0; color: #94a3b8;">User ID</td><td style="padding: 6px 0; font-family: monospace; color: #cbd5e1;">${userId}</td></tr>
          <tr><td style="padding: 6px 0; color: #94a3b8;">Plan &amp; Amount</td><td style="padding: 6px 0; font-weight: 700; color: #34d399;">${planLabel}</td></tr>
          <tr><td style="padding: 6px 0; color: #94a3b8;">12-Digit UTR</td><td style="padding: 6px 0; font-family: monospace; font-size: 16px; font-weight: 700; color: #38bdf8;">${utrNumber}</td></tr>
        </table>
        <a href="${SUPABASE_EDITOR_URL}" style="display: inline-block; padding: 12px 18px; background: #0ea5e9; color: #082f49; font-weight: 700; text-decoration: none; border-radius: 10px; margin-bottom: 16px;">
          Open Supabase Table Editor to Approve →
        </a>
        <p style="font-size: 12px; color: #94a3b8; margin: 12px 0 4px;">1-Line SQL Approval (5 seconds):</p>
        <pre style="background: #020617; padding: 10px 12px; border-radius: 8px; font-size: 12px; color: #7dd3fc; overflow-x: auto;">${sqlProfileSnippet}</pre>
      </div>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [ADMIN_EMAIL],
        subject: `[RootPrep] UPI UTR ${utrNumber} — ${planLabel} (${userEmail || userId})`,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      console.error('[notify-payment] Resend error:', resendRes.status, errText);
      return NextResponse.json(
        { ok: false, emailed: false, error: `Resend HTTP ${resendRes.status}` },
        { status: 502 }
      );
    }

    const resendJson = (await resendRes.json()) as { id?: string };
    return NextResponse.json({ ok: true, emailed: true, id: resendJson.id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unexpected error';
    console.error('[notify-payment] Error:', msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
