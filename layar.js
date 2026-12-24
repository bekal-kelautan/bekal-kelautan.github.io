// Tampilan layar penuh di panduan ALAPAN: gambar yang bisa diperbesar dan model 3D yang bisa diputar.
{
const L=$("#layar"),F=$("#l-foto"),X=$("#l-isi"),C=$("#l-model");let mode="",M=null,air=true;
const muat=s=>new Promise((y,n)=>{const t=document.createElement("script");t.src=s;t.onload=y;t.onerror=()=>n(Error(s));document.head.append(t)});
const pesan=(t,lama)=>{const p=$("#l-pesan");p.textContent=t;p.hidden=!t;clearTimeout(pesan.t);if(lama)pesan.t=setTimeout(()=>p.hidden=true,lama)};
// ---------- gambar: s = pembesaran, x dan y = geseran
let s=1,x=0,y=0;const J=new Map();let gerak=0,jarak=0,tengah=null;
function pas(){const w=F.clientWidth,h=F.clientHeight,l=X.offsetWidth*s,t=X.offsetHeight*s,b=(v,d,k)=>d<=k?(k-d)/2:Math.min(0,Math.max(k-d,v));x=b(x,l,w);y=b(y,t,h);X.style.transform=`translate(${x}px,${y}px) scale(${s})`}
function zumFoto(f,px=F.clientWidth/2,py=F.clientHeight/2){const b=Math.max(1,Math.min(6,s*f)),k=b/s;x=px-(px-x)*k;y=py-(py-y)*k;s=b;pas()}
const letak=e=>{const r=F.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
F.onpointerdown=e=>{F.setPointerCapture(e.pointerId);if(!J.size)gerak=0;J.set(e.pointerId,letak(e));jarak=0;if(J.size>1)gerak=99};
F.onpointermove=e=>{const a=J.get(e.pointerId);if(!a)return;const b=letak(e);J.set(e.pointerId,b);gerak+=Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(J.size===1){if(gerak<5)return;x+=b[0]-a[0];y+=b[1]-a[1];pas()}
 else{const[p,q]=[...J.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(jarak){x+=m[0]-tengah[0];y+=m[1]-tengah[1];zumFoto(d/jarak,...m)}jarak=d;tengah=m}};
F.onpointerup=e=>{const a=J.get(e.pointerId);J.delete(e.pointerId);jarak=0;if(a&&!J.size&&gerak<5){const k=bagianDi(X.getBoundingClientRect(),e);if(k)pilih(k)}};
F.onpointercancel=e=>{J.delete(e.pointerId);jarak=0};
F.addEventListener("wheel",e=>{e.preventDefault();zumFoto(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.0035),...letak(e))},{passive:false});
F.onkeydown=e=>{const a={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(a){e.preventDefault();x+=a[0];y+=a[1];pas()}else if(e.key==="+"||e.key==="=")zumFoto(1.4);else if(e.key==="-")zumFoto(1/1.4)};
new ResizeObserver(()=>pas()).observe(F);
$(".bidang").addEventListener("pointerdown",()=>{if(mode==="foto"||M)pesan("")},true);
// ---------- sorotan sama di halaman, gambar, dan model
window.saatSorot=k=>{$("#l-info").textContent=k?BAGIAN[k][1]:"Pilih satu bagian, atau klik langsung di gambar.";if(k)$("#l-sorot").src=`gambar/sorot-${k}.webp`;else $("#l-sorot").removeAttribute("src");if(M)M.sorot(k)};
saatSorot(kini);
// ---------- buka, ganti mode, tutup
async function buka(m){
 if(!L.open){L.showModal();document.documentElement.style.overflow="hidden";try{history.pushState({layar:1},"")}catch(e){}}
 mode=m;L.dataset.mode=m;document.querySelectorAll(".mode button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.buka===m));
 if(m==="foto"){const g=$("#l-gambar");if(!g.src){g.src="gambar/penampang.jpg";const b=new Image();b.onload=()=>g.src=b.src;b.src="gambar/penampang-besar.jpg"}s=1;pas();pesan("Cubit atau gulir untuk memperbesar, seret untuk menggeser",4000);F.focus({preventScroll:true});return}
 if(!M){pesan("Menyiapkan model 3D…");await new Promise(r=>setTimeout(r,40));
  try{if(typeof buatModel==="undefined")await Promise.all([muat("gambar/model-anjungan.js"),muat("model-3d.js")]);M=buatModel(C,{pilih,hilang(){pesan("Model 3D terhenti. Muat ulang halaman untuk membukanya lagi.")}})}catch(e){console.error(e)}
  if(!M){pesan("Browser ini belum bisa menampilkan model 3D. Pakai mode Gambar, atau coba Chrome terbaru.");return}M.sorot(kini)}
 M.ukur();pesan(matchMedia("(pointer:coarse)").matches?"Seret untuk memutar, cubit untuk memperbesar, dua jari untuk menggeser":"Seret untuk memutar, gulir untuk memperbesar, klik kanan sambil seret untuk menggeser",6000);if(mode==="model")C.focus({preventScroll:true})}
document.querySelectorAll("[data-buka]").forEach(b=>b.onclick=()=>buka(b.dataset.buka));
$("#tutup").onclick=()=>L.close();
L.onclose=()=>{document.documentElement.style.overflow="";if(history.state&&history.state.layar)history.back()};
addEventListener("popstate",()=>{if(L.open)L.close()});
$("#z-tambah").onclick=()=>mode==="model"?M&&M.perbesar(1.35):zumFoto(1.5);$("#z-kurang").onclick=()=>mode==="model"?M&&M.perbesar(1/1.35):zumFoto(1/1.5);
$("#z-awal").onclick=()=>{if(mode==="model")M&&M.awal();else{s=1;x=y=0;pas()}};
$("#z-air").onclick=()=>{air=!air;$("#z-air").setAttribute("aria-pressed",air);if(M)M.air(air)};
window.modelUji=()=>M;
}
