"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export default function Plan({ full = false }) {
  const { data, t, field, site } = useSite();
  const items = data.site_contents
    .filter((x) => /^plan\.[^.]+\.title$/.test(x.key))
    .map((row) => ({ key: row.key.slice(0, -6), title: field(row, "value") }));
  const icon = (key) =>
    site(key + ".image") && <img src={image(site(key + ".image"))} alt="" />;
  if (full)
    return (
      <div className="container">
        <h1>{t("plan")}</h1>
        <div className="liner" />
        <div className="content-plan" id="icon">
          {items.map(({ key, title }) => (
            <a href={"#" + key} className="items-content" key={key}>
              <div className="icon">{icon(key)}</div>
              <div className="title">
                <p>{title}</p>
              </div>
            </a>
          ))}
        </div>
        <div className="infor-items">
          {items.map(({ key, title }, i) => (
            <div className="items" key={key} id={key}>
              <div className="items-title">
                <a href="#icon">
                  {i + 1}. {title}
                </a>
              </div>
              <div className="information">
                <ul>
                  {(site(key + ".detail") || site(key + ".text"))
                    .split(/\n+/)
                    .map((line, j) => (
                      <li key={j}>{line}</li>
                    ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        {!items.length && t("empty")}
      </div>
    );
  return (
    <section id="content-plan">
      <div className="plan-title">
        <h1>{t("plan")}</h1>
      </div>
      {[items.slice(0, 4), items.slice(4)].map((rows, i) =>
        rows.length ? (
          <div key={i} className={i ? "plan-bottum-items" : "plan-top-items"}>
            {rows.map(({ key, title }) => (
              <article key={key} className="plan-item">
                <div className="plan-head">
                  <div className="item-icon">{icon(key)}</div>
                  <div className="title">
                    <h1>{title}</h1>
                  </div>
                </div>
                <div className="plan-text">
                  <p>{site(key + ".text")}</p>
                  <Link href={"/plan#" + key}>
                    {t("more")} <Icon name="arrow" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : null,
      )}
      {!items.length && t("empty")}
    </section>
  );
}
