/* Contenuti: showreel con timecode, numeri che contano, regia in 3D a tre passaggi. */
(function(){
  var fermo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tutti(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function p2(n){return (n<10?'0':'')+n}

  /* ---- showreel: il timecode segue il video (ore:minuti:secondi:fotogrammi, 25 al secondo) ---- */
  var v=document.getElementById('showreel'),sch=document.getElementById('schermo'),tc=document.getElementById('tc'),av=document.getElementById('avvia'),raf=0;
  if(v&&sch&&tc){
    var fmt=function(t){return p2(Math.floor(t/3600))+':'+p2(Math.floor(t/60)%60)+':'+p2(Math.floor(t)%60)+':'+p2(Math.floor((t%1)*25))};
    var giro=function(){tc.textContent=fmt(v.currentTime);if(!v.paused&&!v.ended)raf=requestAnimationFrame(giro)};
    v.addEventListener('play',function(){sch.classList.add('in-onda');cancelAnimationFrame(raf);giro()});
    v.addEventListener('pause',function(){sch.classList.remove('in-onda');tc.textContent=fmt(v.currentTime)});
    v.addEventListener('ended',function(){sch.classList.remove('in-onda')});
    v.addEventListener('seeked',function(){tc.textContent=fmt(v.currentTime)});
    v.addEventListener('timeupdate',function(){tc.textContent=fmt(v.currentTime)});   /* rete di sicurezza se la pagina e' in secondo piano */
    if(av)av.addEventListener('click',function(){v.play()});
    /* se esce dallo schermo mentre gira, si mette in pausa (non a schermo intero, dove la pagina sotto si risistema) */
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(x){if(!x[0].isIntersecting&&!v.paused&&!document.fullscreenElement)v.pause()},{threshold:0}).observe(sch);
    }
  }

  /* ---- fotogrammi: il clic non li seleziona, cosi' non cambia nulla rispetto al passaggio del mouse (restano raggiungibili da tastiera) ---- */
  tutti('.fot').forEach(function(e){e.addEventListener('mousedown',function(x){x.preventDefault()})});

  /* ---- numeri: contano da zero quando entrano in vista ---- */
  var numeri=document.getElementById('numeri');
  if(numeri&&!fermo&&'IntersectionObserver' in window){
    var voci=tutti('.n',numeri);
    voci.forEach(function(e){e.textContent='0'});
    new IntersectionObserver(function(x,o){
      if(!x[0].isIntersecting)return;
      o.disconnect();
      var t0=performance.now();
      (function g(ora){
        var p=Math.min(1,(ora-t0)/1100);
        voci.forEach(function(e){e.textContent=Math.round(+e.dataset.n*(1-Math.pow(1-p,3)))});
        if(p<1)requestAnimationFrame(g);
      })(t0);
    },{threshold:.6}).observe(numeri);
  }

  /* ---- regia in 3D: previz, mappa di profondita', video; gira da sola finche' non si tocca ---- */
  var guida=document.getElementById('guida');
  if(guida){
    var bt=tutti('#g-passi button',guida),imgs=tutti('.g-img',guida),seq=guida.querySelector('.g-seq'),fot=tutti('.g-seq img',guida),tag=document.getElementById('g-tag');
    var nomi={en:['3D previs','Depth map','Video'],es:['Previz 3D','Mapa de profundidad','Vídeo'],fr:['Prévis 3D','Carte de profondeur','Vidéo'],de:['3D-Previs','Tiefenkarte','Video']}[document.documentElement.lang]||['Previz 3D','Mappa di profondità','Video'],attesa=[3600,3600,7000];
    var corrente=0,f=0,visibile=false,toccata=false,timer=0;
    var vai=function(i){
      corrente=i;
      bt.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false')});
      imgs.forEach(function(im){im.classList.toggle('on',+im.dataset.p===i)});
      seq.classList.toggle('on',i===2);
      if(i===2){fot.forEach(function(x){x.classList.remove('on')});f=0;fot[0].classList.add('on')}
      tag.textContent=nomi[i];
    };
    var avanza=function(){
      if(toccata)return;
      if(visibile)vai((corrente+1)%3);
      timer=setTimeout(avanza,attesa[corrente]);
    };
    bt.forEach(function(b,k){b.addEventListener('click',function(){toccata=true;clearTimeout(timer);vai(k)})});
    if(!fermo){
      setInterval(function(){
        if(corrente!==2||!visibile)return;
        fot[f].classList.remove('on');f=(f+1)%fot.length;fot[f].classList.add('on');
      },1500);
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(x){visibile=x[0].isIntersecting},{threshold:.35}).observe(guida);
        timer=setTimeout(avanza,attesa[0]);
      }
    }
  }
})();
