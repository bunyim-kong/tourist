"use client";
import Icon from "@/components/ui/Icon";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useSite } from "@/i18n/LanguageProvider";
import Link from "next/link";
export default function Bookings({ admin = false }) {
  const { t, user, field } = useSite(),
    [rows, set] = useState(null),
    [status, filter] = useState(""),
    [error, fail] = useState(""),
    [message, show] = useState("");
  const path = admin ? "admin/bookings" : "bookings";
  useEffect(() => {
    let live = true;
    if (user)
      api(path)
        .then((r) => {
          if (live) set(r);
        })
        .catch((e) => fail(e.message));
    return () => {
      live = false;
    };
  }, [path, user]);
  async function update(row, values) {
    if (values.status === "cancelled" && !confirm(t("cancelConfirm"))) return;
    fail("");
    show("");
    try {
      const updated = await api(
        path + "/" + row.id + (admin ? "" : "/cancel"),
        "PATCH",
        values,
      );
      set((old) => old.map((x) => (x.id === row.id ? updated : x)));
      show(t("saved"));
    } catch (e) {
      fail(e.message);
    }
  }
  if (!user)
    return (
      <main className="container notice">
        <Link href="/login">{t("login")}</Link>
      </main>
    );
  const list = rows?.filter((x) => !status || status === x.status);
  return (
    <div className={admin ? "" : "container page"}>
      <h2>{t(admin ? "bookings" : "mine")}</h2>
      {admin && (
        <select
          aria-label={t("bookings")}
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">{t("all")}</option>
          {["booked", "checked_in", "completed", "cancelled"].map((k) => (
            <option key={k} value={k}>
              {t(k)}
            </option>
          ))}
        </select>
      )}
      {error && <p role="alert">{error}</p>}
      <p role="status">{message}</p>
      {!list && !error
        ? t("loading")
        : list?.length === 0
          ? t("empty")
          : list?.map((x) => (
              <article className="record" key={x.id}>
                <h3>
                  {x.code} · {field(x.room.hotel)} · {field(x.room)}
                </h3>
                {admin && (
                  <p>
                    {x.user.name} · {x.user.email} · {x.user.phone}
                  </p>
                )}
                <p>
                  {x.check_in} <Icon name="arrow" /> {x.check_out} ·{" "}
                  {t("guests")} {x.guests} · ${x.total_usd} · {t(x.status)} ·{" "}
                  {t(x.payment_status)} · {t("pay")}
                </p>
                <p>{x.note}</p>
                {x.status === "booked" && (
                  <button onClick={() => update(x, { status: "cancelled" })}>
                    {t("cancel")}
                  </button>
                )}
                {admin && x.status === "booked" && (
                  <button onClick={() => update(x, { status: "checked_in" })}>
                    {t("check_in")}
                  </button>
                )}
                {admin && x.status === "checked_in" && (
                  <button onClick={() => update(x, { status: "completed" })}>
                    {t("completed")}
                  </button>
                )}
                {admin &&
                  x.status !== "cancelled" &&
                  x.payment_status === "unpaid" && (
                    <button
                      onClick={() => update(x, { payment_status: "paid" })}
                    >
                      {t("paid")}
                    </button>
                  )}
              </article>
            ))}
    </div>
  );
}
