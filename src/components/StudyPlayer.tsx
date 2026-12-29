'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Rating } from 'ts-fsrs';
import { Flashcard, UserCardProgress } from '@/types/database';
import { useAuth } from '@/context/AuthContext';
import {
  scheduleReview,
  formatIntervalLabel,
} from '@/lib/fsrsEngine';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  X,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  Trophy,
  Undo2,
  Star,
  Layers,
  Highlighter,
  StickyNote,
} from 'lucide-react';
import {
  CardCustomizationsMap,
  loadLocalCardCustomizations,
  loadRemoteCardCustomizations,
  mergeCardCustomizations,
  saveCardCustomizations,
} from '@/lib/cardCustomizations';
import {
  FormattedCardContent,
  hasClozeSyntax,
  stripHtmlAndCloze,
  hasGenuinePearl,
} from '@/lib/cardFormatter';
import { VisualConceptCard } from '@/components/VisualConceptCard';

export interface StudyItem {
  card: Flashcard;
  progress: UserCardProgress;
}

export interface UndoEntry {
  cardId: string;
  prevProgress: UserCardProgress | null; // null if card was unseen New (state 0 with 0 reps)
  durationSeconds: number;
  rating: 'again' | 'hard' | 'good' | 'easy';
}

interface StudyPlayerProps {
  queue: StudyItem[];
  onReviewCard: (updatedProgress: UserCardProgress, durationSeconds: number) => void;
  onUndoCard: (entry: UndoEntry) => void;
  onExit: () => void;
  starredCardIds?: string[];
  onToggleStar?: (cardId: string) => void;
}

const ZOOM_STEPS = [85, 100, 115, 130, 150, 175];

