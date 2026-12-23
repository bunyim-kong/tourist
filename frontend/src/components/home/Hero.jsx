"use client";
import Icon from "@/components/ui/Icon";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export default function Hero() {
  const { data, field, t } = useSite();
  const items = data.hero_slides,
    count = items.length;
  const [index, setIndex] = useState(0);
  const active = index % Math.max(1, count);
  const strip = useRef(null);
  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(timer);
  }, [count]);
  useEffect(() => {
    const el = strip.current;
    if (el) el.scrollLeft = el.children[active].offsetLeft;
  }, [active, count]);
  if (!count) return null;
  const province = (s) =>
    field(data.provinces.find((p) => p.id === s.province_id));
  return (
    <section className="slider" id="homepage">
      <div className="list">
        {items.map((s, i) => (
          <div
            key={s.id}
            inert={i !== active}
            className={"item " + (i === active ? "active" : "")}
          >
            <img src={image(s.image)} alt="" />
            <div className="container item-content">
              <p>{province(s)}</p>
              <h1>{field(s, "title")}</h1>
              <div className="textt">
                <span>{field(s, "text")}</span>
              </div>
              {s.link && (
                <Link className="read" href={s.link}>
                  {t("more")}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="container slider-controls">
          <div className="nextArrow">
            <button
              className="prev"
              aria-label={t("prev")}
              onClick={() => setIndex((active + count - 1) % count)}
            >
              <Icon name="prev" />
            </button>
            <button
              className="next"
              aria-label={t("next")}
              onClick={() => setIndex((active + 1) % count)}
            >
              <Icon name="next" />
            </button>
          </div>
          <div className="thumnail" ref={strip}>
            {items.map((s, i) => (
              <div
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIndex(i);
                  }
                }}
                key={s.id}
                className={"thumnail-item " + (i === active ? "active" : "")}
                onClick={() => setIndex(i)}
              >
                <img src={image(s.image)} alt="" />
                <div className="text">
                  <h1>{field(s, "title")}</h1>
                  <p>{province(s)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
