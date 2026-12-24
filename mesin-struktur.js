// Mesin hitung rangka jacket: gelombang stream function, Morison, rangka 3D, dan cek API RP 2A-WSD.
// Satuan: m, kN, kPa, detik, ton. Sumbu z ke atas, z = 0 di muka air tenang. Untuk belajar, bukan untuk desain.
(function(akar){
const G=9.80665,PI=Math.PI,E=2e8,GS=E/2.6,RHOB=7.85;
// ---------- penampang pipa (D, t dalam meter)
function pipa(D,t){const d=Math.max(0,D-2*t),A=PI*(D*D-d*d)/4,I=PI*(D**4-d**4)/64;return{D,t,A,I,J:2*I,r:Math.sqrt(I/A),S:2*I/D}}
// ---------- sistem persamaan kecil (Gauss dengan pivot)
function gauss(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];if(!A[i][i])throw Error("Persamaan gelombang tidak bisa diselesaikan.");for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];if(f){for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}}for(let i=n-1;i>=0;i--){for(let c=i+1;c<n;c++)b[i]-=A[i][c]*b[c];b[i]/=A[i][i]}return b}
// ---------- gelombang stream function (Rienecker dan Fenton), arus rata-rata nol
const cS=(j,k,Y,d)=>{const a=j*k*(Y-d),b=j*k*(Y+d),c=j*k*2*d;return[(Math.exp(a)+Math.exp(-j*k*(Y+d)))/(1+Math.exp(-c)),(Math.exp(a)-Math.exp(-j*k*(Y+d)))/(1+Math.exp(-c))]};// cosh(jkY)/cosh(jkd), sinh(jkY)/cosh(jkd)
function gelombang(H,T,d,N=10){
 if(!(H>0&&T>0&&d>0))throw Error("Tinggi gelombang, periode, dan kedalaman harus lebih dari nol.");
 const w=2*PI/T;let k=w*w/G;for(let i=0;i<200;i++)k=(k+w*w/(G*Math.tanh(k*d)))/2;
 const Hm=.142*Math.tanh(k*d)*2*PI/k;if(H>Math.min(.78*d,Hm*1.02))throw Error(`Gelombang pecah: H ${H.toFixed(2)} m melewati batas sekitar ${Math.min(.78*d,Hm).toFixed(2)} m untuk periode dan kedalaman ini.`);
 const n=2*N+4;let x=new Array(n).fill(0);const h0=H/6;for(let m=0;m<=N;m++)x[m]=d+h0/2*Math.cos(m*PI/N);x[N+1]=h0/2*G/w;x[2*N+1]=k;x[2*N+2]=w/k*d;x[2*N+3]=G*d+.5*(w/k)**2;
 const F=(x,h)=>{const k=x[2*N+1],c=w/k,f=[];let s=0;for(let m=0;m<=N;m++){const Y=x[m];let p=-c*Y,u=-c,v=0;for(let j=1;j<=N;j++){const[ch,sh]=cS(j,k,Y,d),B=x[N+j],q=j*m*PI/N;p+=B*sh*Math.cos(q);u+=k*j*B*ch*Math.cos(q);v+=k*j*B*sh*Math.sin(q)}f.push((p+x[2*N+2])/(c*d),(.5*(u*u+v*v)+G*Y-x[2*N+3])/(G*d));s+=(m===0||m===N?.5:1)*Y}f.push(s/N/d-1,(x[0]-x[N]-h)/d);return f};
 let sisa=1;for(let l=1;l<=6;l++){const h=H*l/6;for(let it=0;it<25;it++){const f=F(x,h);sisa=Math.max(...f.map(Math.abs));if(sisa<1e-11)break;const J=f.map(()=>new Array(n));for(let c=0;c<n;c++){const e=1e-6*Math.max(Math.abs(x[c]),1e-3),y=x.slice();y[c]+=e;const q=F(y,h);for(let r=0;r<n;r++)J[r][c]=(q[r]-f[r])/e}const dx=gauss(J,f.map(v=>-v));x=x.map((v,i)=>v+dx[i])}}
 if(!(sisa<1e-6))throw Error("Gelombang ini terlalu curam untuk dihitung.");
 k=x[2*N+1];const B=x.slice(N+1,2*N+1),Et=[];for(let j=0;j<=N;j++){let s=0;for(let m=0;m<=N;m++)s+=(m===0||m===N?.5:1)*(x[m]-d)*Math.cos(j*m*PI/N);Et.push(s*2/N*(j===0||j===N?.5:1))}
 return{H,T,d,k,L:2*PI/k,c:w/k,w,N,B,Et,sisa,puncak:x[0]-d,lembah:x[N]-d,eta:q=>Et.reduce((s,e,j)=>s+e*Math.cos(j*q),0)}}
