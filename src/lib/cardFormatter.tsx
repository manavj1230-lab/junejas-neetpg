'use client';

import React, { useState } from 'react';
import { ImageZoomLightbox } from '@/components/ImageZoomLightbox';

/**
 * Checks if a card text contains Anki Cloze deletion syntax ({{c1::...}} or {c1::...})
 */
export function hasClozeSyntax(raw: string): boolean {
  if (!raw) return false;
  return /\{\{?c\d+::.*?\}\}?/i.test(raw);
}

/**
 * Strips HTML tags and cloze braces to compare plain text (used to avoid duplicating
 * the exact same sentence when a deck stores the filled sentence in `answer`).
 */
export function stripHtmlAndCloze(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/gi, '$1')
    .replace(/\{c\d+::(.*?)(?:::.*?)?\}/gi, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Checks whether a card has genuine clinical pearl / extra note text (not empty or generic placeholder)
 */
export function hasGenuinePearl(clinicalPearl?: string, explanation?: string): boolean {
  const pearlClean = (clinicalPearl || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  const isPlaceholder = /High-Yield Clinical Pearl$/i.test(pearlClean);
  const hasRealPearl = pearlClean.length > 0 && !isPlaceholder;

  const expClean = (explanation || '')
    .replace(/<div[^>]*class=["']?[^"']*ome-widget[^"']*["']?[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();

  return hasRealPearl || expClean.length > 0;
}

const QUESTION_KEY_PHRASES = [
  // Forensic & Trauma discriminators
  'without breaching the dermis',
  'tangential friction',
  'tangential shearing force',
  'tangential force',
  'sustained perpendicular force',
  'momentary perpendicular impact',
  'broad rough surface',
  'no vital reaction',
  'vital reaction',
  'parchment-like',
  'antemortem',
  'postmortem',
  // Exam / Question cue words & negatives
  'most common cause',
  'most common site',
  'most common',
  'least common',
  'gold standard',
  'drug of choice',
  'treatment of choice',
  'investigation of choice',
  'best initial',
  'first-line',
  'contraindicated',
  'pathognomonic',
  'hallmark',
  'rate-limiting',
  'committed step',
  'except',
  'incorrect',
  // Key directional, anatomical, mechanism & inheritance discriminators
  'anterior cranial fossa',
  'middle cranial fossa',
  'posterior cranial fossa',
  'non-specific',
  'no memory',
  'perpendicular',
  'parallel',
  'oblique',
  'ipsilateral',
  'contralateral',
  'irreversible',
  'autosomal dominant',
  'autosomal recessive',
  'x-linked recessive',
  'x-linked dominant',
  'non-caseating',
  'caseating',
];

const QUESTION_PHRASE_RE = new RegExp(
  `\\b(${QUESTION_KEY_PHRASES.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'gi'
);

// Fallback high-yield medical phrases used ONLY when Pass 1 finds 0 matches (capped at 2)
// Captures up to 2 preceding modifier words + the core medical noun, then strips leading stopwords
const FALLBACK_MEDICAL_RE =
  /\b(?:[A-Za-z][A-Za-z0-9'-]*\s+){0,2}(?:bruise|abrasion|contusion|laceration|wound|fracture|dislocation|syndrome|triad|sign|lesion|ecchymosis|hemorrhage|deficiency|toxicity|antidote|receptor|inhibitor|blocker|agonist|antagonist|carcinoma|sarcoma|lymphoma|nerve|artery|plexus|muscle|ligament|tendon|reflex|toxin|vaccine|culture|agar|fossa|Ig[GMAED]|MHC|APC|TCR)\b/gi;

const LEADING_STOPWORDS_RE =
  /^(?:(?:a|an|the|of|in|on|at|to|for|by|with|from|and|or|is|are|was|were|be|as|into|via|due|seen|caused|produced|classic|classically|using|such)\s+)+/i;

const MAX_QUESTION_HIGHLIGHTS = 3;

function highlightQuestionKeyTerms(html: string): string {
  // Never touch cloze tokens, existing <mark>...</mark>, HTML tags, or $...$ LaTeX math
  const protectedRe =
    /(\{\{?c\d+::[\s\S]*?\}\}?|<mark\b[^>]*>[\s\S]*?<\/mark>|<[^>]+>|\$[^$]+\$)/gi;
  const underlineMark = (text: string) =>
    `<mark class="bg-transparent underline decoration-amber-400/80 decoration-2 underline-offset-4 text-amber-200 font-semibold">${text}</mark>`;
  let count = 0;

  const pass1 = html
    .split(protectedRe)
    .map((part) => {
      if (!part || count >= MAX_QUESTION_HIGHLIGHTS) return part;
      if (part.startsWith('{') || part.startsWith('<') || part.startsWith('$')) {
        return part;
      }
      return part.replace(QUESTION_PHRASE_RE, (match) => {
        if (count >= MAX_QUESTION_HIGHLIGHTS) return match;
        count++;
        return underlineMark(match);
      });
    })
    .join('');

  if (count > 0) return pass1;

  // Fallback: underline 1-2 complete medical noun phrases if Pass 1 had 0 matches
  return pass1
    .split(protectedRe)
    .map((part) => {
      if (!part || count >= 2) return part;
      if (part.startsWith('{') || part.startsWith('<') || part.startsWith('$')) {
        return part;
      }
      return part.replace(FALLBACK_MEDICAL_RE, (match) => {
        if (count >= 2) return match;
        const cleaned = match.replace(LEADING_STOPWORDS_RE, '');
        const lead = match.slice(0, match.length - cleaned.length);
        if (!cleaned.trim()) return match;
        count++;
        return `${lead}${underlineMark(cleaned)}`;
      });
    })
    .join('');
}

/**
 * Keeps long cloze questions concise (<= 3 lines) by focusing on the subject header + active cloze clause,
 * ensuring the [...] blank is always visible without reading a 6-line paragraph.
 */
function focusLongClozeQuestion(raw: string, maxChars = 185): string {
  const plain = raw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxChars) return raw;
  const clozeMarkerRe = /\{\{?c\d+::/i;
  if (!clozeMarkerRe.test(raw)) return raw;

  // Preserve any trailing image/wrapper tags
  const imgIdx = raw.search(/<div\b|<img\b/i);
  const prose = imgIdx === -1 ? raw : raw.slice(0, imgIdx);
  const tail = imgIdx === -1 ? '' : raw.slice(imgIdx);

  // Split by <br> or semicolon ONLY outside {{c1::...}} cloze tags so a single cloze block is never torn apart
  const segments: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < prose.length; i++) {
    if (prose.startsWith('{{', i)) {
      depth++;
      cur += '{{';
      i++;
      continue;
    }
    if (prose.startsWith('}}', i) && depth > 0) {
      depth--;
      cur += '}}';
      i++;
      continue;
    }
    if (depth === 0) {
      const brMatch = prose.slice(i).match(/^<br\s*\/?>/i);
      if (brMatch) {
        if (cur.trim()) segments.push(cur.trim());
        cur = '';
        i += brMatch[0].length - 1;
        continue;
      }
      if (prose[i] === ';' && prose[i + 1] === ' ') {
        if (cur.trim()) segments.push(cur.trim());
        cur = '';
        i++;
        continue;
      }
    }
    cur += prose[i];
  }
  if (cur.trim()) segments.push(cur.trim());

  if (segments.length <= 1) return raw;

  const targetIdx = segments.findIndex((s) => clozeMarkerRe.test(s));
  if (targetIdx === -1) return raw;

  // Preserve the question prompt/stem (segment 0) whenever the target cloze is on a later line
  const stem = segments[0];
  const targetSeg = segments[targetIdx];
  const firstColon = stem.match(/^([^:]{3,60}:)\s*/);

  let focused = targetSeg;
  if (targetIdx > 0) {
    if (stem.length <= 145 || /\{\{?c\d+::/i.test(stem) === false) {
      focused = `${stem}<br>${targetSeg}`;
    } else if (firstColon) {
      focused = `${firstColon[1]} ${targetSeg}`;
    }
  } else if (targetIdx + 1 < segments.length && focused.length + segments[targetIdx + 1].length < 165) {
    focused = `${focused}; ${segments[targetIdx + 1]}`;
  }

  return `${focused}${tail}`;
}

/**
 * Parses Anki card content:
 * 1. Cloze deletions: {{c1::target}} or {c1::target} or {{c1::target::hint}}
 *    - In question mode (front): replaces active cloze with "[...]" in blue
 *    - In answer mode (back): replaces cloze inline with bold blue/emerald revealed text
 * 2. Image sources: replaces raw filename <img src="xyz.png"> with <img src="/deck_media/xyz.png">
 *    - Supports filenames with spaces and adds onerror="this.remove()" so missing images never show broken icons.
 * 3. Strips external <a> links and OnlineMedEd widgets.
 */
function applyUserHighlights(html: string, highlights?: string[]): string {
  if (!highlights || highlights.length === 0) return html;
  const terms = [...new Set(highlights.map((h) => h.trim()).filter((h) => h.length >= 2))]
    .sort((a, b) => b.length - a.length);
  if (terms.length === 0) return html;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const termRe = new RegExp(`(${escaped.join('|')})`, 'gi');

  // Split by HTML tags so we never alter tag attributes or src URLs
  return html
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith('<')) return part;
      return part.replace(
        termRe,
        '<mark class="px-1 py-0.5 rounded bg-yellow-300/35 text-yellow-100 border-b-2 border-yellow-400 font-semibold">$1</mark>'
      );
    })
    .join('');
}

export function formatCardHtml(
  raw: string,
  isQuestion: boolean,
  highlightKeywords = false,
  concise = false,
  userHighlights?: string[]
): string {
  if (!raw) return '';

  let formatted = concise ? focusLongClozeQuestion(raw) : raw;
  formatted = formatted
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<(?:iframe|object|embed)\b[^>]*>[\s\S]*?<\/(?:iframe|object|embed)>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/<div[^>]*class=["']?[^"']*ome-widget[^"']*["']?[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<div[^>]*class=["']?[^"']*crop-label[^"']*["']?[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/SOURCE NOTES\s*[·•\-]?\s*PAGE\s*\d+/gi, '')
    .replace(/[^\n<>]*[·•]\s*p\.\s*\d+\b/gi, '')
    .replace(/Free deck,\s*never pay for it[^<\n]*/gi, '')
    .replace(/Donate:\s*PARI[^<\n]*/gi, '')
    .replace(/Forgot why\?[\s\S]*?(?=<|$)/gi, '')
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, '');

  // 1. Robust image path handling: supports quoted (with spaces) and unquoted src attributes
  formatted = formatted.replace(
    /<img\b([^>]*?)src=(?:"([^"]+)"|'([^']+)'|([^\s>]+))([^>]*)>/gi,
    (match, before, qDouble, qSingle, unquoted, after) => {
      const src = (qDouble ?? qSingle ?? unquoted ?? '').trim();
      if (!src) return '';

      let finalSrc = src;
      if (!src.startsWith('http://') && !src.startsWith('https://') && !src.startsWith('data:')) {
        const cleanName = src.replace(/^\.?\//, '').replace(/^deck[-_]media\//, '');
        finalSrc = `/deck_media/${cleanName.split('/').map(encodeURIComponent).join('/')}`;
      }

      // Preserve absolute-positioned SVG/PNG occlusion mask overlays inside .io-stack without wrapping
      const attrs = `${before} ${after}`;
      if (/position\s*:\s*absolute/i.test(attrs)) {
        return `<img src="${finalSrc}" style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;" alt="" loading="lazy" onerror="this.remove()" />`;
      }

      const cornerClass = /(?:^|\/)fmt_[^/]+\.jpg$/i.test(finalSrc) ? 'rounded-none' : 'rounded-xl';
      return `<span class="card-img-outer relative inline-block group/img my-3 w-full text-center"><span class="relative inline-block max-w-full ${cornerClass} overflow-hidden border border-white/10 shadow-lg bg-black/30"><img src="${finalSrc}" class="max-h-80 w-auto max-w-full mx-auto object-contain block cursor-zoom-in" alt="" loading="lazy" onerror="this.closest('.card-img-outer')?.remove()" /><button type="button" data-io-expand="1" title="Zoom image" class="absolute bottom-2.5 right-2.5 z-20 w-8 h-8 rounded-lg bg-black/75 hover:bg-black/90 text-slate-200 border border-white/15 flex items-center justify-center shadow-md transition-colors"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></button></span></span>`;
    }
  );

  // 2. Highlight key exam/discriminating words in question stem before cloze parsing
  if (highlightKeywords) {
    formatted = highlightQuestionKeyTerms(formatted);
  }

  // 3. Parse clozes in a single pass: {{c1::answer(::hint)?}} or {c1::answer(::hint)?}}?
  const clozeRe = /\{\{c\d+::([\s\S]*?)(?:::[^}]*)?\}\}|\{c\d+::([\s\S]*?)(?:::[^}]*)?\}\}?/gi;
  if (isQuestion) {
    formatted = formatted.replace(clozeRe, () => {
      return `<span class="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/40 font-mono">[...]</span>`;
    });
  } else {
    // Back side: reveal cloze inline in clean bold purple matching reference layout
    formatted = formatted.replace(clozeRe, (_m, dAns?: string, sAns?: string) => {
      const ans = dAns ?? sAns ?? '';
      return `<span class="text-[#a78bfa] font-bold">${ans}</span>`;
    });
  }

  if (userHighlights && userHighlights.length > 0) {
    formatted = applyUserHighlights(formatted, userHighlights);
  }

  return formatted;
}

export function FormattedCardContent({
  content,
  isQuestion = false,
  highlightKeywords = false,
  concise = false,
  userHighlights,
  className = '',
}: {
  content: string;
  isQuestion?: boolean;
  highlightKeywords?: boolean;
  concise?: boolean;
  userHighlights?: string[];
  className?: string;
}) {
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const html = formatCardHtml(content, isQuestion, highlightKeywords, concise, userHighlights);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const expandBtn = target?.closest?.('[data-io-expand]') as HTMLElement | null;
    if (expandBtn) {
      e.stopPropagation();
      const wrap = expandBtn.closest('.group\\/img');
      const img = wrap?.querySelector('img') as HTMLImageElement | null;
      if (img?.src) {
        setZoomSrc(img.src);
      }
      return;
    }
    if (target && target.tagName === 'IMG') {
      e.stopPropagation();
      const imgEl = target as HTMLImageElement;
      if (imgEl.src) {
        setZoomSrc(imgEl.src);
      }
    }
  };

  return (
    <>
      <div
        onClick={handleClick}
        className={`anki-card-content leading-relaxed break-words [&_a]:text-sky-400 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <ImageZoomLightbox src={zoomSrc} onClose={() => setZoomSrc(null)} />
    </>
  );
}
