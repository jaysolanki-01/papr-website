export type WorkspaceRow = {
  trial_eligible: boolean;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  subscription_status: "none" | "active" | "past_due" | "cancelled";
};

export type AccessState =
  | { kind: "trial"; endsAt: Date; daysRemaining: number }
  | { kind: "expired"; endedAt: Date }
  | { kind: "not_eligible" }
  | { kind: "subscribed" };

const DAY = 86_400_000;

/**
 * The single place that decides what a workspace may do.
 * Trial dates are written only by the database trigger after email verification, never by the client.
 */
export function accessState(w: WorkspaceRow, now: Date = new Date()): AccessState {
  if (w.subscription_status === "active") return { kind: "subscribed" };
  if (!w.trial_eligible || !w.trial_ends_at) return { kind: "not_eligible" };
  const ends = new Date(w.trial_ends_at);
  if (ends.getTime() > now.getTime()) return { kind: "trial", endsAt: ends, daysRemaining: Math.ceil((ends.getTime() - now.getTime()) / DAY) };
  return { kind: "expired", endedAt: ends };
}

/** Paid functionality is available during a trial or with an active subscription. Data is never deleted either way. */
export const canUsePaidFeatures = (s: AccessState) => s.kind === "trial" || s.kind === "subscribed";
