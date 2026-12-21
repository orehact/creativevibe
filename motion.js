(()=>{
'use strict';
const get = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const nav=get('nav'),menu=get('.menubtn'),more=get('#more-toggle'),links=get('#navlinks'),panel=get('#more-panel');
const drop=open=>{more.setAttribute('aria-expanded',String(open)); panel.hidden=!open};
const menuState=open=>{
 menu.setAttribute('aria-expanded',String(open));links.classList.toggle('open',open);nav.classList.toggle('opened',open);
 if(!open)drop(false);
};
// render.js owns the mobile button. Mirror its state to style the navigation.
menu.addEventListener('click',()=>menuState(links.classList.contains('open')));
more.onclick=()=>drop(panel.hidden);
document.addEventListener('click',e=>{
 if(!e.target.closest('.more')||e.target.closest('a'))drop(false);
 if(!nav.contains(e.target)||e.target.closest('a'))menuState(false);
});
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.more'))drop(false);
 if(!nav.contains(e.target))menuState(false);
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 drop(false);menuState(false);
 if(menu.offsetWidth===0 && panel.contains(document.activeElement))more.focus();
});
matchMedia('(max-width:970px)').addEventListener('change',()=>menuState(false));
const sticky=()=>document.body.classList.toggle('scrolled',window.scrollY>26);
sticky();addEventListener('scroll',sticky,{passive:true});
const motion=get('.motion');
if(motion)motion.addEventListener('click',()=>{
 const paused=document.body.classList.toggle('paused');
 motion.title=paused?'Play animation':'Pause animation';motion.setAttribute('aria-label',motion.title);
});
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
if(!reduced.matches && 'IntersectionObserver' in window){
 const ob=new IntersectionObserver(entries=>{
 entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.remove('waiting');target.classList.add('revealed');ob.unobserve(target)}
 });
 },{rootMargin:'0px 0px 12px 0px'});
 const elems=all('section .wrap>.eyebrow,section .wrap>h2,section .wrap>.lead,.display,.callouts,.steps li,.terms,.plan,.mapsc,.incgrid .card,.three .card,.empty,.vcard,.endcard,.quote');
 elems.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight&&!el.hidden){el.classList.add('watch','waiting');ob.observe(el)}});
 document.addEventListener('focusin',e=>{e.target.closest('.waiting')?.classList.remove('waiting')});
}
})();
