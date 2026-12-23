import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export default function Partners() {
  const { data, t } = useSite();
  return data.partners.length ? (
    <section id="partners" className="partner" aria-label={t("partners")}>
      <div className="container">
        {data.partners.map((p, i) => (
          <div
            key={p.id}
            className={
              "ads " + ({ 3: "extra-1", 4: "extra-2", 5: "extra" }[i] || "")
            }
          >
            <img src={image(p.image)} alt={p.name} />
          </div>
        ))}
      </div>
    </section>
  ) : null;
}
