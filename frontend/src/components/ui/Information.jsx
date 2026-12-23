"use client";
import { useSite } from "@/i18n/LanguageProvider";
import { image } from "@/lib/api";
export default function Information() {
  const { site, t, field, data } = useSite();
  const records = (group) =>
    data.site_contents
      .filter((x) => x.key.startsWith(group + ".") && x.key.endsWith(".title"))
      .map((x) => x.key.slice(0, -6));
  const skills = records("skill");
  return (
    <main className="about-page">
      <div className="slider">
        <div className="slide">
          {site("about.image") && (
            <img src={image(site("about.image"))} alt="" />
          )}
        </div>
        <div className="text-slider container">
          <h2>{t("about")}</h2>
          <p>{site("about") || t("empty")}</p>
        </div>
      </div>
      <div className="container-head-cover">
        <div className="contain-head container">
          <div className="skill-container">
            <div className="title">{site("about.skills")}</div>
            {skills.map((k) => (
              <div className="skill" key={k}>
                <div className="skill-header">
                  <span>{site(k + ".title")}</span>
                  <span>{site(k + ".percent")}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress"
                    style={{
                      width:
                        Math.min(
                          100,
                          Math.max(0, parseInt(site(k + ".percent")) || 0),
                        ) + "%",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="container">
        <section className="skill-details">
          <div className="skill-details-header">
            <p>{site("about.skills")}</p>
          </div>
          {skills.map((k, i) => (
            <div className="skill-details-info" key={k}>
              <div className="skill-details-info-number">
                <p>{String(i + 1).padStart(2, "0")}</p>
              </div>
              <div className="skill-details-info-skill">
                <p>{site(k + ".title")}</p>
              </div>
              <div className="skill-details-info-info">
                <span>{site(k + ".text")}</span>
              </div>
            </div>
          ))}
        </section>
        <section className="ourteam">
          <div className="ourteam-head">
            <p>{site("about.team")}</p>
            <span>{site("about.welcome")}</span>
          </div>
          <div className="ourteam-card-cover">
            {records("team").map((k) => (
              <article className="ourteam-card" key={k}>
                <div className="ourteam-card-image">
                  {site(k + ".image") && (
                    <img src={image(site(k + ".image"))} alt="" />
                  )}
                </div>
                <div className="ourteam-card-info">
                  <h6>{site(k + ".title")}</h6>
                  <span>{site(k + ".role")}</span>
                  <p>{site(k + ".text")}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="experience">
          <div className="experience-head">
            <p>{site("about.experience")}</p>
          </div>
          <div className="experience-body">
            <div className="experience-body-left">
              <div className="experience-body-left-text">
                <p>{site("about.work")}</p>
              </div>
              <div className="experience-body-left-image">
                {site("about.work.image") && (
                  <img src={image(site("about.work.image"))} alt="" />
                )}
              </div>
            </div>
            <div className="experience-body-right">
              {records("experience").map((k, i) => (
                <article className="experience-body-skill" key={k}>
                  <div className="experience-body-skill-number">
                    <h6>{String(i + 1).padStart(2, "0")}</h6>
                  </div>
                  <div className="experience-body-skill-text">
                    <span>{site(k + ".title")}</span>
                    <p>{site(k + ".text")}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="strength">
          <h1>{site("about.strength")}</h1>
          <div className="strength-content">
            {data.site_contents
              .filter((x) => x.key.startsWith("about.section."))
              .map((x) => {
                const [title, ...copy] = field(x, "value").split("\n");
                return (
                  <article className="strength-item" key={x.id}>
                    <h1>{title}</h1>
                    <p>{copy.join("\n")}</p>
                  </article>
                );
              })}
          </div>
        </section>
      </div>
    </main>
  );
}
