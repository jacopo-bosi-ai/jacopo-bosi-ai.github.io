/* Parti interattive dei tre lavori. */
(function(){
  /* ---- flusso ---- */
  var items=[].slice.call(document.querySelectorAll('#steps li'));
  var detail=document.getElementById('detail'),dk=document.getElementById('dk'),dt=document.getElementById('dt'),dd=document.getElementById('dd');
  var timer=null;
  function show(li){
    var b=li.querySelector('button');
    items.forEach(function(x){x.classList.remove('on')});
    li.classList.add('on');
    dk.textContent=b.dataset.k;dt.textContent=b.dataset.t;dd.textContent=b.dataset.d;
    detail.classList.remove('pop');void detail.offsetWidth;detail.classList.add('pop');
  }
  function reset(){
    clearInterval(timer);timer=null;
    items.forEach(function(x){x.classList.remove('off','done','on')});
    ['runClear','runDoubt'].forEach(function(id){document.getElementById(id).setAttribute('aria-pressed','false')});
  }
  items.forEach(function(li){li.querySelector('button').addEventListener('click',function(){reset();show(li)})});
  function run(kind,btn){
    reset();btn.setAttribute('aria-pressed','true');
    var path=items.filter(function(li){var p=li.dataset.path;return p==='both'||p===kind});
    items.forEach(function(li){if(path.indexOf(li)<0)li.classList.add('off')});
    var i=0;show(path[0]);
    timer=setInterval(function(){
      path[i].classList.add('done');i++;
      if(i>=path.length){clearInterval(timer);timer=null;return}
      show(path[i]);
    },2600);
  }
  document.getElementById('runClear').addEventListener('click',function(){run('clear',this)});
  document.getElementById('runDoubt').addEventListener('click',function(){run('doubt',this)});

  /* ---- struttura in Make: uno scenario alla volta ---- */
  var make=document.getElementById('make'),pannelli=document.getElementById('pannelli'),stretto=matchMedia('(max-width:760px)');
  var scenari=[].slice.call(make.querySelectorAll('.js-sc'));
  function colloca(){
    var scelto=make.querySelector('.js-sc[aria-pressed="true"]');
    if(stretto.matches)scelto.insertAdjacentElement('afterend',pannelli);else make.appendChild(pannelli);
  }
  scenari.forEach(function(b){
    b.addEventListener('click',function(){
      var prima=b.getBoundingClientRect().top;
      scenari.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      [].forEach.call(pannelli.children,function(p){p.classList.toggle('on',p.id===b.dataset.p)});
      colloca();
      /* sul telefono il dettaglio si sposta: il pulsante toccato deve restare dov'era */
      var scarto=b.getBoundingClientRect().top-prima;
      if(scarto)scrollBy({top:scarto,behavior:'instant'});
    });
  });
  if(stretto.addEventListener)stretto.addEventListener('change',colloca);
  colloca();

  /* il video si ferma quando esce dallo schermo */
  var video=document.querySelector('.video video');
  if(video&&'IntersectionObserver' in window){
    new IntersectionObserver(function(v){if(!v[0].isIntersecting&&!video.paused&&!document.fullscreenElement)video.pause()}).observe(video);
  }

  /* ---- dimostrazione inventario (dati inventati) ---- */
  /* testi della dimostrazione nelle altre lingue: la chiave e' l'italiano */
  var altre={en:{'Carta fotografica A3':'A3 photo paper','Inchiostro ciano':'Cyan ink','Pellicola adesiva':'Adhesive film','Pannelli rigidi 70×100':'Rigid panels 70×100',
    'risme':'reams','cartucce':'cartridges','rotoli':'rolls','pezzi':'pieces','Esaurito':'Out of stock','Sotto scorta':'Low stock','In esaurimento':'Running low',
    'Togli uno: ':'Remove one: ','Aggiungi uno: ':'Add one: ',' · minimo ':' · minimum ','Niente da ordinare.':'Nothing to order.'},es:{'Carta fotografica A3':'Papel fotográfico A3','Inchiostro ciano':'Tinta cian','Pellicola adesiva':'Película adhesiva','Pannelli rigidi 70×100':'Paneles rígidos 70×100','risme':'resmas','cartucce':'cartuchos','rotoli':'rollos','pezzi':'unidades','Esaurito':'Agotado','Sotto scorta':'Bajo mínimo','In esaurimento':'Quedan pocos','Togli uno: ':'Quitar uno: ','Aggiungi uno: ':'Añadir uno: ',' · minimo ':' · mínimo ','Niente da ordinare.':'Nada que pedir.'},fr:{'Carta fotografica A3':'Papier photo A3','Inchiostro ciano':'Encre cyan','Pellicola adesiva':'Film adhésif','Pannelli rigidi 70×100':'Panneaux rigides 70×100','risme':'rames','cartucce':'cartouches','rotoli':'rouleaux','pezzi':'pièces','Esaurito':'Épuisé','Sotto scorta':'Stock bas','In esaurimento':'Bientôt épuisé','Togli uno: ':'Retirer un : ','Aggiungi uno: ':'Ajouter un : ',' · minimo ':' · minimum ','Niente da ordinare.':'Rien à commander.'},de:{'Carta fotografica A3':'Fotopapier A3','Inchiostro ciano':'Cyan-Tinte','Pellicola adesiva':'Klebefolie','Pannelli rigidi 70×100':'Hartschaumplatten 70×100','risme':'Packungen','cartucce':'Patronen','rotoli':'Rollen','pezzi':'Stück','Esaurito':'Aufgebraucht','Sotto scorta':'Unter Mindestbestand','In esaurimento':'Wird knapp','Togli uno: ':'Eins entfernen: ','Aggiungi uno: ':'Eins hinzufügen: ',' · minimo ':' · Minimum ','Niente da ordinare.':'Nichts zu bestellen.'}}[document.documentElement.lang]||{};
  function t(s){return altre[s]||s}
  var stock=[
    {n:t('Carta fotografica A3'),q:9,min:5,add:10,u:t('risme')},
    {n:t('Inchiostro ciano'),q:3,min:3,add:4,u:t('cartucce')},
    {n:t('Pellicola adesiva'),q:1,min:4,add:6,u:t('rotoli')},
    {n:t('Pannelli rigidi 70×100'),q:14,min:8,add:20,u:t('pezzi')}
  ];
  var box=document.getElementById('items'),order=document.getElementById('order');
  function status(a){return a.q===0?['low',t('Esaurito')]:a.q<a.min?['low',t('Sotto scorta')]:a.q===a.min?['edge',t('In esaurimento')]:['','Ok']}
  stock.forEach(function(a){
    var el=document.createElement('div');el.className='item';
    el.innerHTML='<div><b></b><div class="st"></div></div><div class="qty"><button type="button">−</button><output></output><button type="button">+</button></div><div class="bar"><i></i><u></u></div>';
    el.querySelector('b').textContent=a.n;
    var bs=el.querySelectorAll('.qty button');
    bs[0].setAttribute('aria-label',t('Togli uno: ')+a.n);bs[1].setAttribute('aria-label',t('Aggiungi uno: ')+a.n);
    bs[0].addEventListener('click',function(){if(a.q>0){a.q--;paint()}});
    bs[1].addEventListener('click',function(){if(a.q<30){a.q++;paint()}});
    a.el=el;box.appendChild(el);
  });
  var last='';
  function paint(){
    var list=[];
    stock.forEach(function(a){
      var s=status(a),max=Math.max(a.min*2,a.q);
      a.el.className='item '+s[0];
      a.el.querySelector('.st').textContent=s[1]+t(' · minimo ')+a.min+' '+a.u;
      a.el.querySelector('output').textContent=a.q;
      a.el.querySelector('.bar i').style.width=(a.q/max*100)+'%';
      a.el.querySelector('.bar u').style.left=(a.min/max*100)+'%';
      if(s[0]==='low')list.push(a);
    });
    var key=list.map(function(a){return a.n}).join('|');
    if(key===last&&order.children.length)return;
    last=key;order.innerHTML='';
    if(!list.length){var e=document.createElement('li');e.className='empty';e.textContent=t('Niente da ordinare.');order.appendChild(e);return}
    list.forEach(function(a){var li=document.createElement('li'),n=document.createElement('span'),q=document.createElement('em');n.textContent=a.n;q.textContent='+'+a.add+' '+a.u;li.appendChild(n);li.appendChild(q);order.appendChild(li)});
  }
  paint();

  /* ---- team di agenti ---- */
  var roles=[].slice.call(document.querySelectorAll('#roles button')),rd=document.getElementById('roledetail');
  roles.forEach(function(b){
    b.setAttribute('aria-pressed','false');
    b.addEventListener('click',function(){
      roles.forEach(function(x){x.setAttribute('aria-pressed','false')});
      b.setAttribute('aria-pressed','true');
      rd.textContent=b.querySelector('b').textContent+': '+b.dataset.d;
      rd.classList.remove('pop');void rd.offsetWidth;rd.style.animation='pop .35s var(--ease)';
    });
  });

  /* giro di un compito */
  var steps=[].slice.call(document.querySelectorAll('#cycle li')),cd=document.getElementById('cycledetail'),run2=document.getElementById('runCycle'),t2=null;
  function pick(i){
    steps.forEach(function(x){x.classList.remove('on')});
    steps[i].classList.add('on');
    var b=steps[i].querySelector('button');
    cd.textContent=b.querySelector('b').textContent+': '+b.dataset.d;
    cd.style.animation='none';void cd.offsetWidth;cd.style.animation='pop .35s var(--ease)';
  }
  function stop2(){clearInterval(t2);t2=null;run2.setAttribute('aria-pressed','false');steps.forEach(function(x){x.classList.remove('done','on')})}
  steps.forEach(function(li,i){li.querySelector('button').addEventListener('click',function(){stop2();pick(i)})});
  run2.addEventListener('click',function(){
    stop2();run2.setAttribute('aria-pressed','true');
    var i=0;pick(0);
    t2=setInterval(function(){
      steps[i].classList.add('done');i++;
      if(i>=steps.length){clearInterval(t2);t2=null;return}
      pick(i);
    },2400);
  });

  /* tre livelli di decisione */
  var chips=[].slice.call(document.querySelectorAll('[data-lv]')),levels=document.getElementById('levels'),lv=[].slice.call(levels.children);
  chips.forEach(function(b){
    b.setAttribute('aria-pressed','false');
    b.addEventListener('click',function(){
      chips.forEach(function(x){x.setAttribute('aria-pressed','false')});
      b.setAttribute('aria-pressed','true');
      levels.classList.add('picked');
      lv.forEach(function(c,i){c.classList.toggle('hit',i===+b.dataset.lv)});
    });
  });
})();
