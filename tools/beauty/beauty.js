(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in window,root=document.documentElement;
  /* Una vez a la vista (o ya, sin IntersectionObserver o con "reducir movimiento") */
  function onSee(el,fn,opt){if(!el)return;if(reduce||!IO){fn();return;}var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();fn();}},opt||{threshold:.35});io.observe(el);}
  /* Mientras está a la vista */
  function whileSeen(el,cb,opt){if(!el)return;if(!IO){cb(true);return;}new IntersectionObserver(function(en){cb(en[0].isIntersecting);},opt).observe(el);}
  function cv(n){return getComputedStyle(root).getPropertyValue(n).trim();}
  function hx(c,a){c=(c||'').trim();if(c[0]!=='#')return 'rgba(128,128,140,'+a+')';if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];
    return 'rgba('+parseInt(c.slice(1,3),16)+','+parseInt(c.slice(3,5),16)+','+parseInt(c.slice(5,7),16)+','+a+')';}
  function canv(c){var d=Math.min(window.devicePixelRatio||1,2),W=c.clientWidth,H=c.clientHeight;c.width=W*d;c.height=H*d;var g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return {g:g,W:W,H:H};}

  /* Pausa las animaciones CSS de lo que no está a la vista (.zz) */
  if(IO){var zo=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('zz',!e.isIntersecting);});},{rootMargin:'120px 0px'});
    [].forEach.call(document.querySelectorAll('main>header,main>section'),function(el){zo.observe(el);});}

  /* Logo: al pasar, la línea suena y vuelve al silencio; también al rebotar arriba o abajo de la página */
  function noise(x,t){return Math.sin(x*.09-t*21)*.42+Math.sin(x*.23+t*33)*.26+Math.sin(x*.031-t*9)*.32;}
  var brand=document.querySelector('nav .brand'),bl=brand&&brand.querySelector('.ln');
  if(bl&&!reduce){
    var hr=false,ht0=0,hk=1;
    var hf=function(now){var t=(now-ht0)/1000,a=Math.max(0,1-t/.9);a=a*a*Math.min(1,t/.08);var d='M0 48H358';
      if(a>.003){d='';for(var x=0;x<=358;x+=3)d+=(d?'L':'M')+x+' '+(48+10*hk*a*Math.sin(Math.PI*x/358)*noise(x,t)).toFixed(2);}
      bl.setAttribute('d',d);if(a>.003||t<.1)requestAnimationFrame(hf);else hr=false;};
    var ring=function(k){hk=typeof k==='number'?k:1;ht0=performance.now();if(!hr){hr=true;requestAnimationFrame(hf);}};
    brand.addEventListener('pointerenter',ring);
    var edgeOf=function(){var y=window.scrollY,m=document.documentElement.scrollHeight-innerHeight;return y<=0?-1:y>=m-6?1:0;};
    var edge=edgeOf(),ty0=null,pulled=false;
    window.addEventListener('scroll',function(){var e=edgeOf();if(e&&e!==edge)ring(2);edge=e;},{passive:true});
    window.addEventListener('touchstart',function(e){ty0=e.touches[0].clientY;pulled=false;},{passive:true});
    window.addEventListener('touchmove',function(e){if(ty0===null||pulled)return;var d=e.touches[0].clientY-ty0,g=edgeOf();if((g<0&&d>36)||(g>0&&d<-36)){pulled=true;ring(2);}},{passive:true});
    window.addEventListener('touchend',function(){ty0=null;},{passive:true});
  }

  /* Línea del silencio dentro de los botones principales */
  if(!reduce)[].forEach.call(document.querySelectorAll('.btn.solid'),function(b){
    var tx=document.createElement('span');tx.className='btn-txt';while(b.firstChild)tx.appendChild(b.firstChild);b.appendChild(tx);
    var c=document.createElement('canvas');c.className='btn-line';c.setAttribute('aria-hidden','true');b.insertBefore(c,tx);
    var g=c.getContext('2d'),W=0,H=0,px=0,py=0,vx=0,vy=0,a=0,ta=0,run=false,t0=performance.now();
    function sz(){var d=Math.min(window.devicePixelRatio||1,2);W=b.clientWidth;H=b.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);}
    function fr(){var t=(performance.now()-t0)/1000;vx+=(px-vx)*.18;vy+=(py-vy)*.18;a+=(ta-a)*.12;g.clearRect(0,0,W,H);
      var base=H*.22,sg=Math.max(22,W*.12);g.beginPath();
      for(var i=0;i<=W;i+=2){var d=i-vx,k=Math.exp(-d*d/(2*sg*sg)),y=base+(Math.max(vy,base)-base)*k+1.2*Math.sin(i*.22-t*8)*k;i?g.lineTo(i,y):g.moveTo(i,y);}
      g.strokeStyle=getComputedStyle(b).color;g.globalAlpha=.38*a;g.lineWidth=1.2;g.stroke();g.globalAlpha=1;
      if(ta>0||a>.01)requestAnimationFrame(fr);else{g.clearRect(0,0,W,H);run=false;}}
    function pos(e){var r=b.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;}
    b.addEventListener('pointerenter',function(e){sz();pos(e);vx=px;vy=py;ta=1;if(!run){run=true;requestAnimationFrame(fr);}});
    b.addEventListener('pointermove',pos);
    b.addEventListener('pointerleave',function(){ta=0;});
  });

  /* Menú: cristal al bajar; menú móvil que marca la sección y se cierra al elegir, al tocar fuera o con Escape */
  var nav=document.querySelector('nav'),nt=false,bg=nav.querySelector('.burger'),mm=document.getElementById('mmenu');
  function navState(){nt=false;nav.classList.toggle('glass',window.scrollY>8||mm.classList.contains('open'));}
  window.addEventListener('scroll',function(){if(!nt){nt=true;requestAnimationFrame(navState);}},{passive:true});
  navState();
  var ml=[].slice.call(mm.querySelectorAll('a')),msec=ml.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
  var bls=[].slice.call(bg.querySelectorAll('path')),braf=0;
  function bdraw(A,t){bls.forEach(function(p,i){var y=2+5*i,d='';for(var x=1;x<=21;x++){var e=Math.sin(Math.PI*(x-1)/20),ph=i*1.3;
    d+=(x>1?'L':'M')+x+' '+(y+A*e*(Math.sin(x*.42-t*12+ph)*.6+Math.sin(x*.85+t*17+ph)*.4)).toFixed(2);}p.setAttribute('d',d);});}
  function bcalm(){if(reduce)return;cancelAnimationFrame(braf);var t0=performance.now();
    (function f(){var t=(performance.now()-t0)/1000,k=Math.max(0,1-t/1.3);bdraw(2.4*k*k*Math.min(1,t/.08),t);if(k>0)braf=requestAnimationFrame(f);else bdraw(0,0);})();}
  function setMenu(o){
    if(!o&&mm.classList.contains('open'))bcalm();
    if(o){var m=innerHeight*.45,cur=-1;msec.forEach(function(e,k){if(e&&e.getBoundingClientRect().top<m)cur=k;});ml.forEach(function(a,k){a.classList.toggle('on',k===cur);});}
    mm.classList.toggle('open',o);document.body.classList.toggle('menu-open',o);
    bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú');navState();
  }
  bg.addEventListener('click',function(){setMenu(!mm.classList.contains('open'));});
  ml.forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
  document.addEventListener('click',function(e){if(mm.classList.contains('open')&&!mm.contains(e.target)&&!bg.contains(e.target))setMenu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mm.classList.contains('open')){setMenu(false);bg.focus();}});

  /* Selector claro/oscuro (el de la home): fuerza un modo, lo recuerda mientras el sistema no cambie y avisa a los canvas */
  var modes=[].slice.call(nav.querySelectorAll('.sc-theme button')),sysDark=matchMedia('(prefers-color-scheme: dark)'),metas=document.querySelectorAll('meta[name=theme-color]');
  function isDark(){var t=root.getAttribute('data-theme');return t?t==='dark':sysDark.matches;}
  function modeSync(){
    var c=isDark()?'dark':'light',t=root.getAttribute('data-theme');
    modes.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-t')===c));});
    [].forEach.call(metas,function(m){m.content=(t?t==='dark':/dark/.test(m.getAttribute('media')))?'#100B0E':'#F4F0ED';});
  }
  function themed(){modeSync();window.dispatchEvent(new Event('sc-theme'));}
  modes.forEach(function(mode){mode.addEventListener('click',function(){
    var d=mode.getAttribute('data-t')==='dark';if(d===isDark())return;
    function go(){var m=d?'dark':'light',sy=sysDark.matches?'dark':'light';
      try{if(m===sy){root.removeAttribute('data-theme');localStorage.removeItem('sc-theme');}else{root.setAttribute('data-theme',m);localStorage.setItem('sc-theme',m+'|'+sy);}}catch(e){root.setAttribute('data-theme',m);}
      themed();}
    if(!document.startViewTransition||reduce){go();return;}
    var sel=mode.parentNode;sel.style.viewTransitionName='sc-mode';root.classList.add('vt-glass');
    var vt=document.startViewTransition(go),b=mode.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    vt.ready.then(function(){root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+R+'px at '+x+'px '+y+'px)']},{duration:700,easing:'cubic-bezier(.45,0,.2,1)',pseudoElement:'::view-transition-new(root)'});});
    vt.finished.then(function(){sel.style.viewTransitionName='';root.classList.remove('vt-glass');});
  });});
  function sysChange(){root.removeAttribute('data-theme');try{localStorage.removeItem('sc-theme');}catch(e){}themed();}
  if(sysDark.addEventListener)sysDark.addEventListener('change',sysChange);else if(sysDark.addListener)sysDark.addListener(sysChange);
  modeSync();

  /* Hero: la línea que escucha. Al cargar suena y se calma; luego respira, tiene sus intentos de ruido y sigue al cursor
     (en móvil, al dedo al hacer scroll) */
  (function(){
    var c=document.getElementById('wave');if(!c)return;
    var ctx=c.getContext('2d'),W=0,H=0,px=-9999,energy=0,target=0,t0=performance.now(),running=false,raf,ink=cv('--tinta'),acc=cv('--ac'),bursts=[],nextBurst=0;
    function size(){var d=Math.min(window.devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;ctx.setTransform(d,0,0,d,0,0);if(reduce||!running)draw(reduce?0:(performance.now()-t0)/1000);}
    function draw(t){
      ctx.clearRect(0,0,W,H);
      var mid=H/2,k=reduce?0:Math.max(0,1-t/3.2),intro=Math.min(64,H*.42)*Math.pow(k,2.4),sig=Math.max(60,W*.07);
      energy+=(target-energy)*.08;target*=.96;
      if(!reduce&&t>3.5&&t>=nextBurst){bursts.push({x:W*(.08+.84*Math.random()),a:5+8*Math.random(),w:40+80*Math.random(),t0:t,dur:1.3+1.1*Math.random(),p:Math.random()*6,e:0});nextBurst=t+2.2+3.6*Math.random();}
      bursts=bursts.filter(function(b){var q=(t-b.t0)/b.dur;if(q>=1)return false;b.e=q<.18?q/.18:Math.pow(1-(q-.18)/.82,2);return true;});
      var g=ctx.createLinearGradient(0,0,W,0);
      if(px>0&&px<W&&energy>.02){var p=px/W,s=Math.min(.12,sig/W*1.6);g.addColorStop(0,ink);g.addColorStop(Math.max(0,p-s),ink);g.addColorStop(p,acc);g.addColorStop(Math.min(1,p+s),ink);g.addColorStop(1,ink);}
      else{g.addColorStop(0,ink);g.addColorStop(1,ink);}
      ctx.beginPath();
      for(var x=0;x<=W;x+=3){
        var idle=reduce?0:(Math.sin(x*.012+t*.6)*.6+Math.sin(x*.031-t*.9)*.4)*2.2;
        for(var bi=0;bi<bursts.length;bi++){var b=bursts[bi],bd=x-b.x;idle+=b.e*b.a*Math.exp(-(bd*bd)/(2*b.w*b.w))*(Math.sin(x*.09-t*13+b.p)*.6+Math.sin(x*.21+t*19)*.4);}
        var env=Math.sin(Math.PI*x/W),n=Math.sin(x*.018-t*7)*.45+Math.sin(x*.047+t*11)*.3+Math.sin(x*.113-t*19)*.25;
        var y=mid+idle+intro*env*(.55+.45*Math.sin(x*.006+t*2.3))*n,d=x-px;y+=energy*34*Math.exp(-(d*d)/(2*sig*sig))*Math.sin(x*.09-t*9);
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      }
      ctx.strokeStyle=g;ctx.lineWidth=1.25;ctx.stroke();
    }
    function loop(){draw((performance.now()-t0)/1000);raf=requestAnimationFrame(loop);}
    function start(){if(!running&&!reduce){running=true;loop();}}
    function stop(){running=false;cancelAnimationFrame(raf);}
    var hero=document.querySelector('.hero');
    hero.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();px=e.clientX-r.left;var near=Math.abs(e.clientY-(r.top+r.height/2))<r.height*1.4;target=Math.min(1,target+(near?.35:.08));});
    hero.addEventListener('pointerleave',function(){target=0;});
    var tx=null,sy=window.scrollY,ty=null,te=0;
    function onLine(){var r=c.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight?r:null;}
    window.addEventListener('touchstart',function(e){var r=onLine();ty=e.touches[0].clientY;if(r)tx=e.touches[0].clientX-r.left;},{passive:true});
    window.addEventListener('touchmove',function(e){var r=onLine(),p=e.touches[0];if(!r)return;tx=px=p.clientX-r.left;if(ty!==null)target=Math.min(.6,target+Math.min(.12,Math.abs(p.clientY-ty)*.006));ty=p.clientY;},{passive:true});
    window.addEventListener('touchend',function(){ty=null;te=performance.now();},{passive:true});
    window.addEventListener('scroll',function(){var d=Math.abs(window.scrollY-sy);sy=window.scrollY;if(tx===null||ty!==null||performance.now()-te>1500||!onLine())return;px=tx;target=Math.min(.6,target+Math.min(.08,d*.004));},{passive:true});
    window.addEventListener('resize',size);
    window.addEventListener('sc-theme',function(){ink=cv('--tinta');acc=cv('--ac');size();});
    if(IO){var seen=false;new IntersectionObserver(function(en){if(en[0].isIntersecting){if(!seen){seen=true;t0=performance.now();}start();}else stop();},{threshold:.35}).observe(c);}else start();
    size();
  })();

  /* Pausas: la línea suena al aparecer y vuelve al silencio */
  [].forEach.call(document.querySelectorAll('.story .hush path'),function(hp){
    if(reduce||!IO)return;
    onSee(hp.parentNode,function(){var t0=performance.now();
      (function f(){var t=(performance.now()-t0)/1000,k=Math.max(0,1-t/1.8),A=8*k*k,d='M0 12';
        for(var x=0;x<=240;x+=4){var e=Math.sin(Math.PI*x/240);d+='L'+x+' '+(12+A*e*(Math.sin(x*.09-t*14)*.6+Math.sin(x*.21+t*21)*.4)).toFixed(2);}
        hp.setAttribute('d',k>0?d:'M0 12H240');if(k>0)requestAnimationFrame(f);})();
    },{threshold:.8});
  });

  /* El ahora qué: lo que falta aparece pieza a pieza */
  var miss=document.querySelector('.miss');
  if(reduce||!IO)miss.classList.remove('wait');else onSee(miss,function(){miss.classList.remove('wait');},{threshold:.3});

  /* ¿Quién eres? Lleva a su perfil y lo marca */
  function litPersona(i){[].forEach.call(document.querySelectorAll('.pc'),function(p){p.classList.toggle('lit',p.getAttribute('data-p')===String(i));});}
  [].forEach.call(document.querySelectorAll('.who a'),function(a){a.addEventListener('click',function(){litPersona(a.getAttribute('data-p'));});});

  /* Ecosistema 360º: un anillo de sonido. Un pulso lo recorre (14 s la vuelta): donde pasa, la línea suena y enciende la pieza */
  (function(){
    var box=document.querySelector('.eco-r');if(!box)return;
    var c=box.querySelector('canvas'),N=[].slice.call(box.querySelectorAll('.eco-n')),L=[].slice.call(document.querySelectorAll('.eco-l li')),S=null,t0=performance.now(),vis=false,run=false,hot=-1,R=0,cx=0,cy=0;
    function size(){S=canv(c);cx=S.W/2;cy=S.H/2;R=S.W*.37;
      N.forEach(function(n,i){var a=(-90+60*i)*Math.PI/180;n.style.transform='translate('+(cx+R*Math.cos(a)).toFixed(1)+'px,'+(cy+R*Math.sin(a)).toFixed(1)+'px)';});
      draw(reduce?0:(performance.now()-t0)/1000);}
    function setHot(i){if(i===hot)return;hot=i;N.forEach(function(n,k){n.classList.toggle('hot',k===i);});L.forEach(function(l,k){l.classList.toggle('hot',k===i);});}
    function draw(t){
      var g=S.g,W=S.W,ink=cv('--tinta'),acc=cv('--ac'),lin=cv('--linea'),th0=-Math.PI/2+(reduce?0:(t/14)*Math.PI*2),tau=Math.PI*2;
      g.clearRect(0,0,W,S.H);
      /* Anillo base */
      g.beginPath();g.arc(cx,cy,R-26,0,tau);g.strokeStyle=lin;g.lineWidth=1;g.setLineDash([1.5,5]);g.stroke();g.setLineDash([]);
      /* Línea de sonido: tranquila, salvo cerca del pulso */
      function rr(th){var d=Math.atan2(Math.sin(th-th0),Math.cos(th-th0)),k=reduce?0:Math.exp(-d*d/(2*.32*.32));
        return R+(k*9*(Math.sin(th*34-t*16)*.6+Math.sin(th*61+t*23)*.4))+(reduce?0:.9*Math.sin(th*5+t*.8));}
      g.beginPath();for(var i=0;i<=360;i++){var th=i/360*tau,r=rr(th),x=cx+r*Math.cos(th),y=cy+r*Math.sin(th);i?g.lineTo(x,y):g.moveTo(x,y);}
      g.strokeStyle=hx(ink,.55);g.lineWidth=1.3;g.stroke();
      if(!reduce){
        /* El tramo que suena, en el color del acento */
        g.beginPath();for(var j=0;j<=60;j++){var th2=th0-.75+j/60*.95,r2=rr(th2);j?g.lineTo(cx+r2*Math.cos(th2),cy+r2*Math.sin(th2)):g.moveTo(cx+r2*Math.cos(th2),cy+r2*Math.sin(th2));}
        var gr=g.createLinearGradient(cx+R*Math.cos(th0-.75),cy+R*Math.sin(th0-.75),cx+R*Math.cos(th0+.2),cy+R*Math.sin(th0+.2));gr.addColorStop(0,hx(acc,0));gr.addColorStop(.75,hx(acc,.95));gr.addColorStop(1,hx(acc,.2));
        g.strokeStyle=gr;g.lineWidth=1.8;g.stroke();
        /* El pulso */
        var px=cx+R*Math.cos(th0),py=cy+R*Math.sin(th0),rg=g.createRadialGradient(px,py,0,px,py,16);rg.addColorStop(0,hx(acc,.55));rg.addColorStop(1,hx(acc,0));
        g.fillStyle=rg;g.beginPath();g.arc(px,py,16,0,tau);g.fill();g.fillStyle=acc;g.beginPath();g.arc(px,py,3.2,0,tau);g.fill();
        /* La pieza encendida: la que acaba de pasar el pulso */
        var a=((th0+Math.PI/2)%tau+tau)%tau,k=Math.floor((a+.18)/(Math.PI/3))%6,off=a-k*Math.PI/3;setHot(off>-.2&&off<.9?k:-1);
      }
    }
    function loop(){if(!vis){run=false;return;}draw((performance.now()-t0)/1000);requestAnimationFrame(loop);}
    size();window.addEventListener('resize',size);window.addEventListener('sc-theme',function(){draw((performance.now()-t0)/1000);});
    if(!reduce)whileSeen(box,function(v){vis=v;if(v&&!run){run=true;requestAnimationFrame(loop);}});
  })();

  /* 01 · Canales: cada uno, una línea de sonido; cuanto más ruido (competencia), más se agita.
     Donde la clienta busca para reservar, la línea está en calma y por ella pasa la señal */
  (function(){
    var rows=[].slice.call(document.querySelectorAll('.ch'));if(!rows.length)return;
    var R=rows.map(function(r){return {r:r,c:r.querySelector('.ch-w'),n:+r.getAttribute('data-n'),p:r.hasAttribute('data-p'),sig:r.classList.contains('sig'),q:r.querySelector('.ch-q')};}),t0=performance.now(),vis=false,run=false;
    function size(){R.forEach(function(o){o.S=canv(o.c);});draw((performance.now()-t0)/1000);}
    function draw(t){var ink=cv('--tinta'),gr=cv('--grafito'),acc=cv('--ac');
      R.forEach(function(o,i){var g=o.S.g,W=o.S.W,H=o.S.H,mid=H/2;g.clearRect(0,0,W,H);g.beginPath();
        var pc=(t*.32+i*.21)%1.6,cx=-40+(W+80)*pc;
        for(var x=0;x<=W;x+=2){var e=Math.min(1,x/24,(W-x)/24),A=o.n*H*.44,
          n=Math.sin(x*.21-t*(9+i))*.45+Math.sin(x*.53+t*(13+i))*.3+Math.sin(x*1.1-t*19)*.25,
          y=mid+(reduce?0:A*e*n);
          if(o.p&&!reduce){var dd=x-cx;y-=H*.3*Math.exp(-dd*dd/(2*14*14))*Math.sin(x*.35-t*8);}
          x?g.lineTo(x,y):g.moveTo(x,y);}
        g.strokeStyle=o.sig?hx(acc,.9):hx(o.n>.5?gr:ink,o.n>.5?.75:.6);g.lineWidth=1.25;g.stroke();});}
    function loop(){if(!vis){run=false;return;}draw((performance.now()-t0)/1000);requestAnimationFrame(loop);}
    size();window.addEventListener('resize',size);window.addEventListener('sc-theme',function(){draw((performance.now()-t0)/1000);});
    if(!reduce)whileSeen(document.querySelector('.mix'),function(v){vis=v;if(v&&!run){run=true;requestAnimationFrame(loop);}});
    /* Lo que escribe cada clienta, tecleado */
    function typeAll(){R.forEach(function(o,i){var s=o.q.getAttribute('data-q');if(reduce){o.q.textContent=s;return;}
      var k=0,cur=document.createElement('i');
      setTimeout(function step(){o.t.textContent=s.slice(0,++k);o.t.appendChild(cur);if(k<s.length)setTimeout(step,26+Math.random()*34);else if(i<R.length-1)setTimeout(function(){cur.remove();},500);},i*420);});}
    /* El texto completo, invisible, reserva el sitio: al teclear no salta nada */
    R.forEach(function(o){var s=o.q.getAttribute('data-q');if(reduce){o.q.textContent=s;return;}
      o.q.innerHTML='<span class="qh"></span><span class="qt"></span>';o.q.firstChild.textContent=s;o.t=o.q.lastChild;});
    onSee(document.querySelector('.mix'),typeAll,{threshold:.3});
  })();

  /* 02 · Marca: seis estudios iguales que se apagan y Bela que sale delante */
  var bv=document.querySelector('.brand-v');onSee(bv,function(){bv.classList.add('seen');},{threshold:.45});

  /* 03 · El chat de Bela, en vivo: su árbol real (resumido) con sus textos. Un dedo lo usa solo hasta que lo tocas tú */
  (function(){
    var demo=document.querySelector('.cdemo');if(!demo)return;
    var log=demo.querySelector('.cd-log'),opts=demo.querySelector('.cd-opts'),fing=demo.querySelector('.cd-tap'),steps=[].slice.call(document.querySelectorAll('.steps li')),wain=document.querySelector('.wa-in');
    var ORI={google:['Google','¡Qué bien que nos encontraras! Gracias por contárnoslo.','Os he encontrado en Google.'],redes:['Redes sociales','¡Qué ilusión! Gracias por contárnoslo.','Os he conocido por redes sociales.'],reco:['Me lo recomendaron','¡Qué bonito! Dale las gracias de nuestra parte a quien te habló de nosotras.','Vengo por recomendación.'],otro:['De otra forma','¡Gracias por contárnoslo!','']};
    var T={micro:{s:'la micropigmentación de cejas',b:'Reservar micropigmentación',c:'la micro'},lam:{s:'el laminado de cejas',b:'Reservar laminado',c:'el laminado'},henna:{s:'el diseño de cejas con henna',b:'Reservar henna',c:'la henna'}};
    var DU={micro:[['¿Duele?',['Puedes notar molestias, y la sensibilidad cambia mucho de una persona a otra.','Antes de empezar te explicamos qué vas a sentir y vamos a tu ritmo: si necesitas parar, paramos.']],
        ['¿Se notará?',['Buscamos justo lo contrario: que nadie sepa que te has hecho algo. Trabajamos en superficie, con trazos finos que imitan el vello y un tono elegido para tu piel y tu pelo.']],
        ['¿Y si no me gusta?',['Por eso el diseño va primero: lo dibujamos en tu cara, lo ves en el espejo y lo cambiamos contigo las veces que haga falta.','Sin tu visto bueno, no empezamos.']],
        ['¿Cuánto dura?',['Entre 1 y 2 años aproximadamente, según tu piel, el sol y los cuidados. El pigmento pierde intensidad poco a poco.']]],
      lam:[['¿Efecto cepillo?',['Ni tieso ni de plástico. Decidimos contigo cuánto subir cada zona para que se vea ordenado, pero tuyo.','Te lo enseñamos peinado antes de fijarlo.']],
        ['¿Cuánto dura?',['Entre 4 y 8 semanas, según el producto, tu vello y los cuidados. Después, el pelo vuelve poco a poco a su forma natural.']]],
      henna:[['¿Queda natural?',['Ese es el objetivo: un tono mezclado para tu pelo y tu piel y un inicio difuminado. Definida, no dibujada con regla.']],
        ['¿Cuánto dura?',['Unos días en la piel y varias semanas en el vello, según el producto, tu piel y los cuidados.']]]};
    var origin='',timers=[],auto=!reduce,script=['Google','Tengo dudas','Micropigmentación','¿Duele?','Quiero reservar','Prefiero escribiros antes'],si=0,dvis=false,pend=false;
    function later(fn,ms){timers.push(setTimeout(fn,ms));}
    function clear(){timers.forEach(clearTimeout);timers=[];}
    function scroll(){log.scrollTop=log.scrollHeight;}
    function bubble(cls,html){var d=document.createElement('div');d.className='cd-m '+cls;d.innerHTML=html;log.appendChild(d);scroll();return d;}
    function setStep(n){steps.forEach(function(s,i){s.classList.toggle('on',i===n);s.classList.toggle('dn',i<n);});}
    function chip(l,go,cls){return [l,go,cls];}
    var inicio=chip('Volver al inicio',function(){say(['¿En qué más te ayudamos?'],null,menu(),0);},'cd-reset');
    function say(msgs,acts,list,st){
      if(st!=null)setStep(st);opts.innerHTML='';var i=0;
      (function next(){
        if(i<msgs.length){var ty=bubble('cd-bot cd-ty','<i></i><i></i><i></i>');later(function(){ty.className='cd-m cd-bot';ty.innerHTML='<p>'+msgs[i++]+'</p>';scroll();later(next,260);},reduce?0:560);}
        else{if(acts){log.appendChild(acts);scroll();}show(list);}
      })();
    }
    function show(list){opts.innerHTML='';(list||[]).forEach(function(c){var b=document.createElement('button');b.type='button';b.className='cd-o'+(c[2]?' '+c[2]:'');b.textContent=c[0];
      b.addEventListener('click',function(e){if(e.isTrusted)stopAuto();pick(c);});opts.appendChild(b);});
      if(auto)later(autoNext,1000);}
    function pick(c){opts.innerHTML='';var me=bubble('cd-me','');me.textContent=c[0];later(c[1],320);}
    function acts(list){var d=document.createElement('div');d.className='cd-acts';list.forEach(function(a){var b=document.createElement('button');b.type='button';b.className=a[2]||'cd-btn';b.textContent=a[0];
      b.addEventListener('click',function(e){if(e.isTrusted)stopAuto();d.remove();var me=bubble('cd-me','');me.textContent=a[0];later(a[1],320);});d.appendChild(b);});return d;}
    function menu(){return [chip('Quiero reservar',function(){reservar();}),chip('Ayúdame a elegir',elegir),chip('Tengo dudas',dudasQue),chip('Ver precios',precios),chip('Otra cosa',otra)];}
    function start(){clear();log.innerHTML='';opts.innerHTML='';origin='';si=0;setWa(null);
      say(['¡Hola! Somos las hermanas de Bela.','Antes de nada, una pregunta rápida: <strong>¿cómo nos has conocido?</strong>'],null,Object.keys(ORI).map(function(k){return chip(ORI[k][0],function(){origin=k;say([ORI[k][1],'¿En qué te ayudamos?'],null,menu(),0);});}),0);}
    function reservar(k){var t=k&&T[k];
      say(['¡Genial! Elige día y hora en nuestra agenda y te llega la confirmación al momento.'],acts([[t?t.b:'Elegir día y hora',function(){book();}],['Prefiero escribiros antes',function(){wa(t?'Hola, me interesa '+t.s+' y antes de reservar quería preguntaros una cosa.':'Hola, tengo una duda sobre vuestros tratamientos de cejas.');},'cd-lnk']]),[inicio],3);}
    function elegir(){say(['Vamos a verlo. ¿Qué es lo que más te gustaría cambiar de tus cejas?'],null,[
      chip('Tengo huecos o me las dibujo',function(){rec('micro','tengo huecos en las cejas o me las dibujo cada día',['Por lo que nos cuentas, lo que suele encajar es la <strong>micropigmentación Hairstroke</strong>: trazos finísimos que imitan el pelo, rellenan los huecos y te ahorran dibujarlas cada mañana.','Dura entre 1 y 2 años aprox. y empieza desde 225 €. Antes de empezar te dibujamos el diseño en la cara: sin tu visto bueno, no empezamos.']);}),
      chip('Tengo pelo, pero va a su aire',function(){rec('lam','tengo pelo en las cejas, pero va a su aire',['Entonces lo tuyo suele ser el <strong>laminado de cejas</strong>: ordenamos tu propio vello en la dirección que te favorece y se queda ahí entre 4 y 8 semanas.','Sin efecto cepillo: decidimos contigo cuánto subir cada zona. Desde 35 €.']);}),
      chip('Son claras o tengo canas',function(){rec('henna','mis cejas son claras o tienen canas',['Para un vello claro o con canas, el <strong>diseño con henna</strong>: dibujamos la forma y damos color al vello y a la piel, en un tono mezclado para ti.','Es temporal: unos días en la piel y varias semanas en el vello. Desde 30 €.']);}),
      inicio],1);}
    function rec(k,yo,msgs){var t=T[k];
      say(msgs,acts([[t.b,function(){book();}]]),[chip('Tengo dudas sobre '+t.c,function(){dudas(k);}),chip('Prefiero que me valoréis',function(){wa('Hola, '+yo+' y creo que me encaja '+t.s+'. ¿Me podéis valorar? Os mando una foto de mis cejas con luz natural.');}),inicio],1);}
    function dudasQue(){say(['¿Sobre qué tratamiento?'],null,[chip('Micropigmentación',function(){dudas('micro');}),chip('Laminado',function(){dudas('lam');}),chip('Henna',function(){dudas('henna');}),inicio],2);}
    function dudas(k,again){say([again?'¿Qué más quieres saber?':'Pregunta sin miedo. Estas son las dudas que más nos llegan sobre '+T[k].s+':'],null,
      DU[k].map(function(d){return chip(d[0],function(){say(d[1],null,[chip('Otra duda',function(){dudas(k,true);}),chip('Quiero reservar',function(){reservar(k);}),inicio],2);});}).concat([inicio]),2);}
    function precios(){say(['Estos son nuestros precios de partida:<ul class="cd-pr"><li><span>Micropigmentación</span><b><small>desde</small>225 €</b></li><li><span>Laminado</span><b><small>desde</small>35 €</b></li><li><span>Diseño con henna</span><b><small>desde</small>30 €</b></li></ul>','El precio de cada servicio lo ves al elegir día y hora, antes de confirmar.'],
      acts([['Reservar cita',function(){book();}]]),[chip('Ayúdame a elegir',elegir),inicio],1);}
    function otra(){say(['Claro, dinos.'],null,[chip('Dónde estáis y horario',function(){say(['Estamos en la <strong>calle de San Vicente Mártir, 85</strong>, en el centro de Valencia.','Abrimos de lunes a viernes de 9 a 20 h y los sábados de 10 a 14 h.'],null,[chip('Quiero reservar',function(){reservar();}),inicio],0);}),inicio],0);}
    var ICAL='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>',
        IWA='<svg viewBox="0 0 24 24"><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>';
    function book(){setStep(3);bubble('cd-sys',ICAL+'<span><b>Se abre la agenda.</b> Elige día y hora y reserva sola.</span>');setWa('ok');show([chip('Empezar de nuevo',start,'cd-reset')]);}
    function wa(msg){setStep(3);bubble('cd-sys',IWA+'<span><b>Se abre WhatsApp</b> con el mensaje ya escrito.</span>');var o=ORI[origin];setWa(msg+(o&&o[2]?'\n\n'+o[2]:''));show([chip('Empezar de nuevo',start,'cd-reset')]);}
    function setWa(m){if(m===null){wain.innerHTML='<p class="wa-e">Aquí solo llega quien ya ha resuelto sus dudas.</p>';return;}
      if(m==='ok'){wain.innerHTML='<p class="wa-ok"><svg viewBox="0 0 18 18"><path d="M3.5 9.5l3.5 3.5 7.5-8"/></svg>Ha reservado sola. No ha hecho falta escribirte.</p>';return;}
      var d=new Date(),p=document.createElement('p');p.className='wa-b';p.textContent=m;var tm=document.createElement('time');tm.textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);p.appendChild(tm);wain.innerHTML='';wain.appendChild(p);}
    /* El dedo: va a la opción del guion y la toca */
    function target(label){var b=[].filter.call(demo.querySelectorAll('.cd-o,.cd-acts button'),function(x){return x.textContent===label;});return b[b.length-1];}
    function autoNext(){
      if(!auto)return;if(!dvis){pend=true;return;}
      if(si>=script.length){later(function(){if(auto){fing.classList.remove('on');start();}},6500);return;}
      var b=target(script[si]);if(!b)return;
      var pr=demo.getBoundingClientRect(),br=b.getBoundingClientRect(),x=br.left-pr.left+br.width*.62,y=br.top-pr.top+br.height*.55,tt='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
      fing.style.setProperty('--tt',tt);fing.style.transform=tt;fing.classList.add('on');
      later(function(){if(!auto)return;fing.classList.remove('hit');void fing.offsetWidth;fing.classList.add('hit');b.classList.add('press');later(function(){if(!auto)return;si++;b.click();},220);},720);
    }
    function stopAuto(){if(!auto)return;auto=false;fing.classList.remove('on');}
    demo.querySelector('.cd-re').addEventListener('click',function(){start();});
    /* La conversación ya está empezada al llegar; el dedo solo se mueve con el chat a la vista */
    start();
    whileSeen(demo,function(v){dvis=v;if(v&&pend){pend=false;autoNext();}},{threshold:.2});
  })();

  /* 04 · Reserva con señal (ejemplo): elige día y hora, paga la señal, se confirma y llega el recordatorio */
  (function(){
    var bk=document.querySelector('.bk');if(!bk)return;
    var tap=bk.querySelector('.bk-tap'),vis=false,tm=0,st=0;
    var seq=[[1,'.d3'],[2,'.s1'],[3,null],[4,'.bk-go'],[5,null],[6,null],[0,null]],dur=[1300,1200,900,1500,2300,3400,1400];
    function at(sel){if(!sel){tap.classList.remove('on');return;}var e=bk.querySelector(sel),pr=bk.getBoundingClientRect(),r=e.getBoundingClientRect(),tt='translate('+(r.left-pr.left+r.width*.55).toFixed(1)+'px,'+(r.top-pr.top+r.height*.55).toFixed(1)+'px)';
      tap.style.setProperty('--tt',tt);tap.style.transform=tt;tap.classList.add('on');setTimeout(function(){tap.classList.remove('hit');void tap.offsetWidth;tap.classList.add('hit');},620);}
    function step(){if(!vis)return;var s=seq[st];at(s[1]);tm=setTimeout(function(){bk.setAttribute('data-s',s[0]);tm=setTimeout(function(){st=(st+1)%seq.length;step();},dur[st]);},s[1]?820:0);}
    if(reduce){bk.setAttribute('data-s','5');return;}
    whileSeen(bk,function(v){vis=v;clearTimeout(tm);if(v)step();},{threshold:.5});
  })();

  /* 05 · El año de una clienta: la línea suena y se calma dejando una montañita en cada momento; aparecen los momentos */
  (function(){
    var yr=document.querySelector('.yr');if(!yr)return;
    var yp=yr.querySelector('path'),YB=28,YH=16,YS=26,M=[120,360,600,840,1080];
    function hills(x){var h=0;for(var m=0;m<5;m++){var d=x-M[m];h+=Math.exp(-d*d/(2*YS*YS));}return h;}
    function ypath(t,p,A){var d='';for(var x=0;x<=1200;x+=6){var e=Math.sin(Math.PI*x/1200),n=Math.sin(x*.018-t*7)*.45+Math.sin(x*.047+t*11)*.3+Math.sin(x*.113-t*19)*.25;d+=(x?'L':'M')+x+' '+(YB-p*YH*hills(x)+A*e*n).toFixed(2);}return d;}
    if(reduce||!IO){yp.setAttribute('d',ypath(0,1,0));yr.classList.remove('wait');return;}
    onSee(yr,function(){var t0=performance.now(),T=2.6;
      (function f(){var t=(performance.now()-t0)/1000,q=Math.min(1,t/T),k=1-q,A=14*k*k,p=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;yp.setAttribute('d',ypath(t,p,A));
        if(q>.55)yr.classList.remove('wait');if(q<1)requestAnimationFrame(f);})();},{rootMargin:'0px 0px -20% 0px',threshold:.6});
  })();

  /* 06 · El panel: las cifras y los canales llegan uno a uno, la sintonía suena y la gráfica avanza sola mientras se ve */
  (function(){
    var cs=document.querySelector('.cli-shot');if(!cs)return;
    var cbp=cs.querySelector('.cl-br path'),cln=cs.querySelector('.cl-chart .ln'),car=cs.querySelector('.cl-chart .ar'),cgh=cs.querySelector('.cl-chart .gh'),clv=cs.querySelector('.cl-live');
    function cbeat(u){return -5*Math.exp(-Math.pow((u+3.2)/1.7,2))+5.2*Math.exp(-Math.pow((u-.6)/1.7,2))-2.2*Math.exp(-Math.pow((u-4.3)/1.7,2));}
    function cdraw(a,b,t){var d='';for(var x=0;x<=34;x+=.5){d+=(x?'L':'M')+x+' '+(10+b*cbeat(x-17)+a*Math.sin(Math.PI*x/34)*(Math.sin(x*.6-t*17)*.6+Math.sin(x*1.3+t*29)*.4)).toFixed(2);}cbp.setAttribute('d',d);}
    function chart(t){var d='',g='',y=0;for(var x=0;x<=300;x+=4){var u=x/300+t*.05;y=60-28*x/300-7*Math.sin(u*9)-4*Math.sin(u*23+1.3)-2*Math.sin(u*51);d+=(x?'L':'M')+x+' '+y.toFixed(2);
        g+=(x?'L':'M')+x+' '+(70-16*x/300-5*Math.sin(u*7+2)-2*Math.sin(u*19)).toFixed(2);}
      cln.setAttribute('d',d);car.setAttribute('d',d+'L300 80L0 80Z');cgh.setAttribute('d',g);clv.style.top=(y/80*100).toFixed(2)+'%';}
    chart(0);cdraw(0,1,0);
    if(reduce||!IO)return;
    cs.classList.add('wait');cdraw(0,0,0);
    [].forEach.call(cs.querySelectorAll('.cl-kpis li,.cl-act>div'),function(l,i){l.style.setProperty('--d',(.2+i*.22).toFixed(2)+'s');});
    onSee(cs,function(){cs.classList.remove('wait');var t0=performance.now();
      (function f(){var t=(performance.now()-t0)/1000,p=Math.min(1,t/1.8);cdraw(5*Math.pow(1-p,1.4),Math.pow(p,1.6),t);if(p<1)requestAnimationFrame(f);})();},{rootMargin:'0px 0px -20% 0px',threshold:.4});
    var on=false,raf=0,ct0=performance.now();
    function run(){chart((performance.now()-ct0)/1000);if(on)raf=requestAnimationFrame(run);}
    whileSeen(cs,function(v){on=v;cancelAnimationFrame(raf);if(v)raf=requestAnimationFrame(run);});
  })();

  /* Diagnóstico: el anillo de la home (lo que funciona suena; lo que falla se calla, punteado y con su destello) */
  var sc=document.querySelector('.score'),sr=sc&&sc.querySelector('.sring');
  if(sr){
    var srv=sr.querySelector('.sr-svg'),srg=sr.querySelector('.sr-g'),srw=sr.querySelector('.sr-w'),NS='http://www.w3.org/2000/svg',SA=[-135,-45,45,135],SR=[],st0=null,svis=false,srun=false;
    [].forEach.call(sr.querySelectorAll('.sr-l'),function(l,i){
      var k=+l.getAttribute('data-a'),o={a:SA[k]*Math.PI/180,v:+l.getAttribute('data-v'),op:l.classList.contains('op')};
      o.p=document.createElementNS(NS,'path');o.p.setAttribute('class','on');srw.appendChild(o.p);
      o.ld=document.createElementNS(NS,'path');o.ld.setAttribute('class','ld');srw.appendChild(o.ld);o.l=l;
      if(o.op){o.g=document.createElementNS(NS,'g');o.m=document.createElementNS(NS,'path');o.m.setAttribute('class','mk');o.m.setAttribute('d','M0-5.5C.5-1.4 1.4-.5 5.5 0 1.4.5.5 1.4 0 5.5-.5 1.4-1.4.5-5.5 0-1.4-.5-.5-1.4 0-5.5Z');o.g.appendChild(o.m);srw.appendChild(o.g);}
      l.style.setProperty('--d',(.5+i*.18).toFixed(2)+'s');SR.push(o);
    });
    var srDraw=function(now){
      var r=sr.getBoundingClientRect(),w=r.width||400,h=r.height||300,cx=w/2,cy=h/2,R=Math.min(w*.24,h*.32),
          t=reduce?9:st0===null?0:(now-st0)/1000,k=Math.max(0,1-Math.max(0,t-.35)/2.1),A=10*k*k,G=.2;
      srv.setAttribute('viewBox','0 0 '+w.toFixed(1)+' '+h.toFixed(1));
      srg.setAttribute('cx',cx);srg.setAttribute('cy',cy);srg.setAttribute('r',Math.max(1,R-16).toFixed(1));
      SR.forEach(function(o,i){
        var a0=o.a-Math.PI/4+G,a1=o.a+Math.PI/4-G,pr=reduce?1:Math.max(0,Math.min(1,(t-i*.12)/.9)),d='',quiet=o.op&&k<.02;
        pr=pr<.5?2*pr*pr:1-Math.pow(-2*pr+2,2)/2;
        for(var j=0;j<=40;j++){var u=j/40;if(u>pr)break;var th=a0+(a1-a0)*u,e=Math.sin(Math.PI*u),n=Math.sin(th*9-t*13)*.6+Math.sin(th*17+t*19)*.4,
            live=o.op?0:(o.v/5)*6.5*e*(Math.sin(th*6-t*2.3)*.7+Math.sin(th*13+t*3.1)*.3),rr=R+A*e*n+live;
          d+=(d?'L':'M')+(cx+rr*Math.cos(th)).toFixed(1)+' '+(cy+rr*Math.sin(th)).toFixed(1);}
        o.p.setAttribute('d',d);o.p.setAttribute('class',quiet?'off':'on');o.p.style.strokeDasharray=quiet?'.1 6':'';
        if(o.m){o.g.setAttribute('transform','translate('+(cx+R*Math.cos(o.a)).toFixed(1)+' '+(cy+R*Math.sin(o.a)).toFixed(1)+') scale(1.3)');o.m.classList.toggle('lit',t>2.3);}
        var lr=o.l.getBoundingClientRect(),dx=Math.cos(o.a)<0?-1:1,dy=Math.sin(o.a)<0?-1:1,x0=cx+(R+12)*Math.cos(o.a),y0=cy+(R+12)*Math.sin(o.a),ly=dy<0?lr.bottom-r.top+9:lr.top-r.top-9,
            x1=x0+dx*Math.abs(y0-ly),x2=dx<0?lr.left-r.left:lr.right-r.left;
        o.ld.setAttribute('d','M'+x0.toFixed(1)+' '+y0.toFixed(1)+'L'+x1.toFixed(1)+' '+ly.toFixed(1)+'H'+x2.toFixed(1));
      });
    };
    var srLoop=function(){if(!svis){srun=false;return;}srDraw(performance.now());requestAnimationFrame(srLoop);};
    srDraw(performance.now());window.addEventListener('resize',function(){srDraw(performance.now());});
    if(!reduce&&IO){
      sc.classList.add('wait');
      new IntersectionObserver(function(en){svis=en[0].isIntersecting;if(svis&&en[0].intersectionRatio>=.45&&st0===null){st0=performance.now();sc.classList.remove('wait');}
        if(svis&&st0!==null&&!srun){srun=true;requestAnimationFrame(srLoop);}},{rootMargin:'0px 0px -25% 0px',threshold:[0,.45,.9]}).observe(sr);
    }
    /* Aquí empieza todo: la línea del borde nace en el punto */
    (function(){
      var sv=sc.querySelector('.sg-line'),card=sc.querySelector('.score-c'),pb=sv.querySelector('.sg-b'),pvs=sv.querySelectorAll('.sg-v'),dot=sv.querySelector('.sg-dot'),X1=80,W=0,X0=24,R=15.5,Y=20.5,t0=null,vis=false,run=false;
      function size(){W=card.offsetWidth;X0=parseFloat(getComputedStyle(sc).getPropertyValue('--sp'))||24;X1=X0+8;sv.setAttribute('viewBox','0 0 '+W+' 40');sv.style.width=W+'px';dot.setAttribute('transform','translate('+X0+' '+Y+')');}
      function packs(t){var L=W-X1+60,o=[];if(t>=0&&t<2){var p=t/2;o.push({c:X1+L*(1-Math.pow(1-p,1.6)),a:7*Math.pow(1-p,1.1)});}
        if(t>=2){var k=(t-2)%6;if(k<1.8){var q=k/1.8;o.push({c:X1+L*q,a:3.2*(1-q)});}}return o;}
      function yy(x,P){var y=Y;P.forEach(function(p){var u=(x-p.c)/24;y+=p.a*Math.exp(-u*u)*Math.sin((x-p.c)*.32);});return y;}
      function draw(now){if(!W)size();
        var t=reduce?99:t0===null?-1:(now-t0)/1000,P=reduce?[]:packs(t),rev=t<0?X1:t<2?Math.max(X1,P[0].c+30):W,d='M.5 '+(Y+R)+'A'+R+' '+R+' 0 0 1 '+(R+.5)+' '+Y+'L'+X0+' '+Y+'M'+X1+' '+Y;
        for(var x=X1;x<=Math.min(rev,W-R-.5);x+=3)d+='L'+x.toFixed(1)+' '+yy(x,P).toFixed(2);
        if(rev>=W-R-.5)d+='L'+(W-R-.5)+' '+Y+'A'+R+' '+R+' 0 0 1 '+(W-.5)+' '+(Y+R);
        [].forEach.call(pvs,function(e,i){var p=P[i],s2='';if(p&&p.a>.2){var a=Math.max(X1,p.c-64),b=Math.min(W-R-1,p.c+40);for(var x=a;x<=b;x+=2)s2+=(s2?'L':'M')+x.toFixed(1)+' '+yy(x,P).toFixed(2);}
          e.setAttribute('d',s2);e.style.opacity=p?Math.min(1,p.a/2.6).toFixed(2):0;});
        pb.setAttribute('d',d);}
      function loop(now){if(!vis){run=false;return;}if(t0===null&&!sc.classList.contains('wait'))t0=now;draw(now);requestAnimationFrame(loop);}
      size();draw(performance.now());window.addEventListener('resize',function(){size();draw(performance.now());});
      if(reduce||!IO)return;
      whileSeen(card,function(v){vis=v;if(v&&!run){run=true;requestAnimationFrame(loop);}});
    })();
  }

  /* Contacto: tres toques y el mensaje queda escrito (WhatsApp o email) */
  (function(){
    var f=document.querySelector('.qf');if(!f)return;
    var msgEl=f.querySelector('.qf-msg'),waB=document.getElementById('qf-wa'),emB=document.getElementById('qf-em'),
        ST=['Acabo de terminar mi formación en micropigmentación','Tengo experiencia, pero la agenda me va a rachas','Tengo un estudio consolidado'],
        FR=['solo me llegan clientas por Instagram','contesto WhatsApp todo el día','tengo clientas que reservan y no vienen','no sé qué me funciona','no consigo diferenciarme'];
    function list(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];}
    function build(){
      var st=f.querySelector('input[name=st]:checked'),fr=[].map.call(f.querySelectorAll('input[name=fr]:checked'),function(i){return FR[+i.value];}),
          n=f.nombre.value.trim(),c=f.ciudad.value.trim(),m='Hola, '+(n?'soy '+n+(c?', de '+c:'')+'. ':(c?'escribo desde '+c+'. ':''));
      if(st)m+=ST[+st.value]+'. ';
      if(fr.length)m+='Lo que más me frena: '+list(fr)+'. ';
      m+='\nMe gustaría el diagnóstico gratis de mi estudio.';
      msgEl.textContent=m;
      waB.href='https://wa.me/34685775581?text='+encodeURIComponent(m);
      emB.href='mailto:info@silenceclub.es?subject='+encodeURIComponent('Diagnóstico gratis'+(n?' · '+n:''))+'&body='+encodeURIComponent(m);
    }
    f.addEventListener('input',build);f.addEventListener('change',build);f.addEventListener('submit',function(e){e.preventDefault();});
    /* "Esta soy yo" en los perfiles: marca su momento en el formulario */
    [].forEach.call(document.querySelectorAll('[data-st]'),function(a){a.addEventListener('click',function(){var r=f.querySelector('input[name=st][value="'+a.getAttribute('data-st')+'"]');if(r){r.checked=true;build();}});});
    build();
  })();

  /* Móvil: el botón del diagnóstico aparece tras el hero y se aparta cuando ya estás en el diagnóstico o en el contacto */
  (function(){
    var dk=document.querySelector('.dock'),acts=document.querySelector('.hero .actions'),ds=document.getElementById('diagnostico'),ct=document.getElementById('contacto'),t=false;
    if(!dk)return;
    function upd(){t=false;var a=acts.getBoundingClientRect().bottom<0,h=innerHeight,r1=ds.getBoundingClientRect(),r2=ct.getBoundingClientRect(),
      near=(r1.top<h*.85&&r1.bottom>0)||(r2.top<h*.9);dk.classList.toggle('on',a&&!near);}
    window.addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(upd);}},{passive:true});window.addEventListener('resize',upd);upd();
  })();
})();
