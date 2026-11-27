/**
 * The booking form in the steps a phone can hold (the owner and the
 * conversion review, 27 November 2026), drawn over the kit's two steps:
 *
 *   a long list (more than six services, or any heading over them) is three
 *   steps, the service, the time, your details. The service is a screen of
 *   its own, the list the form's width; a tap on a service with no options
 *   goes on to the time, a service with options opens on them and an option
 *   goes on; a checklist (`combine`) keeps «Next». The time says what was
 *   chosen at its top, «Klassische Maniküre · CHF 55 · Change».
 *   a short list keeps the service and the time on one screen, the services
 *   pills over the days on a phone.
 *   a service already chosen («Book» on a card, `?service=` in a link) opens
 *   on the time.
 *
 * Every step is named, not numbered, and on a phone a bar at the foot of the
 * form holds the choice so far and the next action: the kit's own «Continue»
 * and «Book», moved into it.
 *
 * Nothing of the kit is changed and nothing it reads is replaced: the
 * `<select>` and the checkboxes are still what the element reads and the form
 * sends, the kit's steps still say which half shows (`data-stage`), its
 * «Continue» still checks a day and a time. This adds a step inside the
 * kit's first (`data-bp-step`, service or time), the rows to tap over the
 * `<select>`, the chip, the bar and the names.
 *
 * The words of what this adds are here, in the kit's nine languages: the
 * kit's own list (`@jtakeit/kit/booking/words`) is the published package's.
 */
import { money } from '@jtakeit/kit/money';

/** The names of the steps and the count of a service's options, in each of the kit's languages. */
export const STEP_WORDS = {
  en: { service: 'Service', time: 'Time', details: 'Details', both: 'Service & time', options: { one: 'option', other: 'options' } },
  de: { service: 'Leistung', time: 'Termin', details: 'Angaben', both: 'Leistung & Termin', options: { one: 'Option', other: 'Optionen' } },
  fr: { service: 'Prestation', time: 'Créneau', details: 'Coordonnées', both: 'Prestation et créneau', options: { one: 'option', other: 'options' } },
  it: { service: 'Servizio', time: 'Orario', details: 'Dati', both: 'Servizio e orario', options: { one: 'opzione', other: 'opzioni' } },
  es: { service: 'Servicio', time: 'Horario', details: 'Datos', both: 'Servicio y horario', options: { one: 'opción', other: 'opciones' } },
  pt: { service: 'Serviço', time: 'Horário', details: 'Dados', both: 'Serviço e horário', options: { one: 'opção', other: 'opções' } },
  pl: { service: 'Usługa', time: 'Termin', details: 'Dane', both: 'Usługa i termin', options: { one: 'opcja', few: 'opcje', many: 'opcji', other: 'opcji' } },
  uk: { service: 'Послуга', time: 'Час', details: 'Дані', both: 'Послуга й час', options: { one: 'варіант', few: 'варіанти', many: 'варіантів', other: 'варіанту' } },
  ru: { service: 'Услуга', time: 'Время', details: 'Данные', both: 'Услуга и время', options: { one: 'вариант', few: 'варианта', many: 'вариантов', other: 'варианта' } },
} as const;

interface Said {
  service: string;
  time: string;
  details: string;
  both: string;
  pickService: string;
  services: string;
  change: string;
  next: string;
}

const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
const parse = (value: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};