// kecepatan dan percepatan di fase q (0 = puncak) pada tinggi Y dari dasar: [u, w, du/dt, dw/dt]
function gerak(g,q,Y,o){const k=g.k,e1=Math.exp(k*(Y-g.d)),e2=Math.exp(-k*(Y+g.d)),e3=Math.exp(-2*k*g.d),c1=Math.cos(q),s1=Math.sin(q);let u=0,v=0,a=0,b=0,p=1,r=1,t=1,c=1,s=0;for(let j=1;j<=g.N;j++){p*=e1;r*=e2;t*=e3;const n=c*c1-s*s1;s=s*c1+c*s1;c=n;const f=k*j*g.B[j-1]/(1+t),ch=(p+r)*f,sh=(p-r)*f,w=j*g.w;u+=ch*c;v+=sh*s;a+=ch*s*w;b-=sh*c*w}o[0]=u;o[1]=v;o[2]=a;o[3]=b;return o}
// periode semu karena arus searah gelombang (API RP 2A): L/T = L/Tapp + U
function periodeSemu(H,T,d,U){let Ta=T,g=null;for(let i=0;i<40;i++){g=gelombang(H,Ta,d);const b=1/(1/T-U/g.L);if(!(b>0))throw Error("Arus lawan terlalu kuat untuk periode ini.");if(Math.abs(b-Ta)<1e-4)break;Ta=Ta+.7*(b-Ta)}return g}
// ---------- batang dan rangka
// titik: [{p:[x,y,z], jepit:[6 x 0/1], pegas:[6]}]; batang: [{a,b,s:pipa, ...}]
function siap(R){for(const m of R.batang){const a=R.titik[m.a].p,b=R.titik[m.b].p,d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d);if(!(L>1e-6))throw Error("Ada batang yang panjangnya nol.");const x=d.map(v=>v/L),h=Math.hypot(x[0],x[1]);const y=h<1e-6?[0,1,0]:[-x[1]/h,x[0]/h,0],z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];m.L=L;m.R=[x,y,z]}return R}
function kakuLokal(m){const{A,I,J}=m.s,L=m.L,n=m.n||1,e=E,ph=12*e*I/(GS*(A/2)*L*L),k=Array.from({length:12},()=>new Float64Array(12)),s=(i,j,v)=>{k[i][j]=v*n;k[j][i]=v*n},c=e*I/(1+ph);
 const a=(m.bebasAksial?1e-6:1)*e*A/L;s(0,0,a);s(6,6,a);s(0,6,-a);const g=GS*J/L;s(3,3,g);s(9,9,g);s(3,9,-g);
 for(const[v,r,t]of[[1,5,1],[2,4,-1]]){s(v,v,12*c/L**3);s(v+6,v+6,12*c/L**3);s(v,v+6,-12*c/L**3);s(v,r,t*6*c/L**2);s(v,r+6,t*6*c/L**2);s(v+6,r,-t*6*c/L**2);s(v+6,r+6,-t*6*c/L**2);s(r,r,(4+ph)*c/L);s(r+6,r+6,(4+ph)*c/L);s(r,r+6,(2-ph)*c/L)}m.ph=ph;return k}
