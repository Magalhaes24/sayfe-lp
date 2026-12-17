// Example data for the hero demo on /lab. The restaurants are made up; the
// dishes carry the allergens they usually have. Allergen keys follow the
// order of home.allergens in translations.js, so labels come from there.
export const ALLERGEN_KEYS = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs"
];

// Shown first in the compact chip row; the rest open from "+8".
export const QUICK_ALLERGENS = ["gluten", "milk", "eggs", "fish", "molluscs", "nuts"];

// Category index: 0 mains, 1 starters, 2 desserts (home.mock.categories).
export const RESTAURANTS = [
  {
    id: "tasca",
    name: "Tasca do Largo",
    town: "Lisboa",
    address: "Largo do Carmo 8",
    pin: { left: 26, top: 64 },
    dishes: [
      { name: "Polvo à lagareiro", price: 18.5, cat: 0, contains: ["molluscs"], confirmed: true },
      { name: "Arroz de pato", price: 14, cat: 0, contains: [], traces: ["gluten"], confirmed: false },
      { name: "Lulas grelhadas", price: 15.5, cat: 0, contains: ["molluscs"], traces: ["gluten"] },
      { name: "Bacalhau com natas", price: 13.9, cat: 0, contains: ["fish", "milk", "gluten"], confirmed: true },
      { name: "Caldo verde", price: 3.5, cat: 1, contains: ["gluten"], confirmed: true },
      { name: "Pataniscas de bacalhau", price: 6, cat: 1, contains: ["fish", "gluten", "eggs"], confirmed: true },
      { name: "Arroz doce", price: 4, cat: 2, contains: ["milk", "eggs"], confirmed: true },
      { name: "Mousse de chocolate", price: 4.5, cat: 2, contains: ["eggs", "milk"], traces: ["nuts"] }
    ]
  },
  {
    id: "ribeira",
    name: "Marisqueira da Ribeira",
    town: "Porto",
    address: "Rua da Ribeira 21",
    pin: { left: 70, top: 30 },
    dishes: [
      { name: "Arroz de marisco", price: 22, cat: 0, contains: ["crustaceans", "molluscs", "fish", "celery"] },
      { name: "Dourada grelhada", price: 16, cat: 0, contains: ["fish"], traces: ["molluscs"] },
      { name: "Gambas ao alho", price: 12, cat: 1, contains: ["crustaceans"], traces: ["gluten"] },
      { name: "Amêijoas à Bulhão Pato", price: 14.5, cat: 1, contains: ["molluscs", "sulphites"] },
      { name: "Salada mista", price: 5, cat: 1, contains: [], traces: ["molluscs"] },
      { name: "Pudim flan", price: 4, cat: 2, contains: ["eggs", "milk"] }
    ]
  },
  {
    id: "central",
    name: "Café Central",
    town: "Coimbra",
    address: "Praça 8 de Maio 7",
    pin: { left: 46, top: 46 },
    dishes: [
      { name: "Francesinha", price: 13, cat: 0, contains: ["gluten", "milk", "eggs", "mustard"] },
      { name: "Bitoque", price: 11, cat: 0, contains: ["eggs"], traces: ["gluten"] },
      { name: "Tosta mista", price: 4, cat: 1, contains: ["gluten", "milk"], confirmed: true },
      { name: "Sopa de legumes", price: 2.5, cat: 1, contains: ["celery", "gluten"], confirmed: true },
      { name: "Pastel de nata", price: 1.4, cat: 2, contains: ["gluten", "eggs", "milk"], confirmed: true },
      { name: "Salada de fruta", price: 3, cat: 2, contains: [], traces: ["gluten"] }
    ]
  },
  {
    id: "alianca",
    name: "Pastelaria Aliança",
    town: "Lisboa",
    address: "Rua Garrett 12",
    pin: { left: 14, top: 26 },
    dishes: [
      { name: "Prego no pão", price: 5.5, cat: 0, contains: ["gluten", "mustard"] },
      { name: "Tosta mista", price: 4, cat: 1, contains: ["gluten", "milk"] },
      { name: "Pastel de nata", price: 1.4, cat: 2, contains: ["gluten", "eggs", "milk"] },
      { name: "Bola de Berlim", price: 1.8, cat: 2, contains: ["gluten", "eggs", "milk"] },
      { name: "Torrada com manteiga", price: 2, cat: 1, contains: ["gluten", "milk"] }
    ]
  },
  {
    id: "cais",
    name: "Cervejaria do Cais",
    town: "Porto",
    address: "Cais da Ribeira 4",
    pin: { left: 50, top: 18 },
    dishes: [
      { name: "Bife à casa", price: 16, cat: 0, contains: [], traces: ["milk"], confirmed: true },
      { name: "Arroz de tamboril", price: 19, cat: 0, contains: ["fish", "crustaceans", "celery"] },
      { name: "Gambas à guilho", price: 14, cat: 1, contains: ["crustaceans"], traces: ["gluten"] },
      { name: "Ameijoas ao natural", price: 13, cat: 1, contains: ["molluscs", "sulphites"], confirmed: true },
      { name: "Pudim de ovos", price: 3.5, cat: 2, contains: ["eggs", "milk"] }
    ]
  },
  {
    id: "mercado",
    name: "Taberna do Mercado",
    town: "Coimbra",
    address: "Rua Direita 31",
    pin: { left: 60, top: 84 },
    dishes: [
      { name: "Frango panado", price: 10, cat: 0, contains: ["gluten", "eggs"] },
      { name: "Pica-pau", price: 11, cat: 0, contains: ["gluten"] },
      { name: "Salada de polvo", price: 9, cat: 1, contains: ["molluscs"] },
      { name: "Queijo da serra", price: 8, cat: 1, contains: ["milk"] },
      { name: "Arroz doce", price: 3, cat: 2, contains: ["milk", "eggs"] }
    ]
  },
  {
    id: "pasto",
    name: "Casa de Pasto",
    town: "Faro",
    address: "Rua do Município 6",
    pin: { left: 66, top: 58 },
    dishes: [
      { name: "Cozido à portuguesa", price: 12, cat: 0, contains: [], traces: ["gluten"] },
      { name: "Bacalhau à Brás", price: 13, cat: 0, contains: ["fish", "eggs"] },
      { name: "Sopa de peixe", price: 5, cat: 1, contains: ["fish", "crustaceans", "celery"] },
      { name: "Ovos mexidos", price: 6, cat: 1, contains: ["eggs"] },
      { name: "Leite-creme", price: 3.5, cat: 2, contains: ["eggs", "milk"] }
    ]
  },
  {
    id: "patio",
    name: "O Pátio",
    town: "Faro",
    address: "Rua de Santo António 12",
    pin: { left: 80, top: 74 },
    dishes: []
  }
];

