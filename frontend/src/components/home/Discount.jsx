import Featured from "./Featured";
import { useSite } from "@/i18n/LanguageProvider";
export default function Discount() {
  const { data } = useSite();
  return (
    <Featured
      kind="discount"
      type="hotels"
      limit={6}
      items={data.hotels.filter((x) => x.discount_percent > 0)}
    />
  );
}
