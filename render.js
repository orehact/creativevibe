/* Draws website prices (₱ / US$), the Pilot Ad price, reviews, payment and booking from content.js. No need to edit this file. */
{
  const data = window.VIBE_CONTENT || {};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const reviews = (data.testimonials || []).filter(t => t && t.permission === true && t.quote);

  const initials = n => esc(String(n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const stars = r => r ? `<div class="stars" aria-label="${esc(r)} out of 5 stars">${'★'.repeat(Math.max(0, Math.min(5, r | 0)))}<span>${'★'.repeat(5 - Math.max(0, Math.min(5, r | 0)))}</span></div>` : '';
  const review = t => `
    <figure class="card rev">
      ${t.video ? `<video src="${esc(t.video)}" controls playsinline preload="metadata"></video>` : ''}
      ${stars(t.rating)}
      <blockquote>“${esc(t.quote)}”</blockquote>
      <figcaption>
        ${t.photo ? `<img class="av" src="${esc(t.photo)}" alt="">` : `<span class="av">${initials(t.name)}</span>`}
        <span><b>${esc(t.name)}</b><span class="small">${esc([t.business, t.location].filter(Boolean).join(' · '))}</span></span>
      </figcaption>
      ${t.service || t.date ? `<div class="pills">${[t.service, t.date].filter(Boolean).map(x => `<span class="pill">${esc(x)}</span>`).join('')}</div>` : ''}
    </figure>`;

  // Website prices in ₱ or US$ (content.js → websitePrices). Founder decision 2026-12-18:
  // ₱ for visitors whose browser time zone is Asia/Manila, US$ for everyone else.
  // No cookies, no storage, no IP lookup, no location prompt: the choice lasts for this page view.
  // Every [data-wp="key"] gets websitePrices[currency][key]. The HTML holds "₱5,999 / US$149"
  // as the no-JavaScript fallback. No switch: the currency is set only by the time zone (founder decision 2026-12-20).
  {
    const wp = data.websitePrices || {};
    const fmt = {
      PHP: n => '₱' + Math.round(n).toLocaleString('en-US'),
      USD: n => 'US$' + Math.round(n).toLocaleString('en-US')
    };
    const detect = () => {
      let tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      return tz === 'Asia/Manila' ? 'PHP' : 'USD';
    };
    let current = '';
    const setCurrency = cur => {
      if (!fmt[cur] || !wp[cur]) return current;
      current = cur;
      document.querySelectorAll('[data-wp]').forEach(el => {
        const n = +wp[cur][el.dataset.wp];
        if (n > 0) el.textContent = fmt[cur](n);
      });
      document.dispatchEvent(new CustomEvent('vibe:currency', {detail: cur}));
      return cur;
    };
    window.vibeDetectCurrency = detect;
    window.vibeCurrency = () => current;
    if (wp.PHP && wp.USD && document.querySelector('[data-wp]')) {
      setCurrency(detect());
    }
  }

  // Launch pricing (content.js → launch). [data-launch] blocks show while spotsLeft > 0.
  // [data-launch-left] / [data-launch-total] get the counts. [data-launch-next] gets the
  // after-launch prices in the visitor's currency, and shows only when nextPrices is filled in.
  // [data-launch-short] shows instead when nextPrices is empty.
  {
    const l = data.launch || {};
    const total = Math.max(0, l.spotsTotal | 0);
    const left = Math.max(0, Math.min(total, l.spotsLeft | 0));
    const on = total > 0 && left > 0;
    document.querySelectorAll('[data-launch]').forEach(el => { el.hidden = !on; });
    document.querySelectorAll('[data-launch-off]').forEach(el => { el.hidden = on; });
    document.querySelectorAll('[data-launch-left]').forEach(el => { el.textContent = left; });
    document.querySelectorAll('[data-launch-total]').forEach(el => { el.textContent = total; });
    const np = l.nextPrices;
    const cur = (window.vibeCurrency && window.vibeCurrency()) || 'PHP';
    const sign = cur === 'USD' ? 'US$' : '₱';
    const p = np && np[cur];
    const hasNext = !!(p && +p.starter > 0 && +p.business > 0 && +p.orders > 0);
    if (hasNext) {
      const f = n => sign + Math.round(n).toLocaleString('en-US');
      document.querySelectorAll('[data-launch-next]').forEach(el => {
        el.textContent = `${f(p.starter)} / ${f(p.business)} / ${f(p.orders)}`;
      });
    }
    document.querySelectorAll('[data-launch-has-next]').forEach(el => { el.hidden = !hasNext; });
    document.querySelectorAll('[data-launch-short]').forEach(el => { el.hidden = hasNext; });
  }

  // Pilot Ad price, video add-on, ₱ only (content.js → pilot). One fixed end time for every visitor:
  // nothing is stored per visitor. Before endsAt: [data-pilot-price] shows price and the deadline
  // lines [data-pilot-before] show. From endsAt: nextPrice everywhere, [data-pilot-before] hides,
  // [data-pilot-after] shows. The HTML holds the current price as a no-JavaScript fallback.
  // No countdown is shown on the site (founder decision 2026-12-18); an open page still switches
  // to nextPrice at endsAt.
  {
    const p = data.pilot || {};
    const peso = n => '₱' + Math.round(n).toLocaleString('en-US');
    const end = Date.parse(String(p.endsAt || ''));
    const hasNext = Number.isFinite(end) && +p.nextPrice > 0;
    const set = (sel, txt) => document.querySelectorAll(sel).forEach(el => { el.textContent = txt; });
    const fmt = (t, o) => { try { return new Intl.DateTimeFormat('en-US', Object.assign({timeZone: 'Asia/Manila'}, o)).format(t); } catch (e) { return ''; } };
    if (hasNext) {
      const last = new Date(end - 1); // last moment of the current price, Philippine time
      const lastLong = fmt(last, {month: 'long', day: 'numeric', year: 'numeric'});
      const lastShort = fmt(last, {month: 'long', day: 'numeric'});
      const lastTime = fmt(last, {hour: 'numeric', minute: '2-digit', hour12: true});
      const nextDay = fmt(new Date(end), {month: 'long', day: 'numeric'});
      if (lastLong) set('[data-pilot-endlong]', lastLong);
      if (lastShort) set('[data-pilot-endshort]', lastShort);
      if (lastTime) set('[data-pilot-endtime]', lastTime);
      if (nextDay) set('[data-pilot-nextday]', nextDay);
      set('[data-pilot-next]', peso(p.nextPrice));
    }
    // Current Pilot price for other scripts (the video add-on button on the home page reads it).
    window.vibePilotPrice = () => (hasNext && Date.now() >= end ? +p.nextPrice : +p.price) || 0;
    const apply = () => {
      const after = hasNext && Date.now() >= end;
      const now = after ? +p.nextPrice : +p.price;
      if (now > 0) set('[data-pilot-price]', peso(now));
      document.querySelectorAll('[data-pilot-before]').forEach(el => { el.hidden = after || !hasNext; });
      document.querySelectorAll('[data-pilot-after]').forEach(el => { el.hidden = !(after || !hasNext); });
      return after || !hasNext;
    };
    if (!apply()) {
      const timer = setInterval(() => {
        if (Date.now() < end) return;
        clearInterval(timer);
        apply();
        document.dispatchEvent(new Event('vibe:pilotprice'));
      }, 1000);
    }
  }

  // Only one video plays at a time
  document.addEventListener('play', e => {
    document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); });
  }, true);

  // Testimonials
  const rBox = document.getElementById('reviews');
  if (rBox) {
    const limit = +rBox.dataset.limit || reviews.length;
    const sec = rBox.closest('[data-hide-empty]');
    const empty = document.getElementById('noReviews');
    if (!reviews.length) {
      if (sec) sec.hidden = true;
      if (empty) empty.hidden = false;
    } else {
      rBox.innerHTML = reviews.slice(0, limit).map(review).join('');
      document.querySelectorAll('[data-if-reviews]').forEach(e => e.hidden = false);
      if (empty) empty.hidden = true;
      const count = document.getElementById('reviewCount');
      const rated = reviews.filter(t => t.rating);
      if (count) count.textContent = rated.length
        ? `${(rated.reduce((a, t) => a + (+t.rating || 0), 0) / rated.length).toFixed(1)} average from ${rated.length} review${rated.length > 1 ? 's' : ''}`
        : `${reviews.length} client review${reviews.length > 1 ? 's' : ''}`;
    }
  }

  // Checkout: pick a package, see the exact amount, then pay by QR or BPI transfer
  // straight to our own account. No third-party checkout. The account holder's name
  // is never shown on the page (it goes in the client's invoice).
  const pay = data.payment || {};
  const paySec = document.getElementById('pay');
  const co = document.getElementById('checkout');
  if (paySec && co) {
    const hasQr = !!pay.qr;
    const hasBank = !!String(pay.accountNumber || '').trim();
    if (!hasQr && !hasBank) {
      paySec.hidden = true;
      // Links inside sentences become plain text; stand-alone links are hidden
      document.querySelectorAll('a[href="pay.html"]').forEach(a => { if (a.closest('details')) a.replaceWith(document.createTextNode(a.textContent)); else a.hidden = true; });
    } else {
      const php = ((data.websitePrices || {}).PHP) || {};
      const usd = ((data.websitePrices || {}).USD) || {};
      const pilot = data.pilot || {};
      const pilotNow = pilot.endsAt && Date.now() >= Date.parse(pilot.endsAt) ? pilot.nextPrice : pilot.price;
      // key, label, PH price, abroad price, can split 50/50 in PH, must split abroad
      const pkgs = [
        ['starter', 'Starter Page', php.starter, usd.starter, false, false],
        ['business', 'Business Site', php.business, usd.business, true, false],
        ['orders', 'Site + Orders/Bookings', php.orders, usd.orders, true, true],
        ['maps', 'Google Maps Setup', php.maps, usd.maps, false, false],
        ['pilot', 'Pilot video ad', pilotNow, null, false, false],
        ['other', 'Other confirmed amount', null, null, false, false]
      ].filter(p => p[0] === 'other' || p[2] || p[3]);
      const receiptPkg = { starter: 'Starter Page', business: 'Business Site', orders: 'Site + Orders/Bookings', maps: 'Google Maps Setup', update: 'Website update or care plan', care: 'Website update or care plan', pilot: 'Video ad', other: 'Other' };
      const fmt = (n, cur) => (cur === 'USD' ? 'US$' : '₱') + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
      const $ = id => document.getElementById(id);
      // PayPal.Me for clients abroad; only a paypal.me / paypal.com/paypalme link is used
      const pp = /^https:\/\/(www\.)?(paypal\.me|paypal\.com\/paypalme)\/[A-Za-z0-9]+$/.test(pay.paypal || '') ? pay.paypal : '';
      const ppUrl = () => pp + '/' + amount() + 'USD';
      if (pp) {
        $('coAbroad').textContent = 'From abroad, you pay in US$ with PayPal. The amount is filled in for you. Prefer Wise? Tell us and we\'ll send a Wise request instead.';
        $('coAbroadPay').querySelector('.codh').innerHTML = '<b>Finish paying on PayPal</b><span class="small">PayPal opened in a new tab with <span data-amt></span> filled in. Add your payment reference in the note, then come back and send your receipt. Didn\'t open? <a id="ppLink" href="#" target="_blank" rel="noopener">Open PayPal</a></span>';
      }
      const st = { pkg: 'starter', split: 'first', from: 'PH', method: hasQr ? 'qr' : 'bank' };

      // payment reference, e.g. CV-7KQ4M (no look-alike letters)
      const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
      const rnd = new Uint8Array(5); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(rnd) : rnd.forEach((_, i) => rnd[i] = Math.random() * 256);
      const ref = 'CV-' + [...rnd].map(x => abc[x % abc.length]).join('');
      $('coRef').textContent = ref;

      const radio = (box, name, items, current, onPick) => {
        box.textContent = '';
        items.forEach(([val, title, sub]) => {
          const id = 'co-' + name + '-' + val;
          const lab = document.createElement('label');
          lab.className = 'coopt';
          lab.htmlFor = id;
          const inp = document.createElement('input');
          inp.type = 'radio'; inp.name = 'co-' + name; inp.id = id; inp.value = val; inp.checked = val === current;
          inp.addEventListener('change', () => { onPick(val); update(); });
          const t = document.createElement('span'); t.className = 'cot'; t.textContent = title;
          lab.append(inp, t);
          if (sub) { const s = document.createElement('span'); s.className = 'cos'; s.textContent = sub; lab.append(s); }
          box.append(lab);
        });
      };

      const current = () => pkgs.find(p => p[0] === st.pkg) || pkgs[0];
      const cur = () => (st.from === 'PH' ? 'PHP' : 'USD');
      const otherVal = () => { const v = String($('coOther').value).replace(/[₱$,\s]|PHP|USD|US/gi, ''); return /^\d{1,7}(\.\d{1,2})?$/.test(v) ? Number(v) : 0; };
      const splitAllowed = p => (st.from === 'PH' ? p[4] : p[5]);
      const amount = () => {
        const p = current();
        if (p[0] === 'other') return otherVal();
        const base = st.from === 'PH' ? p[2] : p[3];
        if (!base) return 0;
        if (splitAllowed(p) && st.split === "first") return Math.ceil(base / 2);
        if (splitAllowed(p) && st.split === "second") return base - Math.ceil(base / 2);
        return base;
      };

      const drawPkgs = () => radio($('coPkgs'), 'pkg', pkgs.filter(p => p[0] === 'other' || (st.from === 'PH' ? p[2] : p[3]))
        .map(p => [p[0], p[1], p[0] === 'other' ? 'Updates, care plan, video ads or any price we confirmed' : fmt(st.from === 'PH' ? p[2] : p[3], cur())]), st.pkg, v => { st.pkg = v; });
      const drawMethods = () => radio($('coMethods'), 'method', [
        hasQr && ['qr', 'Scan QR', 'GCash, Maya or any bank app (InstaPay)'],
        hasBank && ['bank', 'BPI bank transfer', 'Online banking or InstaPay']
      ].filter(Boolean), st.method, v => { st.method = v; });

      function update() {
        const p = current();
        if (!pkgs.some(x => x[0] === st.pkg && (x[0] === 'other' || (st.from === 'PH' ? x[2] : x[3])))) { st.pkg = 'starter'; drawPkgs(); }
        $('coOtherBox').hidden = st.pkg !== 'other';
        $('coOtherCur').textContent = st.from === 'PH' ? '₱' : 'US$';
        const canSplit = splitAllowed(current());
        $('coSplitBox').hidden = !canSplit;
        if (canSplit) {
          const base = st.from === 'PH' ? current()[2] : current()[3];
          const opts = [['first', 'First 50%', 'To start'], ['second', 'Second 50%', 'Before launch']];
          if (st.from === 'PH') opts.push(['full', 'Full payment', fmt(base, cur())]);
          if (!opts.some(o => o[0] === st.split)) st.split = 'first';
          radio($('coSplit'), 'split', opts, st.split, v => { st.split = v; });
        }
        const abroad = st.from !== 'PH';
        $('coMethodBox').hidden = abroad;
        $('coAbroad').hidden = !abroad;
        const amt = amount();
        const txt = amt ? fmt(amt, cur()) : (st.from === 'PH' ? '₱0' : 'US$0');
        $('coTotal').textContent = txt;
        const terms = current()[0] === 'other' ? 'The amount we confirmed with you'
          : canSplit ? (st.split === 'full' ? 'Full payment, one time' : st.split === 'first' ? '50% now, 50% before your site goes live' : 'Final 50%, before your site goes live')
          : st.pkg === 'care' ? 'One month, no auto-renewal' : 'One-time payment';
        $('coTerms').textContent = terms;
        $('coPay').textContent = abroad ? (pp ? 'Pay ' + txt + ' with PayPal' : 'Request payment for ' + txt) : 'Pay ' + txt;
        $('coPay').disabled = !amt;
        co.querySelectorAll('[data-amt]').forEach(e => e.textContent = txt);
        if (!$('coDetail').hidden) showDetail(false);
      }

      function showDetail(focus) {
        const abroad = st.from !== 'PH';
        $('coQrPay').hidden = abroad || st.method !== 'qr';
        $('coBankPay').hidden = abroad || st.method !== 'bank';
        $('coAbroadPay').hidden = !abroad;
        $('coDetail').hidden = false;
        if (focus) { $('coDetail').focus({ preventScroll: true }); $('coDetail').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }

      if (hasQr) {
        const src = pay.qrWeb || pay.qr;
        $('payQr').src = src;
        $('paySave').href = src;
        $('payOpen').href = src;
      }
      if (hasBank) {
        $('payBankName').textContent = pay.bank || 'BPI';
        $('payAcct').textContent = pay.accountNumber;
        const b = $('payCopy'), msg = $('payCopied');
        b.onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(String(pay.accountNumber).replace(/\s+/g, '')) : Promise.reject())
          .then(() => { b.textContent = 'Copied'; msg.textContent = ''; setTimeout(() => b.textContent = 'Copy', 2000); },
                () => { msg.textContent = 'Copy was blocked. Press and hold the number to copy it.'; });
      }
      $('coRefCopy').onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(ref) : Promise.reject())
        .then(() => { $('coRefCopy').textContent = 'Copied'; setTimeout(() => $('coRefCopy').textContent = 'Copy', 2000); }, () => {});
      $('coFrom').addEventListener('change', e => { st.from = e.target.value; drawPkgs(); update(); });
      $('coOther').addEventListener('input', update);
      $('coPay').addEventListener('click', () => {
        if (pp && st.from !== 'PH' && amount()) {
          $('ppLink').href = ppUrl();
          window.open(ppUrl(), '_blank', 'noopener');
        }
        showDetail(true);
      });

      // "I've paid": fill in the receipt form and take the visitor there
      $('coPaid').addEventListener('click', () => {
        const set = (id, v) => { const el = $(id); if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
        const p = current();
        set('rPkg', receiptPkg[p[0]] || 'Other');
        set('rMethod', st.from !== 'PH' ? (pp ? 'PayPal' : '') : st.method === 'qr' ? 'GoTyme' : 'BPI');
        set('rCur', cur());
        const amt = amount(); if (amt) set('rAmount', String(amt));
        const part = $('coSplitBox').hidden ? '' : st.split === 'first' ? ', first 50%' : st.split === 'second' ? ', second 50%' : ', full payment';
        const notes = $('rNotes');
        if (notes && !notes.value.includes(ref)) set('rNotes', ('Payment reference ' + ref + ' · ' + p[1] + part + (notes.value ? '\n' + notes.value : '')).slice(0, 1000));
        const box = $('receipt');
        if (box) { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => { const n = $('rName'); if (n) n.focus({ preventScroll: true }); }, 450); }
      });

      // Visitors outside the Philippines' time zone start on "Outside the Philippines"
      try { if (Intl.DateTimeFormat().resolvedOptions().timeZone !== 'Asia/Manila') { st.from = 'X'; $('coFrom').value = 'X'; } } catch (e) {}
      drawPkgs(); drawMethods(); update();

      const note = $('payNote');
      if (note) { note.textContent = pay.note || ''; note.hidden = !pay.note; }
    }
  }

  // Booking calendar. The section and every [data-book] link start hidden in the HTML
  // and only appear when booking.url is a valid link from a supported scheduler.
  const book = data.booking || {};
  const bookSec = document.getElementById('book');
  const bookLink = (() => {
    let u;
    try { u = new URL(String(book.url || '').trim()); } catch (e) { return null; }
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    const h = u.hostname.toLowerCase(), p = u.pathname;
    const open = u.href;
    const embed = new URL(open);
    if ((h === 'calendly.com' || h === 'www.calendly.com') && p.length > 1) {
      embed.searchParams.set('hide_gdpr_banner', '1');
      embed.searchParams.set('embed_type', 'Inline');
      embed.searchParams.set('embed_domain', location.hostname || 'localhost');
      return {open, embed: embed.href, who: 'Calendly'};
    }
    if ((h === 'cal.com' || h === 'app.cal.com') && p.length > 1) {
      embed.searchParams.set('embed', 'true');
      return {open, embed: embed.href, who: 'Cal.com'};
    }
    if (h === 'calendar.google.com' && /^\/calendar\/.*appointments\//.test(p)) {
      embed.searchParams.set('gv', 'true');
      return {open, embed: embed.href, who: 'Google Calendar'};
    }
    // Google short links refuse to load inside other sites, so they show as a button only
    if (h === 'calendar.app.google' && p.length > 1) return {open, embed: '', who: 'Google Calendar'};
    if ((h === 'tidycal.com' || h === 'www.tidycal.com') && p.length > 1) {
      embed.searchParams.set('embed', '1');
      return {open, embed: embed.href, who: 'TidyCal'};
    }
    return null;
  })();
  if (book.url && !bookLink) console.warn('content.js booking.url is not a supported https scheduling link; the booking section stays hidden.');
  if (bookLink) document.querySelectorAll('[data-book]').forEach(el => { el.hidden = false; });
  if (bookSec && bookLink) {
    const title = String(book.title || '').trim() || 'Book a free 15-minute call';
    bookSec.hidden = false;
    document.getElementById('bookTitle').textContent = title;
    const note = document.getElementById('bookNote');
    note.textContent = book.note || '';
    note.hidden = !book.note;
    document.getElementById('bookLink').href = bookLink.open;
    const box = document.getElementById('bookBox');
    if (bookLink.embed) {
      const f = document.createElement('iframe');
      f.title = title + ' (booking calendar by ' + bookLink.who + ')';
      f.loading = 'lazy';
      f.src = bookLink.embed;
      box.appendChild(f);
    } else {
      // Button-only mode
      box.className = 'bkbtn';
      const h = document.createElement('h3');
      h.textContent = 'Pick a time that suits you';
      const p = document.createElement('p');
      p.className = 'small';
      p.textContent = 'The booking page opens in a new tab. Choose a free slot and you get a confirmation by email.';
      const a = document.createElement('a');
      a.className = 'btn blue';
      a.href = bookLink.open;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'Open the booking page';
      box.append(h, p, a);
      document.getElementById('bookFallback').hidden = true;
    }
  }
}

/* Phone menu */
(() => {
  const btn = document.querySelector('.menubtn'), links = document.getElementById('navlinks');
  if (!btn || !links) return;
  const set = open => { links.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => { if (!btn.contains(e.target) && (e.target.closest('#navlinks a') || !links.contains(e.target))) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
})();