const putar=(R,v,o,balik)=>{for(let b=0;b<4;b++)for(let i=0;i<3;i++){let s=0;for(let j=0;j<3;j++)s+=(balik?R[j][i]:R[i][j])*v[b*3+j];o[b*3+i]=s}return o};
function faktor(R){siap(R);const nt=R.titik.length,nd=nt*6;let bw=0;for(const m of R.batang)bw=Math.max(bw,Math.abs(m.a-m.b)*6+5);const K=new Float64Array(nd*(bw+1)),t=(i,j,v)=>{if(j<=i)K[i*(bw+1)+(j-i+bw)]+=v};
 for(const m of R.batang){const k=m.k=kakuLokal(m),T=m.R,d=[0,1,2,3,4,5].map(i=>m.a*6+i).concat([0,1,2,3,4,5].map(i=>m.b*6+i));const kg=Array.from({length:12},()=>new Float64Array(12)),u=new Float64Array(12),q=new Float64Array(12),f=new Float64Array(12),o=new Float64Array(12);for(let c=0;c<12;c++){u.fill(0);u[c]=1;putar(T,u,q);for(let i=0;i<12;i++){let s=0;for(let j=0;j<12;j++)s+=k[i][j]*q[j];f[i]=s}putar(T,f,o,true);for(let i=0;i<12;i++)kg[i][c]=o[i]}for(let i=0;i<12;i++)for(let j=0;j<12;j++)t(d[i],d[j],kg[i][j])}
 const mati=new Uint8Array(nd);R.titik.forEach((n,i)=>{for(let c=0;c<6;c++){if(n.jepit&&n.jepit[c])mati[i*6+c]=1;if(n.pegas&&n.pegas[c])t(i*6+c,i*6+c,n.pegas[c])}});
 R.asli=K.slice();for(let i=0;i<nd;i++)if(mati[i]){for(let j=Math.max(0,i-bw);j<i;j++)K[i*(bw+1)+(j-i+bw)]=0;for(let j=i+1;j<Math.min(nd,i+bw+1);j++)K[j*(bw+1)+(i-j+bw)]=0;K[i*(bw+1)+bw]=1}
 let mx=0;for(let i=0;i<nd;i++)mx=Math.max(mx,K[i*(bw+1)+bw]);
 for(let i=0;i<nd;i++){const i0=Math.max(0,i-bw),oi=i*(bw+1)-i+bw;for(let j=i0;j<=i;j++){const oj=j*(bw+1)-j+bw;let s=K[oi+j];for(let q=Math.max(i0,j-bw);q<j;q++)s-=K[oi+q]*K[oj+q];if(i===j){if(!(s>1e-9))throw Error("Rangka tidak stabil. Periksa bracing dan tumpuan.");K[oi+j]=Math.sqrt(s)}else K[oi+j]=s/K[oj+j]}}
 R.Lf=K;R.bw=bw;R.nd=nd;R.mati=mati;return R}
function selesai(R,f,paksa){const{Lf:K,bw,nd,mati,asli}=R,x=Float64Array.from(f);if(paksa)for(let i=0;i<nd;i++)if(mati[i]&&paksa[i])for(let j=Math.max(0,i-bw);j<Math.min(nd,i+bw+1);j++)if(!mati[j])x[j]-=(j<=i?asli[i*(bw+1)+(j-i+bw)]:asli[j*(bw+1)+(i-j+bw)])*paksa[i];for(let i=0;i<nd;i++)if(mati[i])x[i]=paksa?paksa[i]:0;
 for(let i=0;i<nd;i++){let s=x[i];const o=i*(bw+1)-i+bw;for(let j=Math.max(0,i-bw);j<i;j++)s-=K[o+j]*x[j];x[i]=s/K[o+i]}for(let i=nd-1;i>=0;i--){let s=x[i];for(let j=i+1;j<Math.min(nd,i+bw+1);j++)s-=K[j*(bw+1)-j+bw+i]*x[j];x[i]=s/K[i*(bw+1)-i+bw+i]}return x}
