import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { trackEvent } from "../../analytics/tracker";
import { useTranslation } from "../../contexts/LanguageContext";
import { COPY as SURVEY, QUESTIONS, SITE_LINK, STORE_KEY } from "../../survey/surveyData";
import { hasAnswered } from "../../survey/answered";
import "./SurveyInvite.css";

const COPY = {
  pt: {
    pill: "💬 Recomendado: 3 minutos",
    titleA: "Comes fora com alergias?",
    titleB: "A tua experiência conta.",
    lead: "São 6 perguntas anónimas. As respostas ajudam-nos a tornar o AllerCarte mais útil para quem vive com alergias e intolerâncias.",
    start: "Começa aqui: toca numa resposta.",
    open: "Abrir o questionário"
  },
  en: {
    pill: "💬 Recommended: 3 minutes",
    titleA: "Eating out with allergies?",
    titleB: "Tell us what it's like.",
    lead: "6 anonymous questions. Your answers help us make AllerCarte more useful for people living with allergies and intolerances.",
    start: "Start here: tap an answer.",
    open: "Open the survey"
  }
};

// Home page invitation: the survey's first question, answerable on the spot.
export default function SurveyInvite() {
  const { language } = useTranslation();
  const navigate = useNavigate();
  const copy = COPY[language] || COPY.pt;
  const survey = SURVEY[language] || SURVEY.pt;
  const first = QUESTIONS[0];
  const text = survey.questions[first.id];
  const [answered] = useState(hasAnswered);

  // Nothing to invite someone to who has already answered.
  if (answered) return null;

  const begin = (option) => {
    if (!option) {
      navigate(SITE_LINK);
      return;
    }
    trackEvent("survey_start", { from: "home" });
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY)) || {};
      window.sessionStorage.setItem(STORE_KEY, JSON.stringify({ ...saved, [first.id]: option }));
    } catch (error) {
      // Storage blocked: the survey simply opens on the first question.
      navigate(SITE_LINK);
      return;
    }
    // "No" stays on question 1, where the survey says it ends there.
    navigate(SITE_LINK, { state: { surveyStep: option === "nao" ? 0 : 1, fromHome: true } });
  };

  return (
    <section className="st-section mx-section svi-wrap" id="questionario" aria-labelledby="svi-title">
      <div className="st-shell">
        <div className="svi st-reveal">
          <div className="svi__copy">
            <p className="st-pill">{copy.pill}</p>
            <h2 id="svi-title" className="st-h2">
              {copy.titleA} <mark>{copy.titleB}</mark>
            </h2>
            <p className="svi__lead">{copy.lead}</p>
            <button type="button" className="st-link svi__open" onClick={() => begin()} data-track="home_survey_open">
              {copy.open} →
            </button>
          </div>

          {/* data-private: which answer was tapped never reaches the analytics. */}
          <div className="svi__card" data-private>
            <p className="svi__count">
              {survey.progress(1, QUESTIONS.length)}
              <span>{copy.start}</span>
            </p>
            <h3 id="svi-question">{text.q}</h3>
            <div className="svi__options" role="group" aria-labelledby="svi-question">
              {first.options.map((option) => {
                const [main, detail] = [].concat(text.o[option]);
                return (
                  <button key={option} type="button" className="svi__option" onClick={() => begin(option)}>
                    <span className="svi__mark" aria-hidden="true" />
                    <span>
                      {main}
                      {detail && <small>{detail}</small>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
