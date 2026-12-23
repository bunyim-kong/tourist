"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export const rate = (hotel, room) =>
  Math.round(
    (Math.round(Number(room.price_usd) * 100) *
      (100 - hotel.discount_percent)) /
      100,
  ) / 100;
export default function Cards({ items, type, home = false }) {
  const { data, field, t } = useSite();
  if (!items.length) return <p>{t("empty")}</p>;
  return (
    <div className={home ? "popular-items" : "popular-contents"}>
      {items.map((row) => {
        const province = data.provinces.find((p) => p.id === row.province_id);
        return (
          <Link
            className={home ? "item" : "items"}
            key={row.id}
            href={"/" + type + "/" + row.slug}
          >
            <div className="item-img">
              <img loading="lazy" src={image(row.image)} alt="" />
            </div>
            <div className="item-text">
              <h1>{field(row)}</h1>
              {province && (
                <span>
                  <Icon name="pin" /> {field(province)}
                </span>
              )}
              <p>{field(row, "description")}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
