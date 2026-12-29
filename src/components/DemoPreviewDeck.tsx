'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

interface DemoPreviewDeckProps {
  onComplete: () => void;
}

interface DemoCard {
  id: string;
  subject: string;
  badgeColor: string;
  tag: string;
  front: React.ReactNode;
  back: React.ReactNode;
}

function FemoralTriangleSvg({ revealed }: { revealed: boolean }) {
  return (
    <div className="rounded-xl bg-[#0f131a] border border-slate-700/80 p-3">
      <svg viewBox="0 0 360 190" className="w-full h-auto" role="img" aria-label="Femoral Triangle Contents Diagram">
        {/* Inguinal ligament */}
        <line x1="40" y1="36" x2="320" y2="36" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
        <text x="180" y="22" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="700">
          Inguinal Ligament (Superior)
        </text>
        {/* Triangle borders */}
        <line x1="48" y1="38" x2="180" y2="176" stroke="#64748b" strokeWidth="2.5" strokeDasharray="5 4" />
        <line x1="312" y1="38" x2="180" y2="176" stroke="#64748b" strokeWidth="2.5" strokeDasharray="5 4" />
        <text x="72" y="132" textAnchor="middle" fill="#94a3b8" fontSize="10" transform="rotate(46 72 132)">
          Sartorius (Lateral)
        </text>
        <text x="288" y="132" textAnchor="middle" fill="#94a3b8" fontSize="10" transform="rotate(-46 288 132)">
          Adductor Longus (Medial)
        </text>

        {/* Femoral Nerve (Lateral - yellow) */}
        <rect x="108" y="42" width="22" height="72" rx="6" fill="#eab308" fillOpacity="0.9" />
        <text x="119" y="130" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="700">
          N
        </text>

        {/* Femoral Artery (red) */}
        <rect x="148" y="42" width="24" height="82" rx="6" fill="#ef4444" fillOpacity="0.9" />
        <text x="160" y="138" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">
          A
        </text>

        {/* Femoral Vein (blue) */}
        <rect x="190" y="42" width="24" height="82" rx="6" fill="#3b82f6" fillOpacity="0.9" />
        <text x="202" y="138" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="700">
          V
        </text>

        {/* Empty Space / Femoral Canal (Medial - occluded!) */}
        <rect x="232" y="42" width="26" height="62" rx="6" fill="#334155" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1.5" />

        {/* Signature Purple Occlusion Box */}
        {!revealed ? (
          <g>
            <rect x="218" y="38" width="124" height="44" rx="8" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="2.5" />
            <text
              x="280"
              y="72"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="36"
              fontWeight="900"
              stroke="#000000"
              strokeWidth="2.2"
              paintOrder="stroke"
            >
              ?
            </text>
          </g>
        ) : (
          <g>
            <rect x="218" y="38" width="128" height="44" rx="8" fill="#10b981" fillOpacity="0.2" stroke="#34d399" strokeWidth="2" />
            <text x="282" y="57" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="800">
              Femoral Canal
            </text>
            <text x="282" y="72" textAnchor="middle" fill="#d1fae5" fontSize="9.5" fontWeight="600">
              (Empty Space / Lymphatics)
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

const DEMO_CARDS: DemoCard[] = [
  {
    id: 'demo-anatomy-io',
    subject: 'Anatomy • Image Occlusion',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    tag: 'Try Tap-to-Reveal',
    front: (
      <div className="space-y-3">
        <p className="text-[15px] font-semibold text-slate-100 leading-snug">
          Identify the <span className="text-purple-300 font-bold">medial-most compartment</span> inside the femoral triangle (occluded below).
        </p>
        <FemoralTriangleSvg revealed={false} />
        <p className="text-[11px] text-slate-400 text-center">
          Lateral → Medial mnemonic: <strong className="text-slate-200">NAVEL</strong>
        </p>
      </div>
    ),
    back: (
      <div className="space-y-3">
        <FemoralTriangleSvg revealed={true} />
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-slate-200 space-y-1">
          <div className="font-bold text-emerald-300">Answer: Femoral Canal (Lymphatics / Cloquet node)</div>
          <p className="text-slate-300 leading-relaxed">
            Contains fat, lymphatics, and the deep inguinal lymph node (<strong>Cloquet / Rosenmüller</strong>). Most common site for <strong>femoral hernia</strong> (inferolateral to pubic tubercle).
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 'demo-surgery-atls',
    subject: 'Surgery • Comparison Table',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    tag: 'ATLS High-Yield',
    front: (
      <div className="space-y-3 py-2">
        <p className="text-[16px] font-semibold text-slate-100 leading-relaxed">
          In ATLS hemorrhagic shock, systolic BP <strong className="text-white">first drops</strong> in{' '}
          <span className="inline-block px-2 py-0.5 rounded-md bg-purple-600/25 border border-purple-400/50 text-purple-200 font-mono text-sm">
            [...]
          </span>{' '}
          shock (% blood loss:{' '}
          <span className="inline-block px-2 py-0.5 rounded-md bg-purple-600/25 border border-purple-400/50 text-purple-200 font-mono text-sm">
            [...]
          </span>
          ).
        </p>
      </div>
    ),
    back: (
      <div className="space-y-3">
        <p className="text-sm font-bold text-purple-300">
          Class III Shock • 30–40% blood volume loss (1.5–2 L)
        </p>
        <div className="overflow-x-auto rounded-lg border border-slate-700">
          <table className="w-full text-[11px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-slate-200">
                <th className="p-2 border-b border-slate-700">Parameter</th>
                <th className="p-2 border-b border-slate-700 text-emerald-300">Class I</th>
                <th className="p-2 border-b border-slate-700 text-yellow-300">Class II</th>
                <th className="p-2 border-b border-slate-700 text-orange-300">Class III</th>
                <th className="p-2 border-b border-slate-700 text-rose-300">Class IV</th>
              </tr>
            </thead>
            <tbody className="text-slate-200 divide-y divide-slate-800">
              <tr>
                <td className="p-2 font-semibold text-slate-300">Blood Loss</td>
                <td className="p-2">&lt;15%</td>
                <td className="p-2">15–30%</td>
                <td className="p-2 font-bold text-orange-300">30–40%</td>
                <td className="p-2">&gt;40%</td>
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-300">Pulse Rate</td>
                <td className="p-2">Normal</td>
                <td className="p-2">↑ (&gt;100)</td>
                <td className="p-2">↑↑ (&gt;120)</td>
                <td className="p-2">↑↑↑</td>
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-300">Systolic BP</td>
                <td className="p-2">Normal</td>
                <td className="p-2">Normal</td>
                <td className="p-2 font-bold text-orange-300">↓</td>
                <td className="p-2">↓↓</td>
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-300">Mental State</td>
                <td className="p-2">Alert</td>
                <td className="p-2">Anxious</td>
                <td className="p-2">Confused</td>
                <td className="p-2">Lethargic</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    ),
  },
  {
    id: 'demo-micro-fungi',
    subject: 'Microbiology • Versus Table',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    tag: 'NEET PG Repeat',
    front: (
      <div className="space-y-3 py-2">
        <p className="text-[16px] font-semibold text-slate-100 leading-relaxed">
          <span className="inline-block px-2 py-0.5 rounded-md bg-purple-600/25 border border-purple-400/50 text-purple-200 font-mono text-sm">
            [...]
          </span>{' '}
          causes acute-angle (45°) branching septate hyphae &amp; positive galactomannan, whereas{' '}
          <strong className="text-white">Mucorales</strong> shows broad right-angle non-septate hyphae.
        </p>
      </div>
    ),
    back: (
      <div className="space-y-3">
        <p className="text-sm font-bold text-purple-300">Answer: Aspergillus</p>
        <div className="rounded-lg border border-slate-700 overflow-hidden">
          <table className="w-full text-[11px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-slate-200">
                <th className="p-2 border-b border-slate-700">Feature</th>
                <th className="p-2 border-b border-slate-700 text-sky-300">Aspergillus</th>
                <th className="p-2 border-b border-slate-700 text-rose-300">Mucorales</th>
              </tr>
            </thead>
            <tbody className="text-slate-200 divide-y divide-slate-800">
              <tr>
                <td className="p-2 font-semibold text-slate-300">Risk Factor</td>
                <td className="p-2">Neutropenia</td>
                <td className="p-2">DKA / Iron overload</td>
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-300">Hyphae</td>
                <td className="p-2">Septate, 45° acute</td>
                <td className="p-2">Ribbon-like, 90°</td>
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-300">Biomarker</td>
                <td className="p-2">Galactomannan +</td>
                <td className="p-2">Both −ve</td>
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-300">Drug of Choice</td>
                <td className="p-2 font-bold text-sky-300">Voriconazole</td>
                <td className="p-2 font-bold text-rose-300">Lipo-Amp B + Debride</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    ),
  },
  {
    id: 'demo-pharma-moa',
    subject: 'Pharmacology • Quick Recall',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    tag: 'One-Glance MOA',
    front: (
      <div className="space-y-3 py-2">
        <p className="text-[16px] font-semibold text-slate-100 leading-relaxed">
          Among protein synthesis inhibitors,{' '}
          <span className="inline-block px-2 py-0.5 rounded-md bg-purple-600/25 border border-purple-400/50 text-purple-200 font-mono text-sm">
            [...]
          </span>{' '}
          is the classic <strong className="text-white">bactericidal</strong> exception (binds 30S subunit).
        </p>
      </div>
    ),
    back: (
      <div className="space-y-3">
        <p className="text-sm font-bold text-purple-300">Answer: Aminoglycosides (e.g. Gentamicin, Amikacin)</p>
        <ul className="text-xs text-slate-200 space-y-1.5 list-disc pl-4 leading-relaxed">
          <li><strong>30S inhibitors:</strong> Aminoglycosides (<em>cidal</em>), Tetracyclines (<em>static</em>).</li>
          <li><strong>50S inhibitors:</strong> Macrolides, Clindamycin, Chloramphenicol, Linezolid (mostly <em>static</em>).</li>
          <li><strong>Exam pearl:</strong> Require <strong>O₂-dependent transport</strong> → ineffective against strict anaerobes.</li>
        </ul>
      </div>
    ),
  },
];

export function DemoPreviewDeck({ onComplete }: DemoPreviewDeckProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentCard = DEMO_CARDS[index];

  const handleReveal = () => {
    setRevealed(true);
    trackEvent('demo_card_flipped', { card_id: currentCard.id, step: index + 1 });
  };

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    trackEvent('demo_card_rated', { card_id: currentCard.id, rating });
    if (index + 1 >= DEMO_CARDS.length) {
      trackEvent('demo_completed', { cards_seen: DEMO_CARDS.length });
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  };

  const handleSkip = () => {
    trackEvent('demo_skipped', { at_card: index + 1 });
    onComplete();
  };

  if (finished) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-[#0f131a] text-slate-100 space-y-5">
        <div className="w-24 h-24 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center p-2">
          <img
            src="/mascots/bear-1-excited.png"
            alt="RootPrep Bear Mascot"
            className="w-full h-full object-contain drop-shadow"
          />
        </div>

        <div className="space-y-2 max-w-xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            4 / 4 High-Yield Cards Done!
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            That&apos;s Active Recall with RootPrep
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Unlock <strong className="text-white">9 live NEET PG subjects</strong> (Anatomy, Physiology, Biochemistry, Pharmacology, Microbiology, Forensic, Orthopedics, Dermatology &amp; General Surgery) powered by Anki FSRS — <strong className="text-emerald-300">free for 7 days</strong>.
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              trackEvent('demo_cta_signin');
              onComplete();
            }}
            className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
          >
            Start 7-Day Free Trial
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-[11px] text-slate-400">
            No card needed • Then ₹99/mo, ₹799/yr, or ₹1,499 lifetime
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0f131a] text-slate-100">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-[#141923] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden p-0.5">
            <img
              src="/mascots/bear-4-icon.png"
              alt="RootPrep"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="text-xs font-extrabold text-white leading-none flex items-center gap-1.5">
              RootPrep
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Try {index + 1}/{DEMO_CARDS.length}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">No login needed • Interactive preview</div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="text-xs font-semibold text-sky-400 hover:text-sky-300 px-2.5 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors whitespace-nowrap"
        >
          Sign In →
        </button>
      </div>

      {/* Progress Line */}
      <div className="w-full h-1 bg-slate-800 shrink-0">
        <div
          className="h-full bg-purple-500 transition-all duration-300"
          style={{ width: `${((index + (revealed ? 0.5 : 0)) / DEMO_CARDS.length) * 100}%` }}
        />
      </div>

      {/* Card Area */}
      <div
        onClick={() => {
          if (!revealed) handleReveal();
        }}
        className={`flex-1 overflow-y-auto p-4 flex flex-col justify-start ${
          !revealed ? 'cursor-pointer' : ''
        }`}
      >
        <div className="p-5 rounded-2xl bg-[#16181d] border border-[#272b36] shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${currentCard.badgeColor}`}>
              {currentCard.subject}
            </span>
            <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              {currentCard.tag}
            </span>
          </div>

          {currentCard.front}

          {revealed && (
            <div className="pt-3 border-t border-dashed border-slate-700 animate-in fade-in duration-200">
              {currentCard.back}
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-500 text-center mt-3">
          {revealed
            ? 'Rate how well you knew it to preview the FSRS buttons'
            : 'Tap anywhere on the card or "Show Answer" below'}
        </p>
      </div>

      {/* Bottom Action Bar */}
      <div className="p-3 pt-3.5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] bg-slate-950/95 border-t border-slate-800/90 shrink-0">
        {!revealed ? (
          <button
            type="button"
            onClick={handleReveal}
            className="w-full h-14 bg-[#262626] hover:bg-[#303030] active:scale-[0.99] border border-[#3e3e3e] text-slate-100 font-bold text-base rounded-xl shadow-md transition-all"
          >
            Show Answer
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleRate('again')}
              className="min-h-[64px] py-3 rounded-xl bg-[#262626] hover:bg-[#303030] border border-rose-500/40 flex flex-col items-center justify-center active:scale-95 transition-all"
            >
              <span className="text-[10px] font-mono text-rose-400 font-semibold mb-0.5">1m</span>
              <span className="text-sm font-bold text-rose-200">Again</span>
            </button>
            <button
              type="button"
              onClick={() => handleRate('hard')}
              className="min-h-[64px] py-3 rounded-xl bg-[#262626] hover:bg-[#303030] border border-amber-500/40 flex flex-col items-center justify-center active:scale-95 transition-all"
            >
              <span className="text-[10px] font-mono text-amber-400 font-semibold mb-0.5">6m</span>
              <span className="text-sm font-bold text-amber-200">Hard</span>
            </button>
            <button
              type="button"
              onClick={() => handleRate('good')}
              className="min-h-[64px] py-3 rounded-xl bg-[#262626] hover:bg-[#303030] border border-sky-500/40 flex flex-col items-center justify-center active:scale-95 transition-all"
            >
              <span className="text-[10px] font-mono text-sky-400 font-semibold mb-0.5">10m</span>
              <span className="text-sm font-bold text-sky-200">Good</span>
            </button>
            <button
              type="button"
              onClick={() => handleRate('easy')}
              className="min-h-[64px] py-3 rounded-xl bg-[#262626] hover:bg-[#303030] border border-emerald-500/40 flex flex-col items-center justify-center active:scale-95 transition-all"
            >
              <span className="text-[10px] font-mono text-emerald-400 font-semibold mb-0.5">4d</span>
              <span className="text-sm font-bold text-emerald-200">Easy</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
