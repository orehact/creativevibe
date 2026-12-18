/* Our own forms: free preview request (#pForm) and payment receipt (#rForm).
   They send to our forms service at content.js → api.base:
     POST {base}/api/preview  JSON           → {ok:true,id} or {ok:false,error}
     POST {base}/api/receipt  multipart form → {ok:true,id} or {ok:false,error}
   While api.base is "", nothing is sent: the forms show our email and phone and a
   "Copy my details" button so the visitor's answers are never lost. No cookies, no storage. */
{
  const C = window.VIBE_CONTENT || {};
  const API = String((C.api || {}).base || '').trim().replace(/\/+$/, '');
  // https only, except a local test server on this computer.
  const apiOk = /^https:\/\/[a-z0-9.-]+(:\d+)?(\/[^\s?#]*)?$/i.test(API) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(API);
  const CONTACT = 'Please email royal1litre@gmail.com or message 0936 840 4498.';
  const SETUP = 'Our form is being set up. ' + CONTACT;
  const MAX = 2 * 1024 * 1024;
  const one = (v, max) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);
  const size = n => n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB';

  // Messenger link (content.js → messenger.url): only https m.me / messenger.com / facebook.com links.
  const msgrUrl = (() => {
    let u;
    try { u = new URL(String((C.messenger || {}).url || '').trim()); } catch (e) { return ''; }
    const hosts = ['m.me', 'messenger.com', 'www.messenger.com', 'facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com'];
    return u.protocol === 'https:' && !u.username && !u.password && hosts.includes(u.hostname.toLowerCase()) ? u.href : '';
  })();

  function kit(form, o) {
    if (!form) return;
    const box = form.parentElement;
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.textContent;
    const status = form.querySelector('[data-status]');
    const actions = form.querySelector('[data-actions]');
    const retry = form.querySelector('[data-retry]');
    const copyBtn = form.querySelector('[data-copy]');
    const copyBox = form.querySelector('[data-copybox]');
    const done = box.querySelector('[data-done]');
    const checks = [...form.querySelectorAll('[data-check]')];
    let sending = false;

    if (!apiOk) form.querySelectorAll('[data-setup]').forEach(el => { el.hidden = false; });
    const msgr = form.querySelector('[data-msgr]');
    if (msgr && msgrUrl) { msgr.href = msgrUrl; msgr.hidden = false; }

    const say = (kind, text) => { status.className = 'fstatus' + (kind ? ' s-' + kind : ''); status.textContent = text; };
    const showErr = (el, msg) => {
      const e = document.getElementById(el.id + '-err');
      if (e) { e.textContent = msg; e.hidden = !msg; }
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    };
    const check = el => {
      let msg = '';
      if (el.type === 'file') msg = o.fileError ? o.fileError() : '';
      else if (el.type === 'checkbox') msg = el.required && !el.checked ? el.dataset.msg : '';
      else if (el.required && !el.value.trim()) msg = el.dataset.msg;
      else if (o.extra) msg = o.extra(el) || '';
      showErr(el, msg);
      return !msg;
    };
    checks.forEach(el => ['input', 'change'].forEach(t => el.addEventListener(t, () => {
      if (el.getAttribute('aria-invalid') === 'true') check(el);
    })));

    const copy = async () => {
      const text = o.text();
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {
        const t = document.createElement('textarea');
        t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        t.remove();
        copyBtn.focus();
      }
      const ta = copyBox.querySelector('textarea');
      if (ok) {
        copyBox.hidden = true;
        say('ok', 'Copied. Paste it into your email or message to us' + (o.attachNote ? ', and attach your receipt.' : '.') + (msgrUrl && msgr ? ' You can also tap Send on Messenger.' : ''));
      } else {
        ta.value = text;
        copyBox.hidden = false;
        ta.select();
        say('err', 'Your browser blocked copying. Select your details below and copy them.');
      }
    };
    copyBtn.addEventListener('click', copy);

    const send = async () => {
      sending = true;
      btn.disabled = true; retry.disabled = true;
      btn.textContent = 'Sending…';
      form.setAttribute('aria-busy', 'true');
      retry.hidden = true;
      say('busy', 'Sending…');
      const ctl = 'AbortController' in window ? new AbortController() : null;
      let failed = false;
      const timer = ctl ? setTimeout(() => ctl.abort(), 45000) : 0;
      try {
        const init = await o.request();
        const res = await fetch(API + o.path, Object.assign({method: 'POST', credentials: 'omit', signal: ctl ? ctl.signal : undefined}, init));
        let j = {};
        try { j = await res.json(); } catch (e) { j = {}; }
        if (!res.ok || !j || j.ok !== true) throw new Error(one(j && j.error, 200) || 'Our server answered with an error (' + res.status + ').');
        actions.hidden = true; copyBox.hidden = true; say('', '');
        form.reset();
        if (o.reset) o.reset();
        form.hidden = true;
        done.querySelector('[data-ref]').textContent = one(j.id, 60) || '(no reference given)';
        done.hidden = false;
        done.focus();
      } catch (err) {
        const why = err && err.name === 'AbortError' ? 'The connection timed out.'
          : err instanceof TypeError ? 'We couldn\u2019t reach our server.'
          : (err && err.message) || 'Something went wrong.';
        say('err', 'We couldn\u2019t send this. ' + why + ' Your answers are still here: press Try again, or ' + CONTACT.charAt(0).toLowerCase() + CONTACT.slice(1));
        actions.hidden = false; retry.hidden = false;
        failed = true;
      } finally {
        clearTimeout(timer);
        sending = false;
        btn.disabled = false; retry.disabled = false;
        btn.textContent = label;
        form.removeAttribute('aria-busy');
      }
      if (failed) retry.focus(); // after it is enabled again
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (sending) return;
      if (o.ready) await o.ready();
      const bad = checks.filter(el => !check(el));
      if (bad.length) {
        say('err', bad.length === 1 ? 'Please fix the field marked below.' : 'Please fix the ' + bad.length + ' fields marked below.');
        bad[0].focus();
        return;
      }
      if (!apiOk) {
        say('setup', SETUP + ' Press "Copy my details" to paste your answers into your message.');
        actions.hidden = false; retry.hidden = true;
        copyBtn.focus();
        return;
      }
      send();
    });
    retry.addEventListener('click', () => { if (!sending) form.requestSubmit ? form.requestSubmit() : send(); });
    done.querySelector('[data-again]').addEventListener('click', () => {
      done.hidden = true; form.hidden = false;
      form.querySelector('input:not([type="hidden"]):not([tabindex="-1"]),select,textarea').focus();
    });
  }

  // ---------- Free preview request ----------
  {
    const f = document.getElementById('pForm');
    if (f) {
      const v = n => one(f.elements[n].value, n === 'notes' ? 1000 : 300);
      kit(f, {
        path: '/api/preview',
        request: () => ({
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            name: v('name'), business: v('business'), sells: v('sells'), country: v('country'),
            link: v('link'), contact: v('contact'), language: v('language'), notes: v('notes'),
            consent: true, company: f.elements.company.value
          })
        }),
        text: () => [
          'Hi Creative Vibe! I would like a free website preview.',
          'Business: ' + (v('business') || '-'),
          'What we sell: ' + (v('sells') || '-'),
          'Based in: ' + (v('country') || '-'),
          'Facebook Page or link: ' + (v('link') || '-'),
          'Contact me at: ' + (v('contact') || '-'),
          'Site language: ' + (v('language') || '-'),
          'My name: ' + (v('name') || '-'),
          'Anything else: ' + (v('notes') || '-')
        ].join('\n')
      });
      // Package and video buttons: add a starting line to "Anything else?" if it is still empty.
      const notes = f.elements.notes;
      document.querySelectorAll('a[href="#preview"][data-pkg], a[href="#preview"][data-video]').forEach(a => a.addEventListener('click', () => {
        if (notes.value.trim()) return;
        notes.value = a.hasAttribute('data-video')
          ? 'I would also like to ask about a 30-second video ad.'
          : 'I\u2019m interested in the ' + a.dataset.pkg + '.';
      }));
    }
  }

  // ---------- Payment receipt ----------
  {
    const f = document.getElementById('rForm');
    if (f) {
      const fileIn = f.elements.file;
      const prev = document.getElementById('rPrev');
      const prevImg = prev.querySelector('img');
      const prevPdf = prev.querySelector('.pdf');
      const prevTxt = document.getElementById('rPrevTxt');
      let picked = null, fileErr = '', pending = null, url = '';

      const clearPrev = () => { if (url) URL.revokeObjectURL(url); url = ''; prev.hidden = true; prevImg.removeAttribute('src'); };
      const loadImg = file => new Promise((ok, no) => {
        const u = URL.createObjectURL(file);
        const im = new Image();
        im.onload = () => { URL.revokeObjectURL(u); ok(im); };
        im.onerror = () => { URL.revokeObjectURL(u); no(new Error('decode')); };
        im.src = u;
      });
      // Images: shrink to 1600px on the longest side, JPEG quality 0.8. PDFs: sent as they are.
      const prepare = async file => {
        if (!file) return {err: 'Please choose your receipt screenshot or PDF.'};
        const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
        if (isPdf) {
          if (file.size > MAX) return {err: 'This PDF is ' + size(file.size) + '. Please send a PDF under 2 MB, or a screenshot instead.'};
          return {blob: file, name: file.name, pdf: true, note: 'PDF, ' + size(file.size)};
        }
        if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) return {err: 'Please choose a JPG, PNG or WebP image, or a PDF.'};
        let im;
        try { im = await loadImg(file); } catch (e) { return {err: 'We couldn\u2019t open this image. Please choose a JPG, PNG or WebP screenshot.'}; }
        const w = im.naturalWidth, h = im.naturalHeight;
        const k = Math.min(1, 1600 / Math.max(w, h, 1));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        const cx = cv.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
        cx.drawImage(im, 0, 0, cv.width, cv.height);
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.8));
        if (!blob) return {err: 'We couldn\u2019t prepare this image. Please try another screenshot.'};
        if (blob.size > MAX) return {err: 'Even after shrinking, this image is ' + size(blob.size) + '. Please send a smaller screenshot (under 2 MB).'};
        const name = (file.name.replace(/\.[^.]+$/, '') || 'receipt').slice(0, 80) + '.jpg';
        return {blob, name, note: size(blob.size) + (blob.size < file.size ? ' (shrunk from ' + size(file.size) + ')' : '')};
      };
      fileIn.addEventListener('change', () => {
        picked = null; fileErr = ''; clearPrev();
        const file = fileIn.files && fileIn.files[0];
        if (!file) { fileErr = 'Please choose your receipt screenshot or PDF.'; return; }
        prevTxt.textContent = 'Preparing ' + file.name + '…';
        prev.hidden = false; prevImg.hidden = true; prevPdf.hidden = true;
        pending = prepare(file).then(r => {
          if (fileIn.files[0] !== file) return; // a newer file was chosen
          if (r.err) {
            fileErr = r.err; clearPrev(); fileIn.value = '';
            const e = document.getElementById('rFile-err');
            e.textContent = r.err; e.hidden = false; fileIn.setAttribute('aria-invalid', 'true');
            return;
          }
          picked = r;
          document.getElementById('rFile-err').hidden = true; fileIn.removeAttribute('aria-invalid');
          if (r.pdf) { prevPdf.hidden = false; prevImg.hidden = true; }
          else { url = URL.createObjectURL(r.blob); prevImg.src = url; prevImg.hidden = false; prevPdf.hidden = true; }
          prevTxt.textContent = 'Ready to send: ' + r.name + ', ' + r.note;
        });
      });

      // Currency follows the pricing switch until the visitor picks one here.
      const cur = f.elements.currency;
      let curTouched = false;
      cur.addEventListener('change', () => { curTouched = true; });
      const syncCur = () => { const c = window.vibeCurrency && window.vibeCurrency(); if (!curTouched && (c === 'PHP' || c === 'USD')) cur.value = c; };
      document.addEventListener('vibe:currency', syncCur);
      syncCur();

      const v = n => one(f.elements[n].value, n === 'notes' ? 1000 : 150);
      kit(f, {
        path: '/api/receipt',
        attachNote: true,
        ready: () => pending,
        fileError: () => picked ? '' : (fileErr || 'Please choose your receipt screenshot or PDF.'),
        extra: el => el.name === 'amount' && !/^\d[\d,]*(\.\d{1,2})?$/.test(el.value.trim()) ? el.dataset.msg : '',
        reset: () => { picked = null; fileErr = ''; clearPrev(); curTouched = false; syncCur(); },
        request: () => {
          const d = new FormData();
          ['name', 'contact', 'package', 'currency', 'method', 'reference', 'notes'].forEach(n => d.append(n, v(n)));
          d.append('amount', v('amount').replace(/,/g, ''));
          d.append('consent', 'true');
          d.append('company', f.elements.company.value);
          d.append('file', picked.blob, picked.name);
          return {body: d}; // the browser sets the multipart Content-Type with its boundary
        },
        text: () => [
          'Hi Creative Vibe! Here is my payment receipt.',
          'Name: ' + (v('name') || '-'),
          'Contact me at: ' + (v('contact') || '-'),
          'Paying for: ' + (v('package') || '-'),
          'Amount: ' + (v('currency') === 'USD' ? 'US$' : '₱') + (v('amount') || '-'),
          'Paid with: ' + (v('method') || '-'),
          'Reference: ' + (v('reference') || '-'),
          'Notes: ' + (v('notes') || '-'),
          '(Receipt screenshot attached)'
        ].join('\n')
      });
    }
  }
}
