/**
 * The booking flow: the booking form as a sheet of its own, over the page,
 * a screen a step — Service · Time · Details, and the answer — the way a
 * booking app holds it on a phone (the owner, 27 November 2026).
 *
 *   a phone      the whole screen (`100dvh`), the page behind it still; a
 *                head with the way back, the step's name, «1 of 3» and ✕; a
 *                bar in the safe area at its foot with the choice so far and
 *                the one action the step has.
 *   a desktop    the same three screens in a card in the middle, ~720 px,
 *                the bar its foot. One code path: only the CSS differs.
 *   the history  every step is an entry (`?book=service|time|details|done`),
 *                so the phone's own back goes to the step before; closing
 *                takes the entries back and keeps what was chosen, for the
 *                visit.
 *   ways in      a link to `#book` (the hero's «Book», the header's), a link
 *                with `?book` or `?book=service` (a bio), «Book» on a card
 *                (`servicechoose`): a form of one service opens on the time,
 *                a card on the time with its service chosen, a card of a
 *                service with options on the list, at its options.
 *
 *   service      every group a section; tabs over them (two groups or more,
 *                nine services or more) that follow the scroll; a search
 *                (fifteen or more) that reads the options' names too. A tap
 *                goes on to the time; a service with options opens them in
 *                place and an option goes on; a checklist (`combine`) keeps
 *                «Next».
 *   time         what was chosen, «Shellac · CHF 75 · Change»; whom, where
 *                there is a choice, «With: Anyone ▾», a small sheet; a strip
 *                of days to swipe, the month over it, a day with nothing free
 *                dimmed, the first free one chosen on arrival, a calendar for
 *                later dates; every time of the day in three columns under
 *                Morning, Afternoon and Evening. A day with nothing free says
 *                the next free time. A time goes on after a quarter second.
 *   details      the name, the telephone (the business's country code in
 *                it), the email (asked where the confirmation or the payment
 *                needs it), a note folded away, the privacy policy in one
 *                line; the button says what happens — «Pay CHF 150 and book»,
 *                «Book · pay at the salon».
 *   done         the day and the time, where, «Add to calendar», where the
 *                confirmation went and how to cancel, «Done».
 *
 * The kit's element (`@jtakeit/kit` 0.18.0) still does everything the form
 * does: it reads the <select>, the checkboxes, the day and the fields by its
 * hooks, asks for the times, writes them, books and says the answer. This
 * draws the steps, the rows over the <select>, the days and the parts of
 * the day over its fields — by the hooks too, never by its classes — and asks
 * the platform's public availability once more, as the kit's own week does,
 * for which days have a free time.
 *
 * The words are the template's (`STEP_WORDS`), in the kit's nine languages.
 */
import { money } from '@jtakeit/kit/money';
import { lasting } from '@jtakeit/kit/booking/words';
import { partOfHour, to24 } from '@jtakeit/kit/booking/parts';

type Plural = { one: string; few?: string; many?: string; other: string };

