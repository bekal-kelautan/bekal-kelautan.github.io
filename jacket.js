// Menyusun jacket empat kaki dari beberapa angka, memberi beban, lalu mengecek tiap member. Memakai mesin-struktur.js.
// Semua panjang dalam m kecuali yang diberi keterangan. Sumbu x dan y mendatar, z ke atas, z = 0 di muka air.
(function(akar){
const E=akar.MESIN,RHO=1.025,RAD=Math.PI/180;
const AWAL={d:40,n:3,puncak:5,bx:14,by:14,batter:8,pola:"X",deck:15,berat:20000,angin:35,luas:300,H:11,T:10.5,ua:1.2,ub:.5,Dk:90,tk:2,Db:32,tb:.95,Dh:30,th:.95,Fy:248,cd:1.05,cm:1.2,mg:5,isi:1,badai:1};
const BATAS={d:[10,120],n:[2,7],puncak:[2,10],bx:[6,30],by:[6,30],batter:[5,30],deck:[6,35],berat:[0,60000],angin:[0,70],luas:[0,1500],H:[.5,25],T:[4,18],ua:[0,3],ub:[0,2],Dk:[40,300],tk:[.8,10],Db:[15,150],tb:[.5,6],Dh:[15,150],th:[.5,6],Fy:[200,460],cd:[.4,1.5],cm:[1,2.2],mg:[0,20]};
const K={kaki:[1,"Kaki jacket"],bracing:[.8,"Bracing"],bracingX:[.9,"Bracing"],mendatar:[.7,"Rangka horizontal"],kolom:[1.2,"Kolom deck"]};
function periksa(p){for(const k in BATAS){const[a,b]=BATAS[k];if(!(p[k]>=a&&p[k]<=b))throw Error(`Isi ${k} di antara ${a} dan ${b}.`)}
 for(const[D,t,n]of[["Dk","tk","kaki"],["Db","tb","bracing"],["Dh","th","rangka horizontal"]]){if(p[D]/p[t]<10)throw Error(`Pipa ${n} terlalu tebal: diameter dibagi tebal harus minimal 10.`);if(p[D]/p[t]>120)throw Error(`Pipa ${n} terlalu tipis: diameter dibagi tebal maksimal 120.`)}
 if(p.deck<p.puncak+1)throw Error("Elevasi deck harus lebih tinggi dari puncak jacket.")}
// susun titik dan batang
function susun(p){const T=[],B=[],n=Math.round(p.n),z0=-p.d,z1=p.puncak,tit=(x,y,z,o)=>(T.push({p:[x,y,z],...o}),T.length-1);
 const sk=E.pipa(p.Dk/100,p.tk/100),sb=E.pipa(p.Db/100,p.tb/100),sh=E.pipa(p.Dh/100,p.th/100),sd=E.pipa(1,.05),T4=[[-1,-1],[1,-1],[1,1],[-1,1]];
 const seb=z=>(z1-z)/p.batter,pos=(i,z)=>[T4[i][0]*(p.bx/2+seb(z)),T4[i][1]*(p.by/2+seb(z)),z];
 const jepit=-p.d-5*p.Dk/100,jp=[0,1,2,3].map(i=>tit(...pos(i,jepit),{jepit:[1,1,1,1,1,1]})),lv=[];
 const bat=(a,b,s,j,x)=>{B.push({a,b,s,j,...x})};
 for(let q=0;q<=n;q++){const z=z0+(z1-z0)*q/n;lv.push([0,1,2,3].map(i=>tit(...pos(i,z))))}
 for(let i=0;i<4;i++)bat(jp[i],lv[0][i],sk,"tanah",{nama:"Kaki di bawah dasar laut"});
 for(let q=0;q<=n;q++){const L=lv[q],tengah=[];
  for(let i=0;i<4;i++){const a=L[i],b=L[(i+1)%4],A=T[a].p,Bp=T[b].p,Lp=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]);if(p.pola==="K"&&q>0){const m=tit((A[0]+Bp[0])/2,(A[1]+Bp[1])/2,A[2]);tengah.push(m);bat(a,m,sh,"mendatar",{Lt:Lp});bat(m,b,sh,"mendatar",{Lt:Lp})}else bat(a,b,sh,"mendatar",{Lt:Lp})}
  const c=tit(0,0,T[L[0]].p[2]);for(let i=0;i<4;i++)bat(L[i],c,sh,"mendatar",{});
  if(q<n)for(let i=0;i<4;i++)bat(L[i],lv[q+1][i],sk,"kaki",{});
  L.tengah=tengah}
 for(let q=0;q<n;q++)for(let i=0;i<4;i++){const j=(i+1)%4,a=lv[q][i],b=lv[q][j],c=lv[q+1][j],d=lv[q+1][i];
  if(p.pola==="X"){const w=(u,v)=>Math.hypot(...T[u].p.map((x,k)=>x-T[v].p[k])),r=w(a,b)/(w(a,b)+w(c,d)),m=tit(...T[a].p.map((x,k)=>x+(T[c].p[k]-x)*r));for(const u of[a,b,c,d])bat(u,m,sb,"bracingX",{})}
  else if(p.pola==="K"){const m=lv[q+1].tengah[i];bat(a,m,sb,"bracing",{});bat(b,m,sb,"bracing",{})}
  else (q+i)%2?bat(a,c,sb,"bracing",{}):bat(b,d,sb,"bracing",{})}
 const dk=[0,1,2,3].map(i=>{const P=T[lv[n][i]].p;return tit(P[0],P[1],p.deck)});for(let i=0;i<4;i++){bat(lv[n][i],dk[i],sk,"kolom",{});bat(dk[i],dk[(i+1)%4],sd,"deck",{nama:"Balok deck (disederhanakan)"})}bat(dk[0],dk[2],sd,"deck",{nama:"Balok deck (disederhanakan)"});bat(dk[1],dk[3],sd,"deck",{nama:"Balok deck (disederhanakan)"});
 // urutkan titik menurut elevasi
 const ur=T.map((_,i)=>i).sort((x,y)=>T[x].p[2]-T[y].p[2]),bl=[];ur.forEach((o,i)=>bl[o]=i);for(const m of B){m.a=bl[m.a];m.b=bl[m.b]}
 return{titik:ur.map(o=>T[o]),batang:B,deck:dk.map(i=>bl[i]),jp:jp.map(i=>bl[i]),dasar:lv[0].map(i=>bl[i]),p}}
