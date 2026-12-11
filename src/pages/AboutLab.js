import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../contexts/LanguageContext";
import Seo from "../components/Seo";
import { More, RiseTitle, plain, useReveal } from "../components/lab/LabKit";
import "./HomeLab.css";
import "./AboutLab.css";

// Only .webp, as on the live About page, so the PNGs stay out of the bundle.
const founderImages = require.context("../assets", false, /\.webp$/);

const firstName = (name = "") =>
  name
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const founderImage = (name) => {
  try {
    return founderImages(`./${firstName(name)}.webp`);
  } catch (error) {
    return null;
  }
};

const PYS_URL = "https://postyourstartup.com/startup/allercarte";
const PH_URL = "https://www.producthunt.com/products/allercarte";

const AWARDS = {
  pt: {
    title: "Distinções",
    lead: "Lançámos o AllerCarte em plataformas que dão a conhecer produtos novos. Aqui fica como correu.",
    open: "Ver",
    items: [
      { rank: "#1", title: "Produto da Semana", meta: "Post Your Startup · semana 39 · novembro de 2026", href: PYS_URL },
      { title: "Em destaque no Product Hunt", meta: "Selo «Featured» do Product Hunt", href: PH_URL }
    ]
  },
  en: {
    title: "Recognition",
    lead: "We launched AllerCarte on platforms that showcase new products. Here is how it went.",
    open: "View",
    items: [
      { rank: "#1", title: "Product of the Week", meta: "Post Your Startup · week 39 · November 2026", href: PYS_URL },
      { title: "Featured on Product Hunt", meta: "Product Hunt “Featured” badge", href: PH_URL }
    ]
  }
};

/**
 * Timeline: the line fills down to the middle of the screen (--fill on the
 * list) and each chapter turns on once its top passes that point.
 */
function useTimeline() {
  const ref = useRef(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const chapters = Array.from(list.children);
    let frame = 0;

    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.55;
      const rect = list.getBoundingClientRect();
      const fill = Math.min(Math.max((mid - rect.top) / rect.height, 0), 1);
      list.style.setProperty("--fill", fill.toFixed(4));
      chapters.forEach((c) => {
        c.classList.toggle("is-on", c.getBoundingClientRect().top < mid);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return ref;
}

function AboutLab() {
  const { t, language } = useTranslation();
  const awards = AWARDS[language] || AWARDS.pt;
  const seo = t("seo.about") || {};
  const seoDefaults = t("seo.defaults") || {};
  const lab = t("about.lab") || {};
  const chapters = lab.chapters || [];
  const founders = t("about.founders") || [];

  const rootRef = useRef(null);
  const timelineRef = useTimeline();
  useReveal(rootRef);

  return (
    <div className="lx lx-about" ref={rootRef}>
      <Seo
        title={seo.title}
        description={seo.description || seoDefaults.description}
        canonicalPath="/about/"
        siteName={t("seo.siteName") || "AllerCarte"}
      />

      {/* === Hero === */}
      <section className="lx-hero lx-page-hero">
        <div className="lx-shell lx-hero__copy">
          <p className="lx-eyebrow lx-rise" style={{ "--d": "0ms" }}>
            {plain(t("about.heroTag"))}
          </p>
          <RiseTitle text={lab.heroTitle} className="lx-hero__title lx-page-hero__title" />
          <p className="lx-hero__text lx-rise" style={{ "--d": "600ms" }}>
            {lab.heroLead}
          </p>
        </div>
      </section>

      {/* === The story, chapter by chapter === */}
      <section className="lx-section lx-timeline">
        <div className="lx-shell">
          <ol className="lx-timeline__list" ref={timelineRef}>
            {chapters.map((c, i) => (
              <li key={i} className="lx-chapter">
                <span className="lx-chapter__dot" aria-hidden="true" />
                <p className="lx-chapter__label">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {c.label}
                </p>
                <h2 className="lx-chapter__title">{c.title}</h2>
                <p className="lx-chapter__text">{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* === What we learned, in one line === */}
      <section className="lx-about-quote">
        <div className="lx-shell">
          <blockquote className="lx-reveal">
            <span aria-hidden="true">“</span>
            {plain(t("about.storyQuote"))}
            <span aria-hidden="true">”</span>
          </blockquote>
        </div>
      </section>

      {/* === Founders === */}
      <section className="lx-section">
        <div className="lx-shell">
          <header className="lx-head lx-head--center lx-reveal">
            <h2 className="lx-h2">{plain(t("about.teamTitle"))}</h2>
            <p className="lx-lead">{plain(t("about.teamIntro"))}</p>
          </header>
          <ul className="lx-founders">
            {founders.map((f, i) => {
              const src = founderImage(f.name);
              return (
                <li key={i} className="lx-reveal" style={{ "--d": `${i * 120}ms` }}>
                  <div className="lx-founders__photo">
                    {src && <img src={src} alt={f.name} loading="lazy" decoding="async" />}
                  </div>
                  <h3>{f.name}</h3>
                  <p className="lx-founders__role">{f.role}</p>
                  <p className="lx-founders__bio">{plain(f.bio)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* === Recognition === */}
      <section className="lx-section lx-awards">
        <div className="lx-shell">
          <header className="lx-head lx-head--center lx-reveal">
            <h2 className="lx-h2">{awards.title}</h2>
            <p className="lx-lead">{awards.lead}</p>
          </header>
          <ul className="lx-awards__list">
            {awards.items.map((a, i) => (
              <li key={a.href} className="lx-reveal" style={{ "--d": `${i * 120}ms` }}>
                <a href={a.href} target="_blank" rel="noopener noreferrer" className="lx-awards__row">
                  <span className="lx-awards__body">
                    <span className="lx-awards__title">
                      {a.rank && <span className="lx-awards__rank">{a.rank}</span>}
                      {a.title}
                    </span>
                    <span className="lx-awards__meta">{a.meta}</span>
                  </span>
                  <span className="lx-awards__go">
                    {awards.open}
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* === Where we're headed, on dark === */}
      <section className="lx-section lx-dark lx-about-vision">
        <div className="lx-shell lx-reveal">
          <p className="lx-eyebrow">{lab.visionLabel}</p>
          <p className="lx-about-vision__text">{plain(t("about.visionBody"))}</p>
        </div>
      </section>

      {/* === CTA === */}
      <section className="lx-section lx-cta">
        <div className="lx-shell lx-reveal">
          <h2 className="lx-cta__title">{plain(t("about.ctaTitle"))}</h2>
          <p className="lx-lead" dangerouslySetInnerHTML={{ __html: t("about.ctaBody") }} />
          <div className="lx-hero__actions">
            <Link to="/contact" className="lx-btn">
              {t("contact.title")}
            </Link>
            <More href="https://www.allercarte.com/mapa">{plain(t("home.heroCta"))}</More>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutLab;