/** The flow's own words, in each of the kit's languages. */
export const STEP_WORDS = {
  en: {
    service: 'Service', time: 'Time', details: 'Details', booked: 'Booked', of: '{n} of {m}', back: 'Back', close: 'Close',
    options: { one: 'option', other: 'options' }, search: 'Search services', noMatch: 'No service matches.',
    launchGo: 'Book now', launchTitle: 'Book online', launchLead: 'Choose a service and a time — it takes a minute.',
    calendar: 'Choose another date', nextFree: 'Next free: {when}', full: 'nothing free', closed: 'closed',
    payFull: 'Pay {amount} and book', payDeposit: 'Pay {amount} deposit and book', payBook: 'Pay and book',
    atSalon: 'Book · pay at the salon', onSite: 'Book · pay on the day',
    optional: 'optional', emailWhy: 'For the confirmation and the reminder', needPhone: 'Please give a phone number.', needEmail: 'Please give an email address.',
    addNote: 'Add a note', consent: 'By booking you accept the {link}.', privacy: 'privacy policy',
    addCalendar: 'Add to calendar', sentTo: 'The confirmation goes to {email}.', noEmail: 'No email was given, so no confirmation is sent — add the time to your calendar.',
    cancel: 'To cancel or move it, use the link in the confirmation.', cancelBefore: 'Free of charge up to {span} before.', done: 'Done', directions: 'Directions',
  },
  de: {
    service: 'Leistung', time: 'Termin', details: 'Angaben', booked: 'Gebucht', of: '{n} von {m}', back: 'Zurück', close: 'Schliessen',
    options: { one: 'Option', other: 'Optionen' }, search: 'Leistung suchen', noMatch: 'Keine Leistung gefunden.',
    launchGo: 'Jetzt buchen', launchTitle: 'Online buchen', launchLead: 'Leistung und Termin wählen — in einer Minute erledigt.',
    calendar: 'Anderes Datum wählen', nextFree: 'Nächster freier Termin: {when}', full: 'nichts frei', closed: 'geschlossen',
    payFull: '{amount} bezahlen und buchen', payDeposit: '{amount} Anzahlung bezahlen und buchen', payBook: 'Bezahlen und buchen',
    atSalon: 'Buchen · im Studio bezahlen', onSite: 'Buchen · vor Ort bezahlen',
    optional: 'optional', emailWhy: 'Für die Bestätigung und die Erinnerung', needPhone: 'Bitte geben Sie eine Telefonnummer an.', needEmail: 'Bitte geben Sie eine E-Mail-Adresse an.',
    addNote: 'Notiz hinzufügen', consent: 'Mit der Buchung akzeptieren Sie die {link}.', privacy: 'Datenschutzerklärung',
    addCalendar: 'Zum Kalender hinzufügen', sentTo: 'Die Bestätigung geht an {email}.', noEmail: 'Ohne E-Mail kommt keine Bestätigung — tragen Sie den Termin in Ihren Kalender ein.',
    cancel: 'Absagen oder verschieben können Sie über den Link in der Bestätigung.', cancelBefore: 'Kostenlos bis {span} vorher.', done: 'Fertig', directions: 'Route',
  },
  fr: {
    service: 'Prestation', time: 'Créneau', details: 'Coordonnées', booked: 'Réservé', of: '{n} sur {m}', back: 'Retour', close: 'Fermer',
    options: { one: 'option', other: 'options' }, search: 'Rechercher une prestation', noMatch: 'Aucune prestation trouvée.',
    launchGo: 'Réserver maintenant', launchTitle: 'Réserver en ligne', launchLead: 'Choisissez une prestation et un créneau — en une minute.',
    calendar: 'Choisir une autre date', nextFree: 'Prochain créneau libre : {when}', full: 'complet', closed: 'fermé',
    payFull: 'Payer {amount} et réserver', payDeposit: 'Payer {amount} d’acompte et réserver', payBook: 'Payer et réserver',
    atSalon: 'Réserver · payer au salon', onSite: 'Réserver · payer sur place',
    optional: 'facultatif', emailWhy: 'Pour la confirmation et le rappel', needPhone: 'Veuillez indiquer un numéro de téléphone.', needEmail: 'Veuillez indiquer une adresse e-mail.',
    addNote: 'Ajouter une note', consent: 'En réservant, vous acceptez la {link}.', privacy: 'politique de confidentialité',
    addCalendar: 'Ajouter au calendrier', sentTo: 'La confirmation est envoyée à {email}.', noEmail: 'Sans e-mail, aucune confirmation n’est envoyée — ajoutez le rendez-vous à votre calendrier.',
    cancel: 'Pour annuler ou déplacer, utilisez le lien de la confirmation.', cancelBefore: 'Sans frais jusqu’à {span} avant.', done: 'Terminé', directions: 'Itinéraire',
  },
  it: {
    service: 'Servizio', time: 'Orario', details: 'Dati', booked: 'Prenotato', of: '{n} di {m}', back: 'Indietro', close: 'Chiudi',
    options: { one: 'opzione', other: 'opzioni' }, search: 'Cerca un servizio', noMatch: 'Nessun servizio trovato.',
    launchGo: 'Prenota ora', launchTitle: 'Prenota online', launchLead: 'Scelga un servizio e un orario — basta un minuto.',
    calendar: 'Scegli un’altra data', nextFree: 'Prossimo libero: {when}', full: 'tutto occupato', closed: 'chiuso',
    payFull: 'Paga {amount} e prenota', payDeposit: 'Paga {amount} di acconto e prenota', payBook: 'Paga e prenota',
    atSalon: 'Prenota · paghi in salone', onSite: 'Prenota · paghi sul posto',
    optional: 'facoltativo', emailWhy: 'Per la conferma e il promemoria', needPhone: 'Indichi un numero di telefono.', needEmail: 'Indichi un indirizzo email.',
    addNote: 'Aggiungi una nota', consent: 'Prenotando accetta l’{link}.', privacy: 'informativa sulla privacy',
    addCalendar: 'Aggiungi al calendario', sentTo: 'La conferma va a {email}.', noEmail: 'Senza email non arriva alcuna conferma — aggiunga l’appuntamento al calendario.',
    cancel: 'Per annullare o spostare, usi il link nella conferma.', cancelBefore: 'Gratis fino a {span} prima.', done: 'Fatto', directions: 'Indicazioni',
  },
  es: {
    service: 'Servicio', time: 'Horario', details: 'Datos', booked: 'Reservado', of: '{n} de {m}', back: 'Atrás', close: 'Cerrar',
    options: { one: 'opción', other: 'opciones' }, search: 'Buscar un servicio', noMatch: 'Ningún servicio coincide.',
    launchGo: 'Reservar ahora', launchTitle: 'Reservar en línea', launchLead: 'Elija un servicio y una hora — en un minuto.',
    calendar: 'Elegir otra fecha', nextFree: 'Próximo libre: {when}', full: 'completo', closed: 'cerrado',
    payFull: 'Pagar {amount} y reservar', payDeposit: 'Pagar {amount} de anticipo y reservar', payBook: 'Pagar y reservar',
    atSalon: 'Reservar · pagar en el salón', onSite: 'Reservar · pagar allí',
    optional: 'opcional', emailWhy: 'Para la confirmación y el recordatorio', needPhone: 'Indique un número de teléfono.', needEmail: 'Indique un correo electrónico.',
    addNote: 'Añadir una nota', consent: 'Al reservar acepta la {link}.', privacy: 'política de privacidad',
    addCalendar: 'Añadir al calendario', sentTo: 'La confirmación va a {email}.', noEmail: 'Sin correo no se envía confirmación — añada la cita a su calendario.',
    cancel: 'Para cancelar o cambiarla, use el enlace de la confirmación.', cancelBefore: 'Gratis hasta {span} antes.', done: 'Listo', directions: 'Cómo llegar',
  },
  pt: {
    service: 'Serviço', time: 'Horário', details: 'Dados', booked: 'Reservado', of: '{n} de {m}', back: 'Voltar', close: 'Fechar',
    options: { one: 'opção', other: 'opções' }, search: 'Procurar um serviço', noMatch: 'Nenhum serviço encontrado.',
    launchGo: 'Reservar agora', launchTitle: 'Reservar online', launchLead: 'Escolha um serviço e um horário — num minuto.',
    calendar: 'Escolher outra data', nextFree: 'Próximo livre: {when}', full: 'esgotado', closed: 'fechado',
    payFull: 'Pagar {amount} e reservar', payDeposit: 'Pagar {amount} de sinal e reservar', payBook: 'Pagar e reservar',
    atSalon: 'Reservar · pagar no salão', onSite: 'Reservar · pagar no local',
    optional: 'opcional', emailWhy: 'Para a confirmação e o lembrete', needPhone: 'Indique um número de telefone.', needEmail: 'Indique um endereço de email.',
    addNote: 'Adicionar uma nota', consent: 'Ao reservar, aceita a {link}.', privacy: 'política de privacidade',
    addCalendar: 'Adicionar ao calendário', sentTo: 'A confirmação vai para {email}.', noEmail: 'Sem email não é enviada confirmação — adicione a marcação ao seu calendário.',
    cancel: 'Para cancelar ou mudar, use o link da confirmação.', cancelBefore: 'Grátis até {span} antes.', done: 'Concluído', directions: 'Direções',
  },
  pl: {
    service: 'Usługa', time: 'Termin', details: 'Dane', booked: 'Zarezerwowano', of: '{n} z {m}', back: 'Wstecz', close: 'Zamknij',
    options: { one: 'opcja', few: 'opcje', many: 'opcji', other: 'opcji' }, search: 'Szukaj usługi', noMatch: 'Nie znaleziono usługi.',
    launchGo: 'Zarezerwuj teraz', launchTitle: 'Rezerwacja online', launchLead: 'Wybierz usługę i termin — zajmie to minutę.',
    calendar: 'Wybierz inną datę', nextFree: 'Najbliższy wolny: {when}', full: 'brak wolnych', closed: 'zamknięte',
    payFull: 'Zapłać {amount} i zarezerwuj', payDeposit: 'Zapłać {amount} zaliczki i zarezerwuj', payBook: 'Zapłać i zarezerwuj',
    atSalon: 'Zarezerwuj · płatność w salonie', onSite: 'Zarezerwuj · płatność na miejscu',
    optional: 'opcjonalnie', emailWhy: 'Do potwierdzenia i przypomnienia', needPhone: 'Podaj numer telefonu.', needEmail: 'Podaj adres e-mail.',
    addNote: 'Dodaj uwagę', consent: 'Rezerwując, akceptujesz {link}.', privacy: 'politykę prywatności',
    addCalendar: 'Dodaj do kalendarza', sentTo: 'Potwierdzenie trafi na {email}.', noEmail: 'Bez e-maila nie przyjdzie potwierdzenie — dodaj termin do kalendarza.',
    cancel: 'Aby odwołać lub przenieść, użyj linku z potwierdzenia.', cancelBefore: 'Bezpłatnie do {span} wcześniej.', done: 'Gotowe', directions: 'Dojazd',
  },
  uk: {
    service: 'Послуга', time: 'Час', details: 'Дані', booked: 'Записано', of: '{n} з {m}', back: 'Назад', close: 'Закрити',
    options: { one: 'варіант', few: 'варіанти', many: 'варіантів', other: 'варіанту' }, search: 'Пошук послуги', noMatch: 'Такої послуги немає.',
    launchGo: 'Записатися зараз', launchTitle: 'Запис онлайн', launchLead: 'Оберіть послугу й час — це хвилина.',
    calendar: 'Обрати іншу дату', nextFree: 'Найближчий вільний: {when}', full: 'немає вільного', closed: 'зачинено',
    payFull: 'Оплатити {amount} і записатися', payDeposit: 'Оплатити {amount} завдатку і записатися', payBook: 'Оплатити і записатися',
    atSalon: 'Записатися · оплата в салоні', onSite: 'Записатися · оплата на місці',
    optional: 'необовʼязково', emailWhy: 'Для підтвердження й нагадування', needPhone: 'Вкажіть номер телефону.', needEmail: 'Вкажіть електронну пошту.',
    addNote: 'Додати коментар', consent: 'Записуючись, ви приймаєте {link}.', privacy: 'політику конфіденційності',
    addCalendar: 'Додати в календар', sentTo: 'Підтвердження надійде на {email}.', noEmail: 'Без пошти підтвердження не надійде — додайте запис у календар.',
    cancel: 'Скасувати чи перенести можна за посиланням у підтвердженні.', cancelBefore: 'Безкоштовно до {span} перед візитом.', done: 'Готово', directions: 'Маршрут',
  },
  ru: {
    service: 'Услуга', time: 'Время', details: 'Данные', booked: 'Записано', of: '{n} из {m}', back: 'Назад', close: 'Закрыть',
    options: { one: 'вариант', few: 'варианта', many: 'вариантов', other: 'варианта' }, search: 'Поиск услуги', noMatch: 'Такой услуги нет.',
    launchGo: 'Записаться сейчас', launchTitle: 'Запись онлайн', launchLead: 'Выберите услугу и время — это минута.',
    calendar: 'Выбрать другую дату', nextFree: 'Ближайшее свободное: {when}', full: 'нет свободного', closed: 'закрыто',
    payFull: 'Оплатить {amount} и записаться', payDeposit: 'Оплатить {amount} предоплаты и записаться', payBook: 'Оплатить и записаться',
    atSalon: 'Записаться · оплата в салоне', onSite: 'Записаться · оплата на месте',
    optional: 'необязательно', emailWhy: 'Для подтверждения и напоминания', needPhone: 'Укажите номер телефона.', needEmail: 'Укажите электронную почту.',
    addNote: 'Добавить комментарий', consent: 'Записываясь, вы принимаете {link}.', privacy: 'политику конфиденциальности',
    addCalendar: 'Добавить в календарь', sentTo: 'Подтверждение придёт на {email}.', noEmail: 'Без почты подтверждение не придёт — добавьте запись в календарь.',
    cancel: 'Отменить или перенести можно по ссылке в подтверждении.', cancelBefore: 'Бесплатно до {span} до визита.', done: 'Готово', directions: 'Маршрут',
  },
} satisfies Record<string, Record<string, string | Plural>>;