export function StudyPlayer({
  queue,
  onReviewCard,
  onUndoCard,
  onExit,
  starredCardIds = [],
  onToggleStar,
}: StudyPlayerProps) {
  const { user } = useAuth();
  // Mutable session queue: Learning cards stay first, accumulated Due/Review cards (state === 2)
  // are freshly Fisher-Yates shuffled per active deck/subdeck session, then New cards follow.
  const [sessionQueue, setSessionQueue] = useState<StudyItem[]>(() => {
    const learn: StudyItem[] = [];
    const due: StudyItem[] = [];
    const fresh: StudyItem[] = [];
    for (const item of queue) {
      if (item.progress.state === 1 || item.progress.state === 3) learn.push(item);
      else if (item.progress.state === 2) due.push(item);
      else fresh.push(item);
    }
    for (let i = due.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [due[i], due[j]] = [due[j], due[i]];
    }
    // Re-apply sibling spacing after random shuffle so sibling cards stay separated
    const spacedDue: StudyItem[] = [];
    const remaining = [...due];
    while (remaining.length > 0) {
      const recentNotes = new Set(spacedDue.slice(-4).map((it) => it.card.note_id || it.card.id));
      const pickIdx = remaining.findIndex((it) => !recentNotes.has(it.card.note_id || it.card.id));
      spacedDue.push(remaining.splice(pickIdx !== -1 ? pickIdx : 0, 1)[0]);
    }
    return [...learn, ...spacedDue, ...fresh];
  });
  const initialQueueLenRef = React.useRef<number>(queue.length);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [showMasksOnBack, setShowMasksOnBack] = useState(false);
  const [cardCustomizations, setCardCustomizations] = useState<CardCustomizationsMap>({});
  const [selectedText, setSelectedText] = useState('');
  const [showHighlightBar, setShowHighlightBar] = useState(false);
  const [highlightInput, setHighlightInput] = useState('');
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [stats, setStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 });
  const [undoStack, setUndoStack] = useState<(UndoEntry & { prevQueue: StudyItem[] })[]>([]);
  const [cardZoom, setCardZoom] = useState<number>(100);
  const cardStartTimeRef = React.useRef<number>(Date.now());

  useEffect(() => {
    const saved = localStorage.getItem('neetpg_card_zoom');
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (ZOOM_STEPS.includes(parsed)) {
        setCardZoom(parsed);
      }
    }
  }, []);

  const updateCardZoom = useCallback((nextZoom: number) => {
    setCardZoom(nextZoom);
    localStorage.setItem('neetpg_card_zoom', String(nextZoom));
  }, []);

  const stepZoom = useCallback(
    (dir: 1 | -1) => {
      const idx = ZOOM_STEPS.indexOf(cardZoom);
      const curIdx = idx === -1 ? 1 : idx;
      const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, curIdx + dir));
      updateCardZoom(ZOOM_STEPS[nextIdx]);
    },
    [cardZoom, updateCardZoom]
  );

  const currentItem = sessionQueue[0];
  const isFinished = sessionQueue.length === 0;

  useEffect(() => {
    const localMap = loadLocalCardCustomizations(user?.id);
    setCardCustomizations(localMap);
    if (user?.id && !user.id.startsWith('mock_')) {
      loadRemoteCardCustomizations().then((remoteMap) => {
        if (Object.keys(remoteMap).length > 0) {
          const merged = mergeCardCustomizations(localMap, remoteMap);
          setCardCustomizations(merged);
          saveCardCustomizations(user.id, merged);
        }
      });
    }
  }, [user?.id]);

  useEffect(() => {
    setShowMasksOnBack(false);
    setSelectedText('');
    setShowHighlightBar(false);
    setHighlightInput('');
    setShowNoteEditor(false);
    setNoteDraft('');
  }, [currentItem?.card.id]);

  useEffect(() => {
    if (!isAnswerRevealed) {
      setShowMasksOnBack(false);
    }
  }, [isAnswerRevealed]);

  const currentCustom = currentItem
    ? cardCustomizations[currentItem.card.id] || { highlights: [], note: '' }
    : { highlights: [], note: '' };

  const captureCardSelection = () => {
    if (typeof window === 'undefined') return;
    const sel = window.getSelection()?.toString().replace(/\s+/g, ' ').trim() || '';
    if (sel.length >= 2 && sel.length <= 120) {
      setSelectedText(sel);
    } else {
      setSelectedText('');
    }
  };

  const addUserHighlight = (phrase: string) => {
    if (!currentItem) return;
    const clean = phrase.replace(/\s+/g, ' ').trim();
    if (clean.length < 2) return;
    const cid = currentItem.card.id;
    setCardCustomizations((prev) => {
      const existing = prev[cid] || { highlights: [], note: '' };
      if (existing.highlights.some((h) => h.toLowerCase() === clean.toLowerCase())) return prev;
      const next: CardCustomizationsMap = {
        ...prev,
        [cid]: { ...existing, highlights: [...existing.highlights, clean] },
      };
      saveCardCustomizations(user?.id, next);
      return next;
    });
    setSelectedText('');
    setHighlightInput('');
    if (typeof window !== 'undefined') window.getSelection()?.removeAllRanges();
  };

  const removeUserHighlight = (phrase: string) => {
    if (!currentItem) return;
    const cid = currentItem.card.id;
    setCardCustomizations((prev) => {
      const existing = prev[cid];
      if (!existing) return prev;
      const next: CardCustomizationsMap = {
        ...prev,
        [cid]: { ...existing, highlights: existing.highlights.filter((h) => h !== phrase) },
      };
      saveCardCustomizations(user?.id, next);
      return next;
    });
  };

  const saveUserNote = () => {
    if (!currentItem) return;
    const cid = currentItem.card.id;
    const cleanNote = noteDraft.trim();
    setCardCustomizations((prev) => {
      const existing = prev[cid] || { highlights: [], note: '' };
      const next: CardCustomizationsMap = {
        ...prev,
        [cid]: { ...existing, note: cleanNote },
      };
      saveCardCustomizations(user?.id, next);
      return next;
    });
    setShowNoteEditor(false);
  };

  // Calculate current card's SM-2 intervals dynamically for the 4 buttons
  const intervals = useMemo(() => {
    if (!currentItem) return { again: '1m', hard: '6m', good: '10m', easy: '4d' };
    const now = new Date();
    return {
      again: formatIntervalLabel(currentItem.progress, Rating.Again, now),
      hard: formatIntervalLabel(currentItem.progress, Rating.Hard, now),
      good: formatIntervalLabel(currentItem.progress, Rating.Good, now),
      easy: formatIntervalLabel(currentItem.progress, Rating.Easy, now),
    };
  }, [currentItem]);

  const handleRate = useCallback((grade: Rating) => {
    if (!currentItem) return;

    // Measure time spent on this card (clamped 1s..120s for realistic s/card stats)
    const elapsedSeconds = Math.max(
      1,
      Math.min(120, Math.round((Date.now() - cardStartTimeRef.current) / 1000))
    );

    // Track stats & push Undo snapshot
    let ratingKey: 'again' | 'hard' | 'good' | 'easy' = 'good';
    if (grade === Rating.Again) {
      ratingKey = 'again';
      setStats((s) => ({ ...s, again: s.again + 1 }));
    } else if (grade === Rating.Hard) {
      ratingKey = 'hard';
      setStats((s) => ({ ...s, hard: s.hard + 1 }));
    } else if (grade === Rating.Good) {
      ratingKey = 'good';
      setStats((s) => ({ ...s, good: s.good + 1 }));
    } else if (grade === Rating.Easy) {
      ratingKey = 'easy';
      setStats((s) => ({ ...s, easy: s.easy + 1 }));
    }

    const prevSnap: UserCardProgress | null =
      currentItem.progress.state === 0 && currentItem.progress.reps === 0
        ? null
        : { ...currentItem.progress };

    setUndoStack((prev) => [
      ...prev,
      {
        cardId: currentItem.card.id,
        prevProgress: prevSnap,
        durationSeconds: elapsedSeconds,
        rating: ratingKey,
        prevQueue: sessionQueue,
      },
    ]);

    // Run official FSRS interval calculation & persist immediately
    const { nextProgress } = scheduleReview(currentItem.progress, grade);
    onReviewCard(nextProgress, elapsedSeconds);

    const rest = sessionQueue.slice(1);
    if (nextProgress.state === 1 || nextProgress.state === 3) {
      // Learning / Relearning (<1m, 6m, 10m): re-insert into today's session so it turns Red (Learn) & repeats today
      const updatedItem: StudyItem = { card: currentItem.card, progress: nextProgress };
      const offset =
        grade === Rating.Again ? 3 : grade === Rating.Hard ? 6 : 10;
      const insertAt = Math.min(rest.length, offset);
      const nextQueue = [
        ...rest.slice(0, insertAt),
        updatedItem,
        ...rest.slice(insertAt),
      ];
      setSessionQueue(nextQueue);
    } else {
      // Graduated to Review (1d, 4d, 8d): leaves today's session into future Review
      setSessionQueue(rest);
    }

    cardStartTimeRef.current = Date.now();
    setIsAnswerRevealed(false);
  }, [currentItem, sessionQueue, onReviewCard]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setStats((s) => ({
      ...s,
      [last.rating]: Math.max(0, s[last.rating] - 1),
    }));
    setSessionQueue(last.prevQueue);
    setIsAnswerRevealed(false);
    cardStartTimeRef.current = Date.now();
    onUndoCard({
      cardId: last.cardId,
      prevProgress: last.prevProgress,
      durationSeconds: last.durationSeconds,
      rating: last.rating,
    });
  }, [undoStack, onUndoCard]);

  // Spacebar, Ctrl+Z / Cmd+Z Undo, and numeric shortcuts (1-4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        stepZoom(1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        stepZoom(-1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        updateCardZoom(100);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (!isAnswerRevealed) {
          setIsAnswerRevealed(true);
        } else {
          handleRate(Rating.Good);
        }
      } else if (isAnswerRevealed) {
        if (e.key === '1') {
          e.preventDefault();
          handleRate(Rating.Again);
        } else if (e.key === '2') {
          e.preventDefault();
          handleRate(Rating.Hard);
        } else if (e.key === '3') {
          e.preventDefault();
          handleRate(Rating.Good);
        } else if (e.key === '4') {
          e.preventDefault();
          handleRate(Rating.Easy);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswerRevealed, handleRate, handleUndo, stepZoom, updateCardZoom]);

  // Completion Screen
  if (isFinished || sessionQueue.length === 0) {
    const totalRated = stats.again + stats.hard + stats.good + stats.easy;
    const retentionRate = totalRated > 0 ? Math.round(((stats.good + stats.easy) / totalRated) * 100) : 100;

    return (
      <div className="flex-1 flex flex-col justify-center items-center p-6 text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="w-24 h-24 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 p-2 shadow-lg shadow-emerald-500/10">
          <img
            src="/mascots/bear-1-excited.png"
            alt="RootPrep Bear Mascot celebrating"
            className="w-full h-full object-contain drop-shadow"
          />
        </div>

        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-xs px-2.5 py-0.5 mb-2">
          Session Completed
        </Badge>

        <h2 className="text-2xl font-black text-white">Anki Deck Review Complete!</h2>
        <p className="text-xs text-slate-400 max-w-xs mt-1">
          Great job, Dr. {user?.email?.split('@')[0]}. All cards for this session have been updated with FSRS scheduling.
        </p>

        {/* Stats Grid */}
        <div className="w-full max-w-xs grid grid-cols-2 gap-3 my-6">
          <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <div className="text-2xl font-black text-sky-400">{totalRated}</div>
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
              Cards Reviewed
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <div className="text-2xl font-black text-emerald-400">{retentionRate}%</div>
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
              Retention Rate
            </div>
          </div>
        </div>

        {/* Ratings Breakdown */}
        <div className="w-full max-w-xs p-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs mb-6">
          <div className="flex justify-between py-1 text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> Again:</span>
            <span className="font-mono font-bold text-slate-200">{stats.again}</span>
          </div>
          <div className="flex justify-between py-1 text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Hard:</span>
            <span className="font-mono font-bold text-slate-200">{stats.hard}</span>
          </div>
          <div className="flex justify-between py-1 text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-500" /> Good:</span>
            <span className="font-mono font-bold text-slate-200">{stats.good}</span>
          </div>
          <div className="flex justify-between py-1 text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Easy:</span>
            <span className="font-mono font-bold text-slate-200">{stats.easy}</span>
          </div>
        </div>

        <Button
          onClick={onExit}
          className="w-full max-w-xs h-12 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-sky-500/20"
        >
          Return to Deck Screen
        </Button>
      </div>
    );
  }

  const { card } = currentItem;
  const totalInitial = initialQueueLenRef.current || 1;
  const progressPercent = Math.min(
    100,
    Math.round(((totalInitial - sessionQueue.length + 1) / totalInitial) * 100)
  );

  // Live Anki-style remaining New / Learn / Due counts for this session
  let remNew = 0;
  let remLearn = 0;
  let remDue = 0;
  for (let i = 0; i < sessionQueue.length; i++) {
    const st = sessionQueue[i].progress.state;
    if (st === 0) remNew++;
    else if (st === 1 || st === 3) remLearn++;
    else remDue++;
  }
  const curState = currentItem.progress.state;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950 text-slate-100 relative">
      {/* Top Header Bar */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Anki 3-Color Remaining Queue Counters (New / Learn / Due) */}
          <div className="flex items-center gap-2.5 font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-800">
            <span
              title="New remaining"
              className={`text-[#60a5fa] ${
                curState === 0 ? 'underline decoration-2 underline-offset-4' : 'opacity-80'
              }`}
            >
              {remNew}
            </span>
            <span
              title="Learn remaining"
              className={`text-[#f87171] ${
                curState === 1 || curState === 3
                  ? 'underline decoration-2 underline-offset-4'
                  : 'opacity-80'
              }`}
            >
              {remLearn}
            </span>
            <span
              title="Due remaining"
              className={`text-[#4ade80] ${
                curState === 2 ? 'underline decoration-2 underline-offset-4' : 'opacity-80'
              }`}
            >
              {remDue}
            </span>
          </div>
          <span className="text-xs font-semibold text-slate-400">Anki FSRS</span>
        </div>

        <div className="flex items-center gap-1">
          {/* Clear Text Size Controls (A− | 100% | A+) */}
          <div className="inline-flex items-center bg-slate-950/70 border border-slate-800 rounded-lg px-1 h-7 mr-1">
            <button
              type="button"
              onClick={() => stepZoom(-1)}
              disabled={cardZoom <= ZOOM_STEPS[0]}
              title="Decrease text size (Ctrl -)"
              aria-label="Decrease text size"
              className="px-1.5 text-[11px] font-bold text-slate-300 hover:text-white disabled:opacity-30"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => updateCardZoom(100)}
              title="Reset text size to 100% (Ctrl 0)"
              className="px-1 text-[10px] font-mono font-semibold text-sky-400 hover:text-sky-300"
            >
              {cardZoom}%
            </button>
            <button
              type="button"
              onClick={() => stepZoom(1)}
              disabled={cardZoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
              title="Increase text size (Ctrl +)"
              aria-label="Increase text size"
              className="px-1.5 text-xs font-extrabold text-slate-200 hover:text-white disabled:opacity-30"
            >
              A+
            </button>
          </div>

          {onToggleStar && currentItem && (() => {
            const isStarred = starredCardIds.includes(currentItem.card.id);
            return (
              <button
                type="button"
                onClick={() => onToggleStar(currentItem.card.id)}
                title={isStarred ? 'Remove from Starred deck' : 'Star question for Starred deck'}
                aria-pressed={isStarred}
                className={`h-7 px-2 rounded-lg bg-black border flex items-center justify-center transition-all mr-1 ${
                  isStarred
                    ? 'border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.35)]'
                    : 'border-yellow-400/50 hover:border-yellow-400'
                }`}
              >
                <Star
                  className={`w-4 h-4 text-yellow-400 transition-transform ${
                    isStarred ? 'fill-yellow-400 scale-110' : ''
                  }`}
                />
              </button>
            );
          })()}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo last card (Ctrl+Z)"
            className="h-8 px-2 text-slate-400 hover:text-sky-400 disabled:opacity-30 rounded-lg flex items-center gap-1 text-xs"
          >
            <Undo2 className="w-4 h-4" />
            <span className="hidden sm:inline">Undo</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onExit}
            className="h-8 w-8 p-0 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <Progress value={progressPercent} className="h-1 bg-slate-800 rounded-none" />

      {/* Tap-to-Flip Card Container (Clicking anywhere reveals answer) */}
      <div
        onClick={() => {
          if (typeof window !== 'undefined' && window.getSelection()?.toString().trim()) {
            return;
          }
          if (!isAnswerRevealed) {
            setIsAnswerRevealed(true);
          }
        }}
        onMouseUp={captureCardSelection}
        onTouchEnd={captureCardSelection}
        className={`flex-1 p-4 pb-48 flex flex-col justify-start overflow-y-auto ${
          !isAnswerRevealed ? 'cursor-pointer active:opacity-95' : ''
        }`}
      >
        <div className="space-y-4" style={{ zoom: cardZoom / 100 }}>
          {/* Unified Single Card Face (Clean Matte Dark Purple Anki Layout) */}
          <div className="p-5 rounded-2xl bg-[#16181d] border border-[#272b36] shadow-xl relative overflow-hidden select-text">
            {/* Clean Topic Breadcrumb */}
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <span className="w-5 h-5 rounded-full bg-purple-500/20 border border-purple-500/35 flex items-center justify-center text-purple-300 text-[10px] font-bold">
                  {card.deck_id.replace('deck-', '').charAt(0).toUpperCase()}
                </span>
                <span className="capitalize tracking-wide">
                  {card.deck_id.replace('deck-', '')}
                </span>
              </div>
              {isAnswerRevealed && (
                <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-300/80">
                  Answer
                </span>
              )}
            </div>

            {/* Image Occlusion: Front shows QuestionImage, Back swaps cleanly to un-boxed AnswerImage (+ Anki Toggle Masks) */}
            {card.is_io ? (
              <div>
                <FormattedCardContent
                  content={isAnswerRevealed && !showMasksOnBack ? card.answer : card.question}
                  isQuestion={!isAnswerRevealed || showMasksOnBack}
                  userHighlights={currentCustom.highlights}
                  className="text-base font-medium text-slate-100"
                />
                {isAnswerRevealed && (
                  <div className="mt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMasksOnBack((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800/90 hover:bg-slate-700 text-sky-300 border border-slate-700 transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>{showMasksOnBack ? 'Hide Masks (Show Answer)' : 'Toggle Masks'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Standard / Cloze: Front shows [...] blanks | Back reveals inline in exact same sentence */}
                <FormattedCardContent
                  content={
                    isAnswerRevealed && card.id.startsWith('ortho_xray_fx_')
                      ? card.question.replace(/<div class="card-img-wrapper">[\s\S]*?<\/div>/gi, '')
                      : card.question
                  }
                  isQuestion={!isAnswerRevealed}
                  highlightKeywords
                  concise={false}
                  userHighlights={currentCustom.highlights}
                  className="text-base font-medium text-slate-100"
                />

                {/* Back Side Extra Notes / Labeled Diagrams below a clean horizontal divider */}
                {isAnswerRevealed && (() => {
                  const isCloze = hasClozeSyntax(card.question);
                  const hasImagesInAnswer = /<img\b/i.test(card.answer || '');
                  const qPlain = stripHtmlAndCloze(card.question);
                  const aPlain = stripHtmlAndCloze(card.answer || '');
                  const hasDistinctAnswer =
                    !isCloze || hasImagesInAnswer || (aPlain.length > 0 && aPlain !== qPlain);

                  if (!hasDistinctAnswer || !card.answer) return null;

                  return (
                    <div className="animate-in fade-in duration-150">
                      <div className="my-4 border-t border-dashed border-slate-700/70" />
                      <FormattedCardContent
                        content={card.answer}
                        isQuestion={false}
                        userHighlights={currentCustom.highlights}
                        className="text-[15px] font-medium text-slate-200"
                      />
                    </div>
                  );
                })()}
              </>
            )}

            {/* Personal Note Display (Back side so it never spoils Front, or badge on Front) */}
            {currentCustom.note && isAnswerRevealed && !showNoteEditor && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-400/40 text-amber-100"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <StickyNote className="w-3.5 h-3.5" />
                    My Personal Note
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNoteDraft(currentCustom.note);
                      setShowNoteEditor(true);
                    }}
                    className="text-[11px] font-semibold text-amber-300 hover:text-amber-200"
                  >
                    Edit
                  </button>
                </div>
                <p className="text-sm whitespace-pre-wrap leading-relaxed text-amber-50">
                  {currentCustom.note}
                </p>
              </div>
            )}

            {/* Per-User Card Tools: Highlight Only (No Card Edit) & Plain-Text Note */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 pt-3 border-t border-slate-800/90 flex flex-col gap-2 select-none"
            >
              <div className="flex flex-wrap items-center gap-2">
                {selectedText ? (
                  <button
                    type="button"
                    onClick={() => addUserHighlight(selectedText)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-yellow-400 text-slate-950 hover:bg-yellow-300 transition-colors shadow"
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    <span>
                      Highlight &ldquo;
                      {selectedText.length > 24 ? `${selectedText.slice(0, 24)}…` : selectedText}
                      &rdquo;
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHighlightBar((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      showHighlightBar || currentCustom.highlights.length > 0
                        ? 'bg-yellow-500/15 border-yellow-400/50 text-yellow-300'
                        : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    <span>
                      Highlight{currentCustom.highlights.length > 0 ? ` (${currentCustom.highlights.length})` : ''}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setNoteDraft(currentCustom.note || '');
                    setShowNoteEditor((prev) => !prev);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    currentCustom.note || showNoteEditor
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <StickyNote className="w-3.5 h-3.5" />
                  <span>{currentCustom.note ? 'Edit My Note' : '+ Add Text Note'}</span>
                </button>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center bg-slate-800/80 border border-slate-700 rounded-lg overflow-hidden ml-auto"
                >
                  <button
                    type="button"
                    onClick={() => stepZoom(-1)}
                    disabled={cardZoom <= ZOOM_STEPS[0]}
                    title="Smaller text"
                    aria-label="Smaller text"
                    className="px-2 py-1 text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-700/70 disabled:opacity-30"
                  >
                    A−
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCardZoom(100)}
                    title="Reset text size"
                    className="px-1.5 py-1 text-[10px] font-mono font-semibold text-sky-400 hover:text-sky-300 border-x border-slate-700"
                  >
                    {cardZoom}%
                  </button>
                  <button
                    type="button"
                    onClick={() => stepZoom(1)}
                    disabled={cardZoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                    title="Larger text"
                    aria-label="Larger text"
                    className="px-2 py-1 text-xs font-extrabold text-slate-200 hover:text-white hover:bg-slate-700/70 disabled:opacity-30"
                  >
                    A+
                  </button>
                </div>
              </div>

              {showHighlightBar && (
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={highlightInput}
                      onChange={(e) => setHighlightInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addUserHighlight(highlightInput);
                        }
                      }}
                      placeholder="Select text above or type phrase to highlight..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
                    />
                    <button
                      type="button"
                      onClick={() => addUserHighlight(highlightInput)}
                      disabled={highlightInput.trim().length < 2}
                      className="px-3 py-1.5 rounded-lg bg-yellow-400 text-slate-950 text-xs font-bold disabled:opacity-40"
                    >
                      Add
                    </button>
                  </div>
                  {currentCustom.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {currentCustom.highlights.map((h) => (
                        <span
                          key={h}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-400/20 border border-yellow-400/40 text-[11px] text-yellow-200"
                        >
                          <span>{h}</span>
                          <button
                            type="button"
                            onClick={() => removeUserHighlight(h)}
                            className="text-yellow-300 hover:text-white font-bold ml-0.5"
                            title="Remove highlight"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {showNoteEditor && (
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <textarea
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add your own plain-text note for this card (saved to your profile)..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-y"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNoteEditor(false)}
                      className="px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveUserNote}
                      className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300"
                    >
                      Save to Profile
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Copyright-Free Visual Concept Card (Mnemonic Breakdown + Extracted OCR Notes) */}
          {isAnswerRevealed && <VisualConceptCard card={card} />}

          {/* High-Yield Medical Yellow Pearl Box (Only shown when real clinical pearl/notes exist) */}
          {isAnswerRevealed && hasGenuinePearl(card.clinical_pearl, card.explanation) && (
            <div className="animate-in fade-in duration-150 p-4 rounded-2xl bg-[#fef08a] border-2 border-[#eab308] border-l-8 border-l-[#ca8a04] shadow-xl text-slate-950 relative overflow-hidden">
              {/* Subtle Anti-Scraping Diagonal User Email Watermark */}
              <div className="absolute inset-0 select-none pointer-events-none opacity-[0.06] flex flex-wrap content-center justify-around rotate-[-25deg] scale-125 font-black text-xs text-black">
                {Array.from({ length: 16 }).map((_, i) => (
                  <span key={i} className="m-2 tracking-widest uppercase">
                    {user?.email || 'STUDENT VERIFIED'}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#854d0e] mb-2 relative z-10">
                <Sparkles className="w-4 h-4 text-[#ca8a04]" />
                <span>NEET PG / INI-CET High-Yield PYQ Concept</span>
              </div>

              {card.clinical_pearl && !/High-Yield Clinical Pearl$/i.test(card.clinical_pearl.trim()) && (
                <p className="text-sm font-black text-black leading-relaxed mb-2 relative z-10">
                  {card.clinical_pearl}
                </p>
              )}

              {card.explanation && card.explanation.trim().length > 0 && (
                <div className="text-xs font-semibold text-slate-900 leading-relaxed border-t border-[#ca8a04]/30 pt-2.5 relative z-10">
                  <FormattedCardContent
                    content={card.explanation}
                    isQuestion={false}
                    className="text-xs font-semibold text-slate-900"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pure Anki Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-3 pt-3.5 pb-[calc(env(safe-area-inset-bottom,0px)+4.5rem)] bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/90 z-30">
        {!isAnswerRevealed ? (
          /* 1. Before Flip: Minimalist Anki "Show Answer" Bar */
          <button
            onClick={() => setIsAnswerRevealed(true)}
            className="w-full h-14 bg-[#262626] hover:bg-[#303030] active:scale-[0.99] border border-[#3e3e3e] text-slate-100 font-bold text-base rounded-xl shadow-md transition-all flex items-center justify-center tracking-wide"
          >
            Show Answer
          </button>
        ) : (
          /* 2. After Flip: 4 Classic Anki Rating Buttons with ts-fsrs Intervals */
          <div className="grid grid-cols-4 gap-2.5">
            {/* 1. Again */}
            <button
              onClick={() => handleRate(Rating.Again)}
              className="min-h-[68px] py-3.5 px-1.5 rounded-xl bg-[#262626] hover:bg-[#303030] border border-rose-500/40 text-rose-300 flex flex-col items-center justify-center transition-all active:scale-95 group shadow-sm"
            >
              <span className="text-[11px] font-mono text-rose-400 font-semibold mb-1">{intervals.again}</span>
              <span className="text-sm font-bold text-rose-200 group-hover:text-white">Again</span>
            </button>

            {/* 2. Hard */}
            <button
              onClick={() => handleRate(Rating.Hard)}
              className="min-h-[68px] py-3.5 px-1.5 rounded-xl bg-[#262626] hover:bg-[#303030] border border-amber-500/40 text-amber-300 flex flex-col items-center justify-center transition-all active:scale-95 group shadow-sm"
            >
              <span className="text-[11px] font-mono text-amber-400 font-semibold mb-1">{intervals.hard}</span>
              <span className="text-sm font-bold text-amber-200 group-hover:text-white">Hard</span>
            </button>

            {/* 3. Good */}
            <button
              onClick={() => handleRate(Rating.Good)}
              className="min-h-[68px] py-3.5 px-1.5 rounded-xl bg-[#262626] hover:bg-[#303030] border border-sky-500/40 text-sky-300 flex flex-col items-center justify-center transition-all active:scale-95 group shadow-sm"
            >
              <span className="text-[11px] font-mono text-sky-400 font-semibold mb-1">{intervals.good}</span>
              <span className="text-sm font-bold text-sky-200 group-hover:text-white">Good</span>
            </button>

            {/* 4. Easy */}
            <button
              onClick={() => handleRate(Rating.Easy)}
              className="min-h-[68px] py-3.5 px-1.5 rounded-xl bg-[#262626] hover:bg-[#303030] border border-emerald-500/40 text-emerald-300 flex flex-col items-center justify-center transition-all active:scale-95 group shadow-sm"
            >
              <span className="text-[11px] font-mono text-emerald-400 font-semibold mb-1">{intervals.easy}</span>
              <span className="text-sm font-bold text-emerald-200 group-hover:text-white">Easy</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
