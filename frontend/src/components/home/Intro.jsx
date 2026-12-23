import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export default function Intro() {
  const { site } = useSite();
  return (
    <section className="content-intro">
      {site("ornament") && <img src={image(site("ornament"))} alt="" />}
      <div className="container">
        <div className="intro-text">
          <h1>{site("intro.title")}</h1>
          <p>{site("intro")}</p>
        </div>
      </div>
    </section>
  );
}
