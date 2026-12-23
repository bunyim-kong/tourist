"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/i18n/LanguageProvider";
import Cards, { rate } from "./Cards";
export default function Catalog({ kind }) {
  const { t, data, field } = useSite();
  const [province, choose] = useState(""),
    [min, low] = useState(""),
    [max, high] = useState("");
  const type = kind === "popular" ? "places" : kind;
  const items = data[type].filter(
    (x) =>
      (kind !== "popular" || x.is_popular) &&
      (!province || x.province_id === Number(province)) &&
      ((!min && !max) ||
        x.rooms.some(
          (r) =>
            rate(x, r) >= Number(min) && (!max || rate(x, r) <= Number(max)),
        )),
  );
  return (
    <main className="catalog">
      <div className="container">
        <h1>{t(kind)}</h1>
        <div className="popular-links">
          {Object.entries({
            popular: "map",
            places: "compass",
            provinces: "pin",
            hotels: "bed",
          }).map(([k, icon]) => (
            <Link key={k} href={"/" + k}>
              <Icon name={icon} />
              {t(k)}
            </Link>
          ))}
        </div>
        {type !== "provinces" && (
          <div className="filters">
            <label>
              {t("province_id")}
              <select value={province} onChange={(e) => choose(e.target.value)}>
                <option value="">{t("all")}</option>
                {data.provinces.map((p) => (
                  <option value={p.id} key={p.id}>
                    {field(p)}
                  </option>
                ))}
              </select>
            </label>
            {type === "hotels" && (
              <>
                <label>
                  {t("min")}
                  <input
                    type="number"
                    min="0"
                    value={min}
                    onChange={(e) => low(e.target.value)}
                  />
                </label>
                <label>
                  {t("max")}
                  <input
                    type="number"
                    min="0"
                    value={max}
                    onChange={(e) => high(e.target.value)}
                  />
                </label>
              </>
            )}
          </div>
        )}
        <Cards type={type} items={items} />
      </div>
    </main>
  );
}
