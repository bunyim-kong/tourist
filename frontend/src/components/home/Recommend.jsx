import Featured from "./Featured";
import { useSite } from "@/i18n/LanguageProvider";
export default function Recommend() {
  const { data } = useSite();
  return (
    <Featured
      kind="recommended"
      type="places"
      limit={7}
      items={data.places.filter((x) => x.rating > 0)}
    />
  );
}
