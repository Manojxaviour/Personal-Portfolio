"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const step = state?.step ?? "send";

  return (
    <form action={action} className="flex flex-col gap-4">
      {step === "verify" && (
        <label className="flex flex-col gap-2 font-semibold">
          Code from the email
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={7}
            required
            autoFocus
            placeholder="123456"
            className="rounded-2xl border-2 border-ink/15 px-5 py-4 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:border-ink"
          />
        </label>
      )}

      {state?.error && (
        <p role="alert" className="rounded-2xl bg-tomato/10 px-4 py-3 text-sm font-semibold text-tomato">
          {state.error}
        </p>
      )}
      {state?.message && !state.error && <p className="rounded-2xl bg-mint/15 px-4 py-3 text-sm font-semibold">{state.message}</p>}

      {step === "verify" ? (
        <>
          <button
            name="intent"
            value="verify"
            disabled={pending}
            className="rounded-full bg-ink px-6 py-4 font-bold text-white transition hover:bg-violet disabled:opacity-60"
          >
            {pending ? "Checking…" : "Sign in"}
          </button>
          <button name="intent" value="send" formNoValidate disabled={pending} className="text-sm font-semibold text-muted underline">
            Send a new code
          </button>
        </>
      ) : (
        <button
          name="intent"
          value="send"
          disabled={pending}
          className="rounded-full bg-ink px-6 py-4 font-bold text-white transition hover:bg-violet disabled:opacity-60"
        >
          {pending ? "Sending…" : "Email me a code"}
        </button>
      )}
    </form>
  );
}