// gaya ujung jepit akibat beban titik lokal p=[px,py,pz] di jarak a (balok Timoshenko)
function ujung(m,a,p,o){const L=m.L,b=L-a,ph=m.ph,x=a/L,y=b/L;o[0]+=p[0]*y;o[6]+=p[0]*x;const c=1/(1+ph),N1=c*(1-3*x*x+2*x**3+ph*(1-x)),N3=c*(3*x*x-2*x**3+ph*x),N2=c*L*(x-2*x*x+x**3+ph/2*(x-x*x)),N4=c*L*(-x*x+x**3-ph/2*(x-x*x));for(const[v,r,s]of[[1,5,1],[2,4,-1]]){o[v]+=p[v]*N1;o[v+6]+=p[v]*N3;o[r]+=s*p[v]*N2;o[r+6]+=s*p[v]*N4}return o}
const NP=16;// potongan beban per batang
// beban: qg(m,i,P) -> gaya global [fx,fy,fz] per meter di tengah potongan i
function kumpul(R,qg){const f=new Float64Array(R.nd),btg=[];for(const m of R.batang){const a=R.titik[m.a].p,h=m.L/NP,p=new Float64Array(NP*3),o=new Float64Array(12);for(let i=0;i<NP;i++){const s=(i+.5)*h,P=[a[0]+m.R[0][0]*s,a[1]+m.R[0][1]*s,a[2]+m.R[0][2]*s],q=qg(m,i,P);if(!q)continue;const l=[0,1,2].map(r=>(m.R[r][0]*q[0]+m.R[r][1]*q[1]+m.R[r][2]*q[2])*h);p[i*3]=l[0];p[i*3+1]=l[1];p[i*3+2]=l[2];ujung(m,s,l,o)}btg.push({p,o});const g=putar(m.R,o,new Float64Array(12),true);for(let i=0;i<6;i++){f[m.a*6+i]+=g[i];f[m.b*6+i]+=g[6+i]}}return{f,btg}}
// gaya ujung batang dalam sumbu lokal
function gayaUjung(R,m,x,o){const u=new Float64Array(12);for(let i=0;i<6;i++){u[i]=x[m.a*6+i];u[6+i]=x[m.b*6+i]}const l=putar(m.R,u,new Float64Array(12)),f=new Float64Array(12);for(let i=0;i<12;i++){let s=0;for(let j=0;j<12;j++)s+=m.k[i][j]*l[j];f[i]=s-(o?o[i]:0)}return f}
// gaya dalam sepanjang batang: tarik positif
function gayaDalam(m,f,p){const h=m.L/NP,H=[];let P=[0,0,0],M=[0,0];for(let i=0;i<=NP;i++){const s=i*h;let N=-f[0],Vy=f[1],Vz=f[2],Mz=-f[5]+f[1]*s,My=f[4]+f[2]*s;for(let q=0;q<i;q++){const a=(q+.5)*h,b=s-a;N-=p[q*3];Vy+=p[q*3+1];Vz+=p[q*3+2];Mz+=p[q*3+1]*b;My+=p[q*3+2]*b}H.push({s,N,V:Math.hypot(Vy,Vz),My,Mz,M:Math.hypot(My,Mz),T:Math.abs(f[3])})}return H}
// ---------- cek API RP 2A-WSD untuk pipa. N kN (tarik +), M kNm, V kN, T kNm; Fy MPa; fak 1 atau 4/3
function cekAPI(s,L,K,Fy,g,fak=1,Cm=.85,n=1){const D=s.D*1e3,t=s.t*1e3,A=s.A*1e6,S=s.S*1e9,r=s.r*1e3,Es=2e5,dt=D/t,Fxe=2*.3*Es*t/D,Fxc=dt<=60?Fy:Math.min(Fxe,Fy*(1.64-.23*dt**.25)),F=Math.min(Fy,Fxc),lam=K*L*1e3/r,Cc=Math.sqrt(2*PI*PI*Es/F);
 const q=lam/Cc,Fa=(lam<Cc?(1-q*q/2)*F/(5/3+3*q/8-q**3/8):12*PI*PI*Es/(23*lam*lam))*fak,Ft=.6*Fy*fak,Fe=12*PI*PI*Es/(23*lam*lam)*fak,Fb=(dt<=10340/Fy?.75:dt<=20680/Fy?.84-1.74*Fy*D/(Es*t):.72-.58*Fy*D/(Es*t))*Fy*fak,Fv=.4*Fy*fak;
 const fa=Math.abs(g.N)*1e3/A/n,fb=g.M*1e6/S/n,fv=(g.V*1e3/(.5*A)+g.T*1e6*(D/2)/(s.J*1e12))/n;let uc,rumus;
 if(g.N>=0){uc=fa/Ft+fb/Fb;rumus="tarik + lentur"}else if(fa/Fa<=.15){uc=fa/Fa+fb/Fb;rumus="tekan kecil + lentur"}else{const a=fa>=Fe?99:fa/Fa+Cm*fb/((1-fa/Fe)*Fb),b=fa/Ft+fb/Fb;uc=Math.max(a,b);rumus=a>=b?"tekuk + lentur":"leleh + lentur"}
 const uv=fv/Fv;if(uv>uc)rumus="geser";return{uc:Math.max(uc,uv),rumus,fa,fb,fv,Fa:g.N>=0?Ft:Fa,Ft,Fb,Fv,Fe,lam,dt,Cc,tarik:g.N>=0,Cm}}
