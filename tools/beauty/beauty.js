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

  /* Ecosistema 360º: un anillo de sonido con las seis piezas. Un pulso lo recorre (14 s la vuelta): donde pasa, la línea suena,
     enciende la pieza y el centro cuenta qué construimos para ella */
  (function(){
    var box=document.querySelector('.eco-r');if(!box)return;
    var c=box.querySelector('canvas'),N=[].slice.call(box.querySelectorAll('.eco-n')),S=null,t0=performance.now(),vis=false,run=false,hot=-1,R=0,cx=0,cy=0,
        cc=box.querySelector('.eco-c'),ck=cc.querySelector('.eco-ck'),cb=cc.querySelector('.eco-cb'),ctm=0;
    /* Cada pieza, una cápsula sobre el anillo; si no cabe en el ancho (móvil), se mete hacia dentro */
    function size(){S=canv(c);cx=S.W/2;cy=S.H/2;R=S.W*.37;
      N.forEach(function(n,i){var a=(-90+60*i)*Math.PI/180,h=n.offsetWidth/2+2,x=Math.max(h,Math.min(S.W-h,cx+R*Math.cos(a)));n.style.left=x.toFixed(1)+'px';n.style.top=(cy+R*Math.sin(a)).toFixed(1)+'px';});
      draw(reduce?0:(performance.now()-t0)/1000);}
    function setHot(i){if(i===hot)return;hot=i;N.forEach(function(n,k){n.classList.toggle('hot',k===i);});
      cc.classList.add('sw');clearTimeout(ctm);ctm=setTimeout(function(){ck.textContent=i<0?'Tu estudio':N[i].getAttribute('data-k');cb.textContent=i<0?'360º':N[i].getAttribute('data-d');cc.classList.remove('sw');},300);}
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
    size();window.addEventListener('resize',size);
    if(!reduce)whileSeen(box,function(v){vis=v;if(v&&!run){run=true;requestAnimationFrame(loop);}});
  })();

  /* Lo que ganas: la línea suena al verla y se calla hasta el medio punto */
  [].forEach.call(document.querySelectorAll('.calm'),function(sv){
    if(reduce||!IO)return;var cp=sv.querySelector('path');
    onSee(sv,function(){var t0=performance.now();
      (function f(){var t=(performance.now()-t0)/1000,k=Math.max(0,1-t/1.7),A=6.5*k*k,d='';
        for(var x=0;x<=116;x+=2){var e=Math.pow(1-x/116,1.3)*Math.min(1,x/8);d+=(x?'L':'M')+x+' '+(10+A*e*(Math.sin(x*.34-t*16)*.6+Math.sin(x*.77+t*23)*.4)).toFixed(2);}
        cp.setAttribute('d',k>0?d:'M0 10H116');if(k>0)requestAnimationFrame(f);})();
    },{threshold:.9});
  });

  /* Primero, silencio: la línea suena a la izquierda (el ruido) y se va calmando hasta el medio punto (el silencio) */
  (function(){
    var c=document.querySelector('.q-line canvas');if(!c)return;
    var S=null,t0=performance.now(),k0=null,vis=false,run=false;
    function size(){S=canv(c);draw(performance.now());}
    function sm(a,b,x){var q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);}
    function draw(now){
      var g=S.g,W=S.W,H=S.H,mid=H/2,t=reduce?0:(now-t0)/1000,ink=cv('--tinta'),acc=cv('--ac'),
          cw=Math.min(W,1240),pad=Math.min(48,Math.max(20,W*.04)),xe=(W+cw)/2-pad-6,boost=k0===null?0:Math.max(0,1-(now-k0)/2600),
          A=H*.34*(1+.7*boost*boost);
      g.clearRect(0,0,W,H);
      var gr=g.createLinearGradient(0,0,xe,0);gr.addColorStop(0,hx(acc,.9));gr.addColorStop(.45,hx(ink,.75));gr.addColorStop(1,hx(ink,.85));
      g.beginPath();
      for(var x=0;x<=xe-10;x+=2){var e=1-sm(W*.16,W*.7,x),n=Math.sin(x*.045-t*7)*.45+Math.sin(x*.11+t*11)*.3+Math.sin(x*.27-t*19)*.25,
        y=mid+A*e*e*n*(reduce?1:.82+.18*Math.sin(t*1.3+x*.01));x?g.lineTo(x,y):g.moveTo(x,y);}
      g.strokeStyle=gr;g.lineWidth=1.3;g.stroke();
      /* El medio punto de la marca */
      g.beginPath();g.arc(xe,mid,6,0,Math.PI*2);g.strokeStyle=ink;g.lineWidth=1.2;g.stroke();
      g.beginPath();g.arc(xe,mid,6,-Math.PI/2,Math.PI/2);g.closePath();g.fillStyle=ink;g.fill();
    }
    function loop(now){if(!vis){run=false;return;}draw(now);requestAnimationFrame(loop);}
    size();window.addEventListener('resize',size);
    if(reduce)return;
    whileSeen(c,function(v){vis=v;if(v){if(k0===null)k0=performance.now();if(!run){run=true;requestAnimationFrame(loop);}}});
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
    size();window.addEventListener('resize',size);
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

  /* 02 · Marca: seis estudios iguales que se apagan y, delante, la marca de Bela: portada, mensaje y método se turnan */
  (function(){
    var bv=document.querySelector('.brand-v');if(!bv)return;
    var T=[].slice.call(bv.querySelectorAll('.tile')),L=[].slice.call(document.querySelectorAll('.dk-l i')),k=0,tm=0;
    function set(){T.forEach(function(t,i){t.className='tile p'+((i-k+3)%3);});L.forEach(function(l,i){l.classList.toggle('on',i===k);});}
    function tick(){k=(k+1)%3;set();tm=setTimeout(tick,3400);}
    onSee(bv,function(){bv.classList.add('seen');},{threshold:.45});
    if(reduce)return;
    whileSeen(bv,function(v){clearTimeout(tm);if(v)tm=setTimeout(tick,3800);},{threshold:.45});
  })();

  /* 03 · El chat de Bela, en vivo: su árbol real (resumido) con sus textos. Un dedo lo usa solo hasta que lo tocas tú */
  (function(){
    var demo=document.querySelector('.cdemo');if(!demo)return;
    var log=demo.querySelector('.cd-log'),opts=demo.querySelector('.cd-opts'),fing=demo.querySelector('.cd-tap'),wain=document.querySelector('.wa-in');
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
    function chip(l,go,cls){return [l,go,cls];}
    var inicio=chip('Volver al inicio',function(){say(['¿En qué más te ayudamos?'],null,menu());},'cd-reset');
    function say(msgs,acts,list){
      opts.innerHTML='';var i=0;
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
      say(['¡Hola! Somos las hermanas de Bela.','Antes de nada, una pregunta rápida: <strong>¿cómo nos has conocido?</strong>'],null,Object.keys(ORI).map(function(k){return chip(ORI[k][0],function(){origin=k;say([ORI[k][1],'¿En qué te ayudamos?'],null,menu());});}));}
    function reservar(k){var t=k&&T[k];
      say(['¡Genial! Elige día y hora en nuestra agenda y te llega la confirmación al momento.'],acts([[t?t.b:'Elegir día y hora',function(){book();}],['Prefiero escribiros antes',function(){wa(t?'Hola, me interesa '+t.s+' y antes de reservar quería preguntaros una cosa.':'Hola, tengo una duda sobre vuestros tratamientos de cejas.');},'cd-lnk']]),[inicio]);}
    function elegir(){say(['Vamos a verlo. ¿Qué es lo que más te gustaría cambiar de tus cejas?'],null,[
      chip('Tengo huecos o me las dibujo',function(){rec('micro','tengo huecos en las cejas o me las dibujo cada día',['Por lo que nos cuentas, lo que suele encajar es la <strong>micropigmentación Hairstroke</strong>: trazos finísimos que imitan el pelo, rellenan los huecos y te ahorran dibujarlas cada mañana.','Dura entre 1 y 2 años aprox. y empieza desde 225 €. Antes de empezar te dibujamos el diseño en la cara: sin tu visto bueno, no empezamos.']);}),
      chip('Tengo pelo, pero va a su aire',function(){rec('lam','tengo pelo en las cejas, pero va a su aire',['Entonces lo tuyo suele ser el <strong>laminado de cejas</strong>: ordenamos tu propio vello en la dirección que te favorece y se queda ahí entre 4 y 8 semanas.','Sin efecto cepillo: decidimos contigo cuánto subir cada zona. Desde 35 €.']);}),
      chip('Son claras o tengo canas',function(){rec('henna','mis cejas son claras o tienen canas',['Para un vello claro o con canas, el <strong>diseño con henna</strong>: dibujamos la forma y damos color al vello y a la piel, en un tono mezclado para ti.','Es temporal: unos días en la piel y varias semanas en el vello. Desde 30 €.']);}),
      inicio]);}
    function rec(k,yo,msgs){var t=T[k];
      say(msgs,acts([[t.b,function(){book();}]]),[chip('Tengo dudas sobre '+t.c,function(){dudas(k);}),chip('Prefiero que me valoréis',function(){wa('Hola, '+yo+' y creo que me encaja '+t.s+'. ¿Me podéis valorar? Os mando una foto de mis cejas con luz natural.');}),inicio]);}
    function dudasQue(){say(['¿Sobre qué tratamiento?'],null,[chip('Micropigmentación',function(){dudas('micro');}),chip('Laminado',function(){dudas('lam');}),chip('Henna',function(){dudas('henna');}),inicio]);}
    function dudas(k,again){say([again?'¿Qué más quieres saber?':'Pregunta sin miedo. Estas son las dudas que más nos llegan sobre '+T[k].s+':'],null,
      DU[k].map(function(d){return chip(d[0],function(){say(d[1],null,[chip('Otra duda',function(){dudas(k,true);}),chip('Quiero reservar',function(){reservar(k);}),inicio]);});}).concat([inicio]));}
    function precios(){say(['Estos son nuestros precios de partida:<ul class="cd-pr"><li><span>Micropigmentación</span><b><small>desde</small>225 €</b></li><li><span>Laminado</span><b><small>desde</small>35 €</b></li><li><span>Diseño con henna</span><b><small>desde</small>30 €</b></li></ul>','El precio de cada servicio lo ves al elegir día y hora, antes de confirmar.'],
      acts([['Reservar cita',function(){book();}]]),[chip('Ayúdame a elegir',elegir),inicio]);}
    function otra(){say(['Claro, dinos.'],null,[chip('Dónde estáis y horario',function(){say(['Estamos en la <strong>calle de San Vicente Mártir, 85</strong>, en el centro de Valencia.','Abrimos de lunes a viernes de 9 a 20 h y los sábados de 10 a 14 h.'],null,[chip('Quiero reservar',function(){reservar();}),inicio]);}),inicio]);}
    var ICAL='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>',
        IWA='<svg viewBox="0 0 24 24"><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>';
    function book(){bubble('cd-sys',ICAL+'<span><b>Se abre la agenda.</b> Elige día y hora y reserva sola.</span>');setWa('ok');show([chip('Empezar de nuevo',start,'cd-reset')]);}
    function wa(msg){bubble('cd-sys',IWA+'<span><b>Se abre WhatsApp</b> con el mensaje ya escrito.</span>');var o=ORI[origin];setWa(msg+(o&&o[2]?'\n\n'+o[2]:''));show([chip('Empezar de nuevo',start,'cd-reset')]);}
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
        if(q>.55)yr.classList.remove('wait');if(q<1)requestAnimationFrame(f);})();},{rootMargin:'0px 0px -15% 0px',threshold:.25});
  })();

  /* 06 · El panel (ejemplo): la curva de la semana se dibuja hasta hoy, llegan las fuentes y lo que te dice */
  (function(){
    var pn=document.querySelector('.pnl');if(!pn)return;
    var ln=pn.querySelector('.ln'),ar=pn.querySelector('.ar'),dot=pn.querySelector('.pnl-dot'),
        V=[30,48,40,58,66,78],P=V.map(function(v){return 84-v*.8;});
    function cy(x){var i=Math.min(4,Math.floor(x/50)),u=x/50-i,p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(5,i+2)];
      return .5*(2*p1+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u);}
    function draw(q){var e=250*q,d='';for(var x=0;x<=e;x+=2.5)d+=(d?'L':'M')+x.toFixed(1)+' '+cy(x).toFixed(2);var ye=cy(e);d+='L'+e.toFixed(1)+' '+ye.toFixed(2);
      ln.setAttribute('d',d);ar.setAttribute('d',d+'L'+e.toFixed(1)+' 90L0 90Z');dot.style.left=(e/3).toFixed(2)+'%';dot.style.top=(ye/.9).toFixed(2)+'%';}
    draw(1);
    if(reduce||!IO){pn.classList.remove('wait');return;}
    draw(0);
    onSee(pn,function(){pn.classList.remove('wait');var t0=performance.now();
      (function f(){var q=Math.min(1,(performance.now()-t0)/1700);draw(q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2);if(q<1)requestAnimationFrame(f);})();},{rootMargin:'0px 0px -15% 0px',threshold:.4});
  })();

  /* Caso Bela: el móvil del medio recorre su web (portada, «Una ceja bien diseñada…», tratamientos deslizando, método)
     y el de la derecha enseña su chat contestando despacio. Nunca se mueven los dos a la vez:
     en escritorio se turnan; en el carrusel del móvil, solo se mueve el que está en el centro */
  (function(){
    var band=document.querySelector('.bela-ph');if(!band)return;
    var LIs=[].slice.call(band.children),tv=band.querySelector('.tv'),bc=band.querySelector('.bc');
    /* El recorrido, en píxeles de su página (390 de ancho, 4163 de alto). [duración, y0, y1, carta0, carta1, dedo] */
    var PH=4162.67,pg=tv.querySelector('.tv-pg'),cards=tv.querySelector('.tv-cards'),tap=tv.querySelector('.tv-tap'),
        SEG=[[2.4,0,0,0,0],[1.7,0,824,0,0],[2.8,824,824,0,0],[1.9,824,2134,0,0],[.7,2134,2134,0,0],
             [1.1,2134,2134,0,1,1],[1.4,2134,2134,1,1],[1.1,2134,2134,1,2,1],[1.4,2134,2134,2,2],[1.9,2134,3318,2,2],[3,3318,3318,2,2]],
        TT=SEG.reduce(function(a,x){return a+x[0];},0);
    function ease(q){return q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;}
    function frame(t){for(var i=0,a=0;i<SEG.length;a+=SEG[i][0],i++){var g=SEG[i];if(t<a+g[0]||i===SEG.length-1){
      var r=Math.min(1,(t-a)/g[0]),q=ease(r),y=g[1]+(g[2]-g[1])*q,c=g[3]+(g[4]-g[3])*q;
      pg.style.transform='translateY('+(-y/PH*100).toFixed(3)+'%)';cards.style.transform='translateX('+(-c*298/876*100).toFixed(3)+'%)';
      tv.classList.toggle('sol',y>500);
      if(g[5]){tap.classList.add('on');tap.style.left=(74-50*ease(Math.min(1,r*1.15))).toFixed(1)+'%';tap.style.top='46%';}else tap.classList.remove('on');
      return;}}}
    var tour={on:false,t:0,last:0,raf:0,end:false,done:null,
      play:function(){if(tour.on||tour.end)return;tour.on=true;tour.last=performance.now();tour.raf=requestAnimationFrame(tour.loop);},
      pause:function(){tour.on=false;cancelAnimationFrame(tour.raf);tap.classList.remove('on');},
      loop:function(now){if(!tour.on)return;tour.t+=Math.min(.1,(now-tour.last)/1000);tour.last=now;
        if(tour.t>=TT){tour.on=false;tour.end=true;tap.classList.remove('on');pg.classList.add('fade');
          setTimeout(function(){tour.t=0;frame(0);pg.classList.remove('fade');setTimeout(function(){tour.end=false;if(tour.done)tour.done();},500);},550);return;}
        frame(tour.t);tour.raf=requestAnimationFrame(tour.loop);}};
    frame(0);
    /* El chat: los textos reales del chat de Bela, despacio */
    var log=bc.querySelector('.bc-log'),
        ICAL='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>',
        BC=[['b','¡Hola! Somos las hermanas de Bela.'],['b','¿En qué te ayudamos?'],['m','Tengo dudas'],
            ['b','Pregunta sin miedo. Estas son las dudas que más nos llegan sobre la micropigmentación de cejas:'],['m','¿Y si no me gusta?'],
            ['b','Por eso el diseño va primero: lo dibujamos en tu cara, lo ves en el espejo y lo cambiamos contigo las veces que haga falta.'],
            ['b','Sin tu visto bueno, no empezamos.'],['m','Quiero reservar'],
            ['b','¡Genial! Elige día y hora en nuestra agenda y te llega la confirmación al momento.'],['s','<span><b>Se abre la agenda.</b> Elige día y hora y reserva sola.</span>']];
    function add(cls,html,now){var w=document.createElement('div'),m=document.createElement('div');w.className='bm';m.className='cd-m '+cls;m.innerHTML=html;w.appendChild(m);
      if(now){w.className='bm in';log.appendChild(w);}else{w.style.maxHeight='0px';log.appendChild(w);void w.offsetHeight;w.style.maxHeight=w.scrollHeight+'px';w.classList.add('in');}
      while(log.children.length>9)log.removeChild(log.firstChild);return w;}
    function html(m){return m[0]==='s'?ICAL+m[1]:'<p>'+m[1]+'</p>';}
    function cls(m){return m[0]==='b'?'cd-bot':m[0]==='m'?'cd-me':'cd-sys';}
    var chat={on:false,i:0,tm:0,ty:null,done:null,
      reset:function(){log.innerHTML='';chat.ty=null;for(chat.i=0;chat.i<2;chat.i++)add(cls(BC[chat.i]),html(BC[chat.i]),true);},
      play:function(){if(chat.on)return;chat.on=true;if(chat.i>=BC.length&&!chat.ty)chat.reset();chat.wait(900);},
      pause:function(){chat.on=false;clearTimeout(chat.tm);},
      wait:function(ms){clearTimeout(chat.tm);chat.tm=setTimeout(chat.next,ms);},
      next:function(){if(!chat.on)return;var m;
        if(chat.ty){var w=chat.ty;chat.ty=null;m=BC[chat.i++];w.style.maxHeight=w.offsetHeight+'px';w.firstChild.className='cd-m cd-bot';w.firstChild.innerHTML=html(m);
          void w.offsetHeight;w.style.maxHeight=w.scrollHeight+'px';return chat.wait(1500+m[1].length*24);}
        if(chat.i>=BC.length){chat.tm=setTimeout(function(){chat.on=false;if(chat.done)chat.done();},3800);return;}
        m=BC[chat.i];
        if(m[0]==='b'){chat.ty=add('cd-bot cd-ty','<i></i><i></i><i></i>');return chat.wait(1300);}
        add(cls(m),html(m));chat.i++;chat.wait(m[0]==='m'?1500:2600);}};
    if(reduce){log.innerHTML='';BC.forEach(function(m){add(cls(m),html(m),true);});return;}
    chat.reset();
    /* Quién se mueve */
    var mq=window.matchMedia('(max-width:900px)'),vis=false,turn='tour',st=false;
    function mid(){var r=band.getBoundingClientRect(),c=r.left+r.width/2,best=0,bd=1e9;LIs.forEach(function(l,i){var b=l.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-c);if(d<bd){bd=d;best=i;}});return best;}
    function upd(){st=false;
      if(!vis){tour.pause();chat.pause();return;}
      var who=mq.matches?['',tour,chat][mid()]||null:(turn==='tour'?tour:chat);
      if(who!==tour)tour.pause();if(who!==chat)chat.pause();if(who)who.play();}
    tour.done=function(){if(!mq.matches)turn='chat';upd();};
    chat.done=function(){if(!mq.matches)turn='tour';upd();};
    whileSeen(band,function(v){vis=v;upd();},{threshold:.35});
    band.addEventListener('scroll',function(){if(!st){st=true;setTimeout(upd,160);}},{passive:true});
    if(mq.addEventListener)mq.addEventListener('change',upd);else if(mq.addListener)mq.addListener(upd);
  })();

  /* Valoración inicial: la ficha de un estudio. El anillo 360º se dibuja por piezas: lo que funciona suena en calma;
     los huecos se quedan punteados con su destello. Las guías, como las del diseño de unas cejas */
  (function(){
    var fv=document.querySelector('.fv');if(!fv)return;
    var c=fv.querySelector('canvas'),LI=[].slice.call(fv.querySelectorAll('.fv-l li')),HU=LI.map(function(l){return l.classList.contains('h');}),
        S=null,t0=null,vis=false,run=false,hot=-1,SPK=window.Path2D?new Path2D('M0-5.5C.5-1.4 1.4-.5 5.5 0 1.4.5.5 1.4 0 5.5-.5 1.4-1.4.5-5.5 0-1.4-.5-.5-1.4 0-5.5Z'):null;
    LI.forEach(function(l,i){l.style.setProperty('--d',(.25+i*.12).toFixed(2)+'s');});
    function size(){S=canv(c);draw(performance.now());}
    function setHot(i){if(i===hot)return;hot=i;LI.forEach(function(l,k){l.classList.toggle('hot',k===i);});}
    function draw(now){
      var g=S.g,W=S.W,cx=W/2,cy=S.H/2,R=W*.36,tau=Math.PI*2,acc=cv('--ac'),ink=cv('--tinta'),lin=cv('--linea'),
          t=reduce?30:t0===null?0:(now-t0)/1000,G=.13,th0=-Math.PI/2+Math.max(0,t-2.6)/10*tau;
      g.clearRect(0,0,W,S.H);
      /* Guías de mapeo */
      g.save();g.setLineDash([2,4]);g.lineWidth=1;g.strokeStyle=hx(acc,.25);g.beginPath();
      for(var a=0;a<3;a++){var an=a*Math.PI/3,dx=Math.cos(an)*(R+16),dy=Math.sin(an)*(R+16);g.moveTo(cx-dx,cy-dy);g.lineTo(cx+dx,cy+dy);}
      g.stroke();g.restore();
      g.beginPath();g.arc(cx,cy,R-14,0,tau);g.strokeStyle=lin;g.lineWidth=1;g.setLineDash([1.5,5]);g.stroke();g.setLineDash([]);
      for(var i=0;i<6;i++){
        var a0=-Math.PI/2+i*Math.PI/3-Math.PI/6+G,a1=a0+Math.PI/3-2*G,pr=Math.max(0,Math.min(1,(t-.3-i*.16)/.8)),am=(a0+a1)/2;
        if(pr<=0)continue;
        var d=Math.atan2(Math.sin(am-th0),Math.cos(am-th0)),near=t>2.6&&!reduce?Math.exp(-d*d/(2*.35*.35)):0;
        g.beginPath();
        for(var j=0;j<=36;j++){var u=j/36;if(u>pr)break;var th=a0+(a1-a0)*u,e=Math.sin(Math.PI*u),
          rr=R+(HU[i]||reduce?0:e*(1.4*Math.sin(th*9+t*2.2)+near*5*Math.sin(th*30-t*15)));
          j?g.lineTo(cx+rr*Math.cos(th),cy+rr*Math.sin(th)):g.moveTo(cx+rr*Math.cos(th),cy+rr*Math.sin(th));}
        if(HU[i]){g.setLineDash([1,5]);g.strokeStyle=hx(acc,.95);g.lineWidth=1.8;}else{g.setLineDash([]);g.strokeStyle=hx(ink,.8);g.lineWidth=1.5;}
        g.lineCap='round';g.stroke();g.setLineDash([]);
        if(HU[i]&&SPK&&t>1.4){var sc=Math.min(1,(t-1.4-i*.1)/.5);if(sc>0){var tw=reduce?0:Math.max(0,Math.sin(t*1.8+i*2))*.5+near*.6;
          g.save();g.translate(cx+R*Math.cos(am),cy+R*Math.sin(am));g.rotate(tw*.8);g.scale(1.2*sc*(1+tw*.5),1.2*sc*(1+tw*.5));g.fillStyle=acc;g.fill(SPK);g.restore();}}
      }
      if(t>2.6&&!reduce){var ap=((th0+Math.PI/2)%tau+tau)%tau;setHot(Math.floor((ap+Math.PI/6)/(Math.PI/3))%6);
        var px=cx+R*Math.cos(th0),py=cy+R*Math.sin(th0),rg=g.createRadialGradient(px,py,0,px,py,12);rg.addColorStop(0,hx(acc,.45));rg.addColorStop(1,hx(acc,0));
        g.fillStyle=rg;g.beginPath();g.arc(px,py,12,0,tau);g.fill();g.fillStyle=acc;g.beginPath();g.arc(px,py,2.6,0,tau);g.fill();}
    }
    function loop(now){if(!vis){run=false;return;}draw(now);requestAnimationFrame(loop);}
    size();window.addEventListener('resize',size);
    if(reduce||!IO)return;
    fv.classList.add('wait');
    new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis&&en[0].intersectionRatio>=.4&&t0===null){t0=performance.now();fv.classList.remove('wait');}
      if(vis&&!run){run=true;requestAnimationFrame(loop);}},{rootMargin:'0px 0px -20% 0px',threshold:[0,.4,.8]}).observe(fv);
  })();

  /* Contacto: tres toques y el mensaje queda escrito (WhatsApp o email) */
  (function(){
    var f=document.querySelector('.qf');if(!f)return;
    var msgEl=f.querySelector('.qf-msg'),waB=document.getElementById('qf-wa'),emB=document.getElementById('qf-em'),
        ST=['Acabo de terminar mi formación en micropigmentación','Tengo experiencia, pero la agenda me va a rachas','Tengo un estudio consolidado'],
        FR=['si no publico, no me reservan','solo me eligen por el precio','contesto WhatsApp todo el día','reservan y no vienen','vienen una vez y no vuelven','no sé qué me funciona'];
    function list(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];}
    function build(){
      var st=f.querySelector('input[name=st]:checked'),fr=[].map.call(f.querySelectorAll('input[name=fr]:checked'),function(i){return FR[+i.value];}),
          n=f.nombre.value.trim(),c=f.ciudad.value.trim(),m='Hola, '+(n?'soy '+n+(c?', de '+c:'')+'. ':(c?'escribo desde '+c+'. ':''));
      if(st)m+=ST[+st.value]+'. ';
      if(fr.length)m+='Lo que más me frena: '+list(fr)+'. ';
      m+='\nMe gustaría la valoración inicial gratis de mi estudio.';
      msgEl.textContent=m;
      waB.href='https://wa.me/34685775581?text='+encodeURIComponent(m);
      emB.href='mailto:info@silenceclub.es?subject='+encodeURIComponent('Valoración inicial'+(n?' · '+n:''))+'&body='+encodeURIComponent(m);
    }
    f.addEventListener('input',build);f.addEventListener('change',build);f.addEventListener('submit',function(e){e.preventDefault();});
    build();
  })();

  /* Móvil: el botón de la valoración aparece tras el hero y se aparta cuando ya estás en la valoración o en el contacto */
  (function(){
    var dk=document.querySelector('.dock'),acts=document.querySelector('.hero .actions'),ds=document.getElementById('valoracion'),ct=document.getElementById('contacto'),t=false;
    if(!dk)return;
    function upd(){t=false;var a=acts.getBoundingClientRect().bottom<0,h=innerHeight,r1=ds.getBoundingClientRect(),r2=ct.getBoundingClientRect(),
      near=(r1.top<h*.85&&r1.bottom>0)||(r2.top<h*.9);dk.classList.toggle('on',a&&!near);}
    window.addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(upd);}},{passive:true});window.addEventListener('resize',upd);upd();
  })();
})();