export function dishState(dish, picked) {
  const hit = dish.contains.filter((a) => picked.includes(a));
  if (hit.length) return { tone: "danger", hit };
  const trace = (dish.traces || []).filter((a) => picked.includes(a));
  if (trace.length) return { tone: "warn", hit: trace };
  return { tone: dish.confirmed ? "safe" : "likely", hit: [] };
}

// A restaurant takes the colour of its best dish, as on the app's map.
const RANK = ["safe", "likely", "warn", "danger"];
export function restaurantTone(restaurant, picked) {
  if (!restaurant.dishes.length) return "nodata";
  const best = Math.min(
    ...restaurant.dishes.map((d) => RANK.indexOf(dishState(d, picked).tone))
  );
  return RANK[best];
}

export const DEMO_COPY = {
  pt: {
    playing: "A mostrar exemplos",
    paused: "Em pausa",
    pause: "Pausar a demonstração",
    resume: "Continuar a demonstração",
    pick: "Que alergias tens?",
    more: (n) => `+${n}`,
    less: "Menos",
    clear: "Limpar",
    restaurant: "Restaurante",
    allergies: (n) => (n === 1 ? "1 alergia" : `${n} alergias`),
    filters: "Filtros",
    answer: (n) => (n === 1 ? "prato para ti" : "pratos para ti"),
    outOf: (n) => `de ${n} na carta`,
    onlySafe: "Só sem as minhas alergias",
    groups: { free: "Para ti", warn: "Pergunta ao restaurante", danger: "Fora da tua carta" },
    none: "Nenhum prato desta secção serve para ti.",
    noMenu: "Ainda não há menu deste restaurante.",
    photo: "Fotografar o menu",
    state: {
      safe: "Sem as tuas alergias, confirmado",
      likely: "Sem as tuas alergias, estimado",
      warn: (list) => `Possível contacto: ${list}`,
      danger: (list) => `Contém ${list}`
    },
    locale: "pt-PT"
  },
  en: {
    playing: "Showing examples",
    paused: "Paused",
    pause: "Pause the demo",
    resume: "Resume the demo",
    pick: "Which allergies do you have?",
    more: (n) => `+${n}`,
    less: "Less",
    clear: "Clear",
    restaurant: "Restaurant",
    allergies: (n) => (n === 1 ? "1 allergy" : `${n} allergies`),
    filters: "Filters",
    answer: (n) => (n === 1 ? "dish for you" : "dishes for you"),
    outOf: (n) => `of ${n} on the menu`,
    onlySafe: "Only what I can eat",
    groups: { free: "For you", warn: "Ask the restaurant", danger: "Not for you" },
    none: "Nothing in this section works for you.",
    noMenu: "There's no menu for this restaurant yet.",
    photo: "Photograph the menu",
    state: {
      safe: "Free of your allergens, confirmed",
      likely: "Free of your allergens, estimated",
      warn: (list) => `Possible cross-contact: ${list}`,
      danger: (list) => `Contains ${list}`
    },
    locale: "en-GB"
  }
};
