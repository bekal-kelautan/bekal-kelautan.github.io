// Penggambar 3D untuk simulator (WebGL2, tanpa pustaka luar). gambarJacket(canvas,{pilih,ubah}) -> null kalau tidak didukung.
// isi({pipa,kotak,bola,d,R,tanah,gel}) mengganti bentuk; semua panjang dalam meter.
function gambarJacket(cv,ops){
const g=cv.getContext("webgl2",{antialias:true,alpha:false});if(!g)return null;
const tmb=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),sil=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ttk=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sat=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const kali=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const lihat=(e,x,y,z)=>new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-ttk(x,e),-ttk(y,e),-ttk(z,e),1]);
const SUN=sat([.55,-.62,.66]);
// ---------- bentuk dasar
function jala(V,I){const vao=g.createVertexArray(),n=I.length;g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);for(const i of[0,1]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12)}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),g.STATIC_DRAW);return{vao,n}}
function contoh(b){b.buf=g.createBuffer();g.bindVertexArray(b.vao);g.bindBuffer(g.ARRAY_BUFFER,b.buf);[[4,0],[4,16],[4,32]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i+2);g.vertexAttribPointer(i+2,n,g.FLOAT,false,48,o);g.vertexAttribDivisor(i+2,1)});b.jml=0;return b}
const PIPA=(()=>{const V=[],I=[],n=28;for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a);V.push(c,s,0,c,s,0,c,s,1,c,s,0)}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+2,a+1,a+2,a+3,a+1)}for(const t of[0,1]){const o=V.length/6;V.push(0,0,t,0,0,t*2-1);for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;V.push(Math.cos(a),Math.sin(a),t,0,0,t*2-1)}for(let i=1;i<=n;i++)I.push(o,o+i,o+i+1)}return contoh(jala(V,I))})();
const BOLA=(()=>{const V=[],I=[],n=20,m=12;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,b=j/m*Math.PI,p=[Math.sin(b)*Math.cos(a),Math.sin(b)*Math.sin(a),Math.cos(b)];V.push(...p,...p)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}return contoh(jala(V,I))})();
const KOTAK=(()=>{const V=[],I=[];for(let s=0;s<3;s++)for(const d of[-1,1]){const n=[0,0,0];n[s]=d;const o=V.length/6;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0];p[s]=d;p[(s+1)%3]=x;p[(s+2)%3]=y;V.push(...p,...n)}I.push(o,o+1,o+2,o,o+2,o+3)}return contoh(jala(V,I))})();
const MUKA=(()=>{const V=[],I=[],n=90;for(let y=0;y<=n;y++)for(let x=0;x<=n;x++)V.push(-1+2*x/n,-1+2*y/n,0,0,0,1);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*(n+1)+x;I.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}return jala(V,I)})();
const DINDING=(()=>{const V=[],I=[],n=90,c=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let s=0;s<4;s++){const a=c[s],b=c[(s+1)%4],N=sat([a[0]+b[0],a[1]+b[1],0]),o=V.length/6;for(let i=0;i<=n;i++)for(const h of[0,1])V.push(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,h,...N);for(let i=0;i<n;i++){const k=o+i*2;I.push(k,k+2,k+1,k+2,k+3,k+1)}}return jala(V,I)})();
// ---------- program gambar
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 ia;layout(location=3)in vec4 ib;layout(location=4)in vec4 ic;
uniform mat4 M,S;uniform int jenis;uniform float R,D,Zt,tebal,kw,fase,Et[11];uniform vec2 arah;out vec3 P,N,C;out vec4 Q;flat out int B;
float eta(vec2 q){float a=kw*dot(q,arah)-fase,s=0.;for(int j=0;j<11;j++)s+=Et[j]*cos(float(j)*a);return s;}
void main(){N=n;C=ic.rgb;B=int(ic.a+.5);
 if(jenis==0){vec3 u=normalize(ib.xyz-ia.xyz),e=normalize(cross(u,abs(u.z)<.9?vec3(0,0,1):vec3(1,0,0))),f=cross(u,e);P=mix(ia.xyz,ib.xyz,p.z)+(e*p.x+f*p.y)*(mix(ia.w,ib.w,p.z)+tebal);N=normalize(e*n.x+f*n.y+u*n.z);}
 else if(jenis==1)P=ia.xyz+p*(ia.w+tebal);
 else if(jenis==2)P=ia.xyz+p*ib.xyz;
 else if(jenis==3){P=vec3(p.xy*R,0.);P.z=eta(P.xy);float h=.5;N=normalize(vec3(eta(P.xy-vec2(h,0))-eta(P.xy+vec2(h,0)),eta(P.xy-vec2(0,h))-eta(P.xy+vec2(0,h)),2.*h));B=12;}
 else if(jenis==4){P=vec3(p.xy*R,0.);P.z=p.z>.5?eta(P.xy):-D;B=11;}
 else if(jenis==5){P=vec3(p.xy*R,p.z>.5?-D:-D-Zt);B=10;}
 else{P=vec3(p.xy*R,-D);C=vec3(.45,.38,.25);B=9;}
 Q=S*vec4(P+N*.12,1.);gl_Position=M*vec4(P,1.);}`;
const KEP=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;in vec3 P,N,C;in vec4 Q;flat in int B;out vec4 O;`;
const FS=KEP+`uniform vec3 mata,sun;uniform sampler2DShadow bayang;uniform float D,adaAir,waktu,kabut;uniform int sisi,garis;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1+5.)*.28+ns(p*4.3+9.)*.17;}
vec3 langit(vec3 d){return mix(vec3(.72,.80,.85),vec3(.18,.38,.64),pow(max(d.z,0.),.55));}
vec3 G(vec3 c){return pow(max(c,0.),vec3(.4545));}
void main(){vec3 n=normalize(N),v=normalize(mata-P),c=C;float hd=dot(n,v);int m=B;
 if(garis==1){if(hd>0.)discard;O=vec4(1);return;}
 if(garis==2){O=vec4(G(C*(.75+.6*max(hd,0.))),.80);return;}
 if(m>=10){if((sisi==0)==(hd>0.))discard;}
 if(m==10){float z=-D-P.z+1.6*(fb(vec3(P.xy*.12,1.))-.5);c=vec3(.42,.34,.20);c=mix(c,vec3(.20,.20,.16),step(1.4,z));c=mix(c,vec3(.31,.24,.15),step(4.,z));c=mix(c,vec3(.50,.39,.22),step(7.5,z));c=mix(c,vec3(.19,.15,.11),step(11.,z));c*=.72+.55*fb(vec3(P.xy*.5,P.z*2.2));O=vec4(G(c*(.8+.35*max(dot(n,sun),0.))),sisi==0?.12:.93);return;}
 if(m==11){float k=clamp(-P.z/max(D,1.),0.,1.);c=mix(vec3(.07,.42,.50),vec3(.008,.11,.18),pow(k,.8));O=vec4(G(c),sisi==0?.14:mix(.13,.50,kabut));return;}
 if(m==12){vec2 q=P.xy;float t=waktu;vec3 w=vec3(ns(vec3(q*.35,t))-.5+.6*(ns(vec3(q*1.1,t+3.))-.5),ns(vec3(q*.35,t+7.))-.5+.6*(ns(vec3(q*1.1,t+11.))-.5),0.);w*=exp(-length(mata-P)*.0045);n=normalize(n+vec3(w.xy*.30,0.));if(sisi==0){O=vec4(G(vec3(.10,.42,.50)),.32);return;}
  float f=.03+.97*pow(1.-max(dot(v,n),0.),5.);vec3 r=reflect(-v,n);c=mix(vec3(.012,.15,.20),langit(r),f);c+=vec3(1.,.9,.7)*pow(max(dot(r,sun),0.),160.)*1.5;O=vec4(G(c),mix(.50,.90,f));return;}
 float A=fb(P*.6),K=fb(vec3(P.xy*2.4,P.z*.25)),g3=fb(P*3.),ro=.35;vec3 karat=mix(vec3(.12,.04,.018),vec3(.30,.12,.045),g3);
 if(m==1)c*=.90+.18*A;
 else if(m==2){float z=P.z+2.*(g3-.5);vec3 kn=mix(vec3(.74,.42,.03),karat,smoothstep(.58,.74,K*.6+g3*.4)*.8),hj=mix(vec3(.05,.06,.02),vec3(.14,.13,.05),g3),dl=mix(vec3(.19,.17,.12),vec3(.25,.13,.07),smoothstep(.42,.6,A));c=mix(kn,hj,smoothstep(1.6,.2,z));c=mix(c,dl,smoothstep(-4.,-14.,z));if(P.z<-D)c=vec3(.33,.30,.27);ro=.7;}
 else if(m==3){float s=abs(n.x)>.5?P.y:P.x;if(abs(n.z)<.5)c*=.82+.22*sin(s*11.);c*=.88+.22*A;c=mix(c,karat,smoothstep(.64,.78,K*.65+g3*.35)*.4);ro=.5;}
 else if(m==4){c*=.85+.25*A;ro=.6;}
 else if(m==5){O=vec4(G(C*(.75+.35*max(dot(n,sun),0.))),1.);return;}
 else if(m==9){c*=.65+.7*A;c*=.9+.12*sin(P.x*3.+P.y*1.2+5.*A);ro=1.;}
 vec3 q=Q.xyz/Q.w*.5+.5;float sh=0.;for(int i=0;i<9;i++)sh+=texture(bayang,vec3(q.xy+vec2(i%3-1,i/3-1)/2048.,q.z-.0014));sh/=9.;
 float dn=max(dot(n,sun),0.)*sh;vec3 am=mix(vec3(.20,.21,.21),vec3(.50,.58,.66),n.z*.5+.5),l=vec3(2.3,2.05,1.72)*dn+am*(m==1?1.:.95);
 float u=adaAir*smoothstep(.2,-.6,P.z)*step(-D-.1,P.z);float ku=m==1?.35:1.;l*=mix(vec3(1.),vec3(.55,.85,.93),u*ku);
 vec3 o=c*l+vec3(1.,.93,.8)*pow(max(dot(n,normalize(sun+v)),0.),mix(90.,12.,ro))*dn*mix(.6,.06,ro)*(1.-u*.6)+langit(reflect(-v,n))*pow(1.-max(hd,0.),4.)*.22*(1.-u);
 if(P.z<-D-.05)o=c*(.35+.8*max(hd,0.));
 o=mix(o,mix(vec3(.09,.42,.50),vec3(.015,.15,.23),clamp(-P.z/max(D,1.),0.,1.)),u*(m==1?.03:.26));
 o=o*(1.+o*.12)/(1.+o*.42);O=vec4(G(o),1.);}`;
