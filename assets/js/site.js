(function(){
  var nav=document.querySelector('.nav');
  var onS=function(){nav.classList.toggle('scrolled',scrollY>40)};addEventListener('scroll',onS,{passive:true});onS();
  var tt=document.querySelector('.theme-toggle');
  if(tt)tt.addEventListener('click',function(){var r=document.documentElement,n=r.getAttribute('data-theme')==='light'?'dark':'light';r.setAttribute('data-theme',n);try{localStorage.setItem('atoma-theme',n)}catch(e){}});
  var b=document.querySelector('.burger'),m=document.querySelector('.nav ul');
  if(b&&m){
    b.innerHTML='<svg class="bars" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 6h14M2 12h14"/></svg><svg class="x" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg>';
    var ov=document.createElement('div');ov.className='mnav';ov.setAttribute('aria-hidden','true');
    var ul=m.cloneNode(true);ul.querySelectorAll('a').forEach(function(a,i){a.insertAdjacentHTML('afterbegin','<small>0'+(i+1)+'</small>');a.parentNode.style.transitionDelay=(.05+i*.05)+'s'});
    ov.appendChild(ul);var dn=document.querySelector('.nav .btn');if(dn)ov.appendChild(dn.cloneNode(true));
    document.body.appendChild(ov);
    var root=document.documentElement,set=function(o){root.classList.toggle('menu-open',o);ov.setAttribute('aria-hidden',!o);b.setAttribute('aria-expanded',o)};
    b.addEventListener('click',function(){set(!root.classList.contains('menu-open'))});
    ov.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
    addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
    addEventListener('resize',function(){if(innerWidth>920)set(false)});
  }

  // word-by-word blur reveal
  document.querySelectorAll('.split').forEach(function(el){
    var d=parseFloat(el.dataset.delay||0),i=0;
    (function walk(node){
      Array.from(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var frag=document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(t){
            if(!t)return;
            if(/^\s+$/.test(t)){frag.appendChild(document.createTextNode(t));return}
            var s=document.createElement('span');s.className='w';s.textContent=t;s.style.animationDelay=(d+i++*0.075)+'s';frag.appendChild(s);
          });
          n.replaceWith(frag);
        }else if(n.nodeType===1&&n.tagName!=='BR'){walk(n)}
      });
    })(el);
  });

  // "todas" cycles through different typefaces, like different women
  var mo=document.querySelector('.morph');
  if(mo){
    var F=[["'Kalam',cursive",700,'normal','1.04em'],["'Bodoni Moda',serif",500,'italic','1.04em'],["'Mali',cursive",600,'normal','1em'],["'Gloock',serif",400,'normal','1em'],["'Balsamiq Sans',cursive",700,'italic','1em'],["'Playfair Display',serif",600,'italic','1.02em'],["'Pangolin',cursive",400,'normal','1.04em'],["'DM Serif Text',serif",400,'italic','1em'],["'Atma',cursive",600,'normal','1.04em'],["'Sora',sans-serif",600,'normal','1em']];
    var k=0,apply=function(f){mo.style.fontFamily=f[0];mo.style.fontWeight=f[1];mo.style.fontStyle=f[2];mo.style.fontSize=f[3]};
    var go=function(){setInterval(function(){mo.classList.add('swap');setTimeout(function(){k=(k+1)%F.length;apply(F[k]);mo.classList.remove('swap')},260)},1700)};
    var ld=document.fonts?Promise.all(F.map(function(f){return document.fonts.load(f[2]+' '+f[1]+' 40px '+f[0]).catch(function(){})})):Promise.resolve();
    Promise.all([ld,new Promise(function(r){setTimeout(r,1800)})]).then(go);
  }

  // scroll reveal + counters
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target);
    e.target.querySelectorAll('[data-count]').forEach(function(c){
      var n=+c.dataset.count,t0=performance.now();
      (function f(t){var p=Math.min(1,(t-t0)/1800),v=Math.round(n*(1-Math.pow(1-p,4)));c.lastChild.textContent=v.toLocaleString('es-CO');if(p<1)requestAnimationFrame(f)})(t0);
    });
  })},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el,i){el.style.transitionDelay=(el.dataset.d||0)+'s';io.observe(el)});

  // spotlight cards
  document.querySelectorAll('.card').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});

  // hero video: shown right away (poster first), never falls back to the placeholder.
  // Phones in low-power/data-saver mode or in-app browsers may block autoplay or preload,
  // so we keep the poster visible and retry playback on the first interaction.
  var v=document.querySelector('.intro-video');
  if(v){
    var hero=v.closest('.hero');hero.classList.add('has-video');
    v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');v.controls=false;
    // if the phone refuses to autoplay (e.g. Low Power Mode), swap to an animated image that always plays
    var swapped=false,toAnim=function(){if(swapped)return;swapped=true;var im=new Image();im.alt='';im.setAttribute('aria-hidden','true');im.className='intro-video';im.onload=function(){v.replaceWith(im)};im.src='/assets/video/intro-anim.webp'};
    var pr=v.play();
    if(pr&&pr.catch)pr.catch(toAnim);
    setTimeout(function(){if(v.paused&&!swapped)toAnim()},2500);
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&!swapped)v.play().catch(function(){})});
  }

  // RTE calculator
  var amt=document.getElementById('amt'),out=document.getElementById('out');
  if(amt){var up=function(){var n=parseInt(amt.value.replace(/\D/g,''))||0;amt.value=n?n.toLocaleString('es-CO'):'';out.innerHTML='Descuentas <b>$'+Math.round(n*.25).toLocaleString('es-CO')+'</b> de tu impuesto de renta'};amt.addEventListener('input',up);up()}

  // legal pages: highlight the TOC entry of the section in view
  var toc=document.querySelectorAll('.toc a[href^="#"]');
  if(toc.length){
    var links={},cur;toc.forEach(function(a){links[a.getAttribute('href').slice(1)]=a});
    var mark=function(id){if(cur)cur.classList.remove('active');cur=links[id];if(cur)cur.classList.add('active')};
    var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)mark(e.target.id)})},{rootMargin:'-120px 0px -60% 0px'});
    Object.keys(links).forEach(function(id){var el=document.getElementById(id);if(el)spy.observe(el)});
  }
})();
