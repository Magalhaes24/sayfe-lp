import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../contexts/LanguageContext";
import { reopenConsent } from "../../analytics/consent";
import { LanguageSwitch } from "./LabHeader";
import { BRAND_MARK } from "../../brand";
import { SITE_LINK, SURVEY_PUBLIC } from "../../survey/surveyData";
import "./LabFooter.css";

const APP_URL = "https://www.allercarte.com/mapa";
const RESTAURANTS_URL = "https://www.allercarte.com/restaurantes";

// Outline glyphs on a 24px grid, drawn like the rest of the site's icons.
const SOCIALS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/allercarte.app/",
    glyph: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5.5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.2 6.8h.01" />
      </>
    )
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@allercarte",
    glyph: <path d="M14 3v12a4.5 4.5 0 1 1-4.5-4.5M14 3c.4 3 2.6 4.9 5.5 5.1" />
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/allercarte/",
    glyph: (
      <>
        <path d="M16 9a5 5 0 0 1 5 5v6h-4v-6a2 2 0 0 0-4 0v6H9v-6" />
        <path d="M9 10v10H5V10zM7 4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" />
      </>
    )
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@AllerCarte",
    glyph: (
      <>
        <path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49 49 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49 49 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </>
    )
  }
];

const COPY = {
  pt: { product: "Produto", company: "Empresa", social: "Redes sociais", privacy: "Privacidade", cookies: "Definições de cookies", survey: "Responder ao questionário" },
  en: { product: "Product", company: "Company", social: "Social", privacy: "Privacy", cookies: "Cookie settings", survey: "Answer the survey" }
};

const plain = (html) => String(html || "").replace(/<[^>]+>/g, "");

// Site footer: every destination one tap away, then the fine print.
function LabFooter() {
  const { t, language } = useTranslation();
  const copy = COPY[language] || COPY.pt;

  return (
    <footer className="lxf">
      <div className="lxf__shell">
        <div className="lxf__main">
          <div className="lxf__brand">
            <Link to="/" className="lxf__logo" aria-label="AllerCarte">
              <img src={`${process.env.PUBLIC_URL || ""}/allercarte-logo.svg`} alt="" width="682" height="189" />
              <span className="lx-mark" aria-hidden="true">{BRAND_MARK}</span>
            </Link>
            <p className="lxf__tagline">{plain(t("home.heroEyebrow"))}</p>
            <ul className="lxf__social" aria-label={copy.social}>
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {s.glyph}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <a
              className="lxf__ph"
              href="https://www.producthunt.com/products/allercarte?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-allercarte"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                alt="AllerCarte - See which dishes you can eat, based on your allergies | Product Hunt"
                width="250"
                height="54"
                loading="lazy"
                src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1318710&theme=light&t=1795623085828"
              />
            </a>
          </div>

          <nav aria-label={copy.product}>
            <h2>{copy.product}</h2>
            <a href={APP_URL}>{plain(t("home.heroCta"))}</a>
            {SURVEY_PUBLIC && <Link to={SITE_LINK}>{copy.survey}</Link>}
            <a href={RESTAURANTS_URL}>{t("home.citiesCta")}</a>
            <Link to="/#st-how">{plain(t("home.heroSecondaryCta"))}</Link>
          </nav>
          <nav aria-label={copy.company}>
            <h2>{copy.company}</h2>
            <Link to="/about">{t("nav.about")}</Link>
            <Link to="/contact">{t("nav.contact")}</Link>
            <Link to="/privacy">{copy.privacy}</Link>
            <button type="button" className="lxf__link" onClick={reopenConsent}>{copy.cookies}</button>
          </nav>
        </div>

        <div className="lxf__bottom">
          <p>{plain(t("home.disclaimer"))}</p>
          <p>{plain(t("footer.copyright")).replace("AllerCarte", `AllerCarte${BRAND_MARK}`)}</p>
          <LanguageSwitch />
        </div>
      </div>
    </footer>
  );
}

export default LabFooter;
