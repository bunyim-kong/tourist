"use client";
import { useState } from "react";
import { useSite } from "@/i18n/LanguageProvider";
import { api } from "@/lib/api";
export function Address() {
  const { site } = useSite();
  return (
    <address>
      {site("address")}
      <br />
      <a href={"tel:" + site("phone").replace(/[^+0-9]/g, "")}>
        {site("phone")}
      </a>
      <br />
      <a href={"mailto:" + site("email")}>{site("email")}</a>
    </address>
  );
}
export default function Contact() {
  const { site, t } = useSite(),
    [error, fail] = useState(""),
    [sent, setSent] = useState(false),
    [busy, wait] = useState(false);
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    fail("");
    wait(true);
    setSent(false);
    try {
      await api("contact", "POST", new FormData(form));
      form.reset();
      setSent(true);
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="contact-page">
      <div className="container">
        <div className="contact-col">
          <div className="contact-col-left">
            <form onSubmit={send}>
              {["name", "email", "phone"].map((k) => (
                <div key={k} className="mail">
                  <input
                    aria-label={t(k)}
                    placeholder={t(k)}
                    name={k}
                    type={
                      k === "email" ? "email" : k === "phone" ? "tel" : "text"
                    }
                    required={k !== "phone"}
                  />
                </div>
              ))}
              <div className="message">
                <textarea
                  placeholder={t("message")}
                  aria-label={t("message")}
                  name="message"
                  required
                  maxLength={5000}
                />
              </div>
              <div className="sub-file">
                <button className="but-1" disabled={busy}>
                  {t("send")}
                </button>{" "}
                <button
                  type="reset"
                  onClick={() => {
                    fail("");
                    setSent(false);
                  }}
                >
                  {t("cancel")}
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
              {sent && <p role="status">{t("sent")}</p>}
            </form>
          </div>
          <div className="contact-col-right">
            <div className="col-right-infor">
              <h1>{t("contact")}</h1>
              <p>{site("contact")}</p>
              <Address />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
