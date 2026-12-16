(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis=null;
  if(!reduce&&window.Lenis&&matchMedia('(pointer:fine)').matches) lenis=new Lenis({duration:.8,anchors:true,autoRaf:true});
  document.querySelectorAll('[data-split]').forEach(el=>{
    const base=el.closest('.hero')?300:0;
    el.innerHTML=el.textContent.trim().split(/\s+/).map((w,i)=>`<span class="w"><i style="--d:${base+i*70}">${w}</i></span>`).join(' ');
  });
  const go=()=>requestAnimationFrame(()=>document.body.classList.add('loaded'));
  const hero=document.querySelector('.hero-media img');
  if(hero.complete) go(); else {hero.addEventListener('load',go); setTimeout(go,1200);}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -10% 0px'});
  document.querySelectorAll('.rv:not(.ticker),.split').forEach(el=>io.observe(el));
  const ready=i=>(i.complete&&i.naturalWidth?Promise.resolve():new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})})).then(()=>i.decode?i.decode().catch(()=>{}):0);
  const pics=[...document.querySelectorAll('img[loading="lazy"]')];
  const pio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.loading='eager';pio.unobserve(e.target)}}),{rootMargin:'1500px 0px'});
  pics.forEach(i=>{if(!i.closest('.ticker')&&!i.classList.contains('gx'))pio.observe(i)});
  const fio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const i=e.target;fio.unobserve(i);ready(i).then(()=>requestAnimationFrame(()=>{i.classList.remove('wait');i.classList.add('lo')}))}),{rootMargin:'0px 0px -4% 0px'});
  pics.forEach(i=>{if(i.closest('.ticker')||i.classList.contains('gx'))return;if(i.getBoundingClientRect().top>innerHeight){i.classList.add('wait');fio.observe(i)}});
  const arrows='<button class="gal-btn prev" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="gal-btn next" aria-label="Foto siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
  const slider=(t,ds,pv,nx,cb)=>{
    const n=t.children.length;let lock=null,lt;
    const at=()=>Math.round(t.scrollLeft/t.clientWidth);
    const mark=k=>{ds.forEach((d,j)=>d.classList.toggle('on',j===k));pv.disabled=k===0;nx.disabled=k===n-1;cb&&cb(k)};
    const to=(k,inst)=>{k=Math.max(0,Math.min(n-1,k));lock=k;mark(k);clearTimeout(lt);lt=setTimeout(()=>lock=null,900);t.scrollTo({left:k*t.clientWidth,behavior:inst||reduce?'auto':'smooth'})};
    pv.addEventListener('click',e=>{e.stopPropagation();to((lock??at())-1)});nx.addEventListener('click',e=>{e.stopPropagation();to((lock??at())+1)});
    t.addEventListener('scroll',()=>{if(lock===null)requestAnimationFrame(()=>mark(at()))},{passive:true});
    t.addEventListener('scrollend',()=>{lock=null;mark(at())});
    mark(0);return {to,at};
  };
  const lb=document.createElement('dialog');lb.className='lb';lb.setAttribute('data-lenis-prevent','');
  lb.innerHTML='<div class="lb-track"></div><span class="lb-n"></span><button class="lb-x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+arrows+'<div class="gal-dots" aria-hidden="true"></div>';
  document.body.appendChild(lb);
  const lt=lb.querySelector('.lb-track'),ln=lb.querySelector('.lb-n'),ld=lb.querySelector('.gal-dots');
  let lbs=null;
  const close=()=>{lb.close()};
  const hold=on=>{if(!on&&document.querySelector('dialog[open]'))return;document.documentElement.style.overflow=on?'hidden':'';lenis&&(on?lenis.stop():lenis.start())};
  lb.addEventListener('close',()=>hold(false));
  lb.querySelector('.lb-x').addEventListener('click',close);
  lb.addEventListener('click',e=>{if(e.target.tagName==='FIGURE')close()});
  addEventListener('keydown',e=>{if(!lb.open||!lbs)return;if(e.key==='ArrowRight')lbs.to(lbs.at()+1);if(e.key==='ArrowLeft')lbs.to(lbs.at()-1)});
  const openLb=(imgs,k)=>{
    lt.innerHTML=imgs.map(i=>`<figure><img src="${i.getAttribute('src')}" alt="${i.alt}"></figure>`).join('');
    ld.innerHTML='<i></i>'.repeat(imgs.length);
    const pv=lb.querySelector('.prev').cloneNode(true),nx=lb.querySelector('.next').cloneNode(true);
    lb.querySelector('.prev').replaceWith(pv);lb.querySelector('.next').replaceWith(nx);
    hold(true);
    lb.showModal();
    lbs=slider(lt,[...ld.children],pv,nx,j=>ln.textContent=(j+1)+' / '+imgs.length);
    lbs.to(k,true);
  };
  document.querySelectorAll('.gal').forEach(g=>{
    const t=g.querySelector('.gal-track'),imgs=[...t.children];
    const gio=new IntersectionObserver(es=>{if(es[0].isIntersecting){imgs.forEach(i=>i.loading='eager');gio.disconnect()}},{rootMargin:'1500px 0px'});
    gio.observe(g);
    slider(t,[...g.querySelectorAll('.gal-dots i')],g.querySelector('.prev'),g.querySelector('.next'));
    imgs.forEach((i,k)=>i.addEventListener('click',()=>openLb(imgs,k)));
  });
  const tl=document.querySelector('.tiles');
  if(tl){
    const cardsP=[...document.querySelectorAll('#proyectos .card')];
    const pf=document.createElement('dialog');pf.className='pf';pf.setAttribute('data-lenis-prevent','');
    pf.innerHTML='<button class="pf-x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="pf-in"><div class="pic gal"><div class="gal-track"></div>'+arrows+'<div class="gal-dots" aria-hidden="true"></div></div><div class="pf-txt"></div></div>';
    document.body.appendChild(pf);
    const wa=document.querySelector('.btn[href*="wa.me"]').getAttribute('href');
    pf.querySelector('.pf-x').addEventListener('click',()=>pf.close());
    pf.addEventListener('click',e=>{if(e.target===pf)pf.close()});
    pf.addEventListener('close',()=>hold(false));
    tl.querySelectorAll('.tile').forEach(b=>b.addEventListener('click',()=>{
      const c=cardsP[+b.dataset.p],g=pf.querySelector('.gal'),dk=b.dataset.p==='1';
      pf.classList.toggle('dark',dk);pf.classList.toggle('on-white',!dk);
      const imgs=[...c.querySelectorAll('.gal-track img')];
      const t=g.querySelector('.gal-track');
      t.innerHTML=imgs.map(i=>`<img src="${i.getAttribute('src')}" srcset="${i.getAttribute('srcset')}" sizes="(max-width:1000px) 100vw, 620px" alt="${i.alt}">`).join('');
      g.querySelector('.gal-dots').innerHTML='<i></i>'.repeat(imgs.length);
      ['prev','next'].forEach(k=>{const o=g.querySelector('.'+k);o.replaceWith(o.cloneNode(true))});
      pf.querySelector('.pf-txt').innerHTML=`<h3>${c.querySelector('h3').textContent}</h3><p class="sub">${c.querySelector('.txt>p').textContent}</p>${c.querySelector('.tags').outerHTML}${c.querySelector('.case').outerHTML}<a class="btn" href="${wa}" target="_blank" rel="noopener"><span class="lbl">Consultar por un proyecto así</span><span class="arw"><svg><use href="#arrow"/></svg><svg><use href="#arrow"/></svg></span></a>`;
      hold(true);pf.showModal();pf.scrollTop=0;
      const sl=slider(t,[...g.querySelectorAll('.gal-dots i')],g.querySelector('.prev'),g.querySelector('.next'));sl.to(0,true);
      imgs.forEach((_,k)=>t.children[k].addEventListener('click',()=>openLb([...t.children],k)));
    }));
    const td=[...document.querySelectorAll('.tiles-dots i')];
    const tm=()=>{const w=tl.children[0].getBoundingClientRect().width+14;const k=tl.scrollLeft+tl.clientWidth>=tl.scrollWidth-4?td.length-1:Math.round(tl.scrollLeft/w);td.forEach((d,j)=>d.classList.toggle('on',j===k))};
    tl.addEventListener('scroll',()=>requestAnimationFrame(tm),{passive:true});tm();
  }
  const tk=document.querySelector('.ticker');
  if(tk){
    const tio=new IntersectionObserver(es=>{if(es[0].isIntersecting){tk.querySelectorAll('img').forEach(i=>i.loading='eager');tio.disconnect()}},{rootMargin:'1500px 0px'});
    tio.observe(tk);
    const tall=Promise.race([Promise.all([...tk.querySelectorAll('img')].map(ready)),new Promise(r=>setTimeout(r,3000))]);
    const sio=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;sio.disconnect();tall.then(()=>requestAnimationFrame(()=>tk.classList.add('in')))},{rootMargin:'0px 0px -10% 0px'});
    sio.observe(tk);
    const tt=tk.querySelector('.ticker-track');
    let sx=null,st=0;
    tk.addEventListener('touchstart',e=>{const an=tt.getAnimations()[0];if(!an)return;sx=e.touches[0].clientX;st=an.currentTime;an.pause()},{passive:true});
    tk.addEventListener('touchmove',e=>{const an=tt.getAnimations()[0];if(sx===null||!an)return;const d=an.effect.getTiming().duration,l=tt.scrollWidth/2+15;an.currentTime=((st-(e.touches[0].clientX-sx)*d/l)%d+d)%d},{passive:true});
    const end=()=>{const an=tt.getAnimations()[0];if(sx===null||!an)return;sx=null;an.play()};
    tk.addEventListener('touchend',end);tk.addEventListener('touchcancel',end);
  }
  document.querySelectorAll('[data-acc]').forEach(acc=>{
    const items=[...acc.querySelectorAll('.acc-item')];
    const imgs=acc.dataset.acc==='svc'?[...document.querySelectorAll('.svc-media img')]:[];
    items.forEach((it,i)=>it.querySelector('.acc-btn').addEventListener('click',()=>{
      const open=it.classList.contains('open');
      items.forEach(o=>{o.classList.remove('open');o.querySelector('.acc-btn').setAttribute('aria-expanded','false')});
      if(!open){it.classList.add('open');it.querySelector('.acc-btn').setAttribute('aria-expanded','true');imgs.forEach((im,j)=>im.classList.toggle('on',j===i))}
    }));
  });
  const burger=document.querySelector('.burger');
  const setMenu=o=>{document.body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);document.querySelector('.menu').setAttribute('aria-hidden',!o)};
  burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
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
  const cards=[...document.querySelectorAll('.card')],slots=cards.map(c=>c.parentElement);
  const fab=document.querySelector('.fab');
  let tick=false;
  const onScroll=()=>{
    tick=false;
    fab.classList.toggle('show',scrollY>innerHeight*.8);
    document.body.classList.toggle('scrolled',scrollY>40);
    if(reduce) return;
    const big=innerWidth>=1024;
    cards.forEach((c,i)=>{const n=big?slots[i+1]:cards[i+1]; if(!n) return;
      if(big){const p=Math.min(1,Math.max(0,1-n.getBoundingClientRect().top/innerHeight));c.style.transform=p>.001?`scale(${1-p*0.1})`:'';c.style.filter='';return}
      const p=Math.min(1,Math.max(0,1-(n.getBoundingClientRect().top-parseFloat(getComputedStyle(c).top))/innerHeight));
      c.style.transform=`scale(${1-p*0.05})`;c.style.filter=`brightness(${1-p*0.12})`;});
  };
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
  addEventListener('resize',onScroll);
  onScroll();
})();
