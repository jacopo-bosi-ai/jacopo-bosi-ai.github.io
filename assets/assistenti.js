/* Assistenti: finestra con la stessa richiesta senza e con la skill, assistenti, libreria per area, affiancamento. */
(function(){
  var fermo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tutti(s,r){return [].slice.call((r||document).querySelectorAll(s))}

  /* ---- finestra: il testo compare a mano a mano, come se lo si scrivesse ---- */
  var fin=document.getElementById('finestra');
  if(fin&&!fermo){
    var flat=[[],[],[]];                      /* 0 la richiesta, 1 senza skill, 2 con la skill */
    tutti('.tipo',fin).forEach(function(el){
      var p=+el.dataset.pista,riga=el.closest('.f-riga'),t=el.textContent;
      el.textContent='';
      for(var i=0;i<t.length;i++){
        var s=document.createElement('span');s.className='c';s.textContent=t.charAt(i);el.appendChild(s);
        flat[p].push({s:s,riga:riga});
      }
    });
    var cps=[26,62,92];                       /* caratteri al secondo */
    var inizio=[0,flat[0].length/cps[0]*1000+450,0];inizio[2]=inizio[1];
    var colonne=tutti('.f-col',fin),raf=0,timer=0,inVista=false,inAttesa=false;
    var PAUSA=9000;                           /* tempo per leggere, a testo finito, prima che riparta da sola */
    function ripeti(){
      if(!inVista){inAttesa=true;return}      /* fuori dallo schermo non gira: riparte quando torna in vista */
      if(fin.matches(':hover')){timer=setTimeout(ripeti,1500);return}   /* con il mouse sopra, chi legge non si disturba */
      inAttesa=false;
      fin.classList.add('svanisce');
      timer=setTimeout(avvia,450);
    }
    function azzera(){
      cancelAnimationFrame(raf);clearTimeout(timer);
      fin.classList.remove('svanisce');
      flat.forEach(function(f){f.forEach(function(c){c.s.className='c';if(c.riga)c.riga.classList.remove('on')})});
      colonne.forEach(function(c){c.classList.remove('fatto')});
      fin.classList.add('anim');
    }
    function avvia(){
      azzera();
      var t0=performance.now(),n=[0,0,0];
      function giro(ora){
        var dt=ora-t0,finite=0;
        flat.forEach(function(f,p){
          var k=Math.max(0,Math.min(f.length,Math.floor((dt-inizio[p])*cps[p]/1000)));
          if(k!==n[p]){
            for(var i=n[p];i<k;i++){f[i].s.classList.add('v');if(f[i].riga)f[i].riga.classList.add('on')}
            if(n[p]>0)f[n[p]-1].s.classList.remove('ult');
            if(k>0&&k<f.length)f[k-1].s.classList.add('ult');
            n[p]=k;
          }
          if(k>=f.length){finite++;if(p>0)colonne[p-1].classList.add('fatto')}
        });
        if(finite<3)raf=requestAnimationFrame(giro);
        else timer=setTimeout(ripeti,PAUSA);
      }
      raf=requestAnimationFrame(giro);
    }
    azzera();
    var visto=false;
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(v){
        inVista=v[0].isIntersecting;
        if(inVista&&!visto){visto=true;avvia()}
        else if(inVista&&inAttesa){inAttesa=false;timer=setTimeout(ripeti,600)}
      },{threshold:.25}).observe(fin);
    }else{inVista=true;visto=true;avvia()}
    fin.querySelector('.rivedi').addEventListener('click',function(){visto=true;avvia()});
  }

  /* ---- animazioni delle aree e dell'affiancamento: girano in loop finche' sono in vista (fuori schermo si fermano) ---- */
  var anim=tutti('[data-anima]');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(voci){
      voci.forEach(function(v){v.target.classList.toggle('attiva',v.isIntersecting)});
    },{threshold:.2});
    anim.forEach(function(el){io.observe(el)});
  }else{
    anim.forEach(function(el){el.classList.add('attiva')});
  }

  /* ---- assistenti e aree: un clic mostra la riga di dettaglio ---- */
  function scegli(gruppo,dettaglio){
    var bt=tutti(gruppo+' button'),det=document.getElementById(dettaglio);
    bt.forEach(function(b){
      b.addEventListener('click',function(){
        bt.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
        det.textContent=b.dataset.d;
        det.classList.remove('nuovo');void det.offsetWidth;det.classList.add('nuovo');
      });
    });
  }
  scegli('#ass','ass-dett');
  scegli('#aree','aree-dett');

  /* ---- il numero dei confronti conta da zero quando arriva in vista ---- */
  var conta=document.getElementById('conta');
  if(conta&&!fermo&&'IntersectionObserver' in window){
    var tot=+conta.dataset.n;conta.textContent='0';
    new IntersectionObserver(function(v,o){
      if(!v[0].isIntersecting)return;
      o.disconnect();
      var t0=performance.now();
      (function g(ora){
        var p=Math.min(1,(ora-t0)/900);
        conta.textContent=Math.round(tot*(1-Math.pow(1-p,3)));
        if(p<1)requestAnimationFrame(g);
      })(t0);
    },{threshold:.6}).observe(conta);
  }
})();
