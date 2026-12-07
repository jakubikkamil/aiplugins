"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { addEntry, type FormState } from "./actions";

const inputClass = "mt-1 block w-full rounded-md border border-gray-300 px-3 py-2";

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} className="mt-1 text-sm text-danger">
      {messages[0]}
    </p>
  );
}

export function AddEntryForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(addEntry, {});
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-4 sm:items-end">
      <div>
        {/* Every input has a visible label tied to it (accessibility). */}
        <label htmlFor="day" className="text-sm font-medium">
          Day
        </label>
        <input id="day" name="day" type="date" required className={inputClass} aria-describedby="day-error" />
        <FieldError id="day-error" messages={state.errors?.day} />
      </div>
      <div>
        <label htmlFor="minutes" className="text-sm font-medium">
          Minutes worked
        </label>
        <input id="minutes" name="minutes" type="number" min={1} max={1440} required className={inputClass} aria-describedby="minutes-error" />
        <FieldError id="minutes-error" messages={state.errors?.minutes} />
      </div>
      <div>
        <label htmlFor="note" className="text-sm font-medium">
          Note (optional)
        </label>
        <input id="note" name="note" maxLength={500} className={inputClass} aria-describedby="note-error" />
        <FieldError id="note-error" messages={state.errors?.note} />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Add"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm sm:col-span-4">
        {state.message}
      </p>
    </form>
  );
}
