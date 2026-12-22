(function(){
var d=document,P=window.P,byId=function(i){return d.getElementById(i)};
// sticky mobile booking bar after the first screen
var dock=d.querySelector('.dock');
if(dock){var onScroll=function(){dock.classList.toggle('show',scrollY>innerHeight*.6)};addEventListener('scroll',onScroll,{passive:true});onScroll()}
// map (home page only)
if(P.places&&byId('pn')){
  var pins=d.querySelectorAll('.pin'),btns=d.querySelectorAll('.plist button'),routes=d.querySelectorAll('.routes path');
  var pick=function(id){
    var p=P.places.filter(function(x){return x.id===id})[0];if(!p)return;
    byId('pn').textContent=p.n;byId('pd').textContent=p.d;
    byId('ph').textContent=+p.h>0?P.hours.replace('{h}',p.h):'';
    var L=P.waText.split('\n');L[1]+='Bangkok';L[2]+=p.n;byId('pa').href=P.wa+encodeURIComponent(L.join('\n'));
    pins.forEach(function(e){e.classList.toggle('on',e.dataset.id===id)});
    btns.forEach(function(e){e.setAttribute('aria-pressed',e.dataset.id===id)});
    routes.forEach(function(e){e.classList.toggle('on',e.dataset.r===id)});
  };
  pins.forEach(function(e){
    e.addEventListener('keydown',function(k){if(k.key==='Enter'||k.key===' '){k.preventDefault();pick(e.dataset.id)}});
  });
  btns.forEach(function(e){e.addEventListener('click',function(){pick(e.dataset.id)})});
  // tap anywhere on the map → nearest point (crowded pins around Bangkok stay easy to hit)
  var svg=d.querySelector('.map__svg');
  svg.addEventListener('click',function(ev){
    var m=svg.getScreenCTM();if(!m)return;var pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;pt=pt.matrixTransform(m.inverse());
    var best=null,bd=1e9;P.places.forEach(function(p){var q=Math.hypot(p.x-pt.x,p.y-pt.y);if(q<bd){bd=q;best=p}});
    if(best&&bd<70)pick(best.id);
  });
  pick('pattaya');
}
// booking form → WhatsApp message
var f=byId('bf'),F=P.f;
if(f){
  var t=new Date(Date.now()+864e5);f.date.value=t.toISOString().slice(0,10);f.date.min=new Date().toISOString().slice(0,10);f.time.value='10:00';
  f.addEventListener('submit',function(e){e.preventDefault();
    var o=function(s){return s.options[s.selectedIndex].text};
    var m=[F.msgHead,'',F.from+': '+o(f.from),F.to+': '+o(f.to),F.date+': '+f.date.value+' '+f.time.value,F.car+': '+o(f.car),F.pax+': '+f.pax.value+' · '+F.bags+': '+f.bags.value];
    if(f.note.value.trim())m.push(F.note+': '+f.note.value.trim());
    window.open(P.wa+encodeURIComponent(m.join('\n')),'_blank','noopener');
  });
}
// photo gallery lightbox
var gal=d.querySelector('.gal');
if(gal){
  var links=[].slice.call(gal.querySelectorAll('a')),cur=0,lb=null,im,cn;
  var show=function(i){cur=(i+links.length)%links.length;im.src=links[cur].href;im.alt=links[cur].firstChild.alt;cn.textContent=(cur+1)+' / '+links.length};
  var close=function(){if(lb){lb.remove();lb=null;d.removeEventListener('keydown',key);d.body.style.overflow=''}};
  var key=function(e){if(e.key==='Escape')close();if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)};
  var open=function(i){
    lb=d.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
    lb.innerHTML='<img alt=""><button class="lb__x" aria-label="'+gal.dataset.close+'">×</button><button class="lb__p" aria-label="'+gal.dataset.prev+'">‹</button><button class="lb__n" aria-label="'+gal.dataset.next+'">›</button><span class="lb__c"></span>';
    im=lb.querySelector('img');cn=lb.querySelector('.lb__c');
    lb.addEventListener('click',function(e){var c=e.target.className;if(c==='lb__p')show(cur-1);else if(c==='lb__n'||e.target===im)show(cur+1);else close()});
    var x0=null;lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));x0=null});
    d.body.appendChild(lb);d.body.style.overflow='hidden';d.addEventListener('keydown',key);show(i);lb.querySelector('.lb__x').focus();
  };
  links.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();open(i)})});
}
// long guides: contents open on wide screens, "back to contents" button after scrolling
var toc=d.querySelector('.toc details'),up=d.querySelector('.totop');
if(toc){
  if(innerWidth>=900)toc.open=true;
  var nav=d.querySelector('.toc');
  var on=function(){up.classList.toggle('show',nav.getBoundingClientRect().bottom<-300)};
  addEventListener('scroll',on,{passive:true});on();
  up.addEventListener('click',function(){toc.open=true});
}
// Trustpilot reviews widget: official script, loaded only when the box is near the viewport
var tpw=d.querySelector('.trustpilot-widget');
if(tpw){
  var tpLoad=function(){
    if(d.getElementById('tp-boot'))return;
    var s=d.createElement('script');s.id='tp-boot';s.async=true;
    s.src='https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
    d.head.appendChild(s);
  };
  if('IntersectionObserver' in window){
    var tpo=new IntersectionObserver(function(es){if(es[0].isIntersecting){tpo.disconnect();tpLoad()}},{rootMargin:'500px 0px'});
    tpo.observe(tpw);
  }else tpLoad();
}
// share bars
d.querySelectorAll('.share').forEach(function(bar){
  var url=bar.dataset.url,copy=bar.querySelector('.share__copy'),nat=bar.querySelector('.share__native'),label=copy.textContent;
  copy.addEventListener('click',function(){
    var done=function(){copy.textContent=copy.dataset.done;setTimeout(function(){copy.textContent=label},2000)};
    var old=function(){var t=d.createElement('textarea');t.value=url;t.style.position='fixed';t.style.opacity='0';d.body.appendChild(t);t.select();var ok=false;try{ok=d.execCommand('copy')}catch(e){}t.remove();if(ok)done()};
    if(navigator.clipboard){navigator.clipboard.writeText(url).then(done,old)}else{old()}
  });
  if(navigator.share){nat.hidden=false;nat.addEventListener('click',function(){navigator.share({title:bar.dataset.title,url:url}).catch(function(){})})}
});
// soft reveal
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  d.documentElement.classList.add('js-rv');
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -10% 0px'});
  d.querySelectorAll('.rv').forEach(function(s){io.observe(s)});
}
})();
