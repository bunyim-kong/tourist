"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/i18n/LanguageProvider";
import { api, image } from "@/lib/api";

export default function Navbar() {
  const { user, lang, t, toggle, field, data, site } = useSite();
  const [provincesOpen, setProvincesOpen] = useState(false);
  const [open, setOpen] = useState(false),
    [error, setError] = useState("");
  function close(e) {
    if (!e.target.closest("a")) return;
    setOpen(false);
    setProvincesOpen(false);
    e.currentTarget
      .querySelectorAll("details")
      .forEach((el) => (el.open = false));
  }
  function blur(e) {
    if (!e.currentTarget.contains(e.relatedTarget))
      e.currentTarget.open = false;
  }
  return (
    <header className="head" onClick={close}>
      <nav className="navbar container">
        <div className="logo">
          <Link href="/">
            {site("logo") ? (
              <img src={image(site("logo"))} alt={t("home")} />
            ) : (
              t("home")
            )}
          </Link>
        </div>
        <button
          className="hamburger"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {t("menu")} <Icon name="menu" />
        </button>
        <div className={"menu " + (open ? "open" : "")}>
          <ul>
            <li>
              <Link href="/#homepage">{t("home")}</Link>
            </li>
            <li
              className="dropdown"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setProvincesOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.querySelector("button").focus();
                  setProvincesOpen(false);
                }
              }}
              onMouseLeave={() => setProvincesOpen(false)}
            >
              <button
                type="button"
                aria-expanded={provincesOpen}
                aria-controls="province-options"
                onClick={() => setProvincesOpen(!provincesOpen)}
              >
                {t("provinces")} <Icon name="down" />
              </button>
              <div id="province-options" className="dropdown-content">
                <ul className="province-list">
                  {data.provinces.map((p) => (
                    <li key={p.id}>
                      <Link href={"/provinces/" + p.slug}>{field(p)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            {Object.entries({
              popular: "/#content-popular",
              plan: "/#content-plan",
              discount: "/#content-discount",
              contactNav: "/contact",
              about: "/about",
            }).map(([k, url]) => (
              <li key={k}>
                <Link href={url}>{t(k)}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="utilities">
          <button onClick={toggle}>{lang === "km" ? "EN" : "ខ្មែរ"}</button>
          <details onBlur={blur}>
            <summary aria-label={t(user ? "mine" : "login")}>
              <Icon name="user" />
            </summary>
            <div>
              {[
                "provinces",
                "places",
                "hotels",
                ...(user ? ["bookings"] : ["login", "register"]),
                ...(user?.role === "admin" ? ["admin"] : []),
              ].map((k) => (
                <Link key={k} href={"/" + k}>
                  {t(k === "bookings" ? "mine" : k)}
                </Link>
              ))}
              {user && (
                <button
                  onClick={async () => {
                    try {
                      await api("logout", "POST");
                      location.assign("/");
                    } catch (e) {
                      setError(e.message);
                    }
                  }}
                >
                  {t("logout")}
                </button>
              )}
              {error}
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
