(function(){
var d=document,P=window.P,byId=function(i){return d.getElementById(i)};
// sticky mobile booking bar after first screen
var dock=d.querySelector('.dock');
var onScroll=function(){dock.classList.toggle('show',scrollY>innerHeight*.6)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
// map
var pins=d.querySelectorAll('.pin'),btns=d.querySelectorAll('.plist button'),routes=d.querySelectorAll('.routes path');
function pick(id){
  var p=P.places.filter(function(x){return x.id===id})[0];if(!p)return;
  byId('pn').textContent=p.n;byId('pd').textContent=p.d;
  byId('ph').textContent=+p.h>0?P.hours.replace('{h}',p.h):'';
  var L=P.waText.split('\n');L[1]+='Bangkok';L[2]+=p.n;byId('pa').href=P.wa+encodeURIComponent(L.join('\n'));
  pins.forEach(function(e){e.classList.toggle('on',e.dataset.id===id)});
  btns.forEach(function(e){e.setAttribute('aria-pressed',e.dataset.id===id)});
  routes.forEach(function(e){e.classList.toggle('on',e.dataset.r===id)});
}
pins.forEach(function(e){
  e.addEventListener('click',function(){pick(e.dataset.id)});
  e.addEventListener('keydown',function(k){if(k.key==='Enter'||k.key===' '){k.preventDefault();pick(e.dataset.id)}});
});
btns.forEach(function(e){e.addEventListener('click',function(){pick(e.dataset.id)})});
pick('pattaya');
})();
