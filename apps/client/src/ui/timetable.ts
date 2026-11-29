// The week's timetable (Ders programı): Monday to Friday side by side, the six lessons of each day, today's column and
// the lesson going on now picked out. Opened from the clock card (📅) or with P.
import { L } from '../i18n';
import { SUBJECTS } from '../game/state';
import { FIRST_MONDAY, PERIODS, fmtTime, subjectFor, weekday } from '../game/schedule';

const ICONS: Record<string, string> = {
  turkce: '📖', matematik: '➗', fen: '🔬', sosyal: '🌍', ingilizce: '🇬🇧', muzik: '🎵', beden: '⚽', din: '🕌', teknoloji: '🛠',
};

const DAYS = [
  { tr: 'Pazartesi', en: 'Monday' }, { tr: 'Salı', en: 'Tuesday' }, { tr: 'Çarşamba', en: 'Wednesday' },
  { tr: 'Perşembe', en: 'Thursday' }, { tr: 'Cuma', en: 'Friday' },
];

/** a card with this school week's timetable (at the weekend, next week's) */
export function timetableCard(day: number, minutes: number, classLabel: string): HTMLElement {
  const wd = weekday(day);
  // the Monday of the week shown: this one, or the coming one from Saturday on (and before lessons begin, the first)
  let monday = wd >= 5 ? day + (7 - wd) : day - wd;
  if (monday < FIRST_MONDAY) monday = FIRST_MONDAY;
  const lessons = PERIODS.filter((p) => p.kind === 'lesson');
  const nowCol = day >= monday && day < monday + 5 ? day - monday : -1;
  const nowRow = nowCol >= 0 ? lessons.findIndex((p) => minutes >= p.start && minutes < p.end) : -1;
  const subj = (d: number, id: string) => {
    const s = SUBJECTS.find((x) => x.id === subjectFor(d, id))!;
    return `${ICONS[s.id] ?? ''} ${L(s.name)}`.trim();
  };
  const head = DAYS.map((n, i) => `<th class="${i === nowCol ? 'today' : ''}">${L(n)}</th>`).join('');
  const lunch = PERIODS.find((p) => p.id === 'lunch')!;
  const time = (name: string, a: number, b: number) => `<th class="tt-time"><b>${name}</b><span>${fmtTime(a)}–${fmtTime(b)}</span></th>`;
  // (lunch comes between the fourth lesson and the fifth)
  const rows = lessons.map((p, r) => `${p.start > lunch.start && lessons[r - 1]?.start < lunch.start ? `<tr class="tt-break">${time(L(lunch.name), lunch.start, lunch.end)}<td colspan="5">🍽</td></tr>` : ''}<tr>${time(L(p.name), p.start, p.end)}${
    DAYS.map((_, c) => `<td class="${c === nowCol ? 'today' : ''}${c === nowCol && r === nowRow ? ' now' : ''}">${subj(monday + c, p.id)}</td>`).join('')}</tr>`).join('');
  const el = document.createElement('div');
  el.className = 'card timetable-card';
  el.innerHTML = `
    <h2>📅 ${L({ tr: 'Ders programı', en: 'Timetable' })}</h2>
    <div class="modal-sub">${classLabel ? `${classLabel} · ` : ''}${wd >= 5 ? L({ tr: 'Gelecek hafta', en: 'Next week' }) : L({ tr: 'Bu hafta', en: 'This week' })}</div>
    <div class="tt-wrap"><table class="tt">
      <thead><tr><th></th>${head}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <div class="tt-note">${L({ tr: 'Hafta sonu ders yok. Beden Eğitimi sahada: sınıfından ya da Eğitim Binası\'nın kapısından "Spor salonuna git".', en: 'No lessons at the weekend. PE is out on the pitch: "Go to the sports hall" from your classroom or the Eğitim Binası\'s door.' })}</div>
    <div style="margin-top:12px;text-align:right"><button type="button" class="primary">${L({ tr: 'Kapat', en: 'Close' })}</button></div>`;
  return el;
}
