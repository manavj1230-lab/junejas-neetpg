'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { trackEvent } from '@/lib/analytics';
import {
  Check,
  Zap,
  Copy,
  Smartphone,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  MessageCircle,
} from 'lucide-react';

const WHATSAPP_NUMBER = '919915799043'; // Dr. Juneja's WhatsApp (91 country code)

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose?: () => void;
  canDismiss?: boolean;
}

type PlanType = 'lifetime' | 'annual' | 'monthly';

const UPI_ID = 'junejaneetanki@ptyes';
const PAYEE_NAME = 'RootPrep';

const PLAN_DETAILS: Record<PlanType, { label: string; shortLabel: string; amount: number; subtitle: string }> = {
  lifetime: { label: 'Lifetime Access', shortLabel: '₹1,499 Lifetime', amount: 1499, subtitle: 'One-time payment' },
  annual: { label: 'Yearly Plan', shortLabel: '₹799/yr', amount: 799, subtitle: 'per year' },
  monthly: { label: 'Monthly Plan', shortLabel: '₹99/mo', amount: 99, subtitle: 'per month' },
};

export function SubscriptionUpgradeModal({
  isOpen,
  onClose,
  canDismiss = false,
}: SubscriptionModalProps) {
  const { user } = useAuth();
  const [billingPlan, setBillingPlan] = useState<PlanType>('lifetime');
  const [step, setStep] = useState<'select' | 'upi' | 'submitted'>('select');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const selectedPlan = PLAN_DETAILS[billingPlan];
  const upiIntentUri = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    PAYEE_NAME
  )}&am=${selectedPlan.amount}&cu=INR`;
  const whatsappMessage = `Hi! I have made the payment for RootPrep Pro.\nEmail: ${
    user?.email || 'N/A'
  }\nUser ID: ${user?.id || 'N/A'}\nPlan: ${
    selectedPlan.shortLabel
  }\nI am attaching my payment screenshot now. Please activate my Pro access.`;
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleClose = () => {
    if (canDismiss && onClose) {
      setStep('select');
      onClose();
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleWhatsappClick = () => {
    const payload = {
      user_id: user?.id || 'demo',
      user_email: user?.email || 'student@rootprep.space',
      plan_type: billingPlan,
      amount: selectedPlan.amount,
      method: 'whatsapp' as const,
    };

    try {
      localStorage.setItem(
        'rootprep_pending_payment',
        JSON.stringify({
          ...payload,
          status: 'pending',
          created_at: new Date().toISOString(),
        })
      );
    } catch {
      // ignore storage errors
    }

    trackEvent('whatsapp_payment_click', {
      plan_type: billingPlan,
      amount: selectedPlan.amount,
    });

    // Notify admin email (gurmeharjuneja@yahoo.com) in background; keepalive ensures it finishes when WhatsApp opens
    fetch('/api/notify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify(payload),
    }).catch(() => {});

    setStep('submitted');
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md w-[94vw] bg-slate-950 border-slate-800 text-slate-100 p-6 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* STEP 3: CONFIRMATION SCREEN */}
        {step === 'submitted' && (
          <div className="py-4 text-center space-y-4 animate-in fade-in duration-200">
            <div className="mx-auto w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[11px]">
                WhatsApp Opened • Verification Pending
              </Badge>
              <h3 className="text-xl font-bold text-white">Almost Done!</h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
                Please send your <strong className="text-white">payment screenshot</strong> and the pre-filled message on WhatsApp (<strong className="text-emerald-300">+91 99157 99043</strong>). Payments are verified manually — usually unlocked within <strong className="text-amber-300">2–6 hours (9 AM – 11 PM IST)</strong>; late-night payments are activated first thing next morning.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Plan</span>
                <span className="font-semibold text-white">
                  {selectedPlan.label} (₹{selectedPlan.amount})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verification</span>
                <span className="font-semibold text-emerald-300">Screenshot via WhatsApp</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Account</span>
                <span className="text-slate-200">{user?.email || 'Registered User'}</span>
              </div>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black transition-colors shadow-lg shadow-emerald-500/20"
            >
              <MessageCircle className="w-5 h-5" />
              Send to WhatsApp
            </a>

            <Button
              onClick={handleClose}
              className="w-full h-11 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm rounded-xl"
            >
              Done
            </Button>
          </div>
        )}

        {/* STEP 2: UPI QR & 12-DIGIT UTR SUBMISSION */}
        {step === 'upi' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => setStep('select')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <Badge className="bg-sky-500/15 text-sky-300 border-sky-500/30 font-mono text-xs">
                {selectedPlan.label}: ₹{selectedPlan.amount}
              </Badge>
            </div>

            <div className="text-center space-y-2">
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/70 text-[11px] font-bold text-amber-200 text-left">
                ⚠ NOTICE: After paying, please tap <span className="text-amber-300 underline">Send to WhatsApp (+91 99157 99043)</span> below and attach your <span className="text-amber-300 underline">payment screenshot</span>! (Or email <span className="text-amber-300 underline">gurmeharjuneja@yahoo.com</span>)
              </div>
              <p className="text-xs text-slate-300 font-medium">
                Scan QR with Paytm, PhonePe, Google Pay, or BHIM
              </p>

              {/* UPI QR Image */}
              <div className="mx-auto w-52 bg-white rounded-2xl p-2 shadow-xl border border-slate-700 overflow-hidden">
                <img
                  src="/upi-qr.png"
                  alt="RootPrep UPI QR Code"
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>

              {/* Copyable UPI ID */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-200 flex items-center gap-2">
                  <QrCode className="w-3.5 h-3.5 text-sky-400" />
                  <span>{UPI_ID}</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleCopyUpi}
                  className="h-8 px-2.5 text-xs border-slate-700 bg-slate-900 hover:bg-slate-800 text-sky-300 gap-1"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </Button>
              </div>

              {/* Mobile UPI App Deep Link */}
              <a
                href={upiIntentUri}
                className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                Pay ₹{selectedPlan.amount} via UPI App
              </a>
            </div>

            {/* Step 2: Big Send to WhatsApp Button (replaces UTR input) */}
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <div className="text-center space-y-1">
                <p className="text-xs font-bold text-white">
                  After paying, send your payment screenshot on WhatsApp
                </p>
                <p className="text-[11px] text-slate-400">
                  No transaction / UTR number needed — just attach the screenshot and send the message.
                </p>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsappClick}
                className="flex items-center justify-center gap-2.5 w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-base tracking-tight transition-all shadow-lg shadow-emerald-500/25"
              >
                <MessageCircle className="w-6 h-6 shrink-0" />
                Send to WhatsApp
              </a>

              <p className="text-[11px] text-center text-slate-400 leading-relaxed">
                WhatsApp: <span className="font-mono font-semibold text-emerald-300">+91 99157 99043</span>
                <br />
                Manual activation: usually <span className="text-amber-300 font-semibold">2–6 hrs (9 AM – 11 PM IST)</span>
              </p>
            </div>
          </div>
        )}

        {/* STEP 1: PLAN SELECTION */}
        {step === 'select' && (
          <>
            <DialogHeader className="text-center items-center">
              <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3 p-1.5">
                <img
                  src="/mascots/bear-2-flashcard.png"
                  alt="RootPrep Bear Mascot"
                  className="w-full h-full object-contain drop-shadow"
                />
              </div>
              <Badge
                variant="outline"
                className="text-[11px] border-amber-500/30 text-amber-300 bg-amber-500/10 px-3 py-0.5 mb-2"
              >
                7-Day Free Trial Ended
              </Badge>
              <DialogTitle className="text-2xl font-bold tracking-tight text-white">
                Upgrade to RootPrep Pro
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400 mt-1 max-w-xs text-center leading-relaxed">
                Continue your daily active recall with all NEET PG subjects, high-yield cards, and SM-2/FSRS progress sync.
              </DialogDescription>
            </DialogHeader>

            {/* Conspicuous Bold Notice BEFORE Payment Options */}
            <div className="mt-3 p-3.5 rounded-2xl bg-amber-500/15 border-2 border-amber-400 text-amber-100 text-xs leading-relaxed shadow-md shadow-amber-500/10">
              <p className="font-black uppercase tracking-wide text-amber-300 text-[11px] mb-1">
                ⚠ PLEASE NOTICE — MANDATORY ACTIVATION STEP
              </p>
              <p className="font-bold">
                AFTER MAKING YOUR PAYMENT, YOU MUST TAP &ldquo;SEND TO WHATSAPP&rdquo; (
                <span className="text-amber-300 underline">+91 99157 99043</span>) OR EMAIL{' '}
                <span className="text-amber-300 underline">gurmeharjuneja@yahoo.com</span> WITH YOUR PAYMENT SCREENSHOT &amp; REGISTERED EMAIL TO ACTIVATE PRO!
              </p>
              <p className="mt-1.5 text-[11px] font-semibold text-amber-200/90">
                Activation is manual (no payment gateway fee) — usually unlocked within 2–6 hours (9 AM – 11 PM IST). Late-night payments are activated first thing next morning.
              </p>
            </div>

            {/* 3-Tier Plan Selector: Monthly (₹99), Yearly (₹799), Lifetime (₹1,499) */}
            <div className="space-y-2.5 my-4">
              {/* Lifetime Access (Best Value) */}
              <div
                onClick={() => setBillingPlan('lifetime')}
                className={`cursor-pointer rounded-2xl p-3.5 border transition-all relative flex items-center justify-between ${
                  billingPlan === 'lifetime'
                    ? 'bg-emerald-500/10 border-emerald-400 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="absolute -top-2.5 right-3 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">
                  BEST VALUE
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Lifetime Access</div>
                  <div className="text-[11px] text-slate-400">One-time payment • Forever unlocked</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-emerald-400">₹1,499</div>
                  <div className="text-[10px] text-slate-400">one-time</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Yearly Plan */}
                <div
                  onClick={() => setBillingPlan('annual')}
                  className={`cursor-pointer rounded-2xl p-3.5 border transition-all relative ${
                    billingPlan === 'annual'
                      ? 'bg-sky-500/10 border-sky-400 shadow-md shadow-sky-500/10'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-300">Yearly Plan</div>
                  <div className="text-2xl font-black text-white mt-1">₹799</div>
                  <div className="text-[11px] text-slate-400">per year (save ₹389)</div>
                </div>

                {/* Monthly Plan */}
                <div
                  onClick={() => setBillingPlan('monthly')}
                  className={`cursor-pointer rounded-2xl p-3.5 border transition-all ${
                    billingPlan === 'monthly'
                      ? 'bg-sky-500/10 border-sky-400 shadow-md shadow-sky-500/10'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-300">Monthly Plan</div>
                  <div className="text-2xl font-black text-white mt-1">₹99</div>
                  <div className="text-[11px] text-slate-400">per month</div>
                </div>
              </div>
            </div>

            {/* Feature Highlights */}
            <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800/80 mb-4 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Full access to all 9 live NEET PG subjects &amp; sub-decks</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Official Anki SM-2 &amp; FSRS Spaced Repetition engine</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-sky-400 shrink-0" />
                <span>720-Mark NEET PG readiness tracker &amp; milestones</span>
              </div>
            </div>

            {/* Proceed to UPI Payment CTA */}
            <Button
              onClick={() => setStep('upi')}
              className="w-full h-12 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-sky-500/20"
            >
              Proceed to Pay via UPI (₹{selectedPlan.amount})
              <Zap className="w-4 h-4 ml-2 fill-slate-950" />
            </Button>

            <p className="text-[10px] text-center text-slate-500 mt-2">
              0% gateway fee • Pay via any UPI app (Paytm, PhonePe, GPay, BHIM).
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
