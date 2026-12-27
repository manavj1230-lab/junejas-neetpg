'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { LogOut, Clock, Download, ShieldCheck, Calendar, Infinity as InfinityIcon } from 'lucide-react';

interface AppHeaderProps {
  onOpenUpgradeModal?: () => void;
  onOpenInstallModal?: () => void;
  showInstallButton?: boolean;
}

const PLAN_NAMES: Record<string, string> = {
  monthly: 'Monthly Plan (₹99/mo)',
  annual: 'Yearly Plan (₹799/yr)',
  lifetime: 'Lifetime Access (Permanent)',
};

export function AppHeader({
  onOpenUpgradeModal,
  onOpenInstallModal,
  showInstallButton = false,
}: AppHeaderProps) {
  const { user, profile, daysRemaining, isTrialActive, signOut } = useAuth();
  const [showProModal, setShowProModal] = useState(false);

  const expiresAtMs = profile?.subscription_expires_at
    ? new Date(profile.subscription_expires_at).getTime()
    : null;
  const hasActiveSubscription = Boolean(
    profile?.is_subscribed && (!expiresAtMs || expiresAtMs > Date.now())
  );
  const subDaysLeft = expiresAtMs
    ? Math.max(0, Math.ceil((expiresAtMs - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const formatDate = (isoOrMs: string | number) =>
    new Date(isoOrMs).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const trialEndMs = profile?.trial_start_date
    ? new Date(profile.trial_start_date).getTime() + 7 * 24 * 60 * 60 * 1000
    : null;

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3.5 bg-white/95 dark:bg-[#181e28]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#2a3241] text-[#111827] dark:text-[#eef2f6]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#f4f5f7] dark:bg-[#202734] border border-slate-200 dark:border-[#2a3241] flex items-center justify-center overflow-hidden">
            <img src="/mascots/bear-4-icon.png" alt="RootPrep Bear Mascot" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-[#111827] dark:text-[#eef2f6] flex items-center gap-1.5">
              <span>RootPrep</span>
              <button
                type="button"
                onClick={() => setShowProModal(true)}
                title="View Pro plan & validity date"
                className="cursor-pointer focus:outline-none"
              >
                <Badge className="bg-[#111827] dark:bg-[#eef2f6] text-white dark:text-[#111827] hover:opacity-85 transition-opacity border-transparent text-[10px] px-1.5 py-0 font-semibold rounded-full">
                  Pro
                </Badge>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Install App Link (Hidden when already running in standalone PWA mode) */}
          {showInstallButton && onOpenInstallModal && (
            <button
              onClick={onOpenInstallModal}
              title="Install RootPrep on your device"
              className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-[#f4f5f7] dark:bg-[#202734] border border-slate-200 dark:border-[#2a3241] text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#2a3241] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#111827] dark:text-[#eef2f6]" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          {/* Trial / Expired Status Badge */}
          {user && !hasActiveSubscription && (
            <button
              onClick={onOpenUpgradeModal}
              className="flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#ecfdf5] dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {isTrialActive ? `${daysRemaining}d trial` : 'Plan ended'}
              </span>
            </button>
          )}

          {/* Sign Out Button */}
          {user && (
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              title="Sign Out"
              className="h-8 w-8 p-0 rounded-full text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          )}
        </div>
      </header>

      {/* Pro Status & Validity Date Dialog */}
      <Dialog open={showProModal} onOpenChange={setShowProModal}>
        <DialogContent className="max-w-sm w-[92vw] bg-slate-950 border-slate-800 text-slate-100 p-6 rounded-3xl shadow-2xl">
          <DialogHeader className="text-center items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-2">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-bold text-white">
              RootPrep Pro Status
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              {user?.email || 'Signed-in account'}
            </DialogDescription>
          </DialogHeader>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs my-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Status</span>
              {hasActiveSubscription ? (
                <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[11px]">
                  Active Pro
                </Badge>
              ) : isTrialActive ? (
                <Badge className="bg-sky-500/15 text-sky-300 border-sky-500/30 text-[11px]">
                  Free Trial ({daysRemaining}d left)
                </Badge>
              ) : (
                <Badge className="bg-rose-500/15 text-rose-300 border-rose-500/30 text-[11px]">
                  Expired
                </Badge>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">Plan</span>
              <span className="font-semibold text-white">
                {hasActiveSubscription
                  ? PLAN_NAMES[profile?.subscription_plan || ''] || 'RootPrep Pro'
                  : isTrialActive
                    ? '7-Day Free Trial'
                    : profile?.subscription_plan
                      ? `${PLAN_NAMES[profile.subscription_plan] || profile.subscription_plan} (Ended)`
                      : 'Free Tier'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Pro Valid Till
              </span>
              {hasActiveSubscription ? (
                expiresAtMs ? (
                  <span className="font-bold text-emerald-300">
                    {formatDate(expiresAtMs)} ({subDaysLeft}d left)
                  </span>
                ) : (
                  <span className="font-bold text-emerald-300 flex items-center gap-1">
                    <InfinityIcon className="w-3.5 h-3.5" />
                    Permanent (Lifetime)
                  </span>
                )
              ) : isTrialActive && trialEndMs ? (
                <span className="font-bold text-sky-300">
                  {formatDate(trialEndMs)}
                </span>
              ) : expiresAtMs ? (
                <span className="font-semibold text-rose-300">
                  Ended {formatDate(expiresAtMs)}
                </span>
              ) : (
                <span className="font-semibold text-slate-400">Not active</span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {(!hasActiveSubscription || Boolean(expiresAtMs)) && onOpenUpgradeModal && (
              <Button
                onClick={() => {
                  setShowProModal(false);
                  onOpenUpgradeModal();
                }}
                className="w-full h-11 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl"
              >
                {hasActiveSubscription ? 'Extend / Upgrade to Lifetime' : 'Upgrade to RootPrep Pro'}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setShowProModal(false)}
              className="w-full h-10 border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs rounded-xl"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
