// Relationships panel (R): a bar for everyone you know, your friend group and its rivals.
import { L } from '../i18n';
import { BELLETMENS, GROUPS, NPCS, friendLevel } from '../content/npcs';
import { groupLabel, myGroup } from '../game/social';
import { FRIEND_AT, type PlayerState } from '../game/state';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function bar(v: number): string {
  // -100…100 → a centred bar: red to the left, blue to the right
  const w = Math.min(50, Math.abs(v) / 2);
  return `<div class="rel-bar"><span class="mid"></span><i class="${v < 0 ? 'neg' : 'pos'}" style="${v < 0 ? `right:50%` : `left:50%`};width:${w}%"></i></div>`;
}

/** a real player in the relationships list: a friend (online or not) or someone on campus right now */
export interface RealPlayerRow { name: string; friend: boolean; status: string; online: boolean }

export function relationshipsCard(st: PlayerState, classDrawn: boolean, real: RealPlayerRow[] = []): HTMLElement {
  const el = document.createElement('div');
  el.className = 'card missions-card rel-card';
  const gid = myGroup(st);
  const group = GROUPS.find((g) => g.id === gid);
  const rival = group ? GROUPS.find((g) => g.id === group.rival) : undefined;
  const known = [...NPCS, ...BELLETMENS].filter((n) => st.friends[n.id] !== undefined || (classDrawn && n.kind === 'classmate'));
  const members = (id: string) => NPCS.filter((n) => n.group === id && (st.friends[n.id] ?? 0) >= FRIEND_AT).map((n) => n.name).join(', ');
  const sorted = [...known].sort((a, b) => (st.friends[b.id] ?? 0) - (st.friends[a.id] ?? 0));
  const row = (id: string) => {
    const n = [...NPCS, ...BELLETMENS].find((x) => x.id === id)!;
    const v = Math.round(st.friends[id] ?? 0);
    const g = GROUPS.find((x) => x.id === n.group);
    return `<div class="rel-row ${v <= -15 ? 'bad' : v >= FRIEND_AT ? 'good' : ''}">
      <div class="rel-name"><b>${n.kind === 'classmate' ? '★ ' : ''}${esc(n.name)}</b><span>${esc(L(n.role))}${g ? ` · ${esc(groupLabel(g.id, st))}` : ''}</span></div>
      ${bar(v)}
      <div class="rel-level">${esc(L(friendLevel(v)))} <b>${v}</b></div>
    </div>`;
  };
  const groupCounts = GROUPS.map((g) => {
    const members = NPCS.filter((n) => n.group === g.id);
    const friends = members.filter((n) => (st.friends[n.id] ?? 0) >= FRIEND_AT).length;
    return `<div class="sum-row"><span>${esc(groupLabel(g.id, st))}${g.id === gid ? ` <small>· ${L({ tr: 'senin grubun', en: 'your group' })}</small>` : g.id === group?.rival ? ` <small>· ${L({ tr: 'rakip', en: 'rivals' })}</small>` : ''}</span><b>${friends}/${members.length}</b></div>`;
  }).join('');
  el.innerHTML = `
    <div class="panel-head">
      <div><h2>${L({ tr: 'İlişkiler', en: 'Relationships' })}</h2><div class="modal-sub">${L({ tr: '★ = sınıf arkadaşın · arkadaşlık 40\'tan başlar · −15 altı seni sevmez', en: "★ = classmate · friends from 40 · below −15 they don't like you" })}</div></div>
      <button type="button" class="primary">${L({ tr: 'Kapat', en: 'Close' })}</button>
    </div>
    <div class="strength-card" style="margin-top:12px">
      <div class="sc-label">${L({ tr: 'Grubun', en: 'Your group' })}</div>
      ${group
        ? `<div class="sc-name">${esc(groupLabel(group.id, st))}</div>
           <p>${esc(members(group.id))}</p>
           <p>${L({ tr: 'Grubundakilerle arkadaşlığın %25 daha hızlı gelişir ve seni kötü sürprizlere karşı korurlar.', en: 'Friendships with your group grow 25% faster, and they protect you from nasty surprises.' })}</p>
           <div class="sc-keep">⚔ ${L({ tr: 'Rakip grup', en: 'Rival group' })}: <b>${esc(groupLabel(rival!.id, st))}</b></div>`
        : `<p>${L({ tr: 'Henüz bir grubun yok. Aynı arkadaş grubundan en az 2 kişiyle arkadaş olunca o gruba katılırsın.', en: "You don't have a group yet. Become friends with at least 2 people from the same circle to join it." })}</p>`}
    </div>
    <div class="m-section">${L({ tr: 'Gruplardaki arkadaşların', en: 'Your friends in each group' })}</div>
    ${groupCounts}
    ${real.length ? `<div class="m-section">${L({ tr: 'Gerçek oyuncular', en: 'Real players' })} (${real.length})</div>
      ${real.map((r) => `<div class="rel-row real${r.online ? ' good' : ''}">
        <div class="rel-name"><b>${r.friend ? '⭐ ' : '🟢 '}${esc(r.name)}</b><span>${esc(r.status)}</span></div>
        <div class="rel-level">${r.friend ? L({ tr: 'Arkadaşın', en: 'Friend' }) : L({ tr: 'Oyuncu', en: 'Player' })}</div>
      </div>`).join('')}
      <p class="modal-note">${L({ tr: 'Gerçek oyuncu eklemek ya da isteklerini görmek için Arkadaşlar (F).', en: 'To add real players or see requests: Friends (F).' })}</p>` : ''}
    <div class="m-section">${L({ tr: 'Tanıdığın herkes', en: 'Everyone you know' })} (${sorted.length})</div>
    ${sorted.length ? sorted.map((n) => row(n.id)).join('') : `<p>${L({ tr: 'Henüz kimseyle tanışmadın.', en: "You haven't met anyone yet." })}</p>`}`;
  return el;
}
