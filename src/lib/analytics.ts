'use client';

const ATTRIBUTION_KEY = 'rootprep_attribution';

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  referrer?: string;
  landing_path?: string;
  first_seen_at: string;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    umami?: { track: (name: string, data?: Record<string, unknown>) => void };
  }
}

export function captureAttribution(): AttributionData | null {
  if (typeof window === 'undefined') return null;

  try {
    const existingRaw = localStorage.getItem(ATTRIBUTION_KEY);
    const params = new URLSearchParams(window.location.search);
    const hasUtm =
      params.has('utm_source') ||
      params.has('utm_medium') ||
      params.has('utm_campaign') ||
      params.has('utm_content');

    // Keep first touch unless a fresh UTM campaign link brought the user back
    if (existingRaw && !hasUtm) {
      return JSON.parse(existingRaw) as AttributionData;
    }

    const data: AttributionData = {
      utm_source: params.get('utm_source') || undefined,
      utm_medium: params.get('utm_medium') || undefined,
      utm_campaign: params.get('utm_campaign') || undefined,
      utm_content: params.get('utm_content') || undefined,
      referrer: document.referrer || undefined,
      landing_path: window.location.pathname,
      first_seen_at: new Date().toISOString(),
    };
    localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(data));
    return data;
  } catch {
    return null;
  }
}

export function getAttribution(): AttributionData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ATTRIBUTION_KEY);
    return raw ? (JSON.parse(raw) as AttributionData) : null;
  } catch {
    return null;
  }
}

export function trackEvent(
  eventName: string,
  props: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === 'undefined') return;

  const attribution = getAttribution();
  const payload = {
    ...props,
    ...(attribution?.utm_source ? { utm_source: attribution.utm_source } : {}),
    ...(attribution?.utm_medium ? { utm_medium: attribution.utm_medium } : {}),
    ...(attribution?.utm_campaign ? { utm_campaign: attribution.utm_campaign } : {}),
  };

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(eventName, payload);
    }
  } catch {
    // never let analytics break app UI
  }
}
