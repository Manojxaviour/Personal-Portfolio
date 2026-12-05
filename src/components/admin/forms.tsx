"use client";

import { useActionState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { FormState } from "@/app/admin/actions";
import type { Field } from "@/lib/resources";
import { FieldInput } from "./field-input";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

function SaveBar({ pending, state, label = "Save" }: { pending: boolean; state: FormState; label?: string }) {
  return (
    <div className="sticky bottom-4 z-10 mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-ink/10 bg-white/90 p-3 shadow-lg backdrop-blur">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl bg-violet px-6 py-3 font-bold text-white transition hover:bg-ink disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Saving…" : label}
      </button>
      {state?.error && <p className="font-semibold text-tomato">{state.error}</p>}
      {state?.ok && (
        <p className="inline-flex items-center gap-2 font-semibold">
          <Check className="size-5 rounded-full bg-mint p-0.5" /> {state.ok}
        </p>
      )}
    </div>
  );
}

export function ResourceForm({
  action,
  fields,
  values,
  categories,
}: {
  action: Action;
  fields: Field[];
  values: Record<string, unknown>;
  categories: { id: number; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction}>
      <div className="flex flex-col gap-6 rounded-3xl border border-ink/10 bg-white p-6 sm:p-8">
        {fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} values={values} categories={categories} />
        ))}
      </div>
      <SaveBar pending={pending} state={state} />
    </form>
  );
}

export function SettingsForm({
  action,
  groups,
  values,
}: {
  action: Action;
  groups: { title: string; description?: string; fields: Field[] }[];
  values: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="flex flex-col gap-6">
      {groups.map((g) => (
        <fieldset key={g.title} className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8">
          <legend className="sr-only">{g.title}</legend>
          <h2 className="font-wide mb-1 text-xl font-black uppercase">{g.title}</h2>
          {g.description && <p className="mb-5 text-sm text-muted">{g.description}</p>}
          <div className="mt-4 flex flex-col gap-6">
            {g.fields.map((f) => (
              <FieldInput key={f.name} field={f} value={values[f.name]} values={values} />
            ))}
          </div>
        </fieldset>
      ))}
      <SaveBar pending={pending} state={state} label="Save settings" />
    </form>
  );
}
