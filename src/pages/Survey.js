import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { trackEvent } from "../analytics/tracker";
import { useTranslation } from "../contexts/LanguageContext";
import { BRAND_MARK } from "../brand";
import Seo from "../components/Seo";
import { LanguageSwitch } from "../components/lab/LabHeader";
import { COPY, MAP_URL, QUESTIONS, SHARE_URL, STORE_KEY } from "../survey/surveyData";
import { newResponseId, submitSurvey } from "../survey/submitSurvey";
import "./HomeLab.css";
import "./Survey.css";

const ADVANCE_MS = 200;

// ?c=<community> says which link brought the person here.
function readSource(search) {
  const raw = new URLSearchParams(search).get("c") || "";
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32) || "direto";
}

// Answers survive a reload of the tab, and nothing outlives the tab.
function loadAnswers() {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORE_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function saveAnswers(answers) {
  try {
    if (answers) window.sessionStorage.setItem(STORE_KEY, JSON.stringify(answers));
    else window.sessionStorage.removeItem(STORE_KEY);
  } catch (error) {
    // Storage blocked: the survey still works, it just won't survive a reload.
  }
}

const isAnswered = (question, answers) => {
  const value = answers[question.id];
  return question.type === "multi" ? Boolean(value && value.length) : value !== undefined;
};

function buildResponse(answers, source, language) {
  const base = { v: 1, source, lang: language === "en" ? "en" : "pt", p1: answers.p1 };
  if (answers.p1 === "nao") return base;
  QUESTIONS.slice(1).forEach(({ id }) => {
    base[id] = answers[id];
  });
  return base;
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

// Twenty restaurants, as many filled as the threshold asks for.
function Meter({ value }) {
  const filled = value / 5;
  return (
    <span className="sv-meter" aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => (
        <span key={i} className={i < filled ? "is-on" : ""} />
      ))}
    </span>
  );
}

function Option({ multi, selected, disabled, label, meter, onClick }) {
  const [main, detail] = Array.isArray(label) ? label : [label];
  return (
    <button
      type="button"
      className={`sv-option${multi ? " sv-option--multi" : ""}${selected ? " is-selected" : ""}`}
      aria-pressed={selected}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
    >
      <span className="sv-option__mark">
        <Check />
      </span>
      <span className="sv-option__text">
        <span>{main}</span>
        {detail && <small>{detail}</small>}
      </span>
      {meter !== undefined && <Meter value={meter} />}
    </button>
  );
}

function ShareButton({ copy, label, className }) {
  const [state, setState] = useState("");

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "AllerCarte", text: copy.shareText, url: SHARE_URL });
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      setState("copied");
    } catch (error) {
      setState("failed");
    }
  };

  return (
    <>
      <button type="button" className={className} onClick={share}>
        {label}
      </button>
      <p className="sv-share" role="status">
        {state === "copied" && copy.copied}
        {state === "failed" && (
          <>
            {copy.copyFailed} <span className="sv-share__url">{SHARE_URL}</span>
          </>
        )}
      </p>
    </>
  );
}

function Thanks({ copy, screened, headingRef }) {
  const text = screened ? copy.out : copy.done;
  const map = (
    <a key="map" href={MAP_URL} className={screened ? "sv-btn sv-btn--quiet" : "lx-btn sv-btn"}>
      {text.map}
    </a>
  );
  const share = (
    <ShareButton
      key="share"
      copy={copy}
      label={text.share}
      className={screened ? "lx-btn sv-btn" : "sv-btn sv-btn--quiet"}
    />
  );

  return (
    <div className="sv-thanks">
      <span className="sv-thanks__icon" aria-hidden="true">
        <Check />
      </span>
      <h1 ref={headingRef} tabIndex={-1}>{text.title}</h1>
      <p>{text.body}</p>
      <p>{text.about}</p>
      <div className="sv-thanks__actions">
        {screened ? [share, map] : [map, share]}
      </div>
      <Link to="/" className="sv-home">{copy.site}</Link>
    </div>
  );
}