function attach(form: HTMLFormElement): void {
  // Only over the kit's steps: a form with `ui: false`, or without `steps`,
  // is the plain one, and its <select> stays the choice.
  if (form.dataset.flowOn === '1' || form.dataset.steps !== '1' || !form.dataset.flow) return;
  const stepper = form.querySelector<HTMLOListElement>('.booking__stepper');
  if (!stepper) return;
  form.dataset.flowOn = '1';
  const said = JSON.parse(form.dataset.flowWords ?? '{}') as Said;
  const three = form.dataset.flow === 'three';
  const lang = document.documentElement.lang || form.dataset.locale || 'en';

  const select = form.querySelector<HTMLSelectElement>('select[name="service"]');
  const boxes = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name="service"]')];
  const lone = !select && boxes.length === 0;
  const picks = form.querySelector<HTMLElement>('[data-picks]');
  const services = form.querySelector<HTMLElement>('[data-bp-services]');
  const day = form.querySelector<HTMLInputElement>('input[name="day"]');

  // ── the rows over the <select> ────────────────────────────────────────────
  // Whether the visitor has chosen: a <select> always has a value, its first,
  // and a long list's service step marks nothing until a tap, a card or a link.
  const linked = new URLSearchParams(location.search).getAll('service');
  let chosen = select ? linked.includes(select.value) : boxes.some((box) => box.checked);
  const pickButtons = picks ? [...picks.querySelectorAll<HTMLButtonElement>('[data-pick]')] : [];
  if (select && picks) {
    picks.hidden = false;
    // The kit's drawn list of the <select>, laid after it: the rows say the same.
    const drawn = select.nextElementSibling;
    if (drawn instanceof HTMLElement && drawn.classList.contains('booking__dd')) drawn.hidden = true;
  }
  const syncPicks = () => {
    if (!select) return;
    for (const button of pickButtons) {
      const option = [...select.options].find((one) => one.value === button.dataset.pick);
      const on = (chosen || !three) && select.value === button.dataset.pick;
      button.setAttribute('aria-pressed', String(on));
      // A service nobody performs, or one the chosen master does not do: the
      // element disables its option, and the row with it.
      button.disabled = option?.disabled ?? false;
    }
    // The row of a service whose option is chosen says so, closed or open.
    for (const row of picks?.querySelectorAll<HTMLElement>('[data-pick-row]') ?? []) {
      row.toggleAttribute('data-has-chosen', Boolean(row.querySelector('[data-pick][aria-pressed="true"]')));
    }
  };
  if (select) {
    new MutationObserver(syncPicks).observe(select, { attributes: true, subtree: true, childList: true });
    select.addEventListener('change', syncPicks);
  }

  // ── the names of the steps, in place of the kit's numbers ────────────────
  const kitSteps = [...stepper.querySelectorAll<HTMLLIElement>('.booking__step')];
  const first = kitSteps.find((one) => one.dataset.at === '1');
  const second = kitSteps.find((one) => one.dataset.at === '2');
  if (!first || !second) return;
  first.textContent = three ? said.time : lone ? said.time : said.both;
  second.textContent = said.details;
  let serviceStep: HTMLLIElement | null = null;
  if (three) {
    serviceStep = document.createElement('li');
    serviceStep.className = 'booking__step';
    // Below the kit's first: the kit takes it for a step behind, and this
    // says when it is not.
    serviceStep.dataset.at = '0';
    serviceStep.tabIndex = -1;
    serviceStep.textContent = said.service;
    stepper.prepend(serviceStep);
  }
  stepper.dataset.flow = form.dataset.flow;

  // ── the chip: what was chosen, at the top of the time ─────────────────────
  const chip = document.createElement('div');
  chip.className = 'booking__chip';
  chip.dataset.step = '1';
  chip.dataset.bpChip = '';
  // Gone with the steps once the answer is there, as the kit's own pieces.
  chip.dataset.stepUi = '';
  chip.innerHTML = `<span class="booking__chip-text" data-chip-text></span><button type="button" class="booking__chip-change" data-chip-change>${said.change}</button>`;
  if (three && services) services.insertAdjacentElement('afterend', chip);

  // ── the bar: the choice so far and the next action ───────────────────────
  const bar = document.createElement('div');
  bar.className = 'booking__bar';
  // Gone with the steps once the answer is there (the kit's `data-step-ui`).
  bar.dataset.stepUi = '';
  bar.innerHTML = '<p class="booking__bar-text" data-bar-text><span class="booking__bar-what" data-bar-what></span><span class="booking__bar-when" data-bar-when hidden></span></p><div class="booking__bar-act" data-bar-act></div>';
  const barText = bar.querySelector<HTMLElement>('[data-bar-text]')!;
  const act = bar.querySelector<HTMLElement>('[data-bar-act]')!;
  // The checklist's «Next», on the service step of a long list.
  const onward = document.createElement('button');
  onward.type = 'button';
  onward.className = 'booking__next booking__onward';
  onward.dataset.step = '1';
  onward.dataset.bpOnly = 'service';
  onward.textContent = said.next;
  const need = document.createElement('p');
  need.className = 'booking__need';
  need.dataset.step = '1';
  need.dataset.bpOnly = 'service';
  need.setAttribute('role', 'alert');
  need.hidden = true;
  const kitNext = form.querySelector<HTMLButtonElement>('[data-step-next]');
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]');
  if (three && boxes.length > 0) act.append(onward);
  if (kitNext) {
    kitNext.dataset.bpOnly = 'time';
    act.append(kitNext);
  }
  if (submit) act.append(submit);
  const anchor = form.querySelector('[data-booking-error]') ?? form.querySelector('[data-done]');
  if (anchor) anchor.insertAdjacentElement('afterend', bar);
  else form.append(bar);
  if (three && boxes.length > 0 && services) services.append(need);

  // What is chosen, said once: «Shellac · CHF 75», several «A, B · CHF 130».
  // The bar's line is one line on a phone: several services are said by
  // their number there, «2 Leistungen · CHF 130», so the price is not cut off.
  const what = (short = false): string => {
    if (select) {
      if (three && !chosen) return '';
      const button = pickButtons.find((one) => one.dataset.pick === select.value);
      const option = select.options[select.selectedIndex];
      const name = button?.dataset.pickName || option?.dataset.name || option?.textContent?.trim() || '';
      return [name, button?.dataset.pickPrice ?? ''].filter(Boolean).join(' · ');
    }
    if (boxes.length > 0) {
      const on = boxes.filter((box) => box.checked);
      if (on.length === 0) return '';
      const names = short && on.length > 1 ? `${on.length} ${said.services}` : on.map((box) => box.dataset.pickName || box.value).join(', ');
      if (on.length === 1) return [names, on[0].dataset.pickPrice ?? ''].filter(Boolean).join(' · ');
      const minor = on.reduce((sum, box) => sum + Number(box.dataset.costs ?? 0), 0);
      return minor > 0 && form.dataset.currency ? `${names} · ${money(minor, form.dataset.currency, lang)}` : names;
    }
    const name = form.querySelector('[data-service-one] [data-service-name]')?.textContent?.trim() ?? '';
    return name;
  };
  // The day and the time, once there is a time: «Fr., 28. Nov., 10:30».
  const when = (): string => {
    const slot = form.querySelector<HTMLElement>('[data-slot][aria-pressed="true"]');
    const date = parse(day?.value ?? '');
    if (!slot || !date) return '';
    const time = (slot.textContent ?? '').split('·')[0].trim();
    return `${new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short' }).format(date)}, ${time}`;
  };
  const say = () => {
    syncPicks();
    // Asked for a service and given one: the sentence asking goes.
    if (boxes.some((box) => box.checked)) need.hidden = true;
    const choice = what();
    chip.querySelector('[data-chip-text]')!.textContent = choice;
    chip.hidden = choice === '';
    const at = when();
    // Two lines on a phone, what and when, each cut short on its own: one
    // line of both cut the time off (27 November 2026).
    barText.querySelector('[data-bar-what]')!.textContent = what(true);
    const whenLine = barText.querySelector<HTMLElement>('[data-bar-when]')!;
    whenLine.textContent = at;
    whenLine.hidden = at === '';
    bar.toggleAttribute('data-bar-said', choice !== '' || at !== '');
    // The service step of a long list with one choice has nothing to press:
    // a tap on a row goes on by itself.
    bar.toggleAttribute('data-bar-idle', three && form.dataset.stage === '1' && form.dataset.bpStep === 'service' && boxes.length === 0);
  };

  // ── the steps' states: the kit's two, and the service before them ────────
  const paint = () => {
    const stage = form.dataset.stage ?? '1';
    const pick = form.dataset.bpStep ?? 'time';
    const state = (li: HTMLLIElement, value: 'done' | 'current' | 'ahead') => {
      li.dataset.state = value;
      li.classList.toggle('is-current', value === 'current');
      li.classList.toggle('is-done', value === 'done');
      if (value === 'current') li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    };
    if (serviceStep) {
      const onService = stage === '1' && pick === 'service';
      state(serviceStep, onService ? 'current' : 'done');
      if (stage === '1') state(first, onService ? 'ahead' : 'current');
    }
    say();
  };
  new MutationObserver(paint).observe(form, { attributes: true, attributeFilter: ['data-stage'] });

  const go = (to: 'service' | 'time', focus?: HTMLElement | null) => {
    form.dataset.bpStep = to;
    paint();
    const target = focus ?? (to === 'service' ? serviceStep : first);
    target?.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'start', behavior: smooth() });
  };
  // Back to the first of the kit's steps, where the form is on the second:
  // by the kit's own «Change», so its steps say where they are.
  const backToFirst = () => {
    if (form.dataset.stage === '2') form.querySelector<HTMLButtonElement>('.booking__summary .booking__back')?.click();
  };

  // ── the presses ──────────────────────────────────────────────────────────
  picks?.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const opener = target?.closest<HTMLButtonElement>('[data-pick-open]');
    if (opener) {
      const open = opener.getAttribute('aria-expanded') !== 'true';
      // One service's options open at a time: the list stays a list.
      for (const other of picks.querySelectorAll<HTMLButtonElement>('[data-pick-open][aria-expanded="true"]')) {
        if (other === opener) continue;
        other.setAttribute('aria-expanded', 'false');
        other.parentElement!.querySelector<HTMLElement>('[data-pick-options]')!.hidden = true;
      }
      opener.setAttribute('aria-expanded', String(open));
      opener.parentElement!.querySelector<HTMLElement>('[data-pick-options]')!.hidden = !open;
      return;
    }
    const button = target?.closest<HTMLButtonElement>('button[data-pick]');
    if (!button || button.disabled || !select) return;
    const slug = button.dataset.pick ?? '';
    const moved = select.value !== slug;
    chosen = true;
    if (moved) {
      select.value = slug;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    say();
    if (three) go('time');
  });
  onward.addEventListener('click', () => {
    const any = boxes.some((box) => box.checked);
    need.hidden = any;
    if (!any) {
      need.textContent = said.pickService;
      return;
    }
    go('time');
  });
  chip.querySelector('[data-chip-change]')?.addEventListener('click', () => {
    openOn(select?.value ?? boxes.find((box) => box.checked)?.value ?? '');
    const pressed = pickButtons.find((one) => one.getAttribute('aria-pressed') === 'true') ?? boxes.find((box) => box.checked) ?? null;
    go('service', pressed);
  });

  // A service's place in the list brought open: its heading's disclosure, and
  // the row of a service with options.
  const openOn = (slug: string) => {
    if (!slug) return;
    const at = pickButtons.find((one) => one.dataset.pick === slug) ?? boxes.find((box) => box.value === slug);
    if (!at) return;
    at.closest('details')?.setAttribute('open', '');
    const row = at.closest('[data-pick-row]');
    const opener = row?.querySelector<HTMLButtonElement>('[data-pick-open]');
    if (opener && opener.getAttribute('aria-expanded') !== 'true') opener.click();
  };

  // «Book» on a card (the look's services list): the card chose its service
  // in the form, by the form's own hook, and says so here. A service with
  // options chose nothing yet: the service step opens on its options.
  form.addEventListener('servicechoose', (event) => {
    const detail = (event as CustomEvent<{ service?: string; options?: boolean }>).detail ?? {};
    const slug = detail.service ?? '';
    backToFirst();
    if (detail.options) {
      if (three) form.dataset.bpStep = 'service';
      openOn(slug);
      paint();
      const row = (pickButtons.find((one) => one.dataset.pick === slug) ?? boxes.find((box) => box.value === slug))?.closest<HTMLElement>('[data-pick-row], .options');
      requestAnimationFrame(() => row?.scrollIntoView({ block: 'center', behavior: smooth() }));
      return;
    }
    chosen = true;
    openOn(slug);
    if (three) form.dataset.bpStep = 'time';
    paint();
  });
  form.addEventListener('change', say);
  form.addEventListener('slotchange', say);

  form.dataset.bpStep = three && !chosen ? 'service' : 'time';
  paint();
}

export function steps(): void {
  document.querySelectorAll<HTMLFormElement>('jtk-booking form[data-flow]').forEach(attach);
}
