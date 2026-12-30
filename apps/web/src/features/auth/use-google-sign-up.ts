"use client";

import { useSyncExternalStore } from "react";
import { readGoogleSignUp, subscribeGoogleSignUp, type GoogleSignUp } from "./google-sign-in";

/**
 * The Google account this page's form is signing up with, if the person just came back from Google. Null while the page
 * is first drawn: a form that fills its fields from it must be remounted when it appears (with a `key`).
 */
export function useGoogleSignUp(): GoogleSignUp | null {
  return useSyncExternalStore(subscribeGoogleSignUp, readGoogleSignUp, () => null);
}
