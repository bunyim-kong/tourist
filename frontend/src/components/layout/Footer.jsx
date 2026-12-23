"use client";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export default function Footer() {
  const { site, t } = useSite();
  return (
    <footer className="footer">
      <div className="footer-contents">
        <div className="container footer-box">
          <div className="foot-about">
            <Link href="/">
              {site("logo") && (
                <img src={image(site("logo"))} alt={t("home")} />
              )}
            </Link>
            <p>{site("footer")}</p>
          </div>
          <div className="foot">
            <h1>{t("quick")}</h1>
            <ul>
              {Object.entries({
                faqs: "/#asking",
                plan: "/plan",
                partners: "/#partners",
                recommended: "/popular",
              }).map(([key, url]) => (
                <li key={key}>
                  <Link href={url}>{t(key)}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="foot">
            <h1>{t("offer")}</h1>
            <ul>
              {["history", "hotelBooking", "fairPrice", "service"].map(
                (key, i) => (
                  <li key={key}>
                    <Link
                      href={
                        i === 0 ? "/places" : i === 3 ? "/contact" : "/hotels"
                      }
                    >
                      {t(key)}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
          <div className="foot">
            <h1>{t("contact")}</h1>
            <ul>
              <li>
                <Icon name="pin" /> {site("address")}
              </li>
              <li>
                <a href={"tel:" + site("phone").replace(/[^+0-9]/g, "")}>
                  <Icon name="phone" /> {site("phone")}
                </a>
              </li>
              <li>
                <a href={"mailto:" + site("email")}>
                  <Icon name="mail" /> {site("email")}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <hr />
        <h2>{site("copyright")}</h2>
      </div>
    </footer>
  );
}
