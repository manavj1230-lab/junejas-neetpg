'use client';

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, CheckCircle2, Zap } from 'lucide-react';

interface TrialWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TrialWelcomeModal({ isOpen, onClose }: TrialWelcomeModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm bg-slate-900 border-slate-800 text-slate-100 p-6 rounded-2xl shadow-2xl">
        <DialogHeader className="text-center items-center">
          <div className="w-20 h-20 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center p-1.5 shadow-lg shadow-emerald-500/15 mb-3">
            <img
              src="/mascots/bear-1-excited.png"
              alt="RootPrep Bear Mascot"
              className="w-full h-full object-contain drop-shadow"
            />
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight text-white">
            7 Days Free Access Unlocked!
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-300 mt-2 text-center leading-relaxed">
            Welcome, Doctor! You have full access to all NEET PG decks and FSRS active recall for the next 7 days. <span className="text-emerald-300 font-semibold">7 days are enough to make a real study habit</span> — show up with your bear buddy each day and watch your streak stick!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 my-4 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>All Curated MBBS Subjects &amp; Clinical Pearls</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Official Anki FSRS Scheduling Algorithm</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Zero Advertisements &amp; Offline PWA Support</span>
          </div>
        </div>

        <div className="text-[11px] text-center text-slate-400 bg-sky-950/30 border border-sky-800/30 p-2.5 rounded-lg mb-2">
          After 7 days, continue for <span className="text-sky-300 font-semibold">₹99/mo</span>, <span className="text-sky-300 font-semibold">₹799/yr</span>, or <span className="text-emerald-300 font-semibold">₹1,499 lifetime</span>. No automatic charges.
        </div>

        <DialogFooter className="mt-2">
          <Button
            onClick={onClose}
            className="w-full h-12 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm shadow-md"
          >
            Start Studying Free
            <Zap className="w-4 h-4 ml-2 fill-slate-950" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
