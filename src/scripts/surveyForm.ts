import { SURVEY_ENDPOINT } from '../data/survey';
import { readSurvey, surveyPlatform } from '../utils/survey';

function requireElement<T extends Element>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`Missing ${selector}`);
  return element;
}

const form = requireElement('#survey-form', HTMLFormElement);
const send = requireElement('#survey-send', HTMLButtonElement);
const status = requireElement('#survey-status', HTMLParagraphElement);
const thanks = requireElement('#survey-thanks', HTMLDivElement);
const failure = requireElement('#survey-failure', HTMLParagraphElement);

function formValues(): ReadonlyMap<string, string> {
  const values = new Map<string, string>();
  new FormData(form).forEach((value, name) => {
    if (typeof value === 'string') values.set(name, value);
  });
  return values;
}

async function submit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  failure.hidden = true;
  const reading = readSurvey(formValues(), surveyPlatform(window.location.search, navigator.userAgent));
  if (!reading.ok) {
    status.textContent = `Please answer: ${reading.missing}`;
    return;
  }
  status.textContent = 'Sending…';
  send.disabled = true;
  try {
    const response = await fetch(SURVEY_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(reading.body),
    });
    if (response.status !== 201 && response.status !== 202) throw new Error(`The survey service answered ${response.status}`);
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  } catch {
    status.textContent = '';
    failure.hidden = false;
    send.disabled = false;
  }
}

form.addEventListener('submit', (event) => {
  void submit(event);
});
