import { createClient } from '@/lib/supabase/client';

export interface CardCustomization {
  highlights: string[];
  note: string;
}

export type CardCustomizationsMap = Record<string, CardCustomization>;

const STORAGE_PREFIX = 'rootprep_card_custom_';

export function getCustomizationStorageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}${userId || 'guest'}`;
}

export function loadLocalCardCustomizations(userId?: string | null): CardCustomizationsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getCustomizationStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function mergeCardCustomizations(
  localMap: CardCustomizationsMap,
  remoteMap: CardCustomizationsMap
): CardCustomizationsMap {
  const merged: CardCustomizationsMap = { ...remoteMap };
  for (const [cardId, localVal] of Object.entries(localMap)) {
    const remoteVal = merged[cardId];
    if (!remoteVal) {
      merged[cardId] = localVal;
      continue;
    }
    const combinedHighlights = Array.from(
      new Set([...(remoteVal.highlights || []), ...(localVal.highlights || [])])
    );
    merged[cardId] = {
      highlights: combinedHighlights,
      note: localVal.note?.trim() ? localVal.note : remoteVal.note || '',
    };
  }
  return merged;
}

export async function loadRemoteCardCustomizations(): Promise<CardCustomizationsMap> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const remote = data?.user?.user_metadata?.card_customizations;
    return remote && typeof remote === 'object' ? (remote as CardCustomizationsMap) : {};
  } catch {
    return {};
  }
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

export function saveCardCustomizations(
  userId: string | null | undefined,
  map: CardCustomizationsMap
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getCustomizationStorageKey(userId), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }

  if (!userId || userId.startsWith('mock_')) return;

  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    try {
      const supabase = createClient();
      await supabase.auth.updateUser({
        data: { card_customizations: map },
      });
    } catch {
      // keep local copy if offline
    }
  }, 400);
}
