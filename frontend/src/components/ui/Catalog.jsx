"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/i18n/LanguageProvider";
import Cards from "./Cards";

const categories = {
  popular: "map",
  places: "compass",
  provinces: "pin",
  hotels: "bed",
};

function revealActiveLink(link) {
  const nav = link.parentElement;
  const observer = new ResizeObserver(() => {
    const active = link.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    if (active.left < bounds.left) nav.scrollLeft += active.left - bounds.left;
    else if (active.right > bounds.right) nav.scrollLeft += active.right - bounds.right;
  });
  observer.observe(nav);
  return () => observer.disconnect();
}

export default function Catalog({ kind }) {
  const { t, data } = useSite();
  const [query, setQuery] = useState("");
  const type = kind === "popular" ? "places" : kind;
  const searchLabel = t("search_" + type);
  const term = query.trim().toLowerCase();
  const items = data[type].filter((item) => {
    if (kind === "popular" && !item.is_popular) return false;
    if (!term) return true;
    return [item.name_km, item.name_en].some((name) =>
      name?.toLowerCase().includes(term),
    );
  });

  return (
    <main className="catalog">
      <div className="container">
        <h1>{t(kind)}</h1>
        <div className="catalog-bar">
          <nav className="popular-links" aria-label={t("categories")}>
            {Object.entries(categories).map(([key, icon]) => (
              <Link
                key={key}
                href={"/" + key}
                aria-current={kind === key ? "page" : undefined}
                ref={kind === key ? revealActiveLink : undefined}
              >
                <Icon name={icon} />
                {t(key)}
              </Link>
            ))}
          </nav>
          <form
            className="catalog-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              event.currentTarget.elements.query.focus();
            }}
          >
            <input
              type="search"
              name="query"
              aria-label={searchLabel}
              placeholder={searchLabel + "..."}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" aria-label={t("search")}>
              <Icon name="search" />
            </button>
          </form>
        </div>
        {term && !items.length ? (
          <p role="status">{t("noResults")}</p>
        ) : (
          <Cards type={type} items={items} />
        )}
      </div>
    </main>
  );
}
