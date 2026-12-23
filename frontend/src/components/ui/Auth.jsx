"use client";
import { useState } from "react";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { api } from "@/lib/api";
export default function Auth({ kind }) {
  const { t } = useSite(),
    register = kind === "register",
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      const user = await api(kind, "POST", new FormData(e.currentTarget));
      const hotel = new URLSearchParams(location.search).get("hotel");
      location.assign(
        hotel
          ? "/hotels/" + encodeURIComponent(hotel)
          : user.role === "admin"
            ? "/admin"
            : "/bookings",
      );
    } catch (err) {
      fail(err.message);
      wait(false);
    }
  }
  return (
    <main className="container page">
      <form className="panel" onSubmit={submit}>
        <h1>{t(kind)}</h1>
        {(register
          ? ["name", "phone", "email", "password", "password_confirmation"]
          : ["email", "password"]
        ).map((k) => (
          <label key={k}>
            {t(k)}
            <input
              name={k}
              type={
                k.startsWith("password")
                  ? "password"
                  : k === "email"
                    ? "email"
                    : k === "phone"
                      ? "tel"
                      : "text"
              }
              required={k !== "phone"}
              autoComplete={
                k.startsWith("password")
                  ? register
                    ? "new-password"
                    : "current-password"
                  : undefined
              }
            />
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{t(kind)}</button>{" "}
        <Link href={register ? "/login" : "/register"}>
          {t(register ? "login" : "register")}
        </Link>
      </form>
    </main>
  );
}
