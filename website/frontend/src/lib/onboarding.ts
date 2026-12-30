"use client";

import { getEffectiveClientId } from "./auth-client";

export function getOnboardingDoneKey(): string {
  return `zaads_onboarding_done_v1_${getEffectiveClientId()}`;
}

export function isOnboardingDone(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(getOnboardingDoneKey()) === "1";
}

export function markOnboardingDone(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(getOnboardingDoneKey(), "1");
}
