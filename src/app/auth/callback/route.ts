import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sendLoginAlertEmail } from '@/lib/adminEmail';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.auth.exchangeCodeForSession(code);
    if (data?.user) {
      try {
        await sendLoginAlertEmail({
          email: data.user.email || '',
          userId: data.user.id,
          provider: String(data.user.app_metadata?.provider || 'auth'),
          fullName:
            typeof data.user.user_metadata?.full_name === 'string'
              ? data.user.user_metadata.full_name
              : undefined,
        });
      } catch (err) {
        console.warn('[auth/callback] Login alert email failed:', err);
      }
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
