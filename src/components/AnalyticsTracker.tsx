'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { captureAttribution, trackEvent } from '@/lib/analytics';

const CF_TOKEN = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js';

export function AnalyticsTracker() {
  useEffect(() => {
    const attr = captureAttribution();
    if (attr?.utm_source) {
      trackEvent('utm_landing', {
        utm_source: attr.utm_source,
        utm_medium: attr.utm_medium,
        utm_campaign: attr.utm_campaign,
      });
    }
  }, []);

  return (
    <>
      {/* Cloudflare Web Analytics (100% free, cookieless, unlimited pageviews) */}
      {CF_TOKEN && (
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: CF_TOKEN })}
          strategy="afterInteractive"
        />
      )}

      {/* Umami Analytics (optional, free cloud tier / self-hosted) */}
      {UMAMI_ID && (
        <Script
          src={UMAMI_SRC}
          data-website-id={UMAMI_ID}
          strategy="afterInteractive"
        />
      )}

      {/* Google Analytics 4 (optional) */}
      {GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="rootprep-ga4" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_ID}', { anonymize_ip: true });`}
          </Script>
        </>
      )}
    </>
  );
}
