import Icon from "@/components/ui/Icon";
import { useSite } from "@/i18n/LanguageProvider";
export default function Stats() {
  const { data, field, site } = useSite(),
    stats = data.site_contents.filter(
      (x) => x.key.startsWith("stats.") && x.key.endsWith(".title"),
    );
  return stats.length ? (
    <div className="rating">
      <div className="rating-contents">
        {stats.map((row, i) => (
          <div key={row.id} className="rating-items">
            <Icon name={["dining", "smile", "suitcase", "star"][i] || "star"} />
            <p>
              {site(row.key.replace(/title$/, "number"))}
              <br />
              <span>{field(row, "value")}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  ) : null;
}
