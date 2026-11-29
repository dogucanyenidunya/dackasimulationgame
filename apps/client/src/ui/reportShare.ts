// The year-end report card as a picture to share: drawn on a canvas in the popups' navy and gold, then handed to the
// phone's share sheet (navigator.share with a file) or, where that isn't there, saved as a PNG.
import { getLang, L } from '../i18n';
import { paintCharacter } from '../art/character';
import type { CharacterLook } from '../art/character';
import { BODY_FONT, TITLE_FONT, fitTitleFont, titleCase } from './fonts';

export interface ReportCardData {
  name: string;
  look: CharacterLook;
  classLabel: string;
  behavior: string;
  grades: { name: string; avg: number }[];
  gpa: number;
  cert: string;
  becoming: string;
  friends: string[];
}

const W = 1080;
const GOLD = '#c9a356', GOLD_HI = '#f0d69a', INK = '#e8e1d0', MUTE = '#9aa3b2', BG1 = '#1b2638', BG2 = '#0f1622';

/** long text cut to fit, with an ellipsis */
function clip(c: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (c.measureText(text).width <= maxW) return text;
  let s = text;
  while (s.length > 1 && c.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
  return `${s}…`;
}

/** text wrapped to `maxW`, at most `lines` lines */
function wrap(c: CanvasRenderingContext2D, text: string, maxW: number, lines: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    const next = cur ? `${cur} ${w}` : w;
    if (c.measureText(next).width <= maxW || !cur) cur = next;
    else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; out[lines - 1] = clip(c, `${out[lines - 1]} …`, maxW); }
  return out;
}

