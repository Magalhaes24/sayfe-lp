// Writes one anonymous response to Firestore over REST. Nothing identifies the
// person: no cookie, visitor id, IP or contact detail goes into the document.
// firestore.rules only allows a validated create; reading is admin-only.

const API_KEY = process.env.REACT_APP_FIREBASE_API_KEY;
const PROJECT_ID = process.env.REACT_APP_FIREBASE_PROJECT_ID;
const DATABASE = `projects/${PROJECT_ID}/databases/(default)`;
const TIMEOUT_MS = 12000;

export function newResponseId() {
  const bytes = new Uint8Array(12);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function encode(value) {
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  if (typeof value === "number") return { integerValue: String(value) };
  return { stringValue: value };
}

// Local testing: sessionStorage.setItem("ac_dry", "1") keeps answers in the browser.
function dryRun() {
  if (process.env.NODE_ENV !== "development") return false;
  try {
    return window.sessionStorage.getItem("ac_dry") === "1";
  } catch (error) {
    return false;
  }
}

async function appCheckToken() {
  if (!process.env.REACT_APP_RECAPTCHA_SITE_KEY) return "";
  const mod = await import("../analytics/appCheck");
  return Promise.race([
    mod.fetchAppCheckToken(),
    new Promise((resolve) => window.setTimeout(() => resolve(""), 5000))
  ]);
}

// `attempt` keeps the id between retries, so a response is never stored twice.
export async function submitSurvey(data, attempt) {
  if (dryRun()) {
    window.__acSurvey = (window.__acSurvey || []).concat([data]);
    return;
  }
  if (!API_KEY || !PROJECT_ID) throw new Error("Firebase is not configured.");

  const token = await appCheckToken().catch(() => "");
  const fields = {};
  Object.keys(data).forEach((key) => {
    fields[key] = encode(data[key]);
  });

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`https://firestore.googleapis.com/v1/${DATABASE}/documents:commit?key=${API_KEY}`, {
      method: "POST",
      headers: token
        ? { "Content-Type": "application/json", "X-Firebase-AppCheck": token }
        : { "Content-Type": "application/json" },
      body: JSON.stringify({
        writes: [
          {
            update: { name: `${DATABASE}/documents/survey_responses/${attempt.id}`, fields },
            updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
            currentDocument: { exists: false }
          }
        ]
      }),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timer);
  }

  // 409: the id is already taken, so an earlier attempt did get through.
  if (response.ok || response.status === 409) return;
  throw new Error(`Survey not saved (${response.status}).`);
}
