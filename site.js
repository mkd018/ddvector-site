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
// Geri tuşuyla dönülen (önbellekten gelen) sayfalarda ve başka sekmede sepet değişince sayacı güncelle
window.addEventListener('pageshow',()=>Cart.ui());
window.addEventListener('storage',e=>{if(e.key==='ddcart')Cart.ui()});

/* ---------- oturum: e-posta kodu veya Google ile giriş ---------- */
const Oturum={
  get(){try{return JSON.parse(localStorage.getItem('ddo')||'null')}catch(e){return null}},
  set(o){try{localStorage.setItem('ddo',JSON.stringify(o))}catch(e){}},
  sil(){try{localStorage.removeItem('ddo')}catch(e){}}
};
async function sunucu(o){
  const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)});
  const j=await r.json();if(!j.ok)throw new Error(j.hata||'Hata');return j;
}
let _site=null;
async function siteAyar(){
  if(_site)return _site;
  try{const r=await fetch(API_URL+'?action=site');const j=await r.json();_site=j.ok?j:{}}catch(e){_site={}}
  return _site;
}
function gsiYukle(){
  return new Promise((ok,hata)=>{if(window.google&&google.accounts&&google.accounts.id)return ok();
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=ok;s.onerror=()=>hata(new Error('Google yüklenemedi'));document.head.appendChild(s)});
}
// Google ayarlıysa düğmeyi çizer ve true döner; değilse false
async function googleDugme(kap,gir){
  const a=await siteAyar();if(!a.googleClientId)return false;
  try{await gsiYukle()}catch(e){return false}
  google.accounts.id.initialize({client_id:a.googleClientId,callback:async r=>{
    try{const j=await sunucu({islem:'googleGiris',credential:r.credential});Oturum.set({t:j.oturum,e:j.eposta,a:j.ad});gir(j)}catch(x){toast(x.message)}}});
  google.accounts.id.renderButton(kap,{theme:'outline',size:'large',text:'continue_with',locale:'tr',width:280});
  return true;
}
// Giriş kutusu: Google (varsa) + e-postaya 6 haneli kod
function girisKutusu(kap,gir,baslik){
  kap.innerHTML='<div class="box f" style="max-width:520px"><h3>'+esc(baslik||'Giriş yap')+'</h3><p class="mt" style="margin:6px 0 0;font-size:14px">Sipariş numarası gerekmez. Siparişlerin e-posta adresine göre bulunur.</p>'+
   '<div id="gdb" style="margin:14px 0 4px"></div><div id="gv" class="mt" style="font-size:13px;margin:8px 0 0;display:none">veya e-postanla devam et</div>'+
   '<div id="gk1"><label>E-posta</label><input id="gep" type="email" autocomplete="email" placeholder="ornek@gmail.com"><button type="button" class="btn" style="margin-top:12px" id="gkb">Kod gönder</button></div>'+
   '<div id="gk2" style="display:none"><p class="mt" style="margin:12px 0 0;font-size:14px">Bu e-postayla verilmiş bir sipariş varsa 6 haneli kod gönderdik. Gelmezse spam klasörüne de bak.</p><label>Kod</label><input id="gkod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="123456"><button type="button" class="btn" style="margin-top:12px" id="gok">Giriş yap</button> <button type="button" class="chip" id="gger">Başka e-posta</button></div>'+
   '<div class="err" id="ger"></div></div>';
  const hata=m=>{$('#ger').textContent=m||''};
  googleDugme($('#gdb'),gir).then(v=>{if(v)$('#gv').style.display='block'});
  $('#gkb').onclick=async()=>{hata();const e=$('#gep').value.trim();if(!e){hata('E-posta yaz');return}
    $('#gkb').disabled=true;try{await sunucu({islem:'kodIste',eposta:e});$('#gk1').style.display='none';$('#gk2').style.display='block';$('#gkod').focus()}catch(x){hata(x.message)}$('#gkb').disabled=false};
  $('#gok').onclick=async()=>{hata();$('#gok').disabled=true;
    try{const j=await sunucu({islem:'kodDogrula',eposta:$('#gep').value.trim(),kod:$('#gkod').value});Oturum.set({t:j.oturum,e:j.eposta,a:j.ad});gir(j)}catch(x){hata(x.message)}$('#gok').disabled=false};
  $('#gger').onclick=()=>{hata();$('#gk2').style.display='none';$('#gk1').style.display='block'};
}
