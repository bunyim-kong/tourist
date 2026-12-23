import Featured from "./Featured";
import { useSite } from "@/i18n/LanguageProvider";
export default function Popular() {
  const { data } = useSite();
  return (
    <Featured
      kind="popular"
      type="places"
      limit={3}
      items={data.places.filter((x) => x.is_popular)}
    />
  );
}
