// Afspraak-demo: dienst, barber, dag en tijd kiezen, daarna staat de afspraak in de agenda van de zaak (agenda.html).
// Demo: alles blijft in deze browser (localStorage). Voor echt gebruik de functies bewaar() en dagPlan() koppelen
// aan de agenda van de zaak (Google Agenda, Supabase of hun boekingssysteem). Instellingen staan in js/zaak.js.
(function () {
  const C = window.ZAAK, KEY = 'afspraken-' + C.id;
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const DAG = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'], DAGL = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const uur = (m) => pad((m / 60) | 0) + ':' + pad(m % 60);
  const euro = (p) => '€ ' + (p % 1 ? p.toFixed(2).replace('.', ',') : p);
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eigen = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return window.__afspraken || []; } };
  const bewaar = (a) => { const l = eigen(); l.push(a); window.__afspraken = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} };
  const vandaag = () => { const d = window.ZAAK_NU ? new Date(window.ZAAK_NU) : new Date(); return d; };
  const dagen = (n) => { const r = [], d = vandaag(); d.setHours(0, 0, 0, 0); for (let i = 0; i < n; i++) { r.push(new Date(d)); d.setDate(d.getDate() + 1); } return r; };
  const open = (d) => ((C.dicht || []).includes(dkey(d)) ? null : C.open[d.getDay()]); // dicht: feestdagen en vrije dagen uit js/zaak.js
  const dienst = (id) => C.diensten.find((x) => x.id === id);
  const barber = (id) => C.barbers.find((x) => x.id === id);

  // Wat er die dag al staat bij een barber: vaste voorbeeldafspraken (elke dag anders, wel steeds hetzelfde) plus wat hier geboekt is.
  function dagPlan(d, bid) {
    const o = open(d), dk = dkey(d), uit = [];
    if (!o) return uit;
    let m = o[0] * 60; const eind = o[1] * 60; let i = 0;
    while (m < eind) {
      const h = hash(dk + bid + i++);
      if (h % 100 < 27) { const s = C.diensten[h % C.diensten.length], len = Math.ceil(s.min / 30) * 30; if (m + len <= eind) { uit.push({ start: m, min: len, dienst: s.naam, demo: true }); m += len; continue; } }
      m += 30;
    }
    const mijn = eigen().filter((a) => a.dag === dk && a.barber === bid).map((a) => ({ start: a.start, min: Math.ceil(dienst(a.dienst).min / 30) * 30, dienst: dienst(a.dienst).naam, naam: a.naam, nieuw: true }));
    return uit.filter((u) => !mijn.some((a) => a.start < u.start + u.min && u.start < a.start + a.min)).concat(mijn).sort((a, b) => a.start - b.start);
  }
  function vrij(d, bid, start, min) {
    const o = open(d); if (!o || start + min > o[1] * 60) return false;
    const nu = vandaag(); if (dkey(d) === dkey(nu) && start <= nu.getHours() * 60 + nu.getMinutes() + 20) return false;
    return !dagPlan(d, bid).some((a) => a.start < start + min && start < a.start + a.min);
  }
  function tijden(d, bid, min) {
    const o = open(d); if (!o) return [];
    const r = [], len = Math.ceil(min / 30) * 30;
    for (let m = o[0] * 60; m + len <= o[1] * 60; m += 30) {
      const wie = bid === 'x' ? C.barbers.filter((b) => vrij(d, b.id, m, len)).map((b) => b.id) : (vrij(d, bid, m, len) ? [bid] : []);
      r.push({ m, wie });
    }
    return r;
  }
  const dagStrip = (lijst, gekozen) => lijst.map((d, i) => `<button type="button" class="bk-dag${open(d) ? '' : ' dicht'}${gekozen === dkey(d) ? ' aan' : ''}" data-dag="${dkey(d)}" ${open(d) ? '' : 'disabled'}><span>${i === 0 ? 'nu' : DAG[d.getDay()]}</span><b>${d.getDate()}</b><i>${MND[d.getMonth()]}</i></button>`).join('');
  const lang = (dk) => { const d = new Date(dk + 'T12:00'); return DAGL[d.getDay()] + ' ' + d.getDate() + ' ' + MND[d.getMonth()]; };

  // ---------- de boekingsflow ----------
  function flow(el) {
    const S = { stap: 0, dienst: null, barber: null, dag: null, start: null, wie: null, naam: '', tel: '' };
    const D = dagen(14), eerste = D.find(open);
    const STAP = ['Dienst', 'Barber', 'Moment', 'Gegevens'], solo = C.barbers.length === 1;
    const eersteDag = () => { const len = dienst(S.dienst).min; return dkey(D.find((x) => tijden(x, S.barber, len).some((t) => t.wie.length)) || eerste); };
    function kop() {
      return `<ol class="bk-stappen">${STAP.map((s, i) => (solo && i === 1) ? '' : `<li class="${i === S.stap ? 'nu' : i < S.stap ? 'klaar' : ''}"><button type="button" data-naar="${i}" ${i < S.stap ? '' : 'disabled'}><em>${solo && i > 1 ? i : i + 1}</em>${s}</button></li>`).join('')}</ol>`;
    }
    function keuze() {
      const s = S.dienst && dienst(S.dienst), b = S.barber && (S.barber === 'x' ? { naam: 'Eerste die vrij is' } : barber(S.barber));
      const r = []; if (s) r.push(`<span>${esc(s.naam)} · ${s.min} min · ${euro(s.prijs)}</span>`); if (b && S.stap > 1) r.push(`<span>${esc(b.naam)}</span>`); if (S.start != null && S.stap > 2) r.push(`<span>${lang(S.dag)} · ${uur(S.start)}</span>`);
      return r.length ? `<div class="bk-keuze">${r.join('')}</div>` : '';
    }
    function teken() {
      let h = kop() + keuze() + '<div class="bk-vlak">';
      if (S.stap === 0) h += `<h3 class="bk-vraag">Waar kom je voor?</h3><div class="bk-lijst">${C.diensten.map((s) => `<button type="button" class="bk-optie${S.dienst === s.id ? ' aan' : ''}" data-dienst="${s.id}"><b>${esc(s.naam)}</b><span>${s.min} min</span><em>${euro(s.prijs)}</em></button>`).join('')}</div>`;
      if (S.stap === 1) h += `<h3 class="bk-vraag">Bij wie?</h3><div class="bk-lijst bk-wie">${[{ id: 'x', naam: 'Eerste die vrij is', rol: 'Snelste plek' }].filter(() => !solo).concat(C.barbers).map((b) => `<button type="button" class="bk-optie${S.barber === b.id ? ' aan' : ''}" data-barber="${b.id}"><i class="bk-kop">${b.id === 'x' ? '✂' : esc(b.naam[0])}</i><b>${esc(b.naam)}</b><span>${esc(b.rol || '')}</span></button>`).join('')}</div>`;
      if (S.stap === 2) {
        const d = D.find((x) => dkey(x) === S.dag), T = tijden(d, S.barber, dienst(S.dienst).min), vrijN = T.filter((t) => t.wie.length).length;
        h += `<h3 class="bk-vraag">Wanneer?</h3><div class="bk-dagen">${dagStrip(D, S.dag)}</div>
          <p class="bk-info">${lang(S.dag)} · ${vrijN ? (vrijN === 1 ? '1 tijd vrij' : vrijN + ' tijden vrij') : 'vol, kies een andere dag'}</p>
          <div class="bk-tijden">${T.map((t) => `<button type="button" class="bk-tijd${S.start === t.m ? ' aan' : ''}" data-tijd="${t.m}" ${t.wie.length ? '' : 'disabled'}>${uur(t.m)}</button>`).join('')}</div>`;
      }
      if (S.stap === 3) h += `<h3 class="bk-vraag">Op welke naam?</h3><form class="bk-form" novalidate>
          <label>Naam<input name="naam" autocomplete="name" value="${esc(S.naam)}" required></label>
          <label>Mobiel nummer<input name="tel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(S.tel)}" placeholder="06" required></label>
          <p class="bk-fout" role="alert" hidden></p>
          <button class="bk-zet" type="submit">Zet in de agenda</button>
          <p class="bk-klein">Demo: er wordt niets verstuurd. Je afspraak blijft in deze browser staan.</p></form>`;
      if (S.stap === 4) {
        const s = dienst(S.dienst), b = barber(S.wie);
        const tekst = `Hoi ${C.naam}, ik heb net geboekt: ${s.naam} bij ${b.naam} op ${lang(S.dag)} om ${uur(S.start)}. Naam: ${S.naam}.`;
        h = `<div class="bk-klaar"><p class="bk-stempel">Staat in de agenda</p>
          <div class="bk-bon"><div><span>Dienst</span><b>${esc(s.naam)}</b></div><div><span>Barber</span><b>${esc(b.naam)}</b></div><div><span>Dag</span><b>${lang(S.dag)}</b></div><div><span>Tijd</span><b>${uur(S.start)} tot ${uur(S.start + s.min)}</b></div><div><span>Naam</span><b>${esc(S.naam)}</b></div><div><span>Prijs</span><b>${euro(s.prijs)}, betalen in de zaak</b></div></div>
          <div class="bk-acties"><a class="bk-knop vol" href="agenda.html?dag=${S.dag}">Bekijk de agenda van de zaak</a><a class="bk-knop" data-ics href="#">Zet in mijn eigen agenda</a><a class="bk-knop" target="_blank" rel="noopener" href="https://wa.me/${C.wa}?text=${encodeURIComponent(tekst)}">Stuur via WhatsApp</a></div>
          <button type="button" class="bk-opnieuw" data-opnieuw>Nog een afspraak maken</button></div>`;
        el.innerHTML = h; el.classList.add('is-klaar'); return;
      }
      el.classList.remove('is-klaar');
      el.innerHTML = h + '</div>';
    }
    function inBeeld(focus) {
      if (window.ZAAK_FILM) return;
      if (el.getBoundingClientRect().top < 70) el.scrollIntoView({ block: 'start' });
      const v = el.querySelector('.bk-vraag, .bk-stempel'); if (v && focus) { v.tabIndex = -1; v.focus({ preventScroll: true }); }
    }
    function ics() {
      const s = dienst(S.dienst), t = (m) => S.dag.replace(/-/g, '') + 'T' + pad((m / 60) | 0) + pad(m % 60) + '00';
      const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + C.id + '//afspraak//NL', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@' + C.id, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + t(S.start), 'DTEND:' + t(S.start + s.min), 'SUMMARY:' + s.naam + ' bij ' + C.naam, 'LOCATION:' + C.adres.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a'); a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt); a.download = 'afspraak-' + C.id + '.ics'; a.click();
    }
    el.addEventListener('click', (e) => {
      const t = e.target.closest('button,a'); if (!t || !el.contains(t)) return;
      const d = t.dataset;
      if (d.naar != null) S.stap = +d.naar;
      else if (d.dienst) { S.dienst = d.dienst; S.start = null; S.stap = 1; if (solo) { S.barber = C.barbers[0].id; S.dag = eersteDag(); S.stap = 2; } }
      else if (d.barber) { S.barber = d.barber; S.start = null; S.dag = eersteDag(); S.stap = 2; }
      else if (d.dag) { S.dag = d.dag; S.start = null; }
      else if (d.tijd) { S.start = +d.tijd; S.wie = tijden(D.find((x) => dkey(x) === S.dag), S.barber, dienst(S.dienst).min).find((x) => x.m === S.start).wie[0]; S.stap = 3; }
      else if ('ics' in d) { e.preventDefault(); ics(); return; }
      else if ('opnieuw' in d) { S.stap = 0; S.dienst = S.barber = S.start = null; }
      else return;
      teken(); inBeeld(!d.dag);
    });
    el.addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; S.naam = f.naam.value.trim(); S.tel = f.tel.value.trim();
      const cijfers = S.tel.replace(/\D/g, ''), fout = f.querySelector('.bk-fout');
      if (!S.naam) { fout.textContent = 'Vul je naam in.'; fout.hidden = false; f.naam.focus(); return; }
      if (cijfers.length < 9 || cijfers.length > 13 || /^(\d)\1+$/.test(cijfers)) { fout.textContent = 'Dit nummer klopt niet. Vul je mobiele nummer in, bijvoorbeeld 06 12 34 56 78.'; fout.hidden = false; f.tel.focus(); return; }
      bewaar({ dag: S.dag, start: S.start, dienst: S.dienst, barber: S.wie, naam: S.naam, tel: S.tel, gemaakt: Date.now() });
      S.stap = 4; teken(); inBeeld(true); el.dispatchEvent(new CustomEvent('geboekt', { bubbles: true }));
    });
    el.kies = (id) => { S.dienst = id; S.start = null; S.stap = 1; if (solo) { S.barber = C.barbers[0].id; S.dag = eersteDag(); S.stap = 2; } teken(); }; // vanuit de prijslijst
    teken();
  }

  // ---------- de agenda van de zaak ----------
  function agenda(el) {
    const D = dagen(14), q = new URLSearchParams(location.search).get('dag');
    let dag = (q && D.some((d) => dkey(d) === q)) ? q : dkey(D.find(open));
    function teken() {
      const d = D.find((x) => dkey(x) === dag), o = open(d), PX = 34;
      let h = `<div class="bk-dagen">${dagStrip(D, dag)}</div><p class="bk-info">${lang(dag)}${o ? ' · open van ' + uur(o[0] * 60) + ' tot ' + uur(o[1] * 60) : ' · gesloten'}</p>`;
      if (o) {
        const rijen = []; for (let m = o[0] * 60; m < o[1] * 60; m += 30) rijen.push(m);
        h += `<div class="ag-rol"><div class="ag" style="--n:${C.barbers.length};--px:${PX}px"><div class="ag-uren"><div class="ag-hoofd"></div>${rijen.map((m) => `<div class="ag-uur">${m % 60 ? '' : uur(m)}</div>`).join('')}</div>` +
          C.barbers.map((b) => { const P = dagPlan(d, b.id); return `<div class="ag-kol"><div class="ag-hoofd"><b>${esc(b.naam)}</b><span>${P.length === 1 ? '1 afspraak' : P.length + ' afspraken'}</span></div><div class="ag-baan" style="height:${rijen.length * PX}px;background-position:0 ${(o[0] * 60) % 60 ? PX : 0}px">${P.map((a) => `<div class="ag-blok${a.nieuw ? ' nieuw' : ''}" style="top:${(a.start - o[0] * 60) / 30 * PX}px;height:${a.min / 30 * PX - 3}px"><b>${uur(a.start)} ${esc(a.nieuw ? a.naam : 'Bezet')}</b><span>${esc(a.dienst)}${a.nieuw ? ' · nieuw via de site' : ''}</span></div>`).join('')}</div></div>`; }).join('') + '</div></div>';
      }
      el.innerHTML = h;
      const n = el.querySelector('.ag-blok.nieuw'); if (n && !window.ZAAK_FILM) n.scrollIntoView({ block: 'center', inline: 'center' });
    }
    el.addEventListener('click', (e) => { const t = e.target.closest('[data-dag]'); if (t) { dag = t.dataset.dag; teken(); } });
    teken();
  }

  window.Boeken = { flow, agenda, wis: () => { try { localStorage.removeItem(KEY); } catch (e) {} window.__afspraken = []; } };
  const start = () => { document.querySelectorAll('[data-boeken]').forEach(flow); document.querySelectorAll('[data-agenda]').forEach(agenda); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
