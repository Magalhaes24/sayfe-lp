import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import SafetyIcon from "../SafetyIcon";
import {
  ALLERGEN_KEYS,
  DEMO_COPY,
  QUICK_ALLERGENS,
  RESTAURANTS,
  dishState,
  restaurantTone
} from "./demoData";
import Icon from "../Icon";
import "./LiveDemo.css";

// Until someone touches the demo it plays itself through these picks.
const AUTOPLAY = [
  { picked: ["gluten"], at: "tasca" },
  { picked: ["gluten", "milk"], at: "tasca" },
  { picked: ["gluten", "milk"], at: "central" },
  { picked: ["molluscs"], at: "ribeira" },
  { picked: ["molluscs"], at: "tasca" },
  { picked: [], at: "tasca" }
];
const AUTOPLAY_MS = 4200;

const isFree = (tone) => tone === "safe" || tone === "likely";

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// Select-only combobox: arrow keys, Enter, Escape, click outside.
function RestaurantSelect({ value, onChange, picked, copy }) {
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(0);
  const wrap = useRef(null);
  const listId = useId();
  const current = RESTAURANTS.find((r) => r.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const choose = (id) => {
    onChange(id);
    setOpen(false);
  };

  const onKey = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setFocus(RESTAURANTS.indexOf(current));
        return;
      }
      const step = e.key === "ArrowDown" ? 1 : -1;
      setFocus((f) => (f + step + RESTAURANTS.length) % RESTAURANTS.length);
    }
    if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(RESTAURANTS[focus].id);
    }
  };

  return (
    <div className={`demo-select${open ? " is-open" : ""}`} ref={wrap}>
      <button
        type="button"
        role="combobox"
        className="demo-select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={copy.restaurant}
        aria-activedescendant={open ? `${listId}-${focus}` : undefined}
        onClick={() => {
          setFocus(RESTAURANTS.indexOf(current));
          setOpen((o) => !o);
        }}
        onKeyDown={onKey}
      >
        <span className="demo-select__value">
          <strong>{current.name}</strong>
          <small>
            {current.address}, {current.town}
          </small>
        </span>
        <span className="demo-select__chev">
          <Chevron />
        </span>
      </button>
      <ul id={listId} role="listbox" className="demo-select__list" aria-label={copy.restaurant}>
        {RESTAURANTS.map((r, i) => (
          <li
            key={r.id}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={r.id === value}
            className={i === focus ? "is-focus" : undefined}
            onPointerEnter={() => setFocus(i)}
            onClick={() => choose(r.id)}
          >
            <span className={`demo-dot demo-tone--${restaurantTone(r, picked)}`} />
            <span className="demo-select__value">
              <strong>{r.name}</strong>
              <small>{r.town}</small>
            </span>
            <span className="demo-select__tick">{r.id === value && <Check />}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Menu categories are selectors, so they are capsules (design system).
function Categories({ items, value, onChange }) {
  return (
    <div className="demo-cats" role="group">
      {items.map((label, i) => (
        <button key={label} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function PinGlyph({ tone, size }) {
  if (tone === "nodata") {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        <path d="M5 12h14M12 5v14" />
      </svg>
    );
  }
  return <SafetyIcon tone={tone} size={size} strokeWidth={2.6} />;
}

function LiveDemo({ t, language, reduceMotion }) {
  const copy = DEMO_COPY[language] || DEMO_COPY.pt;
  const mock = t("home.mock") || {};
  const categories = mock.categories || [];
  const allergenLabels = t("home.allergens") || [];

  const label = (key) => allergenLabels[ALLERGEN_KEYS.indexOf(key)] || key;
  const name = (key) => label(key).replace(/^\S+\s/, "");

  const [picked, setPicked] = useState(AUTOPLAY[0].picked);
  const [restaurantId, setRestaurantId] = useState(AUTOPLAY[0].at);
  const [tab, setTab] = useState(0);
  const [onlySafe, setOnlySafe] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [touched, setTouched] = useState(Boolean(reduceMotion));
  const root = useRef(null);
  const sheet = useRef(null);

  const [paused, setPaused] = useState(false);
  const stepRef = useRef(0);

  // Plays itself while on screen, until someone uses it. The round button
  // pauses it (content that changes on its own needs a pause control).
  useEffect(() => {
    if (touched || paused) return;
    const el = root.current;
    let visible = false;
    const io =
      typeof IntersectionObserver !== "undefined" &&
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
      }, { threshold: 0.4 });
    if (io && el) io.observe(el);
    const id = setInterval(() => {
      if (!visible || document.hidden) return;
      const next = (stepRef.current + 1) % AUTOPLAY.length;
      stepRef.current = next;
      setPicked(AUTOPLAY[next].picked);
      setRestaurantId(AUTOPLAY[next].at);
      setTab(0);
    }, AUTOPLAY_MS);
    return () => {
      clearInterval(id);
      if (io) io.disconnect();
    };
  }, [touched, paused]);

  const stop = () => {
    if (!touched) setTouched(true);
  };

  const restaurant = RESTAURANTS.find((r) => r.id === restaurantId);
  const states = useMemo(
    () => restaurant.dishes.map((d) => ({ dish: d, ...dishState(d, picked) })),
    [restaurant, picked]
  );
  const okCount = states.filter((s) => isFree(s.tone)).length;
  const inTab = states.filter((s) => s.dish.cat === tab);

  const groups = [
    { key: "free", title: copy.groups.free, rows: inTab.filter((s) => isFree(s.tone)) },
    { key: "warn", title: copy.groups.warn, rows: inTab.filter((s) => s.tone === "warn") },
    { key: "danger", title: copy.groups.danger, rows: inTab.filter((s) => s.tone === "danger") }
  ].filter((g) => g.rows.length && (!onlySafe || g.key === "free"));

  const price = (v) =>
    new Intl.NumberFormat(copy.locale, { style: "currency", currency: "EUR" }).format(v);

  const statusText = (s) => {
    const list = s.hit.map(name).join(", ");
    if (s.tone === "danger") return copy.state.danger(list);
    if (s.tone === "warn") return copy.state.warn(list);
    return copy.state[s.tone];
  };

  // Rows travel to their new group: remember where each one was, and slide it
  // from there. A different restaurant or category is a new list, not a move.
  const places = useRef({ key: "", rects: {} });
  useLayoutEffect(() => {
    const host = sheet.current;
    if (!host) return;
    const base = host.getBoundingClientRect().top;
    const next = {};
    host.querySelectorAll("[data-dish]").forEach((el) => {
      next[el.dataset.dish] = el.getBoundingClientRect().top - base;
    });
    const key = `${restaurantId}-${tab}`;
    const prev = places.current;
    if (!reduceMotion && prev.key === key && host.animate) {
      host.querySelectorAll("[data-dish]").forEach((el) => {
        const from = prev.rects[el.dataset.dish];
        if (from === undefined) return;
        const dy = from - next[el.dataset.dish];
        if (Math.abs(dy) < 1) return;
        el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
          duration: 520,
          easing: "cubic-bezier(0.34, 1.3, 0.64, 1)"
        });
      });
    }
    places.current = { key, rects: next };
  });

  const toggle = (key) => {
    stop();
    setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));
  };

  const openRestaurant = (id) => {
    stop();
    setRestaurantId(id);
    setTab(0);
  };

  const chips = showAll ? ALLERGEN_KEYS : QUICK_ALLERGENS;

  return (
    <div className="demo" ref={root}>
      <div className="demo-top">
        <div className="demo-top__head">
          <h3 className="demo-top__title">{copy.pick}</h3>
          <div className="demo-top__tools">
            <button
              type="button"
              className={`demo-clear${picked.length ? " is-shown" : ""}`}
              onClick={() => {
                stop();
                setPicked([]);
              }}
              tabIndex={picked.length ? undefined : -1}
              aria-hidden={!picked.length}
            >
              {copy.clear}
            </button>
            {!touched && (
              <button
                type="button"
                className="demo-auto"
                aria-pressed={paused}
                aria-label={paused ? copy.resume : copy.pause}
                onClick={() => setPaused((v) => !v)}
              >
                {paused ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
                )}
              </button>
            )}
          </div>
        </div>
        <div className={`demo-chips${showAll ? " is-all" : ""}`} role="group" aria-label={copy.pick}>
          {chips.map((key) => {
            const on = picked.includes(key);
            return (
              <button
                key={key}
                type="button"
                className={`demo-chip${on ? " is-on" : ""}`}
                data-allergen={key}
                aria-pressed={on}
                onClick={() => toggle(key)}
              >
                <span className="demo-chip__tile">
                  <Icon name={key} />
                  <svg className="demo-chip__tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                <span className="demo-chip__cap">{name(key)}</span>
              </button>
            );
          })}
          <button
            type="button"
            className="demo-chip demo-chip--more"
            aria-expanded={showAll}
            onClick={() => {
              stop();
              setShowAll((s) => !s);
            }}
          >
            <span className="demo-chip__tile">
              <Icon name={showAll ? "less" : "more"} />
            </span>
            <span className="demo-chip__cap">
              {showAll ? copy.less : copy.more(ALLERGEN_KEYS.length - QUICK_ALLERGENS.length)}
            </span>
          </button>
        </div>
      </div>

      <div className="demo-body">
        <div className="demo-map">
          <svg className="demo-map__art" viewBox="0 0 600 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="600" height="620" fill="var(--demo-land)" />
            <path d="M430 -10 C 470 120 500 200 470 300 C 440 410 520 520 560 640 L 640 640 L 640 -10 Z" fill="var(--demo-water)" />
            <rect x="60" y="70" width="120" height="90" rx="40" fill="var(--demo-park)" />
            <rect x="250" y="440" width="140" height="90" rx="40" fill="var(--demo-park)" />
            <g stroke="var(--demo-road)" fill="none" strokeLinecap="round">
              <path d="M-10 250 L 640 215" strokeWidth="12" />
              <path d="M-10 470 C 150 440 300 500 450 470" strokeWidth="8" />
              <path d="M150 -10 L 175 640" strokeWidth="10" />
              <path d="M330 -10 L 300 640" strokeWidth="12" />
              <path d="M-10 120 L 440 95" strokeWidth="6" />
              <path d="M-10 560 L 440 580" strokeWidth="6" />
              <path d="M230 -10 L 250 250" strokeWidth="5" />
              <path d="M400 250 L 420 640" strokeWidth="5" />
              <path d="M60 250 L 40 640" strokeWidth="5" />
            </g>
          </svg>

          {RESTAURANTS.map((r) => {
            const tone = restaurantTone(r, picked);
            const active = r.id === restaurantId;
            return (
              <button
                key={r.id}
                type="button"
                className={`demo-pin demo-tone--${tone}${active ? " is-active" : ""}`}
                style={{ left: `${r.pin.left}%`, top: `${r.pin.top}%` }}
                aria-label={`${r.name}, ${r.town}`}
                aria-pressed={active}
                onClick={() => openRestaurant(r.id)}
              >
                <PinGlyph tone={tone} size={20} />
              </button>
            );
          })}
        </div>

        <div className="demo-menu" ref={sheet}>
          <RestaurantSelect value={restaurantId} picked={picked} copy={copy} onChange={openRestaurant} />

          {restaurant.dishes.length ? (
            <>
              <p className="demo-answer" aria-live="polite">
                <span className="demo-answer__n">{okCount}</span>
                <span className="demo-answer__t">{copy.answer(okCount)}</span>
              </p>
              <p className="demo-answer__sub">{copy.outOf(states.length)}</p>

              <button
                type="button"
                role="switch"
                aria-checked={onlySafe}
                className="demo-switch"
                onClick={() => {
                  stop();
                  setOnlySafe((v) => !v);
                }}
              >
                <span>{copy.onlySafe}</span>
                <span className="demo-switch__track" aria-hidden="true">
                  <span />
                </span>
              </button>

              <Categories
                items={categories}
                value={tab}
                onChange={(i) => {
                  stop();
                  setTab(i);
                }}
              />

              {groups.length ? (
                groups.map((g) => (
                  <section className="demo-group" key={g.key}>
                    <h4>
                      {g.title} <span>{g.rows.length}</span>
                    </h4>
                    <ul>
                      {g.rows.map((s) => (
                        <li key={s.dish.name} data-dish={s.dish.name} className={`demo-dish demo-tone--${s.tone}`}>
                          <span className="demo-dish__tile">
                            <SafetyIcon tone={s.tone} size={20} strokeWidth={2.4} />
                          </span>
                          <span className="demo-dish__body">
                            <strong>{s.dish.name}</strong>
                            <span className="demo-dish__status">{statusText(s)}</span>
                          </span>
                          <span className="demo-dish__price">{price(s.dish.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))
              ) : (
                <p className="demo-empty">{copy.none}</p>
              )}
            </>
          ) : (
            <div className="demo-nomenu">
              <span className="demo-dish__tile demo-tone--nodata">
                <PinGlyph tone="nodata" size={20} />
              </span>
              <p>{copy.noMenu}</p>
              <a href="https://www.allercarte.com/mapa" className="demo-nomenu__btn">
                {copy.photo}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LiveDemo;