const VL=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,.9999,1);}`,FL=`#version 300 es
precision highp float;in vec2 u;out vec4 O;void main(){vec3 c=mix(vec3(.60,.74,.81),vec3(.87,.92,.94),smoothstep(0.,.42,u.y));c=mix(c,vec3(.36,.59,.76),smoothstep(.42,1.08,u.y));O=vec4(c,1);}`;
const prog=(v,f)=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};return{p,u:n=>u[n]??=g.getUniformLocation(p,n)}};
const PU=prog(VS,FS),PB=prog(VS,KEP+"void main(){O=vec4(1);}"),PL=prog(VL,FL);
const tb=g.createTexture();g.bindTexture(g.TEXTURE_2D,tb);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,2048,2048);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
const fbB=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fbB);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tb,0);g.drawBuffers([g.NONE]);g.bindFramebuffer(g.FRAMEBUFFER,null);
const SOROT=[contoh({...PIPA,vao:null,...(()=>{const V=[],I=[],n=20;for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a);V.push(c,s,0,c,s,0,c,s,1,c,s,0)}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+2,a+1,a+2,a+3,a+1)}return jala(V,I)})()})];
let A=null,SB=null,bayangLama=true,antre=0,airTampil=true,kabut=0,jalan=0,t0=0,sisip=[0,0,0,0],K={y:-1.02,p:.16,z:1,g:[0,0,0]};const K0={y:-1.02,p:.16,z:1},TF=Math.tan(.33);
const muat=(b,a)=>{g.bindBuffer(g.ARRAY_BUFFER,b.buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.DYNAMIC_DRAW);b.jml=a.length/12};
function isi(a){A=a;muat(PIPA,a.pipa);muat(BOLA,a.bola);muat(KOTAK,a.kotak);muat(SOROT[0],a.sorot||[]);const r=(a.atas+a.d)*.62+a.R,zb=SUN,xb=sat(sil([0,0,1],zb)),yb=sil(zb,xb),c=[0,0,(a.atas-a.d)/2];SB=kali(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-1/(2*r),0,0,0,-1,1]),lihat(tmb(c,zb,2*r),xb,yb,zb));bayangLama=true;minta()}
function kamera(){const W=cv.clientWidth,H=cv.clientHeight,[l,r,at,bw]=sisip,w=Math.max(120,W-l-r),h=Math.max(120,H-at-bw),z0=-A.d-A.tanah,z1=A.atas,rt=(z1-z0)/2*1.03,rd=A.R*1.42;const f=TF,dj=Math.max(rt/(f*h/H),rd/(f*w/H))+A.R*.5,d=dj/K.z,e=[Math.cos(K.y)*Math.cos(K.p),Math.sin(K.y)*Math.cos(K.p),Math.sin(K.p)],x=sat(sil([0,0,1],e)),y=sil(e,x),t=[K.g[0],K.g[1],(z0+z1)/2+K.g[2]],o=tmb(t,e,d),n=Math.max(.3,d*.03),j=d+A.R*3+rt*2,as=W/H,M=new Float32Array([1/(f*as),0,0,0,0,1/f,0,0,-(l-r)/W,-(bw-at)/H,-(j+n)/(j-n),-1,0,0,-2*j*n/(j-n),0]);return{o,x,y,d,M:kali(M,lihat(o,x,y,e))}}
const seragam=(P,M)=>{g.useProgram(P.p);g.uniformMatrix4fv(P.u("M"),false,M);g.uniformMatrix4fv(P.u("S"),false,SB);g.uniform1f(P.u("R"),A.R);g.uniform1f(P.u("D"),A.d);g.uniform1f(P.u("Zt"),A.tanah);g.uniform1f(P.u("tebal"),0);g.uniform1f(P.u("kw"),A.gel.k);g.uniform1f(P.u("fase"),A.gel.fase+jalan);const e=new Float32Array(11);A.gel.Et.forEach((v,i)=>e[i]=v);g.uniform1fv(P.u("Et"),e);g.uniform2f(P.u("arah"),Math.cos(A.gel.arah),Math.sin(A.gel.arah))};
const banyak=(P,b,j)=>{if(!b.jml)return;g.uniform1i(P.u("jenis"),j);g.bindVertexArray(b.vao);g.drawElementsInstanced(g.TRIANGLES,b.n,g.UNSIGNED_SHORT,0,b.jml)},satu=(P,b,j)=>{g.uniform1i(P.u("jenis"),j);g.bindVertexArray(b.vao);g.drawElements(g.TRIANGLES,b.n,g.UNSIGNED_SHORT,0)};
function lukis(){antre=0;if(!A||!cv.width||!cv.clientWidth)return;const k=kamera();g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.disable(g.CULL_FACE);
 if(bayangLama){bayangLama=false;g.bindFramebuffer(g.FRAMEBUFFER,fbB);g.viewport(0,0,2048,2048);g.clear(g.DEPTH_BUFFER_BIT);seragam(PB,SB);banyak(PB,PIPA,0);banyak(PB,BOLA,1);banyak(PB,KOTAK,2);g.bindFramebuffer(g.FRAMEBUFFER,null)}
 g.viewport(0,0,cv.width,cv.height);g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.DEPTH_TEST);g.useProgram(PL.p);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST);
 seragam(PU,k.M);g.bindTexture(g.TEXTURE_2D,tb);g.uniform3fv(PU.u("mata"),k.o);g.uniform3fv(PU.u("sun"),SUN);g.uniform1f(PU.u("adaAir"),airTampil?1:0);g.uniform1f(PU.u("kabut"),kabut);g.uniform1f(PU.u("waktu"),.9+jalan*.35);g.uniform1i(PU.u("garis"),0);g.uniform1i(PU.u("sisi"),1);
 banyak(PU,PIPA,0);banyak(PU,BOLA,1);banyak(PU,KOTAK,2);satu(PU,MUKA,6);
 if(SOROT[0].jml){g.uniform1i(PU.u("garis"),1);g.uniform1f(PU.u("tebal"),k.d*.0032);banyak(PU,SOROT[0],0);g.uniform1f(PU.u("tebal"),0);g.uniform1i(PU.u("garis"),0)}
 g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);for(const s of[0,1]){g.uniform1i(PU.u("sisi"),s);satu(PU,DINDING,5);if(airTampil){satu(PU,DINDING,4);if(s||k.o[2]<0)satu(PU,MUKA,3)}}
 if(SOROT[0].jml){g.disable(g.DEPTH_TEST);g.uniform1i(PU.u("garis"),2);banyak(PU,SOROT[0],0);g.uniform1i(PU.u("garis"),0)}g.depthMask(true);ops.ubah&&ops.ubah()}
const minta=()=>{if(!antre)antre=requestAnimationFrame(lukis)};
// di perangkat lambat, ketajaman turun selama bergerak lalu kembali penuh saat diam
let mutu=1,turun=false,akhir=0,lama=[],diam=0;function bergerak(){const t=performance.now(),d=t-akhir;akhir=t;if(d<400)lama.push(d);if(lama.length>=8){const r=lama.reduce((a,b)=>a+b)/lama.length;lama=[];if(r>38)mutu=Math.max(.5,mutu*.8)}if(mutu<1&&!turun){turun=true;ukur()}clearTimeout(diam);diam=setTimeout(()=>{lama=[];if(turun){turun=false;ukur()}},260)}
function ukur(){const s=Math.min(2,devicePixelRatio||1)*(turun?mutu:1),w=Math.round(cv.clientWidth*s),h=Math.round(cv.clientHeight*s);if(w&&h&&(w!==cv.width||h!==cv.height)){cv.width=w;cv.height=h}lukis()}
new ResizeObserver(ukur).observe(cv);
// titik 3D ke piksel layar
function layar(P,k=kamera()){const m=k.M,w=m[3]*P[0]+m[7]*P[1]+m[11]*P[2]+m[15];return[(m[0]*P[0]+m[4]*P[1]+m[8]*P[2]+m[12])/w*.5*cv.clientWidth+cv.clientWidth/2,cv.clientHeight/2-(m[1]*P[0]+m[5]*P[1]+m[9]*P[2]+m[13])/w*.5*cv.clientHeight,w]}
const batas=()=>{K.p=Math.max(-.12,Math.min(1.4,K.p));K.z=Math.max(.6,Math.min(9,K.z));const s=A?[A.R,A.R,(A.atas+A.d)/2]:[0,0,0];K.g=K.g.map((v,i)=>Math.max(-s[i],Math.min(s[i],v)))};
const geser=(dx,dy)=>{const k=kamera(),s=2*TF*k.d/cv.clientHeight;K.g=tmb(tmb(K.g,k.x,-dx*s),k.y,dy*s)},zum=f=>{K.z*=f;batas();minta()};
const J=new Map();let gerak=0,jrk=0,tgh=null;const letak=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}if(!J.size)gerak=0;J.set(e.pointerId,letak(e));jrk=0;if(J.size>1)gerak=99};
cv.onpointermove=e=>{const a=J.get(e.pointerId);if(!a)return;const b=letak(e),dx=b[0]-a[0],dy=b[1]-a[1];J.set(e.pointerId,b);gerak+=Math.hypot(dx,dy);if(J.size===1){if(gerak<5)return;if(e.buttons&2||e.shiftKey)geser(dx,dy);else{K.y-=dx*.0075;K.p+=dy*.006}}else{const[p,q]=[...J.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(jrk){geser(m[0]-tgh[0],m[1]-tgh[1]);K.z*=d/jrk}jrk=d;tgh=m}batas();bergerak();minta()};
cv.onpointerup=e=>{const a=J.get(e.pointerId);J.delete(e.pointerId);jrk=0;if(a&&!J.size&&gerak<5&&e.button===0)ops.pilih(a[0],a[1],e.pointerType==="touch"?22:11)};cv.onpointercancel=e=>{J.delete(e.pointerId);jrk=0};cv.oncontextmenu=e=>e.preventDefault();
cv.addEventListener("wheel",e=>{e.preventDefault();zum(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.0028))},{passive:false});
cv.onkeydown=e=>{const a={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(a){e.preventDefault();K.y+=a[0];K.p+=a[1];batas();minta()}else if(e.key==="+"||e.key==="=")zum(1.2);else if(e.key==="-")zum(1/1.2)};
let putar=0;function langkah(t){if(!putar)return;jalan+=(t-t0)/1000*A.gel.w;t0=t;bergerak();lukis();requestAnimationFrame(langkah)}
return{uji(n=5){const b=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){lukis();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)}return(performance.now()-t)/n},isi,layar,kamera,zum,minta,lukis,awal(){K={...K0,g:[0,0,0]};minta()},air(v){airTampil=v;minta()},kabut(v){kabut=v;minta()},sisip(a){sisip=a;minta()},main(v){if(v&&!putar){putar=1;requestAnimationFrame(t=>{t0=t;langkah(t)})}else if(!v){putar=0;jalan=0;minta()}}}}
