"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useSite } from "@/i18n/LanguageProvider";
import { rate } from "@/components/ui/Cards";
export default function Reservation({ hotel }) {
  const { user, field, t } = useSite(),
    [roomId, choose] = useState(hotel.rooms[0]?.id),
    [arrival, setArrival] = useState(""),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(false),
    [booking, done] = useState(null);
  const room = hotel.rooms.find((r) => r.id === roomId) || hotel.rooms[0];
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    fail("");
    try {
      done(await api("bookings", "POST", new FormData(e.currentTarget)));
    } catch (err) {
      fail(err.status === 409 ? t("sold") : err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!room) return <p>{t("empty")}</p>;
  if (booking)
    return (
      <div className="panel" role="status">
        {t("booked")} <b>{booking.code}</b> ${booking.total_usd} · {t("pay")}{" "}
        <Link href="/bookings">{t("mine")}</Link>
      </div>
    );
  return (
    <form className="panel" onSubmit={submit}>
      <h2>{t("book")}</h2>
      <label>
        {t("rooms")}
        <select
          name="room_id"
          value={room.id}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {hotel.rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {field(r)} · ${rate(hotel, r)} / {t("night")} · {t("max_guests")}{" "}
              {r.max_guests}
            </option>
          ))}
        </select>
      </label>
      <div className="filters">
        <label>
          {t("check_in")}
          <input
            required
            type="date"
            name="check_in"
            min={new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)}
            onChange={(e) => setArrival(e.target.value)}
          />
        </label>
        <label>
          {t("check_out")}
          <input
            required
            type="date"
            name="check_out"
            min={
              arrival
                ? new Date(Date.parse(arrival) + 86400000)
                    .toISOString()
                    .slice(0, 10)
                : undefined
            }
          />
        </label>
        <label>
          {t("guests")}
          <input
            required
            type="number"
            name="guests"
            min="1"
            max={room.max_guests}
            defaultValue="1"
          />
        </label>
      </div>
      <label>
        {t("note")}
        <textarea name="note" />
      </label>
      <p>{t("pay")}</p>
      {error && <p role="alert">{error}</p>}
      {user ? (
        <button disabled={busy}>{t(busy ? "loading" : "book")}</button>
      ) : (
        <Link className="action" href={"/login?hotel=" + hotel.slug}>
          {t("login")}
        </Link>
      )}
    </form>
  );
}
