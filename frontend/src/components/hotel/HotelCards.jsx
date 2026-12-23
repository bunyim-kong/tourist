import Icon from "@/components/ui/Icon";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
import { rate } from "@/components/ui/Cards";
import Link from "next/link";
export default function HotelCards({ items, province = false }) {
  const { t, field } = useSite();
  if (!items.length) return <p>{t("empty")}</p>;
  return (
    <div className={province ? "rest-content" : "discount-items"}>
      {items.map((hotel) => {
        const room = hotel.rooms[0],
          url = "/hotels/" + hotel.slug;
        return (
          <article
            className={province ? "card-restplace" : "items-discounts"}
            key={hotel.id}
          >
            <div className="items-image">
              <Link href={url}>
                <img
                  loading="lazy"
                  src={image(hotel.image)}
                  alt={field(hotel)}
                />
              </Link>
              {hotel.discount_percent > 0 && (
                <div className="dis-box">
                  <h1>
                    {t("discount")} {hotel.discount_percent}%
                  </h1>
                </div>
              )}
              <div className="like-box">
                <Icon name="heart" />
              </div>
            </div>
            <div className="items-txt">
              <div className="txt1">
                <div className="txt1-1">
                  <h1>
                    <Link href={url}>{field(hotel)}</Link>
                  </h1>
                </div>
                {hotel.rating > 0 && (
                  <div className="txt1-2">
                    <p>
                      <Icon name="star" /> {hotel.rating}
                    </p>
                  </div>
                )}
              </div>
              <div className="txt2">
                <p>{field(hotel, "description")}</p>
              </div>
              <div className="txt3">
                <div className="txt3-1">
                  {room && (
                    <p>
                      {hotel.discount_percent > 0 && (
                        <>
                          <s>{Number(room.price_usd)}$</s>/
                        </>
                      )}
                      {rate(hotel, room)}$ {t("night")}
                    </p>
                  )}
                </div>
                <div className="txt3-2">
                  <Link className="book" href={url}>
                    {t(room ? "book" : "more")}
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
