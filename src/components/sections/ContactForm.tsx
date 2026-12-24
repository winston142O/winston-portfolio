"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  sendContactMessage,
  type ContactFormState,
} from "@/app/actions/contact";

const initialState: ContactFormState = { status: "idle" };

export function ContactForm() {
  const t = useTranslations("Contact");
  const [state, formAction, pending] = useActionState(
    sendContactMessage,
    initialState,
  );

  if (state.status === "success") {
    return (
      <p className="tagline self-start border-2 border-ink bg-card px-6 py-5 text-2xl">
        {t("form_success")}
      </p>
    );
  }

  return (
    <form action={formAction} className="w-full max-w-xl">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-widest">{t("form_name")}</span>
          <input
            type="text"
            name="name"
            required
            minLength={2}
            maxLength={200}
            className="border-2 border-ink bg-card px-4 py-3 font-medium outline-none focus:border-signal"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-widest">{t("form_email")}</span>
          <input
            type="email"
            name="email"
            required
            className="border-2 border-ink bg-card px-4 py-3 font-medium outline-none focus:border-signal"
          />
        </label>
      </div>
      <label className="mt-4 flex flex-col gap-1.5">
        <span className="text-xs font-extrabold uppercase tracking-widest">{t("form_message")}</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          className="border-2 border-ink bg-card px-4 py-3 font-medium outline-none focus:border-signal"
        />
      </label>
      {state.status === "error" && (
        <p className="mt-3 text-sm font-bold text-signal">
          {state.error === "invalid" ? t("form_invalid") : t("form_error")}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="offset mt-6 w-full border-2 border-ink bg-ink px-8 py-3.5 font-bold text-paper disabled:opacity-60 sm:w-auto"
      >
        {pending ? t("form_sending") : t("form_send")}
      </button>
    </form>
  );
}
