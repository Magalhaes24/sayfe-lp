// One answer per browser. The mark only says that the survey was sent from here:
// not what was answered, and it never leaves the browser. It stops accidental and
// casual repeats; a private window or cleared site data gets past it.
export const ANSWERED_KEY = "ac_survey_done";

export function hasAnswered() {
  try {
    return window.localStorage.getItem(ANSWERED_KEY) === "1";
  } catch (error) {
    return false;
  }
}

export function markAnswered() {
  try {
    window.localStorage.setItem(ANSWERED_KEY, "1");
  } catch (error) {
    // Storage blocked: the answer is saved anyway, only the mark is lost.
  }
}
