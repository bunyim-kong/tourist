"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";
import km from "./km";
import en from "./en";
const Context = createContext(null);
export const useSite = () => useContext(Context);
export default function Provider({ children }) {
  const [lang, setLang] = useState("km"),
    [data, setData] = useState(null),
    [error, setError] = useState(false),
    [revision, setRevision] = useState(0);
  const path = usePathname();
  useEffect(() => {
    if (document.cookie.split("; ").includes("lang=en")) setLang("en");
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    let live = true;
    setError(false);
    api("content")
      .then((result) => {
        if (live) setData(result);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [path, revision]);
  const t = (k) => (lang === "km" ? km : en)[k] || k;
  const field = (row, key = "name") =>
    row?.[key + "_" + lang] || row?.[key + "_km"] || "";
  const site = (key) =>
    field(
      data?.site_contents.find((x) => x.key === key),
      "value",
    );
  function toggle() {
    const value = lang === "km" ? "en" : "km";
    document.cookie =
      "lang=" + value + "; Path=/; Max-Age=31536000; SameSite=Lax";
    setLang(value);
  }
  const refresh = () => setRevision((v) => v + 1);
  return (
    <Context.Provider
      value={{ data, user: data?.user, lang, t, field, site, toggle, refresh }}
    >
      {error ? (
        <main className="container notice" role="alert">
          {t("error")} <button onClick={refresh}>{t("retry")}</button>
        </main>
      ) : !data ? (
        <main className="container notice">{t("loading")}</main>
      ) : (
        children
      )}
    </Context.Provider>
  );
}