export type FlowWords = (typeof STEP_WORDS)['en'];

/** What the page knows that the element does not say before booking: the diary's settings and the business's place. */
export interface FlowFacts {
  /** `no`, `deposit` or `full` — the diary's `payment`. */
  payment: string;
  /** The deposit's share, in per cent. */
  deposit: number;
  /** Whether the email must be given: the diary asks for both contacts, or the booking is paid online. */
  emailNeeded: boolean;
  /** The business's country's calling code, «+41». */
  dial: string;
  /** Minutes before the start a visitor may still cancel; 0 to the start; absent if unsaid. */
  cancelUntil?: number;
  /** The address in one line, and a link to it on a map. */
  place: string;
  maps: string;
  business: string;
  /** Whether the business is a salon's kind: «pay at the salon», or «pay on the day». */
  salon: boolean;
}

type Step = 'service' | 'time' | 'details' | 'done';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (): ScrollBehavior => (reduced() ? 'auto' : 'smooth');
const DAY_NAMES = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (value: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};
const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fold = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const esc = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
/** An .ics date: «20261130T081500Z». */
const icsTime = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (text: string) => text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

function attach(form: HTMLFormElement): void {
  if (form.dataset.flowOn === '1' || !form.dataset.flow) return;
  const sheet = form.closest<HTMLDialogElement>('dialog[data-bk-sheet]');
  const root = sheet?.closest<HTMLElement>('[data-bk]');
  if (!sheet || !root) return;
  form.dataset.flowOn = '1';
  const said = JSON.parse(form.dataset.flowWords ?? '{}') as FlowWords;
  const facts = JSON.parse(form.dataset.flowFacts ?? '{}') as FlowFacts;
  // The kit's words, as the build wrote them; the platform's answer replaces
  // a few of them on the page (the element's `hear`), read off the page then.
  const kit = JSON.parse(form.dataset.words ?? '{}') as Record<string, string>;
  const lang = document.documentElement.lang || form.dataset.locale || 'en';
  const api = form.dataset.api ?? '/api/';
  const currency = form.dataset.currency ?? '';

  const $ = <T extends Element = HTMLElement>(sel: string) => form.querySelector<T>(sel);
  const $$ = <T extends Element = HTMLElement>(sel: string) => [...form.querySelectorAll<T>(sel)];
  const select = $<HTMLSelectElement>('select[name="service"]');
  const boxes = $$<HTMLInputElement>('input[type="checkbox"][name="service"]');
  const fixed = select || boxes.length ? null : $<HTMLInputElement>('input[name="service"]');
  const resource = $<HTMLSelectElement>('select[name="resource"]');
  const party = $<HTMLSelectElement>('select[name="party"]');
  const day = $<HTMLInputElement>('input[name="day"]')!;
  const slots = $('[data-slots]')!;
  const hint = $('[data-times-hint]');
  const error = $('[data-booking-error]');
  const done = $('[data-done]');
  const submit = $<HTMLButtonElement>('[data-submit]');
  const phone = $<HTMLInputElement>('input[name="phone"]');
  const email = $<HTMLInputElement>('input[name="email"]');
  const nameInput = $<HTMLInputElement>('input[name="name"]');
  const body = $('[data-bk-body]')!;
  const title = $('[data-bk-title]')!;
  const count = $('[data-bk-count]');
  const backButton = $<HTMLButtonElement>('[data-bk-back]');
  const nextButton = $<HTMLButtonElement>('[data-bk-next]');
  const finish = $<HTMLButtonElement>('[data-bk-finish]');
  const what = $('[data-bk-what]');
  const when = $('[data-bk-when]');
  const bar = $('[data-bk-bar]');

  const order: Step[] = fixed ? ['time', 'details'] : ['service', 'time', 'details'];
  let step: Step = order[0];
  let booked = false;
  const params = new URLSearchParams(location.search);
  // Whether the visitor has chosen: a <select> always has a value, its first,
  // and the list marks nothing until a tap, a card or a link.
  let chosen = select ? params.getAll('service').includes(select.value) : fixed ? true : boxes.some((box) => box.checked);
  let picked = false; // a day chosen by the visitor, not by the flow
  let slot: { start: string; ends: string | null } | null = null;
  let linkTime = Boolean(params.get('time'));

  const services = (): string[] => (select ? (chosen ? [select.value] : []) : fixed ? [fixed.value] : boxes.filter((b) => b.checked).map((b) => b.value));
  const pickOf = (slug: string) => $<HTMLButtonElement>(`[data-pick="${CSS.escape(slug)}"]`);
  // What is chosen: its name, its price in minor units, its length.
  const choice = () => {
    if (select) {
      const one = chosen ? pickOf(select.value) : null;
      const option = select.options[select.selectedIndex];
      if (!chosen) return null;
      return { name: one?.dataset.pickName || option?.dataset.name || option?.textContent?.trim() || '', price: one?.dataset.pickPrice ?? '', minor: Number(one?.dataset.pickCosts ?? 0), takes: Number(one?.dataset.pickTakes ?? 0) };
    }
    if (fixed) {
      const line = $('[data-service-one]');
      return { name: line?.querySelector('[data-service-name]')?.textContent?.trim() ?? '', price: line?.dataset.pickPrice ?? '', minor: Number(line?.dataset.pickCosts ?? 0), takes: Number(line?.dataset.pickTakes ?? 0) };
    }
    const on = boxes.filter((box) => box.checked);
    if (on.length === 0) return null;
    const minor = on.reduce((sum, box) => sum + Number(box.dataset.costs ?? 0), 0);
    const names = on.length > 1 ? `${on.length} ${kit.services ?? ''}`.trim() : on[0].dataset.pickName || on[0].value;
    const price = on.length === 1 ? on[0].dataset.pickPrice ?? '' : minor > 0 && currency ? money(minor, currency, lang) : '';
    return { name: names, price, minor, takes: on.reduce((sum, box) => sum + Number(box.dataset.takes ?? 0), 0) };
  };

  // ── the zone and the clock, as the platform answers them ─────────────────
  let zone = '';
  const dayKey = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: zone || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
    } catch {
      return ymd(new Date(iso));
    }
  };
  const clock = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zone || undefined }).format(new Date(iso));
    } catch {
      return iso.slice(11, 16);
    }
  };
  const dayShort = (d: Date) => new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short' }).format(d);

  // ── the bar and the head ─────────────────────────────────────────────────
  const payable = (minor: number) => {
    if (!currency || minor <= 0) return 0;
    if (facts.payment === 'full') return minor;
    if (facts.payment === 'deposit') return facts.deposit >= 1 && facts.deposit <= 100 ? Math.floor((minor * facts.deposit) / 100) : 0;
    return 0;
  };
  const submitLabel = () => {
    const c = choice();
    const owed = payable(c?.minor ?? 0);
    if (owed > 0) return (facts.payment === 'deposit' ? said.payDeposit : said.payFull).replace('{amount}', money(owed, currency, lang));
    if (facts.payment !== 'no' && facts.payment !== '' && (c?.minor ?? 0) > 0) return said.payBook;
    if ((c?.minor ?? 0) > 0 || c?.price) return facts.salon ? said.atSalon : said.onSite;
    return kit.book ?? 'Book';
  };
  // The element writes «Book» and «Booking…» on the button; between sends it
  // says what happens here.
  const labelSubmit = () => {
    if (!submit || submit.disabled) return;
    const label = submitLabel();
    if (submit.textContent !== label) submit.textContent = label;
  };
  if (submit) {
    submit.removeAttribute('data-say');
    new MutationObserver(labelSubmit).observe(submit, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  }

  const say = () => {
    const c = choice();
    const pressed = slots.querySelector<HTMLElement>('[data-slot][aria-pressed="true"]');
    const date = parse(day.value);
    // Whom, where the visitor chose somebody by name.
    const r = resource?.value ?? '';
    const whom = r && !r.startsWith('class:') && !r.startsWith('empty:') ? resource?.options[resource.selectedIndex]?.textContent?.trim() ?? '' : '';
    // How long, in the service's own words as its row says it — the option
    // chosen, or the services of a checklist together — never the platform's
    // step between times (the owner, 28 November 2026: «Until about 10:00 ·
    // 30 min» under a service of an hour; that line is gone, the bar says it).
    const takes = c && c.takes > 0 ? lasting(c.takes, kit) : '';
    const at = pressed && date ? [`${dayShort(date)}, ${to24((pressed.textContent ?? '').split('·')[0].trim())}`, takes, whom].filter(Boolean).join(' · ') : '';
    const line = c ? [c.name, c.price].filter(Boolean).join(' · ') : '';
    if (what) {
      // The name and the price apart, so a long name is cut and the price is not.
      const name = what.querySelector('[data-bk-what-name]');
      const price = what.querySelector('[data-bk-what-price]');
      if (name && price) {
        name.textContent = c?.name ?? '';
        price.textContent = c?.price ?? '';
      } else what.textContent = line;
    }
    if (when) {
      when.textContent = at;
      when.hidden = at === '';
    }
    const chip = $('[data-chip-text]');
    if (chip) chip.textContent = line;
    if (bar) {
      bar.toggleAttribute('data-said', line !== '' && step !== 'done');
      // The service step of a list with one choice has nothing to press:
      // a tap goes on by itself; with a choice kept, «Next» goes on to it.
      const next = step === 'service' ? line !== '' : step === 'time' ? true : false;
      if (nextButton) {
        nextButton.hidden = !next;
        nextButton.disabled = step === 'time' && !pressed;
      }
      bar.toggleAttribute('data-idle', step === 'service' && line === '');
    }
    labelSubmit();
    syncPicks();
  };

  const paint = () => {
    form.dataset.bkStep = step;
    const at = order.indexOf(step as never);
    title.textContent = step === 'done' ? said.booked : said[step];
    if (count) {
      count.textContent = at >= 0 ? said.of.replace('{n}', String(at + 1)).replace('{m}', String(order.length)) : '';
      count.hidden = at < 0;
    }
    if (backButton) backButton.hidden = at <= 0;
    if (finish) finish.hidden = step !== 'done';
    say();
  };

  // ── the history: a step an entry ─────────────────────────────────────────
  let depth = 0;
  const stack: (Step | null)[] = [null];
  const address = (to: Step | null) => {
    const url = new URL(location.href);
    if (to) url.searchParams.set('book', to);
    else url.searchParams.delete('book');
    if (url.hash === '#book') url.hash = '';
    return url;
  };
  const record = (to: Step, how: 'push' | 'replace') => {
    if (how === 'push') {
      depth += 1;
      stack.length = depth;
      stack[depth] = to;
      history.pushState({ bk: to, bkDepth: depth }, '', address(to));
    } else {
      stack[depth] = to;
      history.replaceState({ bk: to, bkDepth: depth }, '', address(to));
    }
  };

  const lock = (on: boolean) => document.documentElement.classList.toggle('bk-open', on);
  const show = (to: Step, focus = true) => {
    const from = step;
    step = to;
    paint();
    if (to === 'time') arriveTime();
    if (to === 'details') arriveDetails();
    // Forward, the new screen from its top; back to the list, at what was chosen.
    if (to === 'service') {
      const at = select && chosen ? pickOf(select.value) : boxes.find((box) => box.checked) ?? null;
      const row = at?.closest<HTMLElement>('[data-pick-row]') ?? at?.closest<HTMLElement>('[data-search]') ?? null;
      if (row && from !== 'service') requestAnimationFrame(() => scrollToRow(row));
    } else if (from !== to) body.scrollTop = 0;
    if (from !== to && !reduced()) {
      body.classList.remove('is-entering');
      void body.offsetWidth;
      body.classList.add('is-entering');
    }
    if (focus) title.focus({ preventScroll: true });
  };
  const openSheet = () => {
    if (sheet.open) return;
    sheet.showModal();
    lock(true);
  };
  const closeSheet = () => {
    if (sheet.open) sheet.close();
    lock(false);
  };
  /** Opens the flow on a step, as a new entry of the history. */
  const open = (to: Step) => {
    if (booked) to = 'done';
    openSheet();
    record(to, 'push');
    show(to);
  };
  const go = (to: Step) => {
    if (to === step) return;
    record(to, 'push');
    show(to);
  };
  const back = () => {
    const at = order.indexOf(step as never);
    if (at <= 0) return;
    const to = order[at - 1];
    if (depth >= 1 && stack[depth - 1] === to) history.back();
    else {
      record(to, 'replace');
      show(to);
    }
  };
  const close = () => {
    if (depth > 0) history.go(-depth);
    else history.replaceState(history.state, '', address(null));
    closeSheet();
  };
  addEventListener('popstate', (event) => {
    const state = (event.state ?? {}) as { bk?: Step; bkDepth?: number };
    depth = state.bkDepth ?? 0;
    const to = state.bk ?? (new URLSearchParams(location.search).get('book') as Step | null);
    if (!to || !['service', 'time', 'details', 'done'].includes(to)) {
      closeSheet();
      return;
    }
    // Booked: back leaves the flow rather than reopening a form already sent.
    if (booked && to !== 'done') {
      if (depth > 0) history.go(-depth);
      closeSheet();
      return;
    }
    openSheet();
    show(!booked && to === 'done' ? 'details' : to);
  });
  sheet.addEventListener('cancel', (event) => {
    event.preventDefault();
    // A small sheet over this one (whom, the month) closes first, by itself.
    close();
  });
  backButton?.addEventListener('click', back);
  // «Change» on what was chosen: back to the list, at it.
  $('[data-bk-change]')?.addEventListener('click', back);
  $('[data-bk-close]')?.addEventListener('click', close);
  finish?.addEventListener('click', close);
  sheet.addEventListener('click', (event) => {
    // A press on the backdrop, beside the card on a desktop.
    if (event.target === sheet) close();
  });
  nextButton?.addEventListener('click', () => {
    if (step === 'service') {
      if (!choice()) return;
      go('time');
    } else if (step === 'time') {
      if (slots.querySelector('[data-slot][aria-pressed="true"]')) go('details');
    }
  });

  // ── the service: rows over the <select>, tabs, search ────────────────────
  const picks = $('[data-picks]');
  const pickButtons = picks ? [...picks.querySelectorAll<HTMLButtonElement>('[data-pick]')] : [];
  function syncPicks() {
    if (!select) return;
    for (const button of pickButtons) {
      const option = [...select.options].find((one) => one.value === button.dataset.pick);
      button.setAttribute('aria-pressed', String(chosen && select.value === button.dataset.pick));
      // A service nobody performs, or one the chosen master does not do: the
      // element disables its option, and the row with it.
      button.disabled = option?.disabled ?? false;
    }
    for (const row of picks?.querySelectorAll<HTMLElement>('[data-pick-row]') ?? []) {
      row.toggleAttribute('data-has-chosen', Boolean(row.querySelector('[data-pick][aria-pressed="true"]')));
    }
  }
  if (select) new MutationObserver(syncPicks).observe(select, { attributes: true, subtree: true, childList: true });

  const tools = $('[data-bk-tools]');
  const toolsHeight = () => (tools && !tools.hidden ? tools.getBoundingClientRect().height : 0);
  const scrollToRow = (row: HTMLElement) => {
    const top = row.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
    body.scrollTo({ top: Math.max(0, top - toolsHeight() - 24), behavior: 'auto' });
  };
  const expand = (row: Element | null, open: boolean) => {
    const opener = row?.querySelector<HTMLButtonElement>('[data-pick-open]');
    const list = row?.querySelector<HTMLElement>('[data-pick-options]');
    if (!opener || !list) return;
    opener.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  };
  // A service with options opens them in place — rows to tap, or a checklist's boxes.
  $('[data-bp-services]')?.addEventListener('click', (event) => {
    const opener = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-pick-open]') : null;
    if (!opener) return;
    expand(opener.closest('[data-pick-row]'), opener.getAttribute('aria-expanded') !== 'true');
  });
  picks?.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('[data-pick-open]')) return;
    const button = target?.closest<HTMLButtonElement>('button[data-pick]');
    if (!button || button.disabled || !select) return;
    const slug = button.dataset.pick ?? '';
    chosen = true;
    if (select.value !== slug) {
      select.value = slug;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    say();
    // A moment for the row to show it was pressed, then on.
    setTimeout(() => { if (step === 'service') go('time'); }, reduced() ? 0 : 180);
  });
  for (const box of boxes) box.addEventListener('change', say);
  // A checklist's service with options says one of them is ticked, closed or open.
  const markRows = () => {
    if (select) return;
    for (const row of form.querySelectorAll<HTMLElement>('[data-pick-row]')) {
      row.toggleAttribute('data-has-chosen', Boolean(row.querySelector('input[name="service"]:checked')));
    }
  };
  for (const box of boxes) box.addEventListener('change', markRows);

  // The tabs: a press scrolls to its group; the scroll says which is current.
  const tabs = $$<HTMLButtonElement>('[data-bk-tab]');
  const sections = $$<HTMLElement>('[data-bk-run]');
  const tabBar = $('[data-bk-tabs]');
  let tabScrolling = 0;
  const setTab = (at: number) => {
    tabs.forEach((tab, i) => tab.setAttribute('aria-current', i === at ? 'true' : 'false'));
    const tab = tabs[at];
    if (tab && tabBar) {
      const left = tab.offsetLeft - (tabBar.clientWidth - tab.offsetWidth) / 2;
      tabBar.scrollTo({ left: Math.max(0, left), behavior: smooth() });
    }
  };
  tabs.forEach((tab, at) => tab.addEventListener('click', () => {
    const section = sections.find((one) => one.dataset.bkRun === tab.dataset.bkTab);
    if (!section) return;
    setTab(at);
    tabScrolling = Date.now();
    const top = section.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - toolsHeight() + 1;
    body.scrollTo({ top, behavior: smooth() });
  }));
  const follow = () => {
    if (step !== 'service' || tabs.length === 0 || Date.now() - tabScrolling < 600) return;
    const line = body.getBoundingClientRect().top + toolsHeight() + 8;
    let current = 0;
    sections.forEach((section, i) => {
      if (!section.hidden && section.getBoundingClientRect().top <= line) current = i;
    });
    // At the foot of the list, the last group is current, however short.
    if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) current = sections.length - 1;
    if (tabs[current]?.getAttribute('aria-current') !== 'true') setTab(current);
  };
  body.addEventListener('scroll', () => requestAnimationFrame(follow), { passive: true });

  // The search: the names, the options' names too.
  const search = $<HTMLInputElement>('[data-bk-search]');
  const noMatch = $('[data-bk-nomatch]');
  search?.addEventListener('input', () => {
    const q = fold(search.value.trim());
    let any = false;
    for (const section of sections) {
      let shown = 0;
      for (const row of section.querySelectorAll<HTMLElement>('[data-search]')) {
        const all = fold(row.dataset.search ?? '');
        const hit = q === '' || all.includes(q);
        row.hidden = !hit;
        if (hit) shown += 1;
        // A match in an option's name opens the options, those matching first.
        if (row.matches('[data-pick-row]')) {
          const inName = fold(row.dataset.searchName ?? '').includes(q);
          expand(row, q !== '' && hit && !inName);
        }
      }
      section.hidden = shown === 0;
      if (shown > 0) any = true;
    }
    if (noMatch) noMatch.hidden = any;
    if (tabBar) tabBar.hidden = q !== '';
    body.scrollTop = 0;
  });

  // ── the time: whom ───────────────────────────────────────────────────────
  const who = $<HTMLButtonElement>('[data-bk-who]');
  const whoValue = $('[data-bk-who-value]');
  const whoSheet = $<HTMLDialogElement>('[data-bk-who-sheet]');
  const whoList = $('[data-bk-who-list]');
  const drawWho = () => {
    if (!resource || !whoValue) return;
    whoValue.textContent = resource.options[resource.selectedIndex]?.textContent?.trim() ?? '';
    if (!whoList) return;
    whoList.innerHTML = [...resource.options].map((o) => `<button type="button" class="pickup-option" role="option" aria-selected="${o.selected}" data-value="${esc(o.value)}"${o.disabled ? ' disabled' : ''}>${esc(o.textContent ?? '')}</button>`).join('');
  };
  if (resource) {
    new MutationObserver(drawWho).observe(resource, { childList: true, subtree: true, attributes: true, characterData: true });
    resource.addEventListener('change', () => { drawWho(); void freeDays(true); });
    drawWho();
  }
  who?.addEventListener('click', () => {
    drawWho();
    whoSheet?.showModal();
    whoList?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
  });
  whoSheet?.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target === whoSheet || target.closest('[data-bk-who-close]')) { whoSheet.close(); return; }
    const option = target.closest<HTMLButtonElement>('[data-value]');
    if (!option || option.disabled || !resource) return;
    resource.value = option.dataset.value ?? '';
    resource.dispatchEvent(new Event('change', { bubbles: true }));
    whoSheet.close();
    who?.focus();
  });
  whoSheet?.addEventListener('cancel', (event) => event.stopPropagation());

  // ── the time: the days ───────────────────────────────────────────────────
  // Which days have a free time for what is chosen, asked of the platform's
  // public availability over four weeks at a time — the question the kit's
  // own week asks (under the platform's limit of 31 days a question).
  const WINDOW = 28;
  const strip = $('[data-bk-days]');
  const stripRow = $('[data-bk-days-row]');
  const monthLabel = $('[data-bk-month]');
  const openDays = new Set((form.dataset.open ?? '').split(',').filter(Boolean));
  const isOpen = (d: Date) => openDays.size === 0 || openDays.has(DAY_NAMES[(d.getDay() + 6) % 7]);
  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const floor = (() => { const min = parse(day.min); return min && min > today ? min : today; })();
  const last = parse(day.max) ?? plus(floor, 730);
  /** Per day: the first free start, or '' for none; absent while unknown. */
  let free = new Map<string, string>();
  let known: string[] = []; // the windows asked, by their first day
  let freeKey = '';
  let asking = 0;
  const choiceKey = () => {
    const out = new URLSearchParams();
    for (const slug of services()) out.append('service', slug);
    const r = resource?.value ?? '';
    if (r.startsWith('class:')) out.set('class', r.slice(6));
    else if (r && !r.startsWith('empty:')) out.set('resource', r);
    if (party && !party.closest('[data-party-field]')?.hasAttribute('hidden') && party.value) out.set('party', party.value);
    return out;
  };
  async function freeDays(reset = false, from: Date = floor): Promise<void> {
    const key = choiceKey();
    if (!key.has('service')) return;
    const keyText = key.toString();
    if (reset || keyText !== freeKey) {
      free = new Map();
      known = [];
      freeKey = keyText;
    }
    const start = from < floor ? floor : from;
    if (known.includes(ymd(start))) return;
    known.push(ymd(start));
    const to = plus(start, WINDOW);
    const q = new URLSearchParams(key);
    q.set('from', start.toISOString());
    q.set('to', to.toISOString());
    const mine = ++asking;
    try {
      const answer = await fetch(`${api}availability?${q}`, { cache: 'no-store', headers: { 'x-jtk-booking': '1' } });
      if (!answer.ok) return;
      const data = (await answer.json()) as { zone?: string; slots?: { start: string; free?: string[] }[] };
      if (freeKey !== keyText) return;
      if (data.zone) zone = data.zone;
      for (let d = start; d < to; d = plus(d, 1)) if (!free.has(ymd(d))) free.set(ymd(d), '');
      for (const one of data.slots ?? []) {
        if (Array.isArray(one.free) && one.free.length === 0) continue;
        const k = dayKey(one.start);
        if (!free.get(k)) free.set(k, one.start);
      }
      if (mine !== asking && known.length > 1) return;
      drawDays();
      settleDay();
      sayEmpty();
    } catch {
      // Not known: the days stay as the hours draw them.
    }
  }
  /** The first free day chosen on arrival, unless the visitor chose one. */
  const settleDay = () => {
    if (step !== 'time' || picked) return;
    if (day.value && free.get(day.value)) return;
    const first = [...free.entries()].filter(([k, v]) => v && k >= ymd(floor)).sort(([a], [b]) => (a < b ? -1 : 1))[0];
    if (!first) {
      // Nothing in the first four weeks, once they are known: the next four, once.
      if (free.has(ymd(floor)) && known.length < 2) void freeDays(false, plus(floor, WINDOW));
      return;
    }
    if (day.value !== first[0]) setDay(first[0], false);
  };
  const setDay = (value: string, byVisitor: boolean) => {
    if (byVisitor) picked = true;
    day.value = value;
    day.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const stripEnd = () => {
    const chosenDay = parse(day.value);
    const end = plus(floor, WINDOW - 1);
    const far = chosenDay && chosenDay > end ? plus(chosenDay, 13) : end;
    return far > last ? last : far;
  };
  const weekday = new Intl.DateTimeFormat(lang, { weekday: 'short' });
  const monthOf = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' });
  const fullDay = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' });
  let drawnRange = '';
  function drawDays() {
    if (!stripRow) return;
    const end = stripEnd();
    const range = `${ymd(floor)}|${ymd(end)}`;
    if (range !== drawnRange) {
      drawnRange = range;
      const out: string[] = [];
      for (let d = floor; d <= end; d = plus(d, 1)) {
        const value = ymd(d);
        out.push(`<button type="button" class="day" data-bk-day="${value}" data-month="${esc(monthOf.format(d))}"><span class="day-wd">${esc(weekday.format(d).replace(/\.$/, ''))}</span> <span class="day-n">${d.getDate()}</span><span class="day-dot" aria-hidden="true"></span></button>`);
      }
      stripRow.innerHTML = out.join('');
    }
    for (const button of stripRow.querySelectorAll<HTMLButtonElement>('[data-bk-day]')) {
      const value = button.dataset.bkDay ?? '';
      const d = parse(value)!;
      const shut = !isOpen(d);
      const firstFree = free.get(value);
      const full = !shut && firstFree === '';
      const on = value === day.value;
      button.classList.toggle('is-off', shut || full);
      button.setAttribute('aria-pressed', String(on));
      // What it shows first, then the whole date: a name that holds the
      // visible words (WCAG 2.5.3), so a voice saying «Sun 29» finds it.
      const shown = `${weekday.format(d).replace(/\.$/, '')} ${d.getDate()}`;
      button.setAttribute('aria-label', `${shown}, ${fullDay.format(d)}${shut ? `, ${said.closed}` : full ? `, ${said.full}` : ''}`);
      button.toggleAttribute('data-free', Boolean(firstFree));
    }
    markMonth();
  }
  const markMonth = () => {
    if (!stripRow || !monthLabel) return;
    const left = stripRow.getBoundingClientRect().left;
    const first = [...stripRow.querySelectorAll<HTMLElement>('[data-bk-day]')].find((one) => one.getBoundingClientRect().right > left + 8);
    const text = first?.dataset.month ?? '';
    if (monthLabel.textContent !== text) monthLabel.textContent = text.charAt(0).toLocaleUpperCase() + text.slice(1);
  };
  stripRow?.addEventListener('scroll', () => requestAnimationFrame(markMonth), { passive: true });
  stripRow?.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-bk-day]');
    if (!button) return;
    setDay(button.dataset.bkDay ?? '', true);
  });
  const bringDay = (instant = false) => {
    const button = stripRow?.querySelector<HTMLElement>(`[data-bk-day="${day.value}"]`);
    if (!button || !stripRow) return;
    const left = button.offsetLeft - stripRow.clientWidth / 2 + button.offsetWidth / 2;
    stripRow.scrollTo({ left: Math.max(0, left), behavior: instant ? 'auto' : smooth() });
  };
  day.addEventListener('change', () => {
    slot = null;
    const chosenDay = parse(day.value);
    // A day from the month beyond what is known: its four weeks asked.
    if (chosenDay && !free.has(day.value)) void freeDays(false, chosenDay);
    drawDays();
    bringDay();
    say();
  });

  // ── the time: the times, under the parts of the day ──────────────────────
  const daily = form.dataset.scale === 'daily';
  let grouping = false;
  const group = () => {
    if (grouping || daily) return;
    grouping = true;
    for (const heading of slots.querySelectorAll('[data-bk-part-head]')) heading.remove();
    // The day's times, in their order, once each: an answer that brought
    // another day's times too — the teaser's (the owner, 28 November 2026:
    // «Afternoon · Evening · Morning · Afternoon», today's times then
    // tomorrow's) — or brought them out of order is not drawn as it came.
    const seen = new Set<string>();
    const pills: HTMLElement[] = [];
    for (const pill of slots.querySelectorAll<HTMLElement>('[data-slot]')) {
      const start = pill.dataset.start ?? '';
      const at = Date.parse(start);
      if (start && (seen.has(start) || (day.value && !Number.isNaN(at) && dayKey(start) !== day.value)) && pill.getAttribute('aria-pressed') !== 'true') {
        pill.remove();
        continue;
      }
      seen.add(start);
      pills.push(pill);
    }
    const sorted = [...pills].sort((a, b) => (Date.parse(a.dataset.start ?? '') || 0) - (Date.parse(b.dataset.start ?? '') || 0));
    if (sorted.some((pill, i) => pill !== pills[i])) for (const pill of sorted) slots.appendChild(pill);
    let current = '';
    for (const pill of sorted) {
      const hour = Number(to24((pill.textContent ?? '').trim()).slice(0, 2));
      if (Number.isNaN(hour)) continue;
      const part = partOfHour(hour);
      if (part !== current) {
        current = part;
        const heading = document.createElement('p');
        heading.className = 'part-head';
        heading.dataset.bkPartHead = part;
        heading.setAttribute('aria-hidden', 'true');
        heading.textContent = kit[part] ?? part;
        pill.before(heading);
      }
      pill.setAttribute('aria-label', `${kit[part] ?? part}, ${(pill.textContent ?? '').trim()}`);
    }
    grouping = false;
  };
  new MutationObserver((changes) => {
    if (changes.some((one) => one.type === 'childList' && [...one.addedNodes].some((n) => n instanceof HTMLElement && n.matches('[data-slot]')))) group();
    if (changes.some((one) => one.type === 'attributes')) say();
    sayEmpty();
  }).observe(slots, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });

  // A day with nothing free says the next free time, and goes to it.
  const nextFree = $<HTMLButtonElement>('[data-bk-nextfree]');
  function sayEmpty() {
    if (!nextFree) return;
    const empty = Boolean(day.value) && !slots.querySelector('[data-slot]') && Boolean(hint?.textContent?.trim()) && hint?.textContent?.trim() !== '…';
    const after = [...free.entries()].filter(([k, v]) => v && k > day.value).sort(([a], [b]) => (a < b ? -1 : 1))[0];
    if (!empty || !after) {
      nextFree.hidden = true;
      return;
    }
    const d = parse(after[0])!;
    nextFree.textContent = said.nextFree.replace('{when}', `${dayShort(d)}, ${clock(after[1])}`);
    nextFree.dataset.day = after[0];
    nextFree.hidden = false;
  }
  if (hint) new MutationObserver(sayEmpty).observe(hint, { childList: true, characterData: true, subtree: true });
  nextFree?.addEventListener('click', () => {
    const to = nextFree.dataset.day;
    if (to) setDay(to, true);
  });

  // A time stays chosen on the screen; «Next» in the bar goes on (the owner,
  // 27 November 2026: a time that jumped to the details by itself surprised).
  form.addEventListener('slotchange', (event) => {
    const detail = (event as CustomEvent<{ start: string; ends: string | null } | null>).detail;
    slot = detail ? { start: detail.start, ends: detail.ends } : null;
    say();
    // A link that named a time, and the time is free: on to the details.
    if (detail && linkTime && step === 'time') {
      linkTime = false;
      go('details');
    }
  });

  function arriveTime() {
    drawWho();
    drawDays();
    void freeDays().then(() => bringDay(true));
    settleDay();
    requestAnimationFrame(() => bringDay(true));
  }

  // ── the details ──────────────────────────────────────────────────────────
  const prefix = facts.dial ? `${facts.dial} ` : '';
  function arriveDetails() {
    if (phone && prefix && phone.value.trim() === '') phone.value = prefix;
    labelSubmit();
  }
  // «+41 079 123 45 67» is «+41 79 123 45 67»: the trunk zero after the code.
  const tidyPhone = () => {
    if (!phone || !facts.dial) return;
    phone.value = phone.value.replace(new RegExp(`^\\${facts.dial}\\s*0(?=\\d)`), `${facts.dial} `);
  };
  phone?.addEventListener('blur', tidyPhone);
  const noteToggle = $<HTMLButtonElement>('[data-bk-note-open]');
  noteToggle?.addEventListener('click', () => {
    const field = $('[data-bk-note]');
    if (!field) return;
    field.hidden = false;
    noteToggle.hidden = true;
    field.querySelector('textarea')?.focus();
  });
  // Before the element's own check: a telephone, and the email where it is
  // needed. The element still checks the name and that one of the two is
  // given, and the platform checks everything again.
  const blame = (text: string, field: HTMLInputElement) => {
    if (error) {
      error.textContent = text;
      error.hidden = false;
    }
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  };
  form.closest('jtk-booking')?.addEventListener('submit', (event) => {
    if (event.target !== form) return;
    for (const one of [phone, email]) one?.removeAttribute('aria-invalid');
    if (phone) {
      tidyPhone();
      if (phone.value.trim() === facts.dial) phone.value = '';
    }
    if (nameInput && nameInput.value.trim() === '') return; // the element says it
    const digits = (phone?.value ?? '').replace(/\D/g, '');
    let stop = '';
    if (phone && digits.length < 6) { stop = said.needPhone; blame(stop, phone); }
    else if (email && facts.emailNeeded && !/.+@.+\..+/.test(email.value.trim())) { stop = said.needEmail; blame(stop, email); }
    if (stop) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (phone && phone.value === '' && prefix) phone.value = prefix;
    }
  }, true);

  // ── the answer ───────────────────────────────────────────────────────────
  const calendarFile = () => {
    const c = choice();
    const start = slot?.start ?? '';
    if (!start) return '';
    // The visit as long as the service is, where its length is known.
    const ends = c && c.takes > 0 ? new Date(new Date(start).getTime() + c.takes * 60_000).toISOString() : slot?.ends ?? new Date(new Date(start).getTime() + 60 * 60_000).toISOString();
    const summary = [c?.name, facts.business].filter(Boolean).join(' · ');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//jtakeit//booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      `UID:${icsTime(start)}-${Math.random().toString(36).slice(2)}@${location.hostname}`,
      `DTSTAMP:${icsTime(new Date().toISOString())}`, `DTSTART:${icsTime(start)}`, `DTEND:${icsTime(ends)}`,
      `SUMMARY:${icsText(summary)}`,
      ...(facts.place ? [`LOCATION:${icsText(facts.place)}`] : []),
      `URL:${location.origin}${location.pathname}`,
      'END:VEVENT', 'END:VCALENDAR',
    ];
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`;
  };
  const settle = () => {
    if (!done || done.hidden || booked) return;
    booked = true;
    const ics = $<HTMLAnchorElement>('[data-bk-ics]');
    const href = calendarFile();
    if (ics && href) { ics.href = href; ics.hidden = false; }
    const sent = $('[data-bk-sent]');
    const address = email?.value.trim() ?? '';
    if (sent) sent.textContent = address ? said.sentTo.replace('{email}', address) : said.noEmail;
    const cancel = $('[data-bk-cancel]');
    if (cancel) cancel.textContent = [said.cancel, typeof facts.cancelUntil === 'number' && facts.cancelUntil > 0 ? said.cancelBefore.replace('{span}', lasting(facts.cancelUntil, kit)) : ''].filter(Boolean).join(' ');
    go('done');
    // Paid online: the payment is the next thing, said on the button that booked.
    const pay = $<HTMLAnchorElement>('[data-pay]');
    if (pay && !pay.hidden && facts.payment !== 'no') pay.click();
  };
  if (done) new MutationObserver(settle).observe(done, { attributes: true, attributeFilter: ['hidden'] });
  // The time went while the details were filled: back to the times, and the
  // element's sentence said there.
  if (error) new MutationObserver(() => {
    if (step === 'details' && !error.hidden && error.textContent === kit.taken) go('time');
  }).observe(error, { childList: true, characterData: true, subtree: true, attributes: true });

  // ── the ways in ──────────────────────────────────────────────────────────
  const first = () => order[0];
  // «Book» on a card (the look's services list): it chose its service in the
  // form, by the form's own hook; a service with options chose none, and the
  // list opens on them.
  form.addEventListener('servicechoose', (event) => {
    const detail = (event as CustomEvent<{ service?: string; options?: boolean }>).detail ?? {};
    const slug = detail.service ?? '';
    if (detail.options && order.includes('service')) {
      open('service');
      const row = (pickOf(slug) ?? boxes.find((box) => box.value === slug))?.closest<HTMLElement>('[data-pick-row], [data-search]') ?? null;
      expand(row, true);
      if (row) requestAnimationFrame(() => scrollToRow(row));
      return;
    }
    chosen = true;
    say();
    open('time');
  });
  // A link to `#book` anywhere on the page — the hero's, the header's.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.closest('[data-choose]') || sheet.contains(link)) return;
    const url = new URL(link.href, location.href);
    const here = url.origin === location.origin && url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
    if (!here) return;
    if (url.hash === '#book' || (link.matches('[data-bk-open]') || url.searchParams.has('book'))) {
      event.preventDefault();
      open(first());
    }
  });
  // `#book` reached by a link this page did not catch — typed, or another script's.
  addEventListener('hashchange', () => {
    if (location.hash !== '#book') return;
    history.replaceState(history.state, '', address(null));
    open(first());
  });
  // Arrived with `?book`, `?book=time`, `#book`, or a link that chose a service.
  {
    const asked = params.get('book');
    const linked = params.getAll('service').length > 0;
    let to: Step | null = null;
    if (asked !== null || location.hash === '#book') {
      to = (['service', 'time', 'details'].includes(asked ?? '') ? asked : first()) as Step;
      if (!order.includes(to)) to = first();
      // Nothing chosen yet: the step that chooses it.
      if (to !== 'service' && !chosen) to = first();
      if (to === 'details') to = 'time';
    } else if (linked && chosen) to = 'time';
    if (to) {
      openSheet();
      depth = 0;
      history.replaceState({ bk: to, bkDepth: 0 }, '', address(to));
      stack[0] = to;
      show(to, false);
    }
  }
  paint();
}

export function steps(): void {
  document.querySelectorAll<HTMLFormElement>('jtk-booking form[data-flow]').forEach(attach);
}