export default function Survey() {
  const { language } = useTranslation();
  const copy = COPY[language] || COPY.pt;
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [source] = useState(() => readSource(location.search));
  const [answers, setAnswers] = useState(loadAnswers);
  const [result, setResult] = useState(""); // "", "done" or "out"
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const attempt = useRef(null);
  const timer = useRef(0);
  const headingRef = useRef(null);
  const mounted = useRef(false);

  // The step lives in the history entry, so the phone's back gesture goes to
  // the previous question. It never jumps past the first unanswered one.
  const firstOpen = QUESTIONS.findIndex((q) => !isAnswered(q, answers));
  const reachable = firstOpen === -1 ? QUESTIONS.length - 1 : firstOpen;
  const wanted = (location.state && location.state.surveyStep) || 0;
  const step = Math.min(wanted, reachable);

  const question = QUESTIONS[step];
  const text = copy.questions[question.id];
  const value = answers[question.id];
  const screening = question.id === "p1" && value === "nao";
  const isLast = step === QUESTIONS.length - 1;
  const needsButton = question.type === "multi" || question.manual || screening;
  const full = question.max && value && value.length >= question.max;

  const goTo = useCallback(
    (next) => navigate(`${location.pathname}${location.search}`, { state: { surveyStep: next } }),
    [navigate, location.pathname, location.search]
  );

  // Someone who answered question 1 on the home page has no earlier entry of
  // the survey in their history, so "back" shows that question instead.
  const goBack = () => {
    if (location.state && location.state.fromHome) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: { surveyStep: step - 1 } });
    } else {
      navigate(-1);
    }
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A new question starts at the top, with focus on it for keyboards and readers.
  useEffect(() => {
    window.clearTimeout(timer.current);
    if (!mounted.current) {
      mounted.current = true;
      return undefined;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    const id = window.setTimeout(() => {
      if (headingRef.current) headingRef.current.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 240);
    return () => window.clearTimeout(id);
  }, [step, result, reduceMotion]);

  const update = (next) => {
    setAnswers(next);
    saveAnswers(next);
    setFailed(false);
  };

  const choose = (option) => {
    if (sending) return;
    // Statistics only learn that someone began, never what they answered.
    if (!Object.keys(answers).length) trackEvent("survey_start", { from: "form" });
    if (question.type === "multi") {
      const current = value || [];
      let list;
      if (current.includes(option)) list = current.filter((item) => item !== option);
      else if (option === question.exclusive) list = [option];
      else list = current.filter((item) => item !== question.exclusive).concat(option);
      update({ ...answers, [question.id]: list });
      return;
    }
    update({ ...answers, [question.id]: option });
    window.clearTimeout(timer.current);
    const stays = question.manual || (question.id === "p1" && option === "nao");
    if (!stays) timer.current = window.setTimeout(() => goTo(step + 1), ADVANCE_MS);
  };

  const send = async () => {
    if (sending) return;
    setSending(true);
    setFailed(false);
    if (!attempt.current) attempt.current = { id: newResponseId() };
    try {
      await submitSurvey(buildResponse(answers, source, language), attempt.current);
      saveAnswers(null);
      setResult(screening ? "out" : "done");
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const onContinue = () => {
    if (!isAnswered(question, answers)) return;
    if (screening || isLast) send();
    else goTo(step + 1);
  };

  // 1 to 9 picks an option; Enter on a focused option keeps its normal meaning.
  const onKeyDown = (event) => {
    if (result || event.ctrlKey || event.metaKey || event.altKey) return;
    const index = Number(event.key) - 1;
    if (index >= 0 && index < question.options.length) {
      const option = question.options[index];
      if (full && !value.includes(option)) return;
      choose(option);
    }
  };
  const keyHandler = useRef(onKeyDown);
  keyHandler.current = onKeyDown;
  useEffect(() => {
    const listen = (event) => keyHandler.current(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  const done = result ? 1 : step / QUESTIONS.length;
  const move = reduceMotion ? 0 : 18;

  return (
    <div className="lx sv">
      <Seo
        title={copy.seoTitle}
        description={copy.seoDescription}
        canonicalPath="/form/"
        siteName="AllerCarte"
      />

      <header className="sv-top">
        <div className="sv-shell sv-top__row">
          <Link to="/" className="sv-logo" aria-label="AllerCarte">
            <img src={`${process.env.PUBLIC_URL || ""}/allercarte-logo-horizontal.svg`} alt="" width="659" height="126" />
            <span className="lx-mark" aria-hidden="true">{BRAND_MARK}</span>
          </Link>
          <LanguageSwitch />
        </div>
        <div
          className="sv-progress"
          role="progressbar"
          aria-label={result ? copy.done.title : copy.progress(step + 1, QUESTIONS.length)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(done * 100)}
        >
          <span style={{ transform: `scaleX(${done})` }} />
        </div>
      </header>

      {/* data-private: no tap or pointer position over the answers is recorded. */}
      <main className="sv-shell sv-main" data-private>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={result || question.id}
            className="sv-step"
            initial={{ opacity: 0, x: move }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -move }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {result ? (
              <Thanks copy={copy} screened={result === "out"} headingRef={headingRef} />
            ) : (
              <div className="sv-q">
                <div className="sv-head">
                  {step === 0 && (
                    <div className="sv-intro">
                      <p className="sv-intro__kicker">{copy.kicker}</p>
                      <p>
                        {copy.lead} <Link to="/privacy">{copy.privacy}</Link>
                      </p>
                    </div>
                  )}

                  <div className="sv-meta">
                    {step > 0 && (
                      <button type="button" className="sv-back" onClick={goBack} disabled={sending}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m15 6-6 6 6 6" />
                        </svg>
                        {copy.back}
                      </button>
                    )}
                    <span className="sv-count">{copy.progress(step + 1, QUESTIONS.length)}</span>
                  </div>

                  <h1 id="sv-question" ref={headingRef} tabIndex={-1} className="sv-question">
                    {text.q}
                  </h1>
                  {text.hint && (
                    <p className="sv-hint" aria-live="polite">{full ? text.full : text.hint}</p>
                  )}

                </div>

                <div className="sv-body">
                  <div className="sv-options" role="group" aria-labelledby="sv-question">
                    {question.options.map((option) => {
                      const selected = question.type === "multi"
                      ? Boolean(value && value.includes(option))
                      : value === option;
                      return (
                        <Option
                          key={option}
                          multi={question.type === "multi"}
                          selected={selected}
                          disabled={Boolean(full) && !selected}
                          label={text.o[option]}
                          meter={question.meter ? option : undefined}
                          onClick={() => choose(option)}
                        />
                      );
                    })}
                  </div>

                  {needsButton && (
                    <div className="sv-actions">
                      {screening && <p className="sv-actions__note">{copy.endsHere}</p>}
                      {failed && <p className="sv-actions__error" role="alert">{copy.error}</p>}
                      <button
                        type="button"
                        className="lx-btn sv-btn"
                        onClick={onContinue}
                        disabled={sending || !isAnswered(question, answers)}
                        >
                        {sending && <span className="sv-spinner" aria-hidden="true" />}
                        {sending ? copy.sending : screening ? copy.finish : isLast ? copy.send : copy.next}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
