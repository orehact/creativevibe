/* Draws sample videos and testimonials from content.js. No need to edit this file. */
{
  const data = window.VIBE_CONTENT || {};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const samples = (data.samples || []).filter(s => s && s.video);
  const reviews = (data.testimonials || []).filter(t => t && t.permission === true && t.quote);

  const reel = s => `
    <figure class="reel${s.vertical === false ? ' wide' : ''}" data-cat="${esc(s.category)}">
      <video src="${esc(s.video)}"${s.cover ? ` poster="${esc(s.cover)}"` : ''} controls playsinline preload="metadata"></video>
      <figcaption>
        <b>${esc(s.title)}</b>
        ${s.business ? `<span class="small">${esc(s.business)}</span>` : ''}
        <span class="pills">${[s.category, s.language, s.length].filter(Boolean).map(x => `<span class="pill">${esc(x)}</span>`).join('')}</span>
      </figcaption>
    </figure>`;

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

  // Pilot price and countdown (content.js → pilot). One fixed end time for every visitor:
  // nothing is stored per visitor. Before endsAt: [data-pilot-price] shows price, [data-pilot-before]
  // (deadline lines, countdowns) shows. From endsAt: nextPrice everywhere, [data-pilot-before] hides,
  // [data-pilot-after] shows. The HTML holds the current price as a no-JavaScript fallback.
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
    // Current Pilot price for other scripts (the quote builder on the home page reads it).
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
      const clocks = document.querySelectorAll('[data-pilot-countdown]');
      const pad = n => String(n).padStart(2, '0');
      const tick = () => {
        const left = end - Date.now();
        if (left <= 0) { clearInterval(timer); apply(); document.dispatchEvent(new Event('vibe:pilotprice')); return; }
        const s = Math.floor(left / 1000);
        const dd = pad(Math.floor(s / 86400)), hh = pad(Math.floor(s / 3600) % 24), mm = pad(Math.floor(s / 60) % 60), ss = pad(s % 60);
        // d/h/m/s: compact chips ("45d 08h"); dd/hh/mm/ss: bare two-digit tiles (bottom card on the home page)
        const parts = {d: Math.floor(s / 86400) + 'd', h: hh + 'h', m: mm + 'm', s: ss + 's', dd, hh, mm, ss};
        clocks.forEach(c => c.querySelectorAll('[data-u]').forEach(u => { u.textContent = parts[u.dataset.u]; }));
      };
      const timer = setInterval(tick, 1000);
      tick();
      clocks.forEach(c => { c.hidden = false; });
    }
  }

  // Sample videos
  const sBox = document.getElementById('samples');
  if (sBox) {
    const sec = sBox.closest('[data-hide-empty]');
    if (sec) sec.hidden = false;
    {
      sBox.innerHTML = samples.map(reel).join('');
      const cats = [...new Set(samples.map(s => s.category).filter(Boolean))];
      const bar = document.getElementById('filters');
      if (bar && cats.length > 1) {
        bar.innerHTML = ['All', ...cats].map((c, i) => `<button type="button" class="pill${i ? '' : ' on'}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
        bar.addEventListener('click', e => {
          const b = e.target.closest('button');
          if (!b) return;
          bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
          sBox.querySelectorAll('.reel').forEach(r => { r.hidden = b.dataset.f !== 'All' && r.dataset.cat !== b.dataset.f; });
        });
      }
    }
  }

  const types = document.getElementById('portfolioTypes');
  if (types) {
    const categories = [['Food & beverage','Product close-ups and menu promotions'],['Beauty & skincare','Product benefits and lifestyle visuals'],['Fashion','Collection launches and outfit promos'],['Automotive','Product features and cinematic motion'],['UGC-style','Social-first hooks and demonstrations'],['CGI concepts','Creative product reveals and visual effects']];
    types.innerHTML = categories.filter(([name]) => !samples.some(s => s.category === name)).map(([name,detail]) => '<article class="card concept"><h3>'+esc(name)+'</h3><p>'+esc(detail)+'</p><a href="#quote" data-quote="regular">Request a quote</a></article>').join('');
    types.hidden = !types.children.length;
    if (samples.length) {
      const heading=document.querySelector('#work h2');
      if (heading) heading.textContent='Sample ads and video styles';
      const lead=document.querySelector('#work .lead');
      if (lead) lead.textContent='Watch our available samples or explore more video styles below.';
    }
  }
  document.querySelectorAll('.mobile-nav a').forEach(a => a.addEventListener('click',()=>a.closest('details').open=false));
  // Before / With Creative Vibe. The section starts hidden in the HTML and only appears
  // when both beforeAfter.before (photo) and beforeAfter.after (MP4) are filled in.
  const ba = data.beforeAfter || {};
  const baSec = document.getElementById('before-after');
  const baBefore = String(ba.before || '').trim(), baAfter = String(ba.after || '').trim();
  if (baSec && baBefore && baAfter) {
    const img = document.getElementById('baBefore');
    img.src = baBefore;
    img.alt = String(ba.beforeAlt || '').trim() || 'The original phone photo of the product, before editing';
    const vid = document.getElementById('baAfter');
    const poster = String(ba.poster || '').trim();
    if (poster) vid.poster = poster; else vid.preload = 'metadata';
    vid.src = baAfter;
    vid.setAttribute('aria-label', 'The finished video ad made from the photo');
    const cap = String(ba.caption || '').trim() || 'DEMO: our own product. AI-assisted video.';
    document.getElementById('baCap').textContent = cap;
    baSec.hidden = false;
    document.querySelectorAll('[data-ba]').forEach(el => { el.hidden = false; });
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
      if (empty) empty.hidden = true;
      const count = document.getElementById('reviewCount');
      const rated = reviews.filter(t => t.rating);
      if (count) count.textContent = rated.length
        ? `${(rated.reduce((a, t) => a + (+t.rating || 0), 0) / rated.length).toFixed(1)} average from ${rated.length} review${rated.length > 1 ? 's' : ''}`
        : `${reviews.length} client review${reviews.length > 1 ? 's' : ''}`;
    }
  }

  // Payment QR
  const pay = data.payment || {};
  const qr = document.getElementById('payQr');
  if (qr) {
    const sec = qr.closest('[data-hide-empty]');
    if (!pay.qr && !pay.accountNumber) {
      if (sec) sec.hidden = true;
      // Links inside sentences become plain text; stand-alone links are hidden
      document.querySelectorAll('a[href="#pay"]').forEach(a => { if (a.closest('details')) a.replaceWith(document.createTextNode(a.textContent)); else a.hidden = true; });
    } else {
      if (pay.qr) {
        qr.src = pay.qr;
        qr.alt = 'InstaPay QR code for paying ' + (pay.accountName || 'Creative Vibe');
        document.getElementById('payActs').hidden = false;
        document.getElementById('paySave').href = pay.qr;
        document.getElementById('payOpen').href = pay.qr;
      } else {
        qr.hidden = true;
        document.querySelector('.paycheck').hidden = true;
      }
      if (pay.accountNumber) {
        document.getElementById('payBank').hidden = false;
        document.getElementById('payBankName').textContent = (pay.bank || 'Bank') + (pay.accountName ? ' · ' + pay.accountName : '');
        document.getElementById('payAcct').textContent = pay.accountNumber;
        const b = document.getElementById('payCopy');
        const msg = document.getElementById('payCopied');
        b.onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(String(pay.accountNumber).replace(/\s+/g, '')) : Promise.reject())
          .then(() => { b.textContent = 'Copied'; msg.textContent = ''; setTimeout(() => b.textContent = 'Copy account number', 2000); },
                () => { msg.textContent = 'Copy was blocked. Press and hold the number to copy it.'; });
      }
      document.getElementById('payName').textContent = pay.accountName ? 'Account name: ' + pay.accountName : 'Creative Vibe';
      document.getElementById('payVia').textContent = pay.via || '';
      if (pay.receiptForm && /^[A-Za-z0-9]+$/.test(pay.receiptForm)) {
        const id = pay.receiptForm;
        document.getElementById('receipt').hidden = false;
        document.getElementById('receiptLink').href = 'https://tally.so/r/' + id;
        const f = document.createElement('iframe');
        f.title = 'Upload your payment receipt';
        f.loading = 'lazy';
        f.width = '100%';
        f.height = '900';
        f.style.border = '0';
        f.dataset.tallySrc = 'https://tally.so/embed/' + id + '?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';
        document.getElementById('receiptBox').appendChild(f);
        const load = () => (typeof Tally !== 'undefined') ? Tally.loadEmbeds() : document.querySelectorAll('iframe[data-tally-src]:not([src])').forEach(e => { e.src = e.dataset.tallySrc; });
        const s = document.createElement('script');
        s.src = 'https://tally.so/widgets/embed.js';
        s.onload = load; s.onerror = load;
        document.body.appendChild(s);
      }
      const note = document.getElementById('payNote');
      note.textContent = pay.note || '';
      note.hidden = !pay.note;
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
  if (bookSec && bookLink) {
    const title = String(book.title || '').trim() || 'Book a free 15-minute call';
    bookSec.hidden = false;
    document.querySelectorAll('[data-book]').forEach(el => { el.hidden = false; });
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