export function drawReportCard(d: ReportCardData): HTMLCanvasElement {
  const lang = getLang();
  const rowH = 58;
  // the content goes on a tall layer first; the card is then cut to fit it and framed
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = 2600;
  const c = cv.getContext('2d')!;

  const left = 96, right = W - 96;
  c.textBaseline = 'alphabetic';

  // header: the label, the portrait and the name
  c.fillStyle = GOLD; c.textAlign = 'center';
  c.font = `700 30px ${TITLE_FONT}`;
  c.fillText(titleCase(L({ tr: 'Karne · 1. Yıl', en: 'Report card · Year 1' }), lang), W / 2, 118);

  const bust = document.createElement('canvas');
  bust.width = 144; bust.height = 144;
  paintCharacter(bust, d.look, 0, 0, { bust: true });
  const px = W / 2, py = 250, r = 96;
  c.save();
  c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.closePath();
  const pg = c.createRadialGradient(px - 20, py - 30, 10, px, py, r);
  pg.addColorStop(0, '#3a4a66'); pg.addColorStop(1, '#141c2a');
  c.fillStyle = pg; c.fill(); c.clip();
  c.imageSmoothingEnabled = false;
  c.drawImage(bust, px - r, py - r, r * 2, r * 2);
  c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.arc(px, py, r + 3, 0, Math.PI * 2); c.stroke();

  c.fillStyle = GOLD_HI;
  c.font = fitTitleFont(c, titleCase(d.name, lang), 60, right - left);
  c.fillText(titleCase(d.name, lang), W / 2, 432);
  c.fillStyle = MUTE; c.font = `500 30px ${BODY_FONT}`;
  c.fillText(`${d.classLabel} · ${L({ tr: 'Davranış', en: 'Behavior' })}: ${d.behavior}`, W / 2, 482);

  // the grades
  let y = 556;
  const rule = (yy: number, a = 0.25) => { c.strokeStyle = `rgba(201,163,86,${a})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(left, yy); c.lineTo(right, yy); c.stroke(); };
  c.textAlign = 'left'; c.fillStyle = GOLD; c.font = `700 24px ${TITLE_FONT}`;
  c.fillText(titleCase(L({ tr: 'Ders ortalamaları', en: 'Subject averages' }), lang), left, y);
  y += 22; rule(y, 0.5);
  for (const g of d.grades) {
    y += rowH;
    c.textAlign = 'left'; c.fillStyle = INK; c.font = `500 32px ${BODY_FONT}`;
    c.fillText(clip(c, g.name, right - left - 120), left, y - 18);
    c.textAlign = 'right'; c.font = `700 34px ${BODY_FONT}`;
    c.fillStyle = !g.avg ? MUTE : g.avg >= 85 ? GOLD_HI : g.avg >= 50 ? INK : '#e08a7a';
    c.fillText(g.avg ? String(g.avg) : '—', right, y - 18);
    rule(y);
  }
  y += 70;
  c.textAlign = 'left'; c.fillStyle = GOLD_HI; c.font = `700 36px ${TITLE_FONT}`;
  c.fillText(titleCase(L({ tr: 'Ortalama', en: 'Average' }), lang), left, y);
  c.textAlign = 'right'; c.font = `800 52px ${BODY_FONT}`;
  c.fillText(String(d.gpa), right, y + 4);

  // the certificate on a wine ribbon
  if (d.cert) {
    y += 50;
    c.fillStyle = '#6e2433'; c.fillRect(left, y, right - left, 76);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(left, y, right - left, 76);
    c.fillStyle = '#fbe9d0'; c.textAlign = 'center'; c.font = `700 34px ${BODY_FONT}`;
    c.fillText(d.cert, W / 2, y + 50);
    y += 76;
  }

  // who you're becoming and your friends
  const block = (label: string, text: string, lines: number) => {
    y += 70;
    c.textAlign = 'left'; c.fillStyle = GOLD; c.font = `700 24px ${TITLE_FONT}`;
    c.fillText(titleCase(label, lang), left, y);
    c.fillStyle = INK; c.font = `500 30px ${BODY_FONT}`;
    for (const line of wrap(c, text, right - left, lines)) { y += 42; c.fillText(line, left, y); }
  };
  block(L({ tr: 'Kim oluyorsun', en: "Who you're becoming" }), d.becoming, 2);
  block(L({ tr: 'Arkadaşların', en: 'Your friends' }), d.friends.join(', ') || '—', 2);

  // the card: navy with a gold double frame, the content on it, the game's name at the foot
  const H = Math.ceil(y + 190);
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const o = out.getContext('2d')!;
  const bg = o.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, BG1); bg.addColorStop(1, BG2);
  o.fillStyle = bg; o.fillRect(0, 0, W, H);
  const glow = o.createRadialGradient(W / 2, 120, 20, W / 2, 120, 700);
  glow.addColorStop(0, 'rgba(201,163,86,0.18)'); glow.addColorStop(1, 'rgba(201,163,86,0)');
  o.fillStyle = glow; o.fillRect(0, 0, W, H);
  o.strokeStyle = GOLD; o.lineWidth = 3; o.strokeRect(28, 28, W - 56, H - 56);
  o.strokeStyle = 'rgba(201,163,86,0.4)'; o.lineWidth = 1.5; o.strokeRect(42, 42, W - 84, H - 84);
  o.drawImage(cv, 0, 0);
  o.textAlign = 'center'; o.fillStyle = GOLD; o.font = `700 40px ${TITLE_FONT}`;
  o.fillText('DAÇKA', W / 2, H - 92);
  return out;
}

/** shares the card as a PNG (the share sheet where there is one, otherwise a download); says how it went */
export async function shareReportCard(d: ReportCardData): Promise<'shared' | 'saved' | 'cancelled'> {
  await document.fonts?.ready;
  const cv = drawReportCard(d);
  const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/png'));
  if (!blob) throw new Error('no image');
  const file = new File([blob], `dacka-karne-${d.name.replace(/\s+/g, '-').toLowerCase()}.png`, { type: 'image/png' });
  const text = L({ tr: `Daçka'da 1. yılımı ${d.gpa} ortalamayla bitirdim!`, en: `I finished my first year at Daçka with a ${d.gpa} average!` });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Daçka', text }); return 'shared'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'saved';
}
