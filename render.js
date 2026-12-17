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

  // Sample videos
  const sBox = document.getElementById('samples');
  if (sBox) {
    const sec = sBox.closest('[data-hide-empty]');
    if (!samples.length && sec) {
      sec.hidden = true;
      document.querySelectorAll('[href="#work"]').forEach(a => a.hidden = true);
    } else {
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
}
