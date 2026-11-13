/* Lynx Produkcija — glavna skripta: video galerija, hover efekti kartica, glatko skrolovanje. */
(function(){
"use strict";
var VIDEOS=(window.LYNX_VIDEOS||[]).map(function(v){return{title:v.title||"Bez naziva",src:v.src,ratio:v.ratio}});
var grid=document.getElementById("grid"),gridv=document.getElementById("gridv"),hero=document.getElementById("hero");
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function mkVid(x){var m=el("video");m.src=x.src;m.controls=true;m.preload="metadata";m.playsInline=true;
  if(!x.ratio)m.addEventListener("loadedmetadata",function(){x.ratio=m.videoHeight>m.videoWidth?"9:16":"16:9";if(x.ratio==="9:16")render()},{once:true});return m}
function render(){
  grid.innerHTML="";gridv.innerHTML="";hero.innerHTML="";
  var v=VIDEOS,hv=v.filter(function(x){return x.ratio!=="9:16"}),vv=v.filter(function(x){return x.ratio==="9:16"}),lead=hv[0]||vv[0];
  if(lead){var f=mkVid(lead);if(lead.ratio==="9:16")f.style.objectFit="contain";hero.appendChild(f)}
  else{
    var e=el("div","empty"),w=el("div");
    var im=el("img");im.src=document.querySelector(".brand img").src;im.alt="";w.appendChild(im);w.appendChild(el("div",null,"Ovde stiže najnoviji rad"));
    e.appendChild(w);hero.appendChild(e);
  }
  if(!v.length){grid.appendChild(el("div","none","Još nema dodatih videa."));grid.style.display="block"}else grid.style.display=hv.length?"":"none";
  gridv.style.display=vv.length?"":"none";
  function card(x,box){var c=el("div","vid"+(x.ratio==="9:16"?" v":""));c.appendChild(mkVid(x));c.appendChild(el("h3",null,x.title));box.appendChild(c)}
  hv.forEach(function(x){card(x,grid)});vv.forEach(function(x){card(x,gridv)});
}
document.querySelectorAll(".svc").forEach(function(c){
  var raf=0,ev;
  function upd(){raf=0;var r=c.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;
    c.style.setProperty("--mx",x+"px");c.style.setProperty("--my",y+"px");
    if(ev.pointerType==="mouse"){c.style.setProperty("--ry",((x/r.width-.5)*7).toFixed(2)+"deg");c.style.setProperty("--rx",(-(y/r.height-.5)*7).toFixed(2)+"deg")}}
  function mv(e){ev=e;if(!raf)raf=requestAnimationFrame(upd)}
  function out(){c.classList.remove("on","lift");c.style.removeProperty("--rx");c.style.removeProperty("--ry")}
  c.addEventListener("pointerenter",function(e){c.classList.add("on");if(e.pointerType==="mouse")c.classList.add("lift");mv(e)});
  c.addEventListener("pointermove",mv);c.addEventListener("pointerleave",out);c.addEventListener("pointercancel",out);
});
document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener("click",function(e){var id=a.getAttribute("href").slice(1),t=id==="top"?document.body:document.getElementById(id);if(!t)return;e.preventDefault();var r=id==="top"?0:t.getBoundingClientRect().top+scrollY-(document.querySelector("nav").offsetHeight||0)+(id==="kontakt"||id==="radovi"||id==="usluge"?40:0);scrollTo({top:Math.max(0,r),behavior:"smooth"})})});
render();
})();
