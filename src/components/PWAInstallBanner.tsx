/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Download, PlusSquare, Share2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const DISMISSED_AT_KEY = 'bouayad_install_banner_dismissed_at';
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 1400;

function isPhone(): boolean {
  if (typeof window === 'undefined') return false;
  const userAgent = window.navigator.userAgent.toLowerCase();
  const mobileUserAgent = /android|iphone|ipod|mobile/.test(userAgent);
  return mobileUserAgent || window.matchMedia('(max-width: 767px)').matches;
}

function wasRecentlyDismissed(): boolean {
  try {
    const dismissedAt = Number(localStorage.getItem(DISMISSED_AT_KEY));
    return Number.isFinite(dismissedAt) && Date.now() - dismissedAt < SNOOZE_MS;
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()));
  } catch {
    // Storage can be unavailable in some private browsing modes.
  }
}

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isVisible, setIsVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (isInstalled || !isPhone() || wasRecentlyDismissed()) {
      setIsVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      if (isPhone() && !wasRecentlyDismissed()) {
        setIsVisible(true);
      }
    }, SHOW_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isInstalled]);

  useEffect(() => {
    if (isIOS) setShowInstructions(true);
  }, [isIOS]);

  useEffect(() => {
    const handleResize = () => {
      if (!isPhone()) setIsVisible(false);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  if (!isVisible || isInstalled) return null;

  const dismiss = () => {
    rememberDismissal();
    setIsVisible(false);
  };

  const handleInstall = async () => {
    if (!isInstallable) {
      setShowInstructions(true);
      return;
    }

    setIsInstalling(true);
    const outcome = await install();
    setIsInstalling(false);

    if (outcome === 'accepted') {
      setIsVisible(false);
      return;
    }

    if (outcome === 'dismissed') {
      // Do not immediately ask again after the native prompt is refused.
      dismiss();
      return;
    }

    setShowInstructions(true);
  };

  return (
    <section
      role="region"
      aria-label="Installer sur téléphone"
      aria-live="polite"
      data-testid="pwa-install-banner"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto max-w-md animate-installBanner rounded-2xl border border-[#c29b57]/60 bg-[#fdfbf7]/97 p-3.5 text-[#2c2b29] shadow-2xl backdrop-blur-md dark:bg-[#1c1916]/97 dark:text-stone-100 sm:inset-x-4"
    >
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-2 top-2 rounded-full p-1.5 text-stone-500 transition-colors hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-[#2d2822] dark:hover:text-white"
        aria-label="Fermer la notification d’installation"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-7">
        <img
          src="/pwa-192x192.png"
          alt=""
          width="48"
          height="48"
          className="h-12 w-12 shrink-0 rounded-xl border border-[#cbb794] object-cover shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-[15px] font-bold leading-tight">
            <Smartphone className="h-4 w-4 shrink-0 text-[#9c793b] dark:text-[#f3d692]" />
            Installer sur téléphone
          </h2>
          <p className="mt-0.5 font-amiri text-[15px] font-bold leading-tight text-[#7c5f2c] dark:text-[#f3d692]" dir="rtl" lang="ar">
            ثبّت اليومية على هاتفك
          </p>
          <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
            Accès rapide depuis l’écran d’accueil, même hors ligne.
            <span className="font-amiri" dir="rtl" lang="ar"> وصول سريع من الشاشة الرئيسية، حتى بدون اتصال.</span>
          </p>
        </div>
      </div>

      {showInstructions && (
        <div className="mt-3 rounded-xl bg-[#faf7f0] p-3 text-xs leading-relaxed text-stone-700 dark:bg-[#25201b] dark:text-stone-200">
          {isIOS ? (
            <ol className="space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2c2b29] text-[11px] font-bold text-[#f3d692]">1</span>
                <span>
                  Touchez <Share2 className="mx-0.5 inline h-3.5 w-3.5 text-blue-600 dark:text-blue-400" /> <strong>Partager</strong> dans Safari.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2c2b29] text-[11px] font-bold text-[#f3d692]">2</span>
                <span>
                  Choisissez <PlusSquare className="mx-0.5 inline h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> <strong>Sur l’écran d’accueil</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2c2b29] text-[11px] font-bold text-[#f3d692]">3</span>
                <span>Touchez <strong>Ajouter</strong>.</span>
              </li>
            </ol>
          ) : (
            <p>
              Ouvrez le menu <strong>⋮</strong> du navigateur, puis choisissez{' '}
              <strong>Installer l’application</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.
              <span className="mt-1 block font-amiri" dir="rtl" lang="ar">
                افتح قائمة المتصفح ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
              </span>
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        {!isIOS && (
          <button
            type="button"
            onClick={handleInstall}
            disabled={isInstalling}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2c2b29] px-4 py-2.5 text-sm font-bold text-[#f3d692] shadow-sm transition-colors hover:bg-[#1d1c1a] disabled:cursor-wait disabled:opacity-70"
          >
            <Download className="h-4 w-4" />
            {isInstalling ? 'Installation…' : 'Installer'}
            <span className="font-amiri" lang="ar">تثبيت</span>
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          className={`${isIOS ? 'flex-1' : ''} rounded-xl border border-[#cbb794] bg-white/70 px-4 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-[#f1e7d5] dark:border-[#4a3f31] dark:bg-[#25201b] dark:text-stone-200 dark:hover:bg-[#2d2822]`}
        >
          Plus tard · <span className="font-amiri" lang="ar">لاحقاً</span>
        </button>
      </div>
    </section>
  );
};
