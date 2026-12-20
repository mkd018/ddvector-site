const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TL=n=>Number(n||0).toLocaleString('tr-TR',{maximumFractionDigits:2})+' ₺';
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2400)}

/* sepet */
const Cart={
  get(){try{return JSON.parse(localStorage.getItem('ddcart')||'[]')}catch(e){return[]}},
  set(c){try{localStorage.setItem('ddcart',JSON.stringify(c))}catch(e){}this.ui()},
  add(id,n){const c=this.get(),x=c.find(i=>i.id===id);x?x.adet=Math.min(99,x.adet+n):c.push({id,adet:n});this.set(c)},
  addOzel(o){const c=this.get();c.push(Object.assign({ozel:1,adet:1},o));this.set(c)},
  say(){return this.get().reduce((a,i)=>a+i.adet,0)},
  ui(){const e=$('#cc');if(e)e.textContent=this.say()}
};

/* ürünler (60 sn önbellek) */
async function urunler(){
  try{const k=JSON.parse(sessionStorage.getItem('ddu')||'null');if(k&&Date.now()-k.t<6e4)return k.d}catch(e){}
  const r=await fetch(API_URL+'?action=urunler');const j=await r.json();
  if(!j.ok)throw new Error(j.hata||'Ürünler alınamadı');
  try{sessionStorage.setItem('ddu',JSON.stringify({t:Date.now(),d:j.urunler}))}catch(e){}
  return j.urunler;
}
/* özel üretim fiyatları (adet kademeleri) */
async function fiyatlar(){
  try{const k=JSON.parse(sessionStorage.getItem('ddf')||'null');if(k&&Date.now()-k.t<6e4)return k.d}catch(e){}
  try{const r=await fetch(API_URL+'?action=fiyatlar');const j=await r.json();if(!j.ok)return {};
    try{sessionStorage.setItem('ddf',JSON.stringify({t:Date.now(),d:j.fiyatlar}))}catch(e){}return j.fiyatlar}catch(e){return {}}
}
function birimFiyat(metin,adet){
  let s=null;String(metin||'').split(',').forEach(p=>{const a=p.split(':'),m=parseInt(a[0],10),f=Number(String(a[1]||'').replace(',','.'));if(m>=1&&f>=0&&m<=adet&&(!s||m>s.m))s={m,f}});
  return s?s.f:null;
}
function kart(u){
  const im=u.gorseller[0]?`style="background-image:url('${esc(u.gorseller[0])}')"`:'';
  return `<a class="pc" href="urun.html?id=${encodeURIComponent(u.id)}"><div class="im" ${im}>${u.gorseller[0]?'':'<img src="mark.png" alt="">'}</div>
  <div class="bd"><span class="pill">${esc(u.kategori||u.tur)} · ${esc(u.tur)}</span><h3>${esc(u.ad)}</h3><span class="mt">${esc(u.kisa)}</span>
  <span class="price">${u.stok===0?'Tükendi':TL(u.fiyat)}</span></div></a>`;
}

/* ortak iskelet */
const NAV=[['urunler.html?tur=fiziksel','Fiziksel ürünler'],['urunler.html?tur=stl','STL dosyalar'],['araclar.html','Ücretsiz araçlar'],['teklif.html','Baskı teklifi'],['siparis.html','Sipariş takibi'],['hakkinda.html','Hakkında']];
function aktif(h){const c=(location.pathname.split('/').pop()||'index.html');return h===c+location.search||(h.indexOf('?')<0&&h===document.body.dataset.p)}
function iskelet(){
  const pg=document.body.dataset.p;
  $('#hdr').innerHTML=`<header class="hd"><div class="w hd-in"><a class="brand" href="index.html"><img src="mark.png" alt=""><span>DDVector</span></a>
  <nav id="nv">${NAV.map(n=>`<a href="${n[0]}" class="${aktif(n[0])?'on':''}">${n[1]}</a>`).join('')}</nav>
  <a class="cart" href="sepet.html">Sepet <b id="cc">0</b></a><button class="mb" id="mb" aria-label="Menü">☰</button></div></header>`;
  $('#mb').onclick=()=>$('#nv').classList.toggle('open');
  $('#ftr').innerHTML=`<footer class="ft"><div class="w"><div class="cols"><div><h4>DDVector</h4>Tersine mühendislikle tasarlanan milli maketler, 3D baskı ürünleri ve ücretsiz tasarım araçları.</div>
  <div><h4>Sayfalar</h4>${NAV.map(n=>`<a href="${n[0]}">${n[1]}</a>`).join('')}<a href="sepet.html">Sepet</a></div>
  <div><h4>İletişim</h4><a href="hakkinda.html#iletisim">Hakkında ve iletişim</a><a href="${esc(INSTAGRAM)}" target="_blank" rel="noopener">Instagram</a><span>Sipariş ve sorular için Instagram'dan yazabilirsin.</span></div></div>
  <div class="copy">© ${new Date().getFullYear()} DDVector</div></div></footer><div id="toast"></div>`;
  Cart.ui();
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
  // ziyaret sayacı
  try{let v=localStorage.getItem('ddv');if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('ddv',v)}
    const s=(location.pathname.split('/').pop()||'index.html')+(location.search||'');
    fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({islem:'ziyaret',sayfa:s,ziyaretci:v}),keepalive:true}).catch(()=>{})}catch(e){}
}
document.addEventListener('DOMContentLoaded',iskelet);
