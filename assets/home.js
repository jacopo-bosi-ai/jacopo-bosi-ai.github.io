/* Home: i quattro passi del metodo e la linea del percorso. */
(function(){
  function tutti(s){return [].slice.call(document.querySelectorAll(s))}

  /* come lavoro */
  var passi=tutti('#metodo button'),binario=document.querySelector('.binario'),dettaglio=document.getElementById('dettaglio');
  passi.forEach(function(b,i){
    b.addEventListener('click',function(){
      passi.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      binario.style.setProperty('--p',i/(passi.length-1));
      dettaglio.textContent=b.querySelector('.testo').textContent;
      dettaglio.classList.remove('nuovo');void dettaglio.offsetWidth;dettaglio.classList.add('nuovo');
    });
  });

  /* percorso: la linea rossa segue lo scorrimento (si sposta solo con transform) */
  var linea=document.getElementById('linea'),piena=linea.querySelector('.piena'),tappe=tutti('.percorso li'),attesa=false;
  var fermo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function segna(){
    attesa=false;
    var soglia=innerHeight*.74;
    var inizio=tappe[0].querySelector('.nodo').getBoundingClientRect().top;
    var fine=tappe[tappe.length-1].querySelector('.nodo').getBoundingClientRect().top;
    var p=fermo?1:Math.max(0,Math.min(1,(soglia-inizio)/(fine-inizio)));
    /* in fondo alla pagina non si puo' scorrere oltre: la linea si chiude comunque */
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)p=1;
    piena.style.transform='scaleY('+p+')';
    tappe.forEach(function(li){li.classList.toggle('passata',fermo||p===1||li.querySelector('.nodo').getBoundingClientRect().top<=soglia)});
  }
  function chiedi(){if(!attesa){attesa=true;requestAnimationFrame(segna)}}
  addEventListener('scroll',chiedi,{passive:true});
  addEventListener('resize',chiedi,{passive:true});
  segna();
})();
