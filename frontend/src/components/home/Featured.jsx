import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
import Cards from "@/components/ui/Cards";
import HotelCards from "@/components/hotel/HotelCards";
function Recommended({ rows, bottom = false }) {
  const { field, data } = useSite(),
    suffix = bottom ? "2" : "";
  if (!rows.length) return null;
  return (
    <div className={bottom ? "recommend-bottum" : "recommend-top"}>
      {rows.map((row) => (
        <article key={row.id} className={bottom ? "items" : "recommend-items"}>
          <img loading="lazy" src={image(row.image)} alt="" />
          <div className={"rate" + suffix}>
            <span className="score">
              <Icon name="star" /> {Number(row.rating).toFixed(1)}
            </span>
          </div>
          <div className={"save" + suffix}>
            <Icon name="bookmark" />
          </div>
          <div className={"located" + suffix}>
            <h1>{field(row)}</h1>
            <p>
              <Icon name="pin" />{" "}
              {field(data.provinces.find((p) => p.id === row.province_id))}
            </p>
          </div>
          <Link href={"/places/" + row.slug} aria-label={field(row)}>
            <Icon name="arrow" />
          </Link>
        </article>
      ))}
    </div>
  );
}
export default function Featured({ kind, type, items, limit }) {
  const { site, t } = useSite();
  const order = site(kind + ".order").split(/\s+/);
  const position = (row) =>
    order.includes(row.slug) ? order.indexOf(row.slug) : order.length;
  const selected = items
    .slice()
    .sort(
      (a, b) =>
        (kind === "recommended" ? Number(b.rating) - Number(a.rating) : 0) ||
        position(a) - position(b),
    )
    .slice(0, limit);
  if (kind === "recommended")
    return (
      <section className="content-recommend">
        <div className="recommend-title">
          <h1>{t(kind)}</h1>
        </div>
        <Recommended rows={selected.slice(0, 3)} />
        <Recommended bottom rows={selected.slice(3)} />
        {!selected.length && t("empty")}
      </section>
    );
  if (kind === "discount")
    return (
      <section id="content-discount">
        <div className="discount-title">
          <h1>{t(kind)}</h1>
        </div>
        <HotelCards items={selected} />
      </section>
    );
  return (
    <section id="content-popular">
      <div className="popular-title">
        <h1>{t(kind)}</h1>
      </div>
      <Cards type={type} items={selected} home />
      <div className="popular-more">
        <Link className="more" href="/popular">
          {t("seeMore")}
        </Link>
      </div>
    </section>
  );
}
