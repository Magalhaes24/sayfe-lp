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

// The networks' own marks, solid, on a 24px grid. Paths from Simple Icons
// (CC0); Instagram is drawn with a heavy stroke to carry the same weight.
const SOCIALS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/allercarte.app/",
    glyph: (
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.4" />
        <path d="M17.4 6.6h.01" />
      </g>
    )
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@allercarte",
    glyph: (
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    )
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/allercarte/",
    glyph: (
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
    )
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@AllerCarte",
    glyph: (
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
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
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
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
