/**
 * Utilities for splitting multi-cloze Anki notes into separate 1-cloze-per-card siblings
 * and rendering only the target cloze blank(s) per sibling card.
 */

const DOUBLE_CLOZE_RE = /\{\{c(\d+)::([\s\S]*?)(?:::[^}]*)?\}\}/gi;
const SINGLE_CLOZE_RE = /\{c(\d+)::([\s\S]*?)(?:::[^}]*)?\}/gi;

/**
 * Extracts sorted unique cloze indices (e.g. [1, 2, 3, 4, 5]) from note text.
 */
export function extractClozeIndices(text: string): number[] {
  if (!text) return [];
  const indices = new Set<number>();
  for (const re of [DOUBLE_CLOZE_RE, SINGLE_CLOZE_RE]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const idx = parseInt(m[1], 10);
      if (!Number.isNaN(idx) && idx > 0) {
        indices.add(idx);
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

/**
 * Groups cloze indices into sibling cards:
 * - <= 6 cloze items: strictly 1 blank per sibling card
 * - > 6 cloze items: pairs at most 2 tokens per card so total sibling cards <= 6 (or ceil(n/2) if > 12)
 */
export function buildClozeGroups(indices: number[]): number[][] {
  if (indices.length <= 1) return indices.length === 1 ? [[indices[0]]] : [];
  if (indices.length <= 6) {
    return indices.map((n) => [n]);
  }

  // Pair just enough tokens (max 2 per card) to cap at 6 sibling cards for 7..12 tokens
  const pairsNeeded = Math.min(Math.floor(indices.length / 2), indices.length - 6);
  const groups: number[][] = [];
  let i = 0;
  for (let p = 0; p < pairsNeeded; p++) {
    groups.push([indices[i], indices[i + 1]]);
    i += 2;
  }
  while (i < indices.length) {
    if (groups.length >= 6 && i + 1 < indices.length && indices.length <= 12) {
      groups.push([indices[i], indices[i + 1]]);
      i += 2;
    } else if (indices.length > 12 && i + 1 < indices.length) {
      groups.push([indices[i], indices[i + 1]]);
      i += 2;
    } else {
      groups.push([indices[i]]);
      i += 1;
    }
  }
  return groups;
}

/**
 * Rewrites note text for a specific sibling card:
 * - Cloze indices in `targetIndices` remain as {{c1::answer}} (rendered as [...] on front, blue highlight on back)
 * - All other cloze indices are unwrapped to plain readable context text.
 */
export function specializeClozeForTargets(text: string, targetIndices: number[]): string {
  if (!text) return text;
  const targetSet = new Set(targetIndices);

  const replacer = (match: string, numStr: string, ans: string) => {
    const num = parseInt(numStr, 10);
    if (targetSet.has(num)) {
      return `{{c1::${ans}}}`;
    }
    return ans;
  };

  return text
    .replace(DOUBLE_CLOZE_RE, replacer)
    .replace(SINGLE_CLOZE_RE, replacer);
}
