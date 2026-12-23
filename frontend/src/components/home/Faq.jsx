import Icon from "@/components/ui/Icon";
import { useState } from "react";
import { useSite } from "@/i18n/LanguageProvider";
export default function Faq() {
  const { data, t, field } = useSite(),
    [open, set] = useState(null);
  return (
    <section id="asking">
      <h1>{t("faqs")}</h1>
      {data.faqs.length
        ? data.faqs.map((x) => (
            <div className="question-items" key={x.id}>
              <div
                className="question"
                onClick={() => set(open === x.id ? null : x.id)}
              >
                <h4>{field(x, "question")}</h4>
                <button
                  aria-label={field(x, "question")}
                  aria-expanded={open === x.id}
                  className={
                    "question-toggle " + (open === x.id ? "rotate" : "")
                  }
                >
                  <Icon name="plus" />
                </button>
              </div>
              <div
                className={"answer-items " + (open === x.id ? "expanded" : "")}
              >
                <div>
                  <div className="answer">
                    <p>{field(x, "answer")}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        : t("empty")}
    </section>
  );
}
