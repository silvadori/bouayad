/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useSyncExternalStore } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type PWAInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

interface PWAInstallState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIOS: boolean;
}

type WindowWithInstallPrompt = Window & {
  __bouayadDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
};

const listeners = new Set<() => void>();

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const userAgent = window.navigator.userAgent.toLowerCase();
  const isAppleMobile = /iphone|ipad|ipod/.test(userAgent);
  // iPadOS can identify itself as macOS while still exposing touch points.
  const isIPadOS =
    window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

const initiallyStandalone = detectStandalone();

let state: PWAInstallState = {
  deferredPrompt:
    initiallyStandalone || typeof window === 'undefined'
      ? null
      : ((window as WindowWithInstallPrompt).__bouayadDeferredInstallPrompt ?? null),
  isInstalled: initiallyStandalone,
  isIOS: detectIOS(),
};

function emitChange() {
  listeners.forEach((listener) => listener());
}

function updateState(partial: Partial<PWAInstallState>) {
  state = { ...state, ...partial };
  emitChange();
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    const promptEvent = event as BeforeInstallPromptEvent;
    const standalone = detectStandalone();
    (window as WindowWithInstallPrompt).__bouayadDeferredInstallPrompt = standalone
      ? null
      : promptEvent;
    updateState({
      deferredPrompt: standalone ? null : promptEvent,
      isInstalled: standalone,
    });
  });

  window.addEventListener('appinstalled', () => {
    (window as WindowWithInstallPrompt).__bouayadDeferredInstallPrompt = null;
    updateState({ deferredPrompt: null, isInstalled: true });
  });

  const standaloneQuery = window.matchMedia('(display-mode: standalone)');
  const handleStandaloneChange = () => {
    updateState({ isInstalled: detectStandalone() });
  };

  if (typeof standaloneQuery.addEventListener === 'function') {
    standaloneQuery.addEventListener('change', handleStandaloneChange);
  } else if (typeof standaloneQuery.addListener === 'function') {
    standaloneQuery.addListener(handleStandaloneChange);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

export function usePWAInstall() {
  const { deferredPrompt, isInstalled, isIOS } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getSnapshot,
  );

  const install = async (): Promise<PWAInstallOutcome> => {
    const promptEvent =
      state.deferredPrompt ??
      (typeof window === 'undefined'
        ? null
        : ((window as WindowWithInstallPrompt).__bouayadDeferredInstallPrompt ?? null));

    if (!promptEvent) return 'unavailable';

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;

      if (typeof window !== 'undefined') {
        (window as WindowWithInstallPrompt).__bouayadDeferredInstallPrompt = null;
      }

      // A BeforeInstallPromptEvent can only be used once, whether the user
      // accepts or dismisses it. Chrome may provide a new one later.
      updateState({
        deferredPrompt: null,
        isInstalled: outcome === 'accepted' ? true : state.isInstalled,
      });

      return outcome;
    } catch {
      if (typeof window !== 'undefined') {
        (window as WindowWithInstallPrompt).__bouayadDeferredInstallPrompt = null;
      }
      updateState({ deferredPrompt: null });
      return 'unavailable';
    }
  };

  return {
    isInstallable: !!deferredPrompt && !isInstalled,
    isInstalled,
    isIOS,
    install,
  };
}
