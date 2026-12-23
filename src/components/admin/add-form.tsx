"use client";

import { useActionState } from "react";
import type { SimpleResult } from "@/lib/admin/actions-misc";
import { Label, Notice, SubmitButton, inputCls } from "./ui";

export function AddForm({ action, withBio = false, label }: { action: (s: SimpleResult, fd: FormData) => Promise<SimpleResult>; withBio?: boolean; label: string }) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className="mt-4 space-y-3">
      <div>
        <Label htmlFor={`${label}-name`}>{label} name</Label>
        <input id={`${label}-name`} name="name" required className={inputCls} />
      </div>
      {withBio && (
        <div>
          <Label htmlFor={`${label}-bio`}>Short bio (optional)</Label>
          <textarea id={`${label}-bio`} name="bio" rows={2} className={inputCls} />
        </div>
      )}
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <SubmitButton pendingText="Adding…">Add {label.toLowerCase()}</SubmitButton>
    </form>
  );
}