// ---------- beban laut: kecepatan dan percepatan air pada titik P (z=0 muka air tenang)
// L: {g (gelombang), arah (rad), arus(z)->m/s searah gelombang, fk (faktor kinematika), blok (faktor halangan arus)}
const _o=[0,0,0,0];
function air(L,P,fase,o){const x=P[0]*Math.cos(L.arah)+P[1]*Math.sin(L.arah),q=L.g.k*x-fase,e=L.g.eta(q);if(P[2]>e||P[2]<-L.g.d-1e-6)return null;gerak(L.g,q,P[2]+L.g.d,_o);const z=(P[2]+L.g.d)*L.g.d/(L.g.d+e)-L.g.d,U=L.arus?L.arus(z)*L.blok:0,f=L.fk,c=Math.cos(L.arah),s=Math.sin(L.arah),u=_o[0]*f+U,a=_o[2]*f*f;o[0]=u*c;o[1]=u*s;o[2]=_o[1]*f;o[3]=a*c;o[4]=a*s;o[5]=_o[3]*f*f;return o}
// gaya Morison per meter pada batang berarah satuan t, diameter hidrodinamik D
function morison(v,t,D,Cd,Cm,rho,o){const p=v[0]*t[0]+v[1]*t[1]+v[2]*t[2],r=v[3]*t[0]+v[4]*t[1]+v[5]*t[2],a=v[0]-p*t[0],b=v[1]-p*t[1],c=v[2]-p*t[2],n=Math.hypot(a,b,c),d=.5*rho*Cd*D*n,m=rho*Cm*PI*D*D/4;o[0]=d*a+m*(v[3]-r*t[0]);o[1]=d*b+m*(v[4]-r*t[1]);o[2]=d*c+m*(v[5]-r*t[2]);return o}
akar.MESIN={air,morison,G,E,RHOB,NP,pipa,gelombang,gerak,periodeSemu,faktor,selesai,kumpul,gayaUjung,gayaDalam,cekAPI,siap};
})(typeof globalThis!=="undefined"?globalThis:window);