let simpan={};
function hitung(p){periksa(p);const R=susun(p);E.faktor(R);const mg=p.mg/100,terendam=z=>z<0&&z>=-p.d;
 const W=m=>{const s=m.s;if(m.j==="deck")return()=>null;return(_,i,P)=>{let w=s.A*E.RHOB*E.G;if(terendam(P[2])){const kosong=!(m.j==="kaki"&&p.isi);w-=RHO*E.G*(kosong?Math.PI*s.D*s.D/4:s.A);w+=(1.4-RHO)*E.G*Math.PI*((s.D+2*mg)**2-s.D**2)/4}return m.j==="tanah"?null:[0,0,-w]}};
 const wf=new Map(R.batang.map(m=>[m,W(m)])),mati=E.kumpul(R,(m,i,P)=>wf.get(m)(m,i,P));for(const i of R.deck)mati.f[i*6+2]-=p.berat/4;
 const kg=[p.H,p.T,p.d].join();if(simpan.k!==kg)simpan={k:kg,g:E.gelombang(p.H,p.T,p.d)};const g=simpan.g;
 const arus=z=>p.ub+(p.ua-p.ub)*Math.max(0,Math.min(1,(z+p.d)/p.d)),v=[],q=[0,0,0],laut=R.batang.filter(m=>m.j!=="tanah"&&m.j!=="deck"&&Math.min(R.titik[m.a].p[2],R.titik[m.b].p[2])<g.puncak);
 const Dh=m=>m.s.D+2*mg,kasus=[],Fa=.5*1.225e-3*p.angin**2*1.5*p.luas,berat0=mati.f;
 for(let a=0;a<8;a++){const th=a*45*RAD,L={g,arah:th,arus,fk:.9,blok:a%2?.85:.8},ca=Math.cos(th),sa=Math.sin(th);let bs=null;
  for(let f=-9;f<=4;f++){let V=0,M=0;const fs=f*10*RAD;for(const m of laut){const A=R.titik[m.a].p,n=6;for(let s=0;s<n;s++){const l=(s+.5)/n*m.L,P=[A[0]+m.R[0][0]*l,A[1]+m.R[0][1]*l,A[2]+m.R[0][2]*l];if(!E.air(L,P,fs,v))continue;E.morison(v,m.R[0],Dh(m),p.cd,p.cm,RHO,q);const F=(q[0]*ca+q[1]*sa)*m.L/n;V+=F;M+=F*(P[2]+p.d)}}if(!bs||V>bs.V)bs={V,M,fs}}
  const k=E.kumpul(R,(m,i,P)=>{const w=wf.get(m)(m,i,P);if(m.j==="tanah"||m.j==="deck"||!E.air(L,P,bs.fs,v))return w;E.morison(v,m.R[0],Dh(m),p.cd,p.cm,RHO,q);return[q[0]+w[0],q[1]+w[1],q[2]+w[2]]});
  let Vw=0,Mw=0;k.btg.forEach((b,i)=>{const m=R.batang[i],A=R.titik[m.a].p,h=m.L/E.NP;for(let s=0;s<E.NP;s++){const F=[0,1,2].map(c=>m.R[0][c]*b.p[s*3]+m.R[1][c]*b.p[s*3+1]+m.R[2][c]*b.p[s*3+2]),z=A[2]+m.R[0][2]*(s+.5)*h,fh=F[0]*ca+F[1]*sa;Vw+=fh;Mw+=fh*(z+p.d)}});
  for(const i of R.deck){k.f[i*6]+=Fa/4*ca;k.f[i*6+1]+=Fa/4*sa;k.f[i*6+2]-=p.berat/4}
  const x=E.selesai(R,k.f);let geser=0;for(const i of R.deck)geser=Math.max(geser,Math.hypot(x[i*6],x[i*6+1]));
  const kakiN=[];R.batang.forEach((m,i)=>{if(m.j==="tanah"){const f=E.gayaUjung(R,m,x,k.btg[i].o);kakiN.push(f[0])}});
  kasus.push({arah:a*45,fase:bs.fs,x,k,V:Vw+Fa,M:Mw+Fa*(p.deck+p.d),Vw,Fa,geser,tekan:Math.max(...kakiN),cabut:-Math.min(...kakiN)})}
 const fak=p.badai?4/3:1;R.batang.forEach((m,i)=>{if(m.j==="tanah"||m.j==="deck"){m.uc=null;m.nama??="";return}const[Kf,nm]=K[m.j];m.nama=nm;m.K=Kf;m.Lk=m.Lt||m.L;m.arah=[];m.uc=-1;
  kasus.forEach((c,a)=>{const D=E.gayaDalam(m,E.gayaUjung(R,m,c.x,c.k.btg[i].o),c.k.btg[i].p);let b=null;for(const g of D){const r=E.cekAPI(m.s,m.Lk,Kf,p.Fy,g,fak);if(!b||r.uc>b.r.uc)b={r,g,arah:c.arah}}m.arah.push(b.r.uc);if(b.r.uc>m.uc){m.uc=b.r.uc;m.kritis=b}})});
 const cek=R.batang.filter(m=>m.uc!==null).sort((a,b)=>b.uc-a.uc),baja=R.batang.reduce((s,m)=>s+(m.j==="deck"||m.j==="tanah"?0:m.s.A*m.L*E.RHOB),0),mx=k=>kasus.reduce((a,b)=>b[k]>a[k]?b:a);
 return{R,g,kasus,cek,baja,uc:cek[0].uc,lebih:cek.filter(m=>m.uc>1).length,V:mx("V"),M:mx("M"),geser:mx("geser"),tekan:mx("tekan"),cabut:mx("cabut"),celah:p.deck-g.puncak,fak,p,berat0}}
akar.JACKET={AWAL,BATAS,K,hitung,susun};
})(typeof globalThis!=="undefined"?globalThis:window);
