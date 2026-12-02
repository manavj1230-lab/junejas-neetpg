const ADMIN_EMAIL = 'gurmeharjuneja@yahoo.com';

export interface AdminEmailResult {
  ok: boolean;
  emailed: boolean;
  id?: string;
  reason?: string;
  status?: number;
}

export async function sendAdminEmail({
  subject,
  text,
  html,
}: {
  subject: string;
  text: string;
  html: string;
}): Promise<AdminEmailResult> {
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.warn('[adminEmail] RESEND_API_KEY is not set. Skipping email:', subject);
    return {
      ok: true,
      emailed: false,
      reason: 'RESEND_API_KEY not configured in .env.local',
    };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || 'RootPrep <onboarding@resend.dev>';

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [ADMIN_EMAIL],
      subject,
      text,
      html,
    }),
  });

  if (!resendRes.ok) {
    const errText = await resendRes.text();
    console.error('[adminEmail] Resend error:', resendRes.status, errText);
    return {
      ok: false,
      emailed: false,
      status: resendRes.status,
      reason: `Resend HTTP ${resendRes.status}`,
    };
  }

  const resendJson = (await resendRes.json()) as { id?: string };
  return { ok: true, emailed: true, id: resendJson.id };
}

export async function sendLoginAlertEmail({
  email,
  userId,
  provider,
  fullName,
}: {
  email: string;
  userId: string;
  provider?: string;
  fullName?: string;
}): Promise<AdminEmailResult> {
  const authUsersUrl = 'https://supabase.com/dashboard/project/zodwllmkjvddkuvxtasu/auth/users';
  const methodLabel =
    provider === 'google'
      ? 'Google OAuth'
      : provider === 'email'
        ? 'Email Magic Link'
        : provider || 'Auth Login';
  const istTime = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const text = [
    `RootPrep Login Notification`,
    ``,
    `Email: ${email || 'N/A'}`,
    fullName ? `Name: ${fullName}` : null,
    `Method: ${methodLabel}`,
    `User ID: ${userId || 'N/A'}`,
    `Time (IST): ${istTime}`,
    ``,
    `View Users in Supabase:`,
    authUsersUrl,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0f172a; color: #e2e8f0; border-radius: 16px;">
      <h2 style="margin: 0 0 12px; color: #38bdf8;">New RootPrep Login (${methodLabel})</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #94a3b8;">Email</td><td style="padding: 6px 0; font-weight: 700; color: #ffffff;">${email || 'N/A'}</td></tr>
        ${fullName ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Name</td><td style="padding: 6px 0; color: #e2e8f0;">${fullName}</td></tr>` : ''}
        <tr><td style="padding: 6px 0; color: #94a3b8;">Login Method</td><td style="padding: 6px 0; font-weight: 700; color: #34d399;">${methodLabel}</td></tr>
        <tr><td style="padding: 6px 0; color: #94a3b8;">User ID</td><td style="padding: 6px 0; font-family: monospace; color: #cbd5e1;">${userId || 'N/A'}</td></tr>
        <tr><td style="padding: 6px 0; color: #94a3b8;">Time (IST)</td><td style="padding: 6px 0; color: #cbd5e1;">${istTime}</td></tr>
      </table>
      <a href="${authUsersUrl}" style="display: inline-block; padding: 10px 16px; background: #0ea5e9; color: #082f49; font-weight: 700; text-decoration: none; border-radius: 10px;">
        View User in Supabase Auth →
      </a>
    </div>
  `;

  return sendAdminEmail({
    subject: `[RootPrep Login] ${email || userId} via ${methodLabel}`,
    text,
    html,
  });
}
