/* Portfolio GitHub: comportamenti comuni a tutte le pagine. */
(function(){
  var fermo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tutti(s){return [].slice.call(document.querySelectorAll(s))}

  /* contatti del piede: nell'HTML sono a pezzi, si ricompongono qui */
  function scrivi(a,href,testo){a.href=href;a.querySelector('.valore').textContent=testo}
  tutti('.posta').forEach(function(a){var v=a.dataset.u+'@'+a.dataset.d;scrivi(a,'mailto:'+v,v)});
  tutti('.telefono').forEach(function(a){var p=a.dataset.n.split('|');scrivi(a,'tel:+'+p.join(''),'+'+p.join(' '))});

  /* pulsante della lingua: la scelta fatta a mano si ricorda e vale piu' della lingua del dispositivo */
  tutti('.lingue').forEach(function(m){
    m.addEventListener('click',function(e){
      var a=e.target.closest('a[data-lingua]');
      if(a){try{localStorage.setItem('lingua',a.dataset.lingua)}catch(_){}}
    });
    document.addEventListener('click',function(e){if(!m.contains(e.target))m.open=false});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')m.open=false});
  });

  /* comparsa discreta allo scorrimento: nei lavori e nelle sezioni della home, ogni blocco diretto */
  tutti('.work>.wrap>*,.parte>.wrap>*').forEach(function(el){el.classList.add('appare')});
  var occhio='IntersectionObserver' in window?new IntersectionObserver(function(voci){
    voci.forEach(function(v){if(v.isIntersecting){v.target.classList.add('vista');occhio.unobserve(v.target)}});
  },{rootMargin:'0px 0px -8% 0px'}):null;
  tutti('.appare').forEach(function(el){if(occhio)occhio.observe(el);else el.classList.add('vista')});

  /* immagini e video: niente menu "salva con nome" ne' trascinamento (scoraggia il salvataggio, non lo impedisce) */
  tutti('.senza-salvare').forEach(function(el){
    el.addEventListener('contextmenu',function(e){e.preventDefault()});
    el.addEventListener('dragstart',function(e){e.preventDefault()});
  });

  /* video in loop, senza comandi: partono quando sono in vista e si fermano quando escono.
     Con "riduci animazioni", o se il browser non li fa partire, restano con i comandi normali. */
  tutti('video[data-loop]').forEach(function(v){
    v.addEventListener('contextmenu',function(e){e.preventDefault()});
    if(fermo||!('IntersectionObserver' in window))return;
    v.removeAttribute('controls');v.classList.add('senza-comandi');v.muted=true;v.loop=true;
    new IntersectionObserver(function(x){
      if(x[0].isIntersecting){
        var p=v.play();
        if(p&&p.catch)p.catch(function(){v.setAttribute('controls','');v.classList.remove('senza-comandi')});
      }else v.pause();
    },{threshold:.35,rootMargin:'160px 0px'}).observe(v);
  });

  /* "Contatti" e "Contattami" scendono al piede: quando il blocco dei contatti e' in vista, si accende un attimo */
  var contatti=document.getElementById('contatti'),spegni=0,arrivo=null;
  function accendi(){
    clearTimeout(spegni);
    contatti.classList.add('acceso');
    spegni=setTimeout(function(){contatti.classList.remove('acceso')},2200);
  }
  function allArrivo(){
    if(!contatti)return;
    if(!('IntersectionObserver' in window)){accendi();return}
    if(arrivo)arrivo.disconnect();
    arrivo=new IntersectionObserver(function(x,o){
      if(x[0].intersectionRatio<.9)return;
      o.disconnect();accendi();
    },{threshold:.9});
    arrivo.observe(contatti);
  }
  tutti('a[href="#contatti"]').forEach(function(a){a.addEventListener('click',allArrivo)});
  if(location.hash==='#contatti')allArrivo();

  /* luce dello sfondo: segue il mouse; sul telefono si muove con lo scorrimento */
  var lume=document.getElementById('lume');
  if(!lume||fermo)return;
  var mx=.7,my=.32,x=mx,y=my,mouse=false,attesa=false;
  function sposta(){
    var sy=scrollY;
    var px=mouse?x*innerWidth:innerWidth*(.62+.3*Math.sin(sy/520));
    var py=mouse?y*innerHeight:innerHeight*(.32+.12*Math.cos(sy/430));
    lume.style.transform='translate3d('+px+'px,'+py+'px,0)';
  }
  function passo(){
    x+=(mx-x)*.12;y+=(my-y)*.12;sposta();
    if(Math.abs(mx-x)+Math.abs(my-y)>.002)requestAnimationFrame(passo);else attesa=false;
  }
  function muovi(){if(!attesa){attesa=true;requestAnimationFrame(passo)}}
  addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;mouse=true;mx=e.clientX/innerWidth;my=e.clientY/innerHeight;muovi()},{passive:true});
  addEventListener('scroll',muovi,{passive:true});
  sposta();
})();
