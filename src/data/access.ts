/**
 * The shape of an answer from `GET /api/auth/entitlements`, and the two pure
 * helpers that read it.
 *
 * Kept out of the React context on purpose: these are values and functions,
 * not components, and mixing them into a file that exports a provider breaks
 * fast refresh.
 *
 * ⚠️ Nothing here *decides* anything. The rules about trials, locked modules
 * and the free coaching call live in `backend/app/services/access.py` and the
 * API enforces them. This file only reads the verdict.
 */

export type AccessSource = 'amazon' | 'bod' | 'trial';

export interface Entitlements {
  hasBook: boolean;
  accessSource: AccessSource;
  isActive: boolean;
  /** Highest module index the reader may open. `null` means no limit. */
  maxModuleIdx: number | null;
  exercisesLocked: boolean;
  trialEndsAt: string | null;
  trialDaysLeft: number | null;
  trialExpired: boolean;
  canBookFreeSession: boolean;
  /** A BoD reader still waiting for the coach to check their order number. */
  awaitingActivation: boolean;
}

/**
 * True when the reader may open this module.
 *
 * Mirrors `may_open_module` on the server. While entitlements are unknown we
 * answer yes — the API is the one that refuses, and a false "locked" would
 * hide paid-for content from someone who owns it.
 */
export const mayOpenModule = (ent: Entitlements | null, moduleIdx: number): boolean => {
  if (!ent || ent.maxModuleIdx === null) return true;
  return moduleIdx <= ent.maxModuleIdx;
};

/** One sentence describing where this reader stands. */
export const accessSummary = (ent: Entitlements): string => {
  if (ent.awaitingActivation) return "We're checking your BoD order number";
  if (ent.hasBook) return 'Full access';
  if (ent.trialExpired) return 'Your free trial has ended';
  if (ent.trialDaysLeft === null) return 'Free trial';
  if (ent.trialDaysLeft === 0) return 'Last day of your free trial';
  if (ent.trialDaysLeft === 1) return '1 day left in your free trial';
  return `${ent.trialDaysLeft} days left in your free trial`;
};
