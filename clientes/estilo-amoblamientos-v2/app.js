(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Dividir títulos en palabras con máscara
  document.querySelectorAll('[data-split]').forEach(el=>{
    const base=el.closest('.hero')?300:0;
    el.innerHTML=el.textContent.trim().split(/\s+/).map((w,i)=>`<span class="w"><i style="--d:${base+i*70}">${w}</i></span>`).join(' ');
  });
  // Entrada al cargar
  const go=()=>requestAnimationFrame(()=>document.body.classList.add('loaded'));
  const hero=document.querySelector('.hero-media img');
  if(hero.complete) go(); else {hero.addEventListener('load',go); setTimeout(go,1200);}
  // Aparición al bajar
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv,.split').forEach(el=>io.observe(el));
  // Contadores
  const cio=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return; cio.unobserve(e.target);
    const el=e.target,to=parseFloat(el.dataset.count),dec=+el.dataset.dec||0,pre=el.dataset.prefix||'',suf=el.dataset.suffix||'';
    if(reduce) return; const t0=performance.now(),dur=1600;
    const f=t=>{const p=Math.min(1,(t-t0)/dur),v=to*(1-Math.pow(1-p,4));el.textContent=pre+v.toFixed(dec).replace('.',',')+suf;if(p<1)requestAnimationFrame(f)};
    requestAnimationFrame(f);
  }),{threshold:.6});
  document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));
  // Acordeones (uno abierto a la vez) + imagen de servicios
  document.querySelectorAll('[data-acc]').forEach(acc=>{
    const items=[...acc.querySelectorAll('.acc-item')];
    const imgs=acc.dataset.acc==='svc'?[...document.querySelectorAll('.svc-media img')]:[];
    items.forEach((it,i)=>it.querySelector('.acc-btn').addEventListener('click',()=>{
      const open=it.classList.contains('open');
      items.forEach(o=>{o.classList.remove('open');o.querySelector('.acc-btn').setAttribute('aria-expanded','false')});
      if(!open){it.classList.add('open');it.querySelector('.acc-btn').setAttribute('aria-expanded','true');imgs.forEach((im,j)=>im.classList.toggle('on',j===i))}
    }));
  });
  // Menú mobile
  const burger=document.querySelector('.burger');
  const setMenu=o=>{document.body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);document.querySelector('.menu').setAttribute('aria-hidden',!o)};
  burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  // Carrusel de testimonios: dots solo si no entran todos
  const track=document.querySelector('.track'),slides=[...track.children],dotsEl=document.querySelector('.dots');
  const progEl=document.createElement('div');progEl.className='prog';progEl.setAttribute('aria-hidden','true');progEl.innerHTML='<i></i>';dotsEl.after(progEl);
  let dots=[],pages=1,cur=0,timer,perV=1;
  const step=()=>slides[1]?slides[1].offsetLeft-slides[0].offsetLeft:slides[0].offsetWidth;
  const build=()=>{const per=Math.max(1,Math.round(track.clientWidth/step()));perV=per;pages=Math.max(1,Math.ceil(slides.length/per));dotsEl.innerHTML='';
    dots=pages>1?Array.from({length:pages},(_,i)=>{const b=document.createElement('button');b.setAttribute('role','tab');b.setAttribute('aria-label','Testimonio '+(i+1));b.addEventListener('click',()=>{goTo(i);restart()});dotsEl.appendChild(b);return b}):[];mark();restart()};
  const goTo=i=>{cur=(i+pages)%pages;track.scrollTo({left:cur*perV*step(),behavior:reduce?'auto':'smooth'})};
  const mark=()=>{cur=Math.min(pages-1,Math.round(track.scrollLeft/(step()*perV)));if(track.scrollLeft+track.clientWidth>=track.scrollWidth-4)cur=pages-1;dots.forEach((d,j)=>d.setAttribute('aria-selected',j===cur));progEl.style.setProperty('--p',(cur+1)/pages)};
  const restart=()=>{clearInterval(timer);if(!reduce&&pages>1)timer=setInterval(()=>goTo(cur+1),6000)};
  track.addEventListener('scroll',()=>requestAnimationFrame(mark),{passive:true});
  track.addEventListener('pointerenter',()=>clearInterval(timer));track.addEventListener('pointerleave',restart);
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,200)});build();
  // Aviso de web en desarrollo
  const dev=document.querySelector('.dev');let devOff=false;try{devOff=sessionStorage.getItem('devOff')==='1'}catch(e){}
  if(!devOff)setTimeout(()=>dev.classList.add('show'),2500);
  dev.querySelector('button').addEventListener('click',()=>{dev.classList.remove('show');try{sessionStorage.setItem('devOff','1')}catch(e){}});
  // Cards apiladas: la de atrás se achica un poco
  const cards=[...document.querySelectorAll('.card')];
  const fab=document.querySelector('.fab');
  let tick=false;
  const onScroll=()=>{
    tick=false;
    fab.classList.toggle('show',scrollY>innerHeight*.8);
    document.body.classList.toggle('scrolled',scrollY>40);
    if(reduce) return;
    cards.forEach((c,i)=>{const n=cards[i+1]; if(!n) return;
      const r=n.getBoundingClientRect(),top=parseFloat(getComputedStyle(c).top);
      const p=Math.min(1,Math.max(0,1-(r.top-top)/innerHeight));
      c.style.transform=`scale(${1-p*0.05})`; c.style.filter=`brightness(${1-p*0.12})`;});
  };
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
})();
