/* Optional measurement; no Meta network calls until a valid Pixel ID and opt-in exist. */
(() => {
  const id=String(window.VIBE_CONTENT?.analytics?.metaPixelId||'').trim();
  if(!/^\d{10,20}$/.test(id))return;
  let enabled=false;
  const key='creative-vibe-ad-measurement';
  function start(){
    if(enabled)return;enabled=true;
    if(window.fbq){window.fbq('consent','grant');return;}
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=true;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init',id);window.fbq('track','PageView');
  }
  const read=()=>{try{return localStorage.getItem(key)}catch(e){return null}};
  const save=v=>{try{localStorage.setItem(key,v)}catch(e){}};
  const panel=document.createElement('aside');panel.className='measurement';panel.setAttribute('aria-label','Optional advertising measurement');
  panel.innerHTML='<p>Allow optional advertising measurement? <a href="privacy.html">Learn more</a></p><button class="btn" type="button" data-choice="no">Decline</button><button class="btn blue" type="button" data-choice="yes">Allow</button>';
  document.body.append(panel);
  const status=()=>{panel.hidden=read()!==null;};
  panel.addEventListener('click',e=>{const b=e.target.closest('[data-choice]');if(!b)return;save(b.dataset.choice);panel.hidden=true;if(b.dataset.choice==='yes')start();});
  const settings=document.createElement('button');settings.className='measurement-settings';settings.textContent='Advertising privacy settings';settings.addEventListener('click',()=>{if(enabled){window.fbq('consent','revoke');enabled=false;}save('no');panel.hidden=false;});document.querySelector('footer')?.append(settings);
  if(read()==='yes')start(); status();
  document.addEventListener('click',e=>{if(enabled&&e.target.closest('#send')&&document.getElementById('brief')?.checkValidity())window.fbq('trackCustom','QuoteFormOpened');});
})();