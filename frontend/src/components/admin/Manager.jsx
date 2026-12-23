"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { api, image } from "@/lib/api";
import Bookings from "@/components/booking/Bookings";
const names = "name_km name_en",
  base = "slug " + names + " description_km description_en image";
const fields = {
  "hero-slides":
    "province_id title_km title_en text_km text_en link image sort_order is_active",
  provinces: base,
  places: "province_id " + base + " is_popular rating",
  hotels: "province_id " + base + " discount_percent is_active",
  "hotel-images": "hotel_id path sort_order",
  rooms: "hotel_id " + names + " price_usd quantity max_guests is_active",
  faqs: "question_km question_en answer_km answer_en sort_order",
  partners: "name image sort_order",
  "site-contents": "key value_km value_en image",
};
const keys = ["dashboard", "bookings", "messages", ...Object.keys(fields)];
export default function Manager({ kind = "dashboard" }) {
  const { user, t } = useSite(),
    router = useRouter();
  useEffect(() => {
    if (user?.role !== "admin") router.replace(user ? "/" : "/login");
  }, [user, router]);
  if (user?.role !== "admin") return null;
  return (
    <main className="container page">
      <nav className="tabs">
        {keys.map((k) => (
          <Link
            key={k}
            aria-current={kind === k ? "page" : undefined}
            href={k === "dashboard" ? "/admin" : "/admin/" + k}
          >
            {t(k)}
          </Link>
        ))}
      </nav>
      {kind === "bookings" ? (
        <Bookings admin />
      ) : (
        <Editor kind={kind} key={kind} />
      )}
    </main>
  );
}
function Editor({ kind }) {
  const { t, field, refresh } = useSite(),
    [rows, set] = useState(null),
    [options, optionsSet] = useState([]),
    [edit, select] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [message, show] = useState("");
  const [query, search] = useState("");
  const inbox = kind === "messages";
  const path = "admin/" + kind,
    cols = fields[kind]?.split(" ") || [],
    parent = cols.includes("hotel_id")
      ? "hotels"
      : cols.includes("province_id")
        ? "provinces"
        : null;
  useEffect(() => {
    let live = true;
    Promise.all([api(path), parent ? api("admin/" + parent) : []])
      .then(([items, opts]) => {
        if (live) {
          set(items);
          optionsSet(opts);
        }
      })
      .catch((e) => fail(e.message));
    return () => {
      live = false;
    };
  }, [path, parent]);
  function open(row) {
    select(row);
    fail("");
    show("");
    window.scrollTo(0, 0);
  }
  async function save(row, form) {
    if (!form && !confirm(t("confirm"))) return;
    wait(true);
    fail("");
    show("");
    if (form)
      for (const key of ["image", "path"]) {
        if (!form.get(key)?.name) form.delete(key);
      }
    try {
      const result = await api(
        path + (row.id ? "/" + row.id : ""),
        !form ? "DELETE" : row.id ? "PATCH" : "POST",
        form,
      );
      set(await api(path));
      select(null);
      search("");
      show(t(result?.deactivated ? "disabled" : "saved"));
      refresh();
      window.scrollTo(0, 0);
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  function input(k) {
    const common = {
      name: k,
      defaultValue:
        edit[k] ??
        (["discount_percent", "sort_order", "rating"].includes(k) ? 0 : ""),
    };
    if (k.endsWith("_id"))
      return (
        <select {...common}>
          <option value="">—</option>
          {options.map((x) => (
            <option key={x.id} value={x.id}>
              {field(x)} ({x.slug})
            </option>
          ))}
        </select>
      );
    if (["path", "image"].includes(k))
      return (
        <input name={k} type="file" accept="image/jpeg,image/png,image/webp" />
      );
    if (k.startsWith("is_"))
      return (
        <select name={k} defaultValue={Number(edit[k] ?? k === "is_active")}>
          <option value="1">{t("yes")}</option>
          <option value="0">{t("no")}</option>
        </select>
      );
    if (/^(description|text|question|answer|value)_/.test(k))
      return <textarea {...common} />;
    if (
      [
        "quantity",
        "max_guests",
        "discount_percent",
        "rating",
        "sort_order",
        "price_usd",
      ].includes(k)
    )
      return (
        <input
          {...common}
          type="number"
          min="0"
          step={["rating", "price_usd"].includes(k) ? ".01" : "1"}
        />
      );
    return <input {...common} />;
  }
  const filtered = Array.isArray(rows)
    ? rows.filter((row) =>
        [
          ...Object.values(row),
          field(options.find((x) => x.id === row.hotel_id)),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      )
    : [];
  return (
    <>
      <h1>{t(kind)}</h1>
      {error && <p role="alert">{error}</p>}
      <p role="status">{message}</p>
      {!rows ? (
        !error && t("loading")
      ) : kind === "dashboard" ? (
        <div className="grid">
          {Object.entries(rows).map(([k, v]) => (
            <Link key={k} className="record" href={"/admin/" + k}>
              {t(k)} · {v}
            </Link>
          ))}
        </div>
      ) : (
        <>
          {edit ? (
            <form
              className="panel"
              key={edit.id || "new"}
              onSubmit={(e) => {
                e.preventDefault();
                save(edit, new FormData(e.currentTarget));
              }}
            >
              {kind === "site-contents" && <p>{t("imageHint")}</p>}
              {cols.map((k) => (
                <label key={k}>
                  {t(k.replace(/_(km|en)$/, ""))}{" "}
                  {k.endsWith("_km") ? "ខ្មែរ" : k.endsWith("_en") ? "EN" : ""}
                  {input(k)}
                </label>
              ))}
              <button disabled={busy}>{t("save")}</button>
              <button type="button" onClick={() => open(null)}>
                {t("cancel")}
              </button>
            </form>
          ) : (
            !inbox && <button onClick={() => open({})}>+ {t("create")}</button>
          )}
          <label>
            {t("search")}
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {!filtered.length && <p>{t("empty")}</p>}
          {filtered.map((row) => (
            <div className="record row" key={row.id}>
              {(row.image || row.path) && (
                <img alt="" src={image(row.image || row.path)} />
              )}
              <div>
                {row.key ||
                  field(row) ||
                  field(row, "question") ||
                  field(row, "title") ||
                  row.name ||
                  row.path}{" "}
                {row.slug}{" "}
                {row.hotel_id &&
                  field(options.find((x) => x.id === row.hotel_id))}{" "}
                {row.price_usd && " $" + row.price_usd}{" "}
                {row.is_active === false && t("inactive")}
              </div>
              {inbox ? (
                <div>
                  {row.email} · {row.phone}
                  <p>{row.message}</p>
                  {row.created_at}
                </div>
              ) : (
                <button onClick={() => open(row)}>{t("edit")}</button>
              )}
              <button disabled={busy} onClick={() => save(row)}>
                {t("delete")}
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
