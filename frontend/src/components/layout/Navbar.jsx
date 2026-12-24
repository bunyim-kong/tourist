"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/i18n/LanguageProvider";
import { api, image } from "@/lib/api";

export default function Navbar() {
  const { user, lang, t, toggle, field, data, site } = useSite();
  const [provincesOpen, setProvincesOpen] = useState(false);
  const [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const hamburger = useRef(null);
  const provinceButton = useRef(null);
  const profile = useRef(null);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function escape(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      setProvincesOpen(false);
      hamburger.current.focus();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);

  function current(url) {
    if (pathname === "/") return url === "/" + (hash || "#homepage");
    return url === pathname || url === "/#content-" + pathname.slice(1);
  }

  function close(e) {
    if (!e.target.closest("a")) return;
    setOpen(false);
    setProvincesOpen(false);
    profile.current.open = false;
  }
  function blur(e) {
    if (!e.currentTarget.contains(e.relatedTarget))
      e.currentTarget.open = false;
  }
  return (
    <header className="head" onClick={close}>
      <nav className="navbar container" aria-label={t("menu")}>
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
          ref={hamburger}
          aria-label={t("menu")}
          aria-controls="main-menu"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setProvincesOpen(false);
          }}
        >
          <Icon name="menu" />
        </button>
        <div id="main-menu" className={"menu " + (open ? "open" : "")}>
          <ul>
            <li>
              <Link
                href="/#homepage"
                aria-current={current("/#homepage") ? "page" : undefined}
                onNavigate={() => setHash("#homepage")}
              >
                {t("home")}
              </Link>
            </li>
            <li
              className="dropdown"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setProvincesOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  provinceButton.current.focus();
                  setProvincesOpen(false);
                }
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && !hamburger.current.offsetWidth)
                  setProvincesOpen("hover");
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && !hamburger.current.offsetWidth)
                  setProvincesOpen(false);
              }}
            >
              <button
                ref={provinceButton}
                type="button"
                className={pathname.split("/")[1] === "provinces" ? "active" : undefined}
                aria-expanded={Boolean(provincesOpen)}
                aria-controls="province-options"
                onClick={() => setProvincesOpen(provincesOpen !== true)}
              >
                {t("provinces")} <Icon name="down" />
              </button>
              <div id="province-options" className="dropdown-content">
                <ul className="province-list">
                  {data.provinces.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={"/provinces/" + p.slug}
                        aria-current={pathname === "/provinces/" + p.slug ? "page" : undefined}
                      >
                        {field(p)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            {Object.entries({
              popular: "/#content-popular",
              plan: "/#content-plan",
              discount: "/#content-discount",
              contact: "/contact",
              about: "/about",
            }).map(([k, url]) => (
              <li key={k}>
                <Link
                  href={url}
                  aria-current={current(url) ? "page" : undefined}
                  onNavigate={() => setHash(url.startsWith("/#") ? url.slice(1) : "")}
                >
                  {t(k)}
                </Link>
              </li>
            ))}
          </ul>
          <button className="language" onClick={toggle} aria-label={t("switchLanguage")}>
            <Icon name="globe" />
            {lang === "km" ? "EN" : "ខ្មែរ"}
          </button>
        </div>
        <div className="utilities">
          <details
            ref={profile}
            onBlur={blur}
            onToggle={(event) => {
              if (event.currentTarget.open) {
                setOpen(false);
                setProvincesOpen(false);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                profile.current.open = false;
                profile.current.querySelector("summary").focus();
              }
            }}
          >
            <summary aria-label={t("accountMenu")}>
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
                <Link
                  key={k}
                  href={"/" + k}
                  aria-current={pathname === "/" + k ? "page" : undefined}
                >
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
