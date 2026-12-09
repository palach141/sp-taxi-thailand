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
// soft reveal
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  d.documentElement.classList.add('js-rv');
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -10% 0px'});
  d.querySelectorAll('.rv').forEach(function(s){io.observe(s)});
}
})();
