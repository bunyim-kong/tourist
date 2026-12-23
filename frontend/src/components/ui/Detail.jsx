"use client";
import Icon from "@/components/ui/Icon";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
import Cards from "./Cards";
import Reservation from "@/components/booking/Reservation";
import HotelCards from "@/components/hotel/HotelCards";

function Province({ row, places, hotels }) {
  const { field, t } = useSite();
  const slides = [...new Set([row.image, ...places.map((x) => x.image)])].slice(
    0,
    3,
  );
  return (
    <main className="province-page">
      <div className="slider">
        <div className={"slider-image " + (slides.length < 3 ? "single" : "")}>
          {slides.map((src) => (
            <div className="slide" key={src}>
              <img src={image(src)} alt="" />
            </div>
          ))}
        </div>
        <div className="text-slider container">
          <h1>
            {t("welcome")}
            <br />
            {field(row)}
          </h1>
        </div>
      </div>
      <div className="container">
        <h1>
          {t("info")} {field(row)}
        </h1>
        <div className="content">
          <img src={image(row.image)} alt="" />
          <div className="content-text">
            <p>{field(row, "description")}</p>
          </div>
        </div>
        <section className="temple-section">
          <h1>{t("places")}</h1>
          <div className="row">
            {places.length
              ? places.map((x) => (
                  <Link className="items" key={x.id} href={"/places/" + x.slug}>
                    <img src={image(x.image)} alt="" loading="lazy" />
                    <div className="title">
                      <h1>{field(x)}</h1>
                    </div>
                    <div className="temple-text">
                      <p>{field(x, "description")}</p>
                    </div>
                  </Link>
                ))
              : t("empty")}
          </div>
        </section>
        <section className="rest-section">
          <h1>{t("stay")}</h1>
          <HotelCards items={hotels} province />
        </section>
      </div>
    </main>
  );
}
function Hotel({ row }) {
  const { field, t } = useSite();
  const photos = row.images.map((x) => x.path);
  return (
    <div className="content">
      <div className="infor-border">
        <div className="infor">
          <h1>{field(row)}</h1>
          <p>{field(row, "description")}</p>
        </div>
      </div>
      <div className="image">
        <div className="content-image">
          <div className="image-top">
            {photos.length > 0 && (
              <div className="left-side">
                {photos.slice(0, 2).map((src, i) => (
                  <div
                    key={i}
                    className={i ? "left-side-buttom" : "left-side-top"}
                  >
                    <img src={image(src)} alt="" />
                  </div>
                ))}
              </div>
            )}
            <div className="right-side">
              <img src={image(row.image)} alt={field(row)} />
            </div>
          </div>
          {photos.length > 2 && (
            <div className="image-buttom">
              {photos.slice(2).map((src, i) => (
                <div className="img-box" key={i}>
                  <img src={image(src)} alt={field(row)} />
                </div>
              ))}
            </div>
          )}
        </div>
        <h1>{t("rooms")}</h1>
        <Reservation key={row.id} hotel={row} />
      </div>
    </div>
  );
}
export default function Detail({ kind }) {
  const { slug } = useParams(),
    { data, field, t } = useSite();
  const row = data[kind].find((x) => x.slug === slug);
  if (!row)
    return (
      <main className="container notice">
        {t("empty")} <Link href={"/" + kind}>{t(kind)}</Link>
      </main>
    );
  const province =
    kind === "provinces"
      ? row
      : data.provinces.find((p) => p.id === row.province_id);
  const places = data.places.filter((x) => x.province_id === province.id),
    hotels = data.hotels.filter((x) => x.province_id === province.id);
  if (kind === "provinces")
    return <Province row={row} places={places} hotels={hotels} />;
  const hotel = kind === "hotels",
    related = hotel ? "places" : "hotels";
  return (
    <main>
      <div className={hotel ? "hotel-page" : "place-page"}>
        <div className="container">
          <h1>{field(row)}</h1>
          <Link href={"/provinces/" + province.slug}>
            <Icon name="pin" /> {field(province)}
          </Link>
          {hotel ? (
            <Hotel row={row} />
          ) : (
            <>
              <div className="content-image">
                <img src={image(row.image)} alt={field(row)} />
              </div>
              <div className="about-place">
                <h1>
                  {field(row)} ⚊ {field(province)}
                </h1>
                <p>{field(row, "description")}</p>
              </div>
            </>
          )}
        </div>
      </div>
      <section className="catalog related">
        <div className="container">
          <h1>{t(related)}</h1>
          <Cards type={related} items={hotel ? places : hotels} />
        </div>
      </section>
    </main>
  );
}
