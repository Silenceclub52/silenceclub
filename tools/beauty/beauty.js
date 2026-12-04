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

  /* El cierre del hero ("Céntrate en micropigmentar."): el subrayado se dibuja cuando la línea se ve entera, no antes (en móviles bajos queda bajo el pliegue) */
  var hand=document.querySelector('.hero .hand');
  if(hand&&IO&&!reduce){hand.classList.add('wait');onSee(hand,function(){hand.classList.remove('wait');},{threshold:1});}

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

  /* 02 · Cómo te eligen: los estudios de siempre, en los bordes, se apagan y, en medio, la marca de Bela: portada, mensaje y método se turnan */
  (function(){
    var el=document.querySelector('.eleg');if(!el)return;
    var T=[].slice.call(el.querySelectorAll('.tile')),L=[].slice.call(document.querySelectorAll('.same-k .dk-l i')),k=0,tm=0;
    function tick(){k=(k+1)%3;T.forEach(function(t,i){t.className='tile p'+((i-k+3)%3);});L.forEach(function(l,i){l.classList.toggle('on',i===k);});tm=setTimeout(tick,3400);}
    if(reduce||!IO){el.classList.remove('wait');el.classList.add('e-dim','e-brand');return;}
    onSee(el,function(){el.classList.remove('wait');setTimeout(function(){el.classList.add('e-dim');},1100);setTimeout(function(){el.classList.add('e-brand');},1500);},{threshold:.4});
    whileSeen(el,function(v){clearTimeout(tm);if(v)tm=setTimeout(tick,4600);},{threshold:.4});
  })();

  /* Un chat por dentro (el de Bela y el de Silence): burbujas del bot una tras otra con "escribiendo…", acciones y opciones */
  function chatCore(log,opts,P,delay){
    var timers=[],C={after:null};
    C.later=function(fn,ms){timers.push(setTimeout(fn,ms));};
    C.stop=function(){timers.forEach(clearTimeout);timers=[];[].forEach.call(log.querySelectorAll('.'+P+'-ty'),function(t){t.remove();});};
    C.scroll=function(){log.scrollTop=log.scrollHeight;};
    C.bubble=function(cls,h){var d=document.createElement('div');d.className=P+'-m '+P+'-'+cls;d.innerHTML=h;log.appendChild(d);C.scroll();return d;};
    C.say=function(msgs,acts,next){var i=0;opts.innerHTML='';
      (function step(){
        if(i>=msgs.length){if(acts)log.appendChild(acts);if(next)next();C.scroll();return;}
        if(!delay()){C.bubble('bot',msgs[i++]);step();return;}
        var t=C.bubble('bot '+P+'-ty','<span></span><span></span><span></span>');t.setAttribute('aria-hidden','true');
        C.later(function(){t.remove();C.bubble('bot',msgs[i++]);C.later(step,120);},i?delay():delay()*.8);
      })();};
    C.pick=function(c){C.stop();var me=C.bubble('me','');me.textContent=c[0];c[1]();};
    C.chips=function(list,hook){opts.innerHTML='';list.forEach(function(c){var b=document.createElement('button');b.type='button';b.className=P+'-o'+(c[2]?' '+c[2]:'');b.textContent=c[0];
      b.addEventListener('click',function(e){if(hook)hook(e);C.pick(c);});opts.appendChild(b);});if(C.after)C.after();};
    C.acts=function(list){var d=document.createElement('div');d.className=P+'-acts';list.forEach(function(n){d.appendChild(n);});return d;};
    return C;
  }

  /* El chat de Bela, tal cual está en su web (assets/js/chat.js de su repo): sus datos, su árbol y su diseño, sin "¿cómo nos has conocido?".
     Si allí cambia un texto, un precio o una duración, cambiarlo aquí. Reservar abre su agenda (Booksy) y escribir, WhatsApp con el mensaje */
  var BT={micro:{s:'la micropigmentación de cejas',b:'Reservar micropigmentación',l:'Micropigmentación',p:'225 €',c:'la micro',u:'su página de micropigmentación'},
          lam:{s:'el laminado de cejas',b:'Reservar laminado',l:'Laminado',p:'35 €',c:'el laminado',u:'su página de laminado'},
          henna:{s:'el diseño de cejas con henna',b:'Reservar henna',l:'Diseño con henna',p:'30 €',c:'la henna',u:'su página de henna'}},
      BN=[['Tengo huecos o me las dibujo','micro','tengo huecos en las cejas o me las dibujo cada día',['<p>Por lo que nos cuentas, lo que suele encajar es la <strong>micropigmentación Hairstroke</strong>: trazos finísimos que imitan el pelo, rellenan los huecos y te ahorran dibujarlas cada mañana.</p>','<p>Dura entre 1 y 2 años aprox. y empieza desde 225 €. Antes de empezar te dibujamos el diseño en la cara: sin tu visto bueno, no empezamos.</p>']],
          ['Tengo pelo, pero va a su aire','lam','tengo pelo en las cejas, pero va a su aire',['<p>Entonces lo tuyo suele ser el <strong>laminado de cejas</strong>: ordenamos tu propio vello en la dirección que te favorece y se queda ahí entre 4 y 8 semanas.</p>','<p>Sin efecto cepillo: decidimos contigo cuánto subir cada zona. Desde 35 €.</p>']],
          ['Son claras o tengo canas','henna','mis cejas son claras o tienen canas',['<p>Para un vello claro o con canas, el <strong>diseño con henna</strong>: dibujamos la forma y damos color al vello y a la piel, en un tono mezclado para ti.</p>','<p>Es temporal: unos días en la piel y varias semanas en el vello. Desde 30 €.</p>']],
          ['Quiero probar algo temporal','henna','quiero probar una forma de cejas antes de hacerme algo duradero',['<p>Empieza por el <strong>diseño con henna</strong>: es temporal y te deja ver cómo te sienta una forma. Desde 30 €.</p>','<p>Si luego quieres algo que dure entre 1 y 2 años, hablamos de la micropigmentación.</p>']],
          ['Ya llevo micro o microblading','yallevo'],['No lo sé, asesoradme','nose']],
      BSALUD=['Embarazo o medicación',['<p>Si estás embarazada o en lactancia, tomas medicación, tienes alergias o alguna condición de la piel, cuéntanoslo antes de reservar.</p>','<p>Lo valoramos contigo y, si no es buen momento, te lo decimos con sinceridad.</p>'],{wa:function(t){return 'Hola, antes de reservar '+t.s+' quería consultaros algo sobre mi salud.';}}],
      BD={micro:[['¿Duele?',['<p>Puedes notar molestias, y la sensibilidad cambia mucho de una persona a otra.</p>','<p>Antes de empezar te explicamos qué vas a sentir y vamos a tu ritmo: si necesitas parar, paramos.</p>']],
            ['¿Se notará?',['<p>Buscamos justo lo contrario: que nadie sepa que te has hecho algo. Trabajamos en superficie, con trazos finos que imitan el vello y un tono elegido para tu piel y tu pelo.</p>','<p>No es un tatuaje: el Hairstroke se hace con dermógrafo y una aguja muy fina, en la parte superior de la dermis. El acabado final también depende de cómo cicatrice tu piel.</p>'],{link:['Ver casos reales','Lleva a sus casos reales']}],
            ['¿Y si no me gusta?',['<p>Por eso el diseño va primero: lo dibujamos en tu cara, lo ves en el espejo y lo cambiamos contigo las veces que haga falta.</p>','<p>Sin tu visto bueno, no empezamos.</p>']],
            ['¿Cuánto dura?',['<p>Entre 1 y 2 años aproximadamente, según tu piel, el sol y los cuidados. El pigmento pierde intensidad poco a poco.</p>','<p>Valoramos el mantenimiento según cómo evolucionen tus cejas, sin retocar antes de tiempo.</p>']],
            ['Cicatrización',['<p>Los primeros días se ven más oscuras y marcadas, y es normal. Después puede haber una ligera descamación y el color parecer más claro o desigual.</p>','<p>El resultado se valora cuando ha cicatrizado. Te damos las pautas por escrito y estamos a un WhatsApp.</p>']],
            ['Precio y repaso',['<p>Desde 225 €. Tras la cicatrización revisamos juntas el resultado y reforzamos lo que haga falta.</p>','<p>Qué incluye el precio y cómo funciona el repaso te lo explicamos antes de reservar, sin compromiso.</p>'],{wa:'Hola, me interesa la micropigmentación de cejas. ¿Qué incluye el precio y cómo funciona el repaso?'}],
            ['Ya llevo micro','yallevo'],BSALUD],
          lam:[['¿Duele o daña el pelo?',['<p>No debería doler. Si notas cualquier molestia, nos lo dices y lo valoramos al momento.</p>','<p>Para cuidar tu vello, antes miramos cómo está y te recomendamos cada cuánto repetirlo. Si no es buen momento para laminar, te lo decimos.</p>']],
            ['¿Efecto cepillo?',['<p>Ni tieso ni de plástico. Decidimos contigo cuánto subir cada zona para que se vea ordenado, pero tuyo.</p>','<p>Te lo enseñamos peinado antes de fijarlo.</p>']],
            ['¿Cuánto dura?',['<p>Entre 4 y 8 semanas, según el producto, tu vello y los cuidados. Después, el pelo vuelve poco a poco a su forma natural.</p>']],
            ['Cuidados',['<p>Te damos las pautas por escrito. Lo más importante es seguirlas las primeras horas y peinar tus cejas a diario en la dirección del diseño.</p>']],
            ['Precio',['<p>Desde 35 €. Verás el precio de cada opción en nuestra agenda antes de confirmar tu cita.</p>']],
            ['¿Laminado o henna?',['<p>Hacen cosas distintas: el laminado ordena y da volumen al vello que ya tienes, sin color; la henna le da color y marca la forma, y viene bien si tu vello es claro o tiene canas.</p>','<p>Si hay zonas sin pelo, la que las rellena es la micropigmentación.</p>']],BSALUD],
          henna:[['¿Queda natural?',['<p>Ese es el objetivo: un tono mezclado para tu pelo y tu piel y un inicio difuminado. Definida, no dibujada con regla.</p>','<p>Los primeros días se ve más definida y, poco a poco, se suaviza.</p>']],
            ['¿Cuánto dura?',['<p>Unos días en la piel y varias semanas en el vello, según el producto, tu piel y los cuidados.</p>','<p>En pieles grasas, o si exfolias la zona, dura menos.</p>']],
            ['Piel sensible o alergias',['<p>Cuéntanoslo antes de la cita. Si tienes alergias o la piel reactiva, valoramos contigo si conviene hacer una prueba previa.</p>'],{wa:'Hola, me interesa el diseño de cejas con henna, pero tengo la piel sensible o alguna alergia. ¿Lo podemos valorar antes?'}],
            ['Precio',['<p>Desde 30 €. Verás el precio de cada opción en nuestra agenda antes de confirmar tu cita.</p>']],
            ['¿Henna o micro?',['<p>La henna es temporal: ideal para dar color o probar una forma. La micropigmentación dura entre 1 y 2 años y rellena zonas sin vello.</p>','<p>Si después de la henna quieres dar el paso, hablamos de la micropigmentación.</p>']],BSALUD]},
      BDUDA='Hola, tengo una duda sobre vuestros tratamientos de cejas.',
      BVAL='Hola, me interesa algún tratamiento de cejas, pero no tengo claro cuál. Me gustaría pedir una valoración para saber cuál es el adecuado para mí. ¡Muchas gracias!',
      IWA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path fill="currentColor" d="M9.1 8.1c.3-.3.7-.3.9-.1l1.1 1.6c.2.3.1.6-.1.8l-.6.6c.5 1.1 1.3 1.9 2.4 2.4l.6-.6c.2-.2.5-.3.8-.1l1.6 1.1c.2.2.2.6-.1.9l-.6.6c-.5.5-1.3.7-2 .4-2.3-.9-4.1-2.7-5-5-.3-.7-.1-1.5.4-2z"/></svg>',
      IX='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  /* Su horario (hora de Madrid): L-V 9-20 h, S 10-14 h */
  function belaAbierto(){try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value;});
    var m=(+p.hour)*60+(+p.minute),d=p.weekday;if(d==='Sat')return m>=600&&m<840;if(d==='Sun')return false;return m>=540&&m<1200;}catch(e){return null;}}
  /* o: script (listas de botones que pulsa el dedo, una por vuelta), slow, onStart, onBook, onWa */
  function belaChat(bx,o){
    var ab=belaAbierto(),k=1;
    bx.innerHTML='<div class="bx-pg"><img src="/img/beauty/bela-tour.webp" width="585" height="6244" alt="" loading="lazy" decoding="async"><i class="tv-top a"></i></div><div class="bx-back"></div>'+
      '<div class="bx-sh"><div class="bx-head"><span class="bx-av"><img src="/img/beauty/bela-hermanas.webp" width="112" height="112" alt="" loading="lazy" decoding="async"></span>'+
      '<div class="bx-who"><b>Bela Brow Studio</b><span class="bx-st'+(ab?' open':'')+'"><i></i>'+(ab===null?'L–V 9–20 h · S 10–14 h':ab?'Ahora en horario de estudio':'Ahora fuera de horario')+'</span></div><span class="bx-x">'+IX+'</span></div>'+
      '<div class="bx-log"></div><div class="bx-opts"></div><p class="bx-foot">Te contestamos nosotras, por WhatsApp</p></div>'+
      '<div class="bx-bk"><img src="/img/beauty/bela-booksy.webp" width="780" height="325" alt="" loading="lazy" decoding="async"><i></i></div>'+
      '<div class="bx-wa"><p class="bx-wh"><img src="/img/beauty/bela-hermanas.webp" width="112" height="112" alt="" loading="lazy" decoding="async"><span>Bela Brow Studio<small>Cuenta de empresa</small></span></p><div class="bx-wb"></div>'+
      '<div class="bx-wc"><p></p><i><svg viewBox="0 0 24 24"><path d="M3 20.5 21 12 3 3.5v6.6l12 1.9-12 1.9z"/></svg></i></div></div><p class="bx-tt"></p><i class="bx-tap"></i>';
    if(o.slow)bx.classList.add('slow');
    var log=bx.querySelector('.bx-log'),opts=bx.querySelector('.bx-opts'),tap=bx.querySelector('.bx-tap'),tt=bx.querySelector('.bx-tt'),wc=bx.querySelector('.bx-wc p'),
        C=chatCore(log,opts,'bx',function(){return reduce?0:o.slow?1000:650;}),auto=!!o.script&&!reduce,vis=false,pend=false,sc=0,si=0,ttm=0;
    function fit(){k=bx.parentNode.clientWidth/390||1;bx.style.setProperty('--k',k.toFixed(4));}
    fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(bx.parentNode);else window.addEventListener('resize',fit);
    function user(e){if(e&&e.isTrusted&&auto){auto=false;tap.classList.remove('on');}}
    function btn(t,fn,wa){var b=document.createElement('button');b.type='button';b.className='bx-btn';b.innerHTML=(wa?IWA:'')+t;b.addEventListener('click',function(e){user(e);fn();});return b;}
    function lnk(t,fn){var b=document.createElement('button');b.type='button';b.className='bx-lnk';b.textContent=t;b.addEventListener('click',function(e){user(e);fn();});return b;}
    function node(msgs,acts,list){C.say(msgs,acts,function(){C.chips(list,user);});}
    function toast(s){tt.textContent=s;tt.classList.add('on');clearTimeout(ttm);ttm=setTimeout(function(){tt.classList.remove('on');},2300);}
    function end(){C.later(function(){tap.classList.remove('on');},700);if(auto)C.later(function(){if(auto){sc++;start();}},o.slow?5600:4400);}
    function book(){bx.classList.add('s-closed');C.later(function(){bx.classList.add('s-bk');},280);if(o.onBook)o.onBook();end();}
    function wa(m){wc.textContent=m;bx.classList.add('s-wa');if(o.onWa)o.onWa(m);end();}
    bx.querySelector('.bx-bk').addEventListener('click',function(e){user(e);bx.classList.remove('s-bk');setTimeout(function(){bx.classList.remove('s-closed');},260);});
    bx.querySelector('.bx-wa').addEventListener('click',function(e){user(e);bx.classList.remove('s-wa');});
    var inicio=['Volver al inicio',function(){menu(true);},'reset'];
    function hor(){return belaAbierto()===false?'<p>Ahora estamos fuera de horario (de lunes a viernes de 9 a 20 h y sábados de 10 a 14 h): te contestamos en cuanto abramos.</p>':'<p>Te contestamos nosotras entre cita y cita.</p>';}
    function menu(back){node([back?'<p>¿En qué más te ayudamos?</p>':'<p>¿En qué te ayudamos?</p>'],null,[['Quiero reservar',function(){reservar();}],['Ayúdame a elegir',elegir],['Tengo dudas',dudasQue],['Ver precios',precios],['Otra cosa',otra]]);}
    function reservar(q){var t=q&&BT[q];node(['<p>¡Genial! Elige día y hora en nuestra agenda y te llega la confirmación al momento.</p>'],
      C.acts([btn(t?t.b:'Elegir día y hora',book),lnk('Prefiero escribiros antes',function(){wa(t?'Hola, me interesa '+t.s+' y antes de reservar quería preguntaros una cosa.':BDUDA);})]),[inicio]);}
    function elegir(){node(['<p>Vamos a verlo. ¿Qué es lo que más te gustaría cambiar de tus cejas?</p>'],null,BN.map(function(n){return [n[0],function(){n[1]==='yallevo'?yaLlevo():n[1]==='nose'?valoracion():recomendar(n);}];}).concat([inicio]));}
    function recomendar(n){var t=BT[n[1]],m='Hola, '+n[2]+' y creo que me encaja '+t.s+'. ¿Me podéis valorar? Os mando una foto de mis cejas con luz natural.';
      node(n[3],C.acts([btn(t.b,book),lnk('Ver en qué consiste',function(){toast('Abre '+t.u);})]),[['Tengo dudas sobre '+t.c,function(){dudas(n[1]);}],['Prefiero que me valoréis',function(){valoracion(m);}],inicio]);}
    function valoracion(m){node(['<p>Para eso estamos. Mándanos una foto de tus cejas con luz natural y sin maquillaje y te decimos qué te favorece.</p>',hor()],C.acts([btn('Pedir valoración por WhatsApp',function(){wa(m||BVAL);},1)]),[inicio]);}
    function yaLlevo(){node(['<p>En algunos casos sí podemos trabajar sobre una micropigmentación o un microblading anterior, pero primero hay que valorarlo: el color, la intensidad y la forma que quedan pueden limitar el nuevo diseño.</p>','<p>Mándanos una foto de tus cejas con luz natural y sin maquillaje y te decimos qué se puede hacer.</p>'],
      C.acts([btn('Enviar foto por WhatsApp',function(){wa('Hola, ya llevo micropigmentación o microblading en las cejas y me gustaría saber si podéis trabajar sobre ello. Os mando una foto con luz natural.');},1)]),[inicio]);}
    function dudasQue(){node(['<p>¿Sobre qué tratamiento?</p>'],null,[['Micropigmentación',function(){dudas('micro');}],['Laminado',function(){dudas('lam');}],['Henna',function(){dudas('henna');}],['Aún no lo sé',elegir],inicio]);}
    function dudas(q,again){var t=BT[q];node([again?'<p>¿Qué más quieres saber?</p>':'<p>Pregunta sin miedo. Estas son las dudas que más nos llegan sobre '+t.s+':</p>'],null,
      BD[q].map(function(d){return [d[0],function(){d[1]==='yallevo'?yaLlevo():responde(q,d);}];}).concat([['Otra pregunta',function(){escribir('Hola, tengo una duda sobre '+t.s+'.');}],inicio]));}
    function responde(q,d){var t=BT[q],x=d[2]||{},a=[];
      if(x.wa)a.push(btn('Consultarlo por WhatsApp',function(){wa(typeof x.wa==='function'?x.wa(t):x.wa);},1));
      if(x.link)a.push(lnk(x.link[0],function(){toast(x.link[1]);}));
      node(d[1],a.length?C.acts(a):null,[['Otra duda',function(){dudas(q,true);}],['Quiero reservar',function(){reservar(q);}]].concat(x.wa?[inicio]:[['Escribiros',function(){escribir('Hola, tengo una duda sobre '+t.s+'.');}],inicio]));}
    function precios(){node(['<p>Estos son nuestros precios de partida:</p><ul class="bx-pr">'+['micro','lam','henna'].map(function(q){return '<li><span>'+BT[q].l+'</span><b><small>desde</small>'+BT[q].p+'</b></li>';}).join('')+'</ul>','<p>El precio de cada servicio lo ves al elegir día y hora, antes de confirmar.</p>'],
      C.acts([btn('Reservar cita',book)]),[['Ayúdame a elegir',elegir],['Preguntar por WhatsApp',function(){escribir(BDUDA);}],inicio]);}
    function otra(){node(['<p>Claro, dinos.</p>'],null,[['Dónde estáis y horario',donde],['Formación (Bela Academy)',academy],['Otra pregunta',function(){escribir(BDUDA);}],inicio]);}
    function donde(){node(['<p>Estamos en la <strong>calle de San Vicente Mártir, 85</strong>, en el centro de Valencia.</p>','<p>Abrimos de lunes a viernes de 9 a 20 h y los sábados de 10 a 14 h.</p>'],C.acts([lnk('Cómo llegar (Google Maps)',function(){toast('Abre Google Maps');})]),[['Quiero reservar',function(){reservar();}],inicio]);}
    function academy(){node(['<p>Estamos preparando un curso online de iniciación a la micropigmentación, gratis para las 100 primeras personas de la lista de espera.</p>','<p>Escríbenos y te apuntamos.</p>'],
      C.acts([btn('Apuntarme por WhatsApp',function(){wa('Hola, me gustaría apuntarme a la lista de espera del curso de Bela Academy.');},1),lnk('Ver Bela Academy',function(){toast('Abre Bela Academy');})]),[inicio]);}
    function escribir(m){node(['<p>Te abrimos WhatsApp con el mensaje empezado: añade tu pregunta y envíalo.</p>',hor()],C.acts([btn('Abrir WhatsApp',function(){wa(m);},1)]),[inicio]);}
    function start(){C.stop();si=0;log.innerHTML='';opts.innerHTML='';tap.classList.remove('on');bx.classList.remove('s-bk','s-wa','s-closed');if(o.onStart)o.onStart();
      C.say(['<p>¡Hola! Somos las hermanas de Bela.</p>'],null,function(){menu();});}
    /* El dedo: va al botón del guion y lo pulsa. Solo con el chat a la vista; si lo tocas tú, se aparta */
    function find(l){var b=[].filter.call(bx.querySelectorAll('.bx-o,.bx-btn,.bx-lnk'),function(x){return x.textContent===l;});return b[b.length-1];}
    function next(){if(!auto)return;if(!vis){pend=true;return;}
      var S=o.script[sc%o.script.length],b=si<S.length&&find(S[si]);if(!b)return;
      var R=bx.getBoundingClientRect(),r=b.getBoundingClientRect(),x=(r.left-R.left+Math.min(r.width*.62,r.width-30))/k,y=(r.top-R.top+r.height*.55)/k,tr='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
      tap.style.setProperty('--tt',tr);tap.style.transform=tr;tap.classList.add('on');
      C.later(function(){if(!auto)return;tap.classList.remove('hit');void tap.offsetWidth;tap.classList.add('hit');b.classList.add('press');
        C.later(function(){if(!auto)return;si++;b.click();},o.slow?340:220);},o.slow?1150:720);}
    C.after=function(){if(auto)C.later(next,o.slow?1900:1000);};
    start();
    return {vis:function(v){vis=v;if(v&&pend){pend=false;next();}},restart:function(){auto=false;start();}};
  }

  /* 03 · El chat de Bela en su móvil. Un dedo lo usa solo (una vuelta acaba en su agenda; la otra, en WhatsApp con la duda escrita)
     hasta que lo tocas tú. A la izquierda, lo que le llega a ella */
  (function(){
    var demo=document.querySelector('.cdemo'),bx=demo&&demo.querySelector('.bx');if(!bx)return;
    var wain=document.querySelector('.wa-in');
    function setWa(m){if(!wain)return;if(m===null){wain.innerHTML='<p class="wa-e">Aquí solo llega quien ya ha resuelto sus dudas.</p>';return;}
      if(m==='ok'){wain.innerHTML='<p class="wa-ok"><svg viewBox="0 0 18 18"><path d="M3.5 9.5l3.5 3.5 7.5-8"/></svg>Ha reservado sola. No ha hecho falta escribirte.</p>';return;}
      var d=new Date(),p=document.createElement('p');p.className='wa-b';p.textContent=m;var tm=document.createElement('time');tm.textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);p.appendChild(tm);wain.innerHTML='';wain.appendChild(p);}
    var ch=belaChat(bx,{script:[['Ayúdame a elegir','Tengo huecos o me las dibujo','Tengo dudas sobre la micro','¿Y si no me gusta?','Quiero reservar','Reservar micropigmentación'],
                               ['Tengo dudas','Micropigmentación','Precio y repaso','Consultarlo por WhatsApp']],
      onBook:function(){setWa('ok');},onWa:setWa});
    demo.querySelector('.cd-re').addEventListener('click',function(){ch.restart();});
    whileSeen(demo,function(v){ch.vis(v);},{threshold:.25});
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

  /* 05 · Vuelven: la línea viaja de un momento al siguiente con un poco de ruido y se calma al llegar;
     sale el aviso y la clienta vuelve (se enciende su punto). En bucle mientras se ve */
  (function(){
    var cy=document.querySelector('.cy');if(!cy)return;
    var lt=cy.querySelector('.lt'),tip=cy.querySelector('.cy-tip'),P=cy.querySelectorAll('.cy-p'),L=cy.querySelectorAll('.cy-t li'),B=cy.querySelectorAll('.cy-b'),
        S=[50,150,250,350],YB=20,C=11800,raf=0,t0=0,last='';
    function line(x1,t,A){var d='M0 '+YB;for(var x=4;x<x1;x+=4){var w=Math.exp(-Math.pow((x-x1)/30,2)),n=Math.sin(x*.21-t*19)*.55+Math.sin(x*.47+t*27)*.45;d+='L'+x+' '+(YB+A*w*n).toFixed(2);}return d+'L'+x1.toFixed(1)+' '+YB;}
    function show(k,b,rs){var key=k+','+b+','+rs;if(key===last)return;last=key;cy.classList.toggle('rs',rs);
      for(var i=0;i<4;i++){P[i].classList.toggle('on',i<=k);L[i].classList.toggle('on',i<=k);if(i)B[i-1].classList.toggle('on',i===b);}}
    function draw(x,A,t){lt.setAttribute('d',line(x,t,A));tip.style.left=x/4+'%';}
    if(reduce||!IO){draw(S[3],0,0);show(3,3,false);cy.classList.remove('wait');return;}
    function f(now){var e=(now-t0)%C,x=S[0],A=0,k=0,b=0;
      for(var i=1;i<4;i++){var s=800+(i-1)*3000,u=(e-s)/1100;
        if(u>=1){x=S[i];b=i;if(e-s>1550)k=i;continue;}
        if(u>0){var v=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;x=S[i-1]+(S[i]-S[i-1])*v;A=8*Math.sin(Math.PI*u);}
        break;}
      var rs=e>C-700;if(rs){k=0;b=0;}
      draw(x,A,now/1000);show(k,b,rs);raf=requestAnimationFrame(f);}
    whileSeen(cy,function(v){cancelAnimationFrame(raf);if(v){cy.classList.remove('wait');last='';t0=performance.now();raf=requestAnimationFrame(f);}},{threshold:.35});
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
     y el de la derecha enseña su chat contestando despacio. En escritorio se mueven los dos a la vez;
     en el carrusel del móvil, solo el que está en el centro */
  (function(){
    var band=document.querySelector('.bela-ph');if(!band)return;
    var LIs=[].slice.call(band.children),tv=band.querySelector('.tv'),bxb=band.querySelector('[data-bx=band]');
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
    /* Su chat, el de verdad, despacio y solo */
    var chat=bxb&&belaChat(bxb,{slow:true,script:[['Tengo dudas','Micropigmentación','¿Y si no me gusta?','Quiero reservar','Reservar micropigmentación'],
                                               ['Ayúdame a elegir','Tengo pelo, pero va a su aire','Reservar laminado']]});
    if(reduce)return;
    var mq=window.matchMedia('(max-width:900px)'),vis=false,st=false;
    function mid(){var r=band.getBoundingClientRect(),c=r.left+r.width/2,best=0,bd=1e9;LIs.forEach(function(l,i){var b=l.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-c);if(d<bd){bd=d;best=i;}});return best;}
    function upd(){st=false;var m=vis?(mq.matches?mid():-1):-2;
      if(m===-1||m===1)tour.play();else tour.pause();
      if(chat)chat.vis(m===-1||m===2);}
    tour.done=upd;
    whileSeen(band,function(v){vis=v;upd();},{threshold:.35});
    band.addEventListener('scroll',function(){if(!st){st=true;setTimeout(upd,160);}},{passive:true});
    if(mq.addEventListener)mq.addEventListener('change',upd);else if(mq.addListener)mq.addListener(upd);
  })();

  /* Valoración inicial: las seis partes aparecen una a una con su estado y, al final, por dónde empezar */
  (function(){
    var fv=document.querySelector('.fv');if(!fv||reduce||!IO)return;
    fv.classList.add('wait');onSee(fv,function(){fv.classList.remove('wait');},{rootMargin:'0px 0px -15% 0px',threshold:.3});
  })();

  /* El mensaje de la valoración, el mismo desde el formulario y desde el chat: dos caminos, mismo fin (WhatsApp o email) */
  var ST=['Acabo de terminar mi formación en micropigmentación','Tengo experiencia, pero la agenda me va a rachas','Tengo un estudio consolidado'],
      FR=['si no publico, no me reservan','solo me eligen por el precio','contesto WhatsApp todo el día','reservan y no vienen','vienen una vez y no vuelven','no sé qué me funciona'],
      WAN='34685775581',MAIL='info@silenceclub.es';
  function mensaje(d){
    var fr=d.fr.map(function(i){return FR[i];}),m='Hola, '+(d.n?'soy '+d.n+(d.c?', de '+d.c:'')+'. ':(d.c?'escribo desde '+d.c+'. ':''));
    if(d.st>=0)m+=ST[d.st]+'. ';
    if(fr.length)m+='Lo que más me frena: '+(fr.length<2?fr[0]:fr.slice(0,-1).join(', ')+' y '+fr[fr.length-1])+'. ';
    return m.trim()+'\nMe gustaría la valoración inicial gratis de mi estudio.';
  }
  function waUrl(m){return 'https://wa.me/'+WAN+'?text='+encodeURIComponent(m);}
  function mailUrl(m,n){return 'mailto:'+MAIL+'?subject='+encodeURIComponent('Valoración inicial'+(n?' · '+n:''))+'&body='+encodeURIComponent(m);}

  /* Formulario de la valoración: empieza por una pregunta y las siguientes aparecen al contestar; al final, el mensaje ya escrito */
  var form=document.querySelector('.qf'),formSet=function(){};
  (function(){
    var f=form;if(!f)return;
    var msgEl=f.querySelector('.qf-msg'),waB=document.getElementById('qf-wa'),emB=document.getElementById('qf-em'),S=f.querySelectorAll('.qf-s');
    f.classList.add('js');
    function show(i,go){var el=S[i];if(!el||el.classList.contains('on'))return;el.classList.add('on');
      if(!go)return;var r=el.getBoundingClientRect();if(r.bottom>innerHeight-24)window.scrollBy({top:Math.min(r.bottom-innerHeight+48,r.top-96),behavior:reduce?'auto':'smooth'});}
    function steps(){if(f.querySelector('input[name=st]:checked'))show(0,1);if(f.querySelector('input[name=fr]:checked'))show(1,1);if(f.nombre.value.trim())show(2);}
    function build(){
      var st=f.querySelector('input[name=st]:checked'),d={st:st?+st.value:-1,fr:[].map.call(f.querySelectorAll('input[name=fr]:checked'),function(i){return +i.value;}),n:f.nombre.value.trim(),c:f.ciudad.value.trim()},m=mensaje(d);
      msgEl.textContent=m;waB.href=waUrl(m);emB.href=mailUrl(m,d.n);}
    f.addEventListener('input',function(){build();steps();});f.addEventListener('change',function(){build();steps();});f.addEventListener('submit',function(e){e.preventDefault();});
    /* Lo que se contesta en el chat queda también en el formulario */
    formSet=function(d){[].forEach.call(f.querySelectorAll('input[name=st]'),function(i){i.checked=+i.value===d.st;});
      [].forEach.call(f.querySelectorAll('input[name=fr]'),function(i){i.checked=d.fr.indexOf(+i.value)>=0;});f.nombre.value=d.n;f.ciudad.value=d.c;build();[0,1,2].forEach(function(i){show(i);});};
    build();
  })();

  /* El chat de Silence: el de Bela, con la voz de Jorge. Resuelve las dudas, cuenta qué hacemos con cada freno (con los textos de cada sección)
     y termina en el mismo mensaje que el formulario. Escritorio: botón flotante; móvil: hoja desde abajo, se abre desde el dock.
     Al llegar a las dudas, el botón del chat llama la atención */
  (function(){
    var FAQ=/*FAQ*/[],
        STL=['Recién formada','Con experiencia y agenda irregular','Estudio consolidado'],
        FRL=['Si no publico, no me reservan','Solo me eligen por el precio','Contesto WhatsApp todo el día','Reservan y no vienen','Vienen una vez y no vuelven','No sé qué me funciona'],
        PAIN=[].slice.call(document.querySelectorAll('section.pain')).map(function(s){var d=s.querySelector('.do'),g=s.querySelector('.gv');return [s.id,d?d.textContent:'',g?g.textContent:''];}),
        ICH='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.6c0 3.9-3.6 7-8 7-1.2 0-2.4-.2-3.4-.7L4.2 19.1l1.3-3.5c-.9-1.1-1.5-2.5-1.5-4 0-3.9 3.6-7 8-7s8 3.1 8 7z"/></svg>',
        ISEND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
        DOTS='<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M5 .9a4.1 4.1 0 0 1 0 8.2z" fill="currentColor"/></svg>';
    var fab=document.createElement('button');fab.type='button';fab.className='sct-fab';fab.setAttribute('aria-controls','sct');fab.setAttribute('aria-expanded','false');fab.setAttribute('aria-label','Abrir el chat');
    fab.innerHTML=ICH+IX.replace('<svg','<svg class="x"');
    var tip=document.createElement('p');tip.className='sct-tip';tip.setAttribute('aria-hidden','true');tip.textContent='¿Dudas? Pregúntame aquí.';
    var back=document.createElement('div');back.className='sct-back';back.hidden=true;
    var box=document.createElement('div');box.className='sct';box.id='sct';box.hidden=true;box.tabIndex=-1;box.setAttribute('role','dialog');box.setAttribute('aria-label','Chat con Jorge, de Silence Club');
    box.innerHTML='<div class="sct-head"><span class="sct-av"><img src="/img/beauty/jorge-chat.webp" width="128" height="128" alt="" decoding="async">'+DOTS+'</span>'+
      '<div class="sct-who"><b>Jorge · Silence Club</b><span>Para estudios de micropigmentación</span></div><button type="button" class="sct-x" aria-label="Cerrar el chat">'+IX+'</button></div>'+
      '<div class="sct-log" aria-live="polite"></div><div class="sct-opts"></div><p class="sct-foot">Lo que no esté aquí, te lo contesto yo</p>';
    document.body.appendChild(back);document.body.appendChild(box);document.body.appendChild(fab);
    var log=box.querySelector('.sct-log'),opts=box.querySelector('.sct-opts'),C=chatCore(log,opts,'sct',function(){return reduce?0:650;}),
        started=false,opener=null,picked=[];
    function a(t,href,cls,ico){var e=document.createElement('a');e.className=cls||'sct-lnk';e.href=href;e.innerHTML=(ico||'')+t;if(href.charAt(0)!=='#'){e.target='_blank';e.rel='noopener';}return e;}
    function waBtn(t,m){return a(t,waUrl(m),'btn solid',IWA);}
    function node(msgs,acts,list){C.say(msgs,acts,function(){C.chips(list);});}
    var inicio=['Volver al inicio',function(){menu(true);},'reset'],quiero=['Quiero mi valoración gratis',val];
    function hola(){C.bubble('bot','<p>¡Hola! Soy Jorge, de Silence Club.</p>');}
    function menu(back){node([back?'<p>¿En qué más te ayudo?</p>':'<p>¿En qué te ayudo?</p>'],null,[quiero,['¿Qué puedes hacer por mi estudio?',function(){frenos();}],['Tengo dudas',function(){dudas();}],['Ver el caso Bela',bela],['Hablar contigo',function(){hablar();}]]);}
    function frenos(again){node([again?'<p>¿Qué más te frena?</p>':'<p>Dime qué te frena más y te cuento qué hacemos.</p>'],null,FRL.map(function(l,i){return [l,function(){freno(i);}];}).concat([inicio]));}
    function freno(i){var p=PAIN[i]||['','',''];if(picked.indexOf(i)<0)picked.push(i);
      node(['<p>'+p[1]+'</p>','<p><strong>'+p[2]+'</strong></p>'],p[0]?C.acts([a('Verlo en la página','#'+p[0])]):null,[quiero,['Otro freno',function(){frenos(true);}],inicio]);}
    function dudas(again){node([again?'<p>¿Qué más quieres saber?</p>':'<p>Pregunta sin miedo. Estas son las que más me llegan:</p>'],null,FAQ.map(function(f,i){return [f[0],function(){faq(i);}];}).concat([['Otra pregunta',function(){hablar('Hola, Jorge. Tengo una duda sobre lo que haces para estudios de micropigmentación.');}],inicio]));}
    function faq(i){node(FAQ[i][1].map(function(p){return '<p>'+p+'</p>';}),null,[['Otra duda',function(){dudas(true);}],quiero,inicio]);}
    function bela(){node(['<p>Bela Brow Studio es un estudio de cejas de dos hermanas en Valencia. Venían de una agencia que tenía su web, su dominio y su correo.</p>','<p>Hoy todo está a su nombre: una página por tratamiento, su marca, su chat y la reserva desde su web.</p>'],
      C.acts([a('Ver el caso en la página','#bela')]),[quiero,inicio]);}
    function hablar(m){node(['<p>Claro. Escríbeme y te contesto yo.</p>'],C.acts([waBtn('Escribir por WhatsApp',m||'Hola, Jorge. Te escribo desde tu página para estudios de micropigmentación.'),a('Prefiero por email','mailto:'+MAIL),a('O llámame: 685 77 55 81','tel:+34685775581')]),[quiero,inicio]);}
    /* La valoración, como el formulario: momento, frenos, nombre y ciudad; el mensaje queda escrito */
    var D=null;
    function val(){D={st:-1,fr:picked.slice(),n:'',c:''};
      node(['<p>Perfecto. Son tres preguntas y te dejo el mensaje escrito.</p>','<p><strong>¿En qué momento estás?</strong></p>'],null,STL.map(function(l,i){return [l,function(){D.st=i;vfr();}];}).concat([inicio]));}
    function vfr(){C.say(['<p><strong>¿Qué te frena ahora?</strong> Elige las que quieras.</p>'],null,function(){
      opts.innerHTML='';FRL.forEach(function(l,i){var b=document.createElement('button');b.type='button';b.className='sct-o';b.textContent=l;b.setAttribute('aria-pressed',D.fr.indexOf(i)>=0?'true':'false');
        b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');var j=D.fr.indexOf(i);if(on&&j<0)D.fr.push(i);if(!on&&j>=0)D.fr.splice(j,1);});opts.appendChild(b);});
      var go=document.createElement('button');go.type='button';go.className='sct-o go';go.textContent='Seguir →';
      go.addEventListener('click',function(){D.fr.sort();C.pick([D.fr.length?D.fr.map(function(i){return FRL[i];}).join(' · '):'Nada en concreto',vn]);});opts.appendChild(go);});}
    function ask(q,ph,ac,req,cb){C.say([q],null,function(){
      opts.innerHTML='<form class="sct-in"><input type="text" autocomplete="'+ac+'" placeholder="'+ph+'" aria-label="'+ph+'"><button type="submit" aria-label="Enviar">'+ISEND+'</button></form>';
      var f=opts.firstChild,i=f.firstChild;
      f.addEventListener('submit',function(e){e.preventDefault();var v=i.value.trim();
        if(!v&&req){f.classList.remove('no');void f.offsetWidth;f.classList.add('no');i.focus();return;}
        C.pick([v||'Prefiero no decirlo',function(){cb(v);}]);});
      if(window.matchMedia('(hover:hover)').matches)i.focus({preventScroll:true});});}
    function vn(){ask('<p><strong>¿Cómo te llamas?</strong> Y tu estudio, si quieres.</p>','Tu nombre y tu estudio','name',true,function(v){D.n=v;vc();});}
    function vc(){ask('<p><strong>¿En qué ciudad estás?</strong></p>','Ciudad','address-level2',false,function(v){D.c=v;fin();});}
    function fin(){var m=mensaje(D),pv=document.createElement('div');pv.className='sct-pv';pv.innerHTML='<small>Tu mensaje</small>';pv.appendChild(document.createTextNode(m));
      formSet(D);
      var w=waBtn('Enviar por WhatsApp',m),e=a('Prefiero enviarlo por email',mailUrl(m,D.n)),ok=function(){C.later(function(){node(['<p>¡Gracias! Te contesto yo en cuanto lo vea.</p>'],null,[inicio]);},700);};
      w.addEventListener('click',ok);e.addEventListener('click',ok);
      C.say(['<p>Listo. Este es tu mensaje:</p>'],null,function(){log.appendChild(pv);log.appendChild(C.acts([w,e]));C.scroll();C.chips([['Cambiar algo',val],inicio]);});}
    function start(){started=true;C.say(['<p>¡Hola! Soy Jorge, de Silence Club.</p>'],null,function(){menu();});}
    /* Abrir y cerrar */
    function open(el,quiet){if(!box.hidden)return;opener=el||fab;box.hidden=false;back.hidden=false;root.classList.add('sct-on');
      fab.setAttribute('aria-expanded','true');fab.setAttribute('aria-label','Cerrar el chat');tip.classList.remove('on');
      if(!started&&!quiet)start();box.focus({preventScroll:true});C.scroll();}
    function close(keep){if(box.hidden)return;box.hidden=true;back.hidden=true;root.classList.remove('sct-on');
      fab.setAttribute('aria-expanded','false');fab.setAttribute('aria-label','Abrir el chat');
      if(!keep&&opener&&opener.getClientRects().length)opener.focus({preventScroll:true});}
    fab.addEventListener('click',function(){box.hidden?open(fab):close();});
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-chat-open],[data-chat-q]');if(!b)return;e.preventDefault();
      if(!b.hasAttribute('data-chat-q')){open(b);return;}
      var i=+b.getAttribute('data-chat-q');open(b,true);if(!started){started=true;hola();}C.pick([FAQ[i][0],function(){faq(i);}]);});
    box.querySelector('.sct-x').addEventListener('click',function(){close();});
    back.addEventListener('click',function(){close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)close();});
    box.addEventListener('click',function(e){var l=e.target.closest('a');if(l&&(l.getAttribute('href')||'').charAt(0)==='#')close(true);});
    setTimeout(function(){fab.classList.add('in');},reduce?0:900);
    /* Al llegar a las dudas: el botón del chat (el flotante o el del dock) se mueve y suena; en escritorio, además, un globo */
    var ask0=document.querySelector('.ask-l'),dk=document.querySelector('.dk-chat'),calls=0,ctm=0;
    function call(){if(!box.hidden||calls>1)return;calls++;[fab,dk].forEach(function(el){if(!el)return;el.classList.remove('call');void el.offsetWidth;el.classList.add('call');});
      if(!window.matchMedia('(max-width:900px)').matches)tip.classList.add('on');
      clearTimeout(ctm);ctm=setTimeout(function(){[fab,dk].forEach(function(el){if(el)el.classList.remove('call');});tip.classList.remove('on');},4800);}
    if(ask0&&IO&&!reduce){document.body.appendChild(tip);var was=false;whileSeen(ask0,function(v){if(v&&!was)call();was=v;},{threshold:.6});}
  })();

  /* Móvil: el dock (chat y valoración) aparece tras el hero y se aparta cuando ya estás en la ficha de la valoración o en su formulario */
  (function(){
    var dk=document.querySelector('.dock'),acts=document.querySelector('.hero .actions'),fc=document.querySelector('.fv'),ct=document.getElementById('contacto'),t=false;
    if(!dk)return;
    function upd(){t=false;var a=acts.getBoundingClientRect().bottom<0,h=innerHeight,r1=fc.getBoundingClientRect(),r2=ct.getBoundingClientRect(),
      near=(r1.top<h*.8&&r1.bottom>h*.25)||(r2.top<h*.75);dk.classList.toggle('on',a&&!near);}
    window.addEventListener('scroll',function(){if(!t){t=true;requestAnimationFrame(upd);}},{passive:true});window.addEventListener('resize',upd);upd();
  })();
})();
