// Model anjungan yang bisa diputar. Digambar langsung oleh browser (WebGL2), tanpa pustaka luar.
// buatModel(canvas, {pilih}) -> {sorot(bagian), perbesar(faktor), awal(), ukur(), air(tampil)}
const NAMA3D=["","deck","kaki","brace","datar","pile","konduktor","mudmat","landing","splash"];
function buatModel(cv,opsi){
const g=cv.getContext("webgl2",{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!g)return null;
// ---------- hitungan vektor dan matriks (kolom demi kolom)
const krg=(a,b)=>a.map((v,i)=>v-b[i]),tmb=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),sil=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ttk=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sat=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const kali=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const lihat=(e,x,y,z)=>new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-ttk(x,e),-ttk(y,e),-ttk(z,e),1]);
const MAT=sat([-.62,-.55,.60]),R=50,DASAR=-45,BAWAH=-87;
// ---------- bentuk
const V=[],I=[];// posisi3 normal3 warna3 bagian bahan
const ttik=(p,n,c,t,m)=>V.push(...p,...n,...c,t,m)/11-1;
{const D=MODEL.isi;for(let q=0;q<D.length;q+=11){const[k,t,m,w]=D.slice(q,q+4),a=D.slice(q+4,q+7),b=D.slice(q+7,q+10),r=D[q+10],c=MODEL.warna[w];
 if(k===1){for(let s=0;s<3;s++)for(const d of[0,1]){const n=[0,0,0];n[s]=d?1:-1;const u=(s+1)%3,v=(s+2)%3,j=[];for(const[x,y]of[[0,0],[1,0],[1,1],[0,1]]){const p=[0,0,0];p[s]=d?b[s]:a[s];p[u]=x?b[u]:a[u];p[v]=y?b[v]:a[v];j.push(ttik(p,n,c,t,m))}I.push(...(d?[j[0],j[1],j[2],j[0],j[2],j[3]]:[j[0],j[2],j[1],j[0],j[3],j[2]]))}}
 else{const u=sat(krg(b,a)),e=sat(sil(u,Math.abs(u[2])<.9?[0,0,1]:[1,0,0])),f=sil(u,e),n=r>3?48:r>.5?22:r>.15?12:r>.06?6:4,A=[];
  for(let i=0;i<=n;i++){const h=i/n*2*Math.PI,d=e.map((x,j)=>x*Math.cos(h)+f[j]*Math.sin(h));A.push([d,ttik(tmb(a,d,r),d,c,t,m),ttik(tmb(b,d,r),d,c,t,m)])}
  for(let i=0;i<n;i++){const[,p,q]=A[i],[,s,w]=A[i+1];I.push(p,s,q,s,w,q)}
  if(r>.1)for(const[o,nn,sg]of[[a,u.map(x=>-x),-1],[b,u,1]]){const m0=ttik(o,nn,c,t,m),j=A.slice(0,n).map(([d])=>ttik(tmb(o,d,r),nn,c,t,m));for(let i=0;i<n;i++)I.push(m0,...(sg>0?[j[i],j[(i+1)%n]]:[j[(i+1)%n],j[i]]))}}}}
const NP=I.length;
{// pasir di dasar laut
 const n=40,k=[];for(let y=0;y<=n;y++)for(let x=0;x<=n;x++)k.push(ttik([-R+2*R*x/n,-R+2*R*y/n,DASAR],[0,0,1],[.45,.38,.25],0,9));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=k[y*(n+1)+x],b=k[y*(n+1)+x+1],c=k[(y+1)*(n+1)+x],d=k[(y+1)*(n+1)+x+1];I.push(a,b,d,a,d,c)}}
const NO=I.length,kotak=(z0,z1,m,tutup)=>{const s=I.length,c=[[-R,-R],[R,-R],[R,R],[-R,R]];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],n=sat([a[0]+b[0],a[1]+b[1],0]),j=[[...a,z0],[...b,z0],[...b,z1],[...a,z1]].map(p=>ttik(p,n,[1,1,1],0,m));I.push(j[0],j[1],j[2],j[0],j[2],j[3])}if(tutup){const j=c.map(p=>ttik([...p,z0],[0,0,-1],[1,1,1],0,m));I.push(j[0],j[2],j[1],j[0],j[3],j[2])}return[s,I.length-s]};
const TANAH=kotak(BAWAH,DASAR,10,true),AIR=kotak(DASAR,0,11,false),MUKA=(()=>{const s=I.length,j=[[-R,-R,0],[R,-R,0],[R,R,0],[-R,R,0]].map(p=>ttik(p,[0,0,1],[1,1,1],0,12));I.push(j[0],j[1],j[2],j[0],j[2],j[3]);return[s,6]})();
const vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),g.STATIC_DRAW);
[[3,0],[3,12],[3,24],[2,36]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,o)});
// ---------- program gambar
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec2 b;uniform mat4 M,S;out vec3 P,N,C;out vec4 Q;flat out ivec2 B;void main(){P=p;N=n;C=c;B=ivec2(b+.5);Q=S*vec4(p+n*.12,1.);gl_Position=M*vec4(p,1.);}`;
const KEP=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;in vec3 P,N,C;in vec4 Q;flat in ivec2 B;out vec4 O;uniform int pilih;`;
const FS=KEP+`uniform vec3 mata,sun;uniform sampler2DShadow bayang;uniform float tembus,air;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1+5.)*.28+ns(p*4.3+9.)*.17;}
vec3 langit(vec3 d){float z=max(d.z,0.);return mix(vec3(.66,.75,.82),vec3(.20,.38,.62),pow(z,.55));}
vec3 lapis(float D,float a){vec3 c=vec3(.42,.35,.22);c=mix(c,vec3(.17,.18,.15),step(1.2,D));c=mix(c,vec3(.29,.23,.15),step(10.,D));c=mix(c,vec3(.52,.41,.24),step(17.,D));c=mix(c,vec3(.20,.16,.12),step(22.,D));c=mix(c,vec3(.12,.11,.10),step(34.,D));return c*(.72+.55*a);}
void main(){vec3 n=normalize(N),v=normalize(mata-P),c=C;int m=B.y;float a=1.,ro=.5;
 if(m==10){float D=DASAR0-P.z+2.6*(fb(vec3(P.xy*.07,1.))-.5);c=lapis(D,fb(vec3(P.xy*.5,P.z*2.2)));a=gl_FrontFacing?.10:.96;c*=gl_FrontFacing?1.:.95;O=vec4(pow(c*(pilih>0?.55:1.),vec3(.4545)),a);return;}
 if(m==11){float k=clamp(-P.z/45.,0.,1.);c=mix(vec3(.10,.42,.50),vec3(.01,.12,.19),k);O=vec4(pow(c*(pilih>0?.6:1.),vec3(.4545)),gl_FrontFacing?.13:.62);return;}
 if(m==12){float t=.9;vec2 q=P.xy;vec3 w=vec3(ns(vec3(q*.35,t))-.5+.6*(ns(vec3(q*1.1,t+3.))-.5),ns(vec3(q*.35,t+7.))-.5+.6*(ns(vec3(q*1.1,t+11.))-.5),0.);float jr=length(mata-P);w=w*exp(-jr*.0045)+.45*vec3(fb(vec3(q*.11,2.))-.5,fb(vec3(q*.11,6.))-.5,0.);n=normalize(vec3(w.xy*.30,1.));if(!gl_FrontFacing){O=vec4(pow(vec3(.12,.45,.52),vec3(.4545)),.30);return;}
  float f=.03+.97*pow(1.-max(dot(v,n),0.),5.);vec3 r=reflect(-v,n);c=mix(vec3(.015,.13,.17),langit(r),f);c+=vec3(1.,.9,.7)*pow(max(dot(r,sun),0.),180.)*1.6;O=vec4(pow(c*(pilih>0?.6:1.),vec3(.4545)),mix(.52,.92,f));return;}
 float A=fb(P*.6),G=fb(P*3.),K=fb(vec3(P.xy*2.4,P.z*.25));vec3 karat=mix(vec3(.12,.04,.018),vec3(.30,.12,.045),G);
 if(m==1){float z=P.z+3.*(G-.5);vec3 kn=mix(vec3(.72,.40,.03),karat,smoothstep(.56,.72,K*.6+G*.4)*.8),hj=mix(vec3(.05,.055,.02),vec3(.14,.125,.05),G),dl=mix(vec3(.17,.155,.115),vec3(.25,.13,.07),smoothstep(.42,.6,A));c=mix(kn,hj,smoothstep(1.6,.2,z));c=mix(c,dl,smoothstep(-4.,-14.,z));if(z<1.)n=normalize(n+(vec3(ns(P*7.),ns(P*7.+9.),ns(P*7.+17.))-.5)*.5);ro=.7;}
 else if(m==7){c=mix(vec3(.40,.38,.36),vec3(.40,.20,.10),smoothstep(.42,.62,K*.5+G*.5));}
 else if(m==9){c*=.65+.7*A;c*=.9+.12*sin(P.x*3.+P.y*1.2+5.*A);ro=1.;}
 else{if(m==2&&abs(n.z)<.5){float s=abs(n.x)>.5?P.y:P.x;c*=.80+.25*sin(s*13.);}if(m==5&&n.z>.5){vec2 q=P.xy-vec2(-9.5,6.2);float r=length(q);if(abs(r-8.7)<.2)c=vec3(.8);if(abs(r-5.1)<.45)c=vec3(.85,.6,.05);if((abs(abs(q.x)-1.3)<.3&&abs(q.y)<2.)||(abs(q.y)<.3&&abs(q.x)<1.3))c=vec3(.8);}
  c*=.86+.26*A;if(m!=4&&m!=5)c=mix(c,karat,smoothstep(.60,.74,K*.65+G*.35)*.55);}
 vec3 q=Q.xyz/Q.w*.5+.5;float sh=0.;for(int i=0;i<9;i++)sh+=texture(bayang,vec3(q.xy+vec2(i%3-1,i/3-1)/2048.,q.z-.0012));sh/=9.;
 float d=max(dot(n,sun),0.)*sh;vec3 am=mix(vec3(.16,.17,.17),vec3(.44,.53,.62),n.z*.5+.5);vec3 l=vec3(2.35,2.1,1.75)*d+am*.95;
 float u=air*smoothstep(.1,-.4,P.z)*step(-45.6,P.z);l*=mix(vec3(1.),vec3(.52,.84,.92)*exp(P.z*.006),u);vec3 o=c*l+vec3(1.,.93,.8)*pow(max(dot(n,normalize(sun+v)),0.),mix(90.,12.,ro))*d*mix(.55,.06,ro)*(1.-u);
 if(P.z<-45.6)o=c*(.45+1.1*max(dot(n,normalize(v+vec3(0,0,.4))),0.));
 o=mix(o,mix(vec3(.10,.40,.47),vec3(.02,.15,.22),clamp(-P.z/45.,0.,1.)),u*.26);
 bool s=B.x==pilih||(pilih==9&&m==1&&B.x>=2&&B.x<=4&&P.z>-2.6&&P.z<3.2);float al=1.;
 if(pilih>0){if(s)o=mix(o,vec3(1.,.34,.06)*(.35+.75*max(dot(n,v),0.)),.62);else{float y=dot(o,vec3(.3,.59,.11));o=mix(vec3(y),o,.45)*.42;}if(tembus>0.){if(!s)discard;al=tembus;}}
 o=o*(1.+o*.12)/(1.+o*.42);O=vec4(pow(o,vec3(.4545)),al);}`.replace("DASAR0",DASAR+".");
const FI=KEP+`void main(){int t=B.x;if(B.y==1&&t>=2&&t<=4&&P.z>-2.6&&P.z<3.2)t=9;O=vec4(float(t)/255.,0,0,1);}`;
const FL=`#version 300 es
precision highp float;in vec2 u;out vec4 O;uniform float redup;void main(){vec3 c=mix(vec3(.84,.89,.92),vec3(.50,.67,.82),smoothstep(.25,1.,u.y));O=vec4(c*redup,1);}`,VL=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,.9999,1);}`;
const prog=(v,f)=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};return{p,u:n=>u[n]??=g.getUniformLocation(p,n)}};
const PU=prog(VS,FS),PI3=prog(VS,FI),PB=prog(VS,KEP+"void main(){O=vec4(1);}"),PL=prog(VL,FL);
// bayangan: cukup dihitung sekali karena anjungan dan matahari diam
const zb=MAT,xb=sat(sil([0,0,1],zb)),yb=sil(zb,xb),SB=kali(new Float32Array([1/78,0,0,0,0,1/78,0,0,0,0,-1/200,0,0,0,-1,1]),lihat(tmb([0,0,-10],zb,200),xb,yb,zb));
const tb=g.createTexture();g.bindTexture(g.TEXTURE_2D,tb);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,2048,2048);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
const fbB=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fbB);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tb,0);g.drawBuffers([g.NONE]);g.viewport(0,0,2048,2048);g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(PB.p);g.uniformMatrix4fv(PB.u("M"),false,SB);g.drawElements(g.TRIANGLES,NP,g.UNSIGNED_INT,0);g.bindFramebuffer(g.FRAMEBUFFER,null);
// ---------- kamera
const AWAL={y:-1.95,p:.17,d:228,t:[0,0,-19]};let K={...AWAL,t:[...AWAL.t]},sel=0,adaAir=true,antre=0;const TF=Math.tan(.36);
const lengkap=()=>{const w=cv.width/cv.height,f=TF*Math.max(1,.80/w),e=[Math.cos(K.y)*Math.cos(K.p),Math.sin(K.y)*Math.cos(K.p),Math.sin(K.p)],x=sat(sil([0,0,1],e)),y=sil(e,x),o=tmb(K.t,e,K.d),n=Math.max(.5,K.d*.04),j=K.d+260;return{f,w,x,y,o,M:kali(new Float32Array([1/(f*w),0,0,0,0,1/f,0,0,0,0,-(j+n)/(j-n),-1,0,0,-2*j*n/(j-n),0]),lihat(o,x,y,e))}};
const gmbr=(a,n)=>g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,a*4);
function lukis(){antre=0;if(!cv.width)return;const k=lengkap();g.viewport(0,0,cv.width,cv.height);g.disable(g.BLEND);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.useProgram(PL.p);g.uniform1f(PL.u("redup"),sel?.55:1);g.drawArrays(g.TRIANGLES,0,3);
 g.enable(g.DEPTH_TEST);g.useProgram(PU.p);g.uniformMatrix4fv(PU.u("M"),false,k.M);g.uniformMatrix4fv(PU.u("S"),false,SB);g.uniform3fv(PU.u("mata"),k.o);g.uniform3fv(PU.u("sun"),MAT);g.uniform1i(PU.u("pilih"),sel);g.uniform1f(PU.u("tembus"),0);g.uniform1f(PU.u("air"),adaAir?1:0);g.bindTexture(g.TEXTURE_2D,tb);
 gmbr(0,adaAir?NO:NP);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
 if(adaAir){g.enable(g.CULL_FACE);g.cullFace(g.FRONT);gmbr(...TANAH);gmbr(...AIR);g.cullFace(g.BACK);gmbr(...TANAH);gmbr(...AIR);g.disable(g.CULL_FACE);gmbr(...MUKA)}
 if(sel){g.disable(g.DEPTH_TEST);g.uniform1f(PU.u("tembus"),.30);gmbr(0,NP);g.enable(g.DEPTH_TEST)}g.depthMask(true)}
const minta=()=>{if(!antre)antre=requestAnimationFrame(lukis)};
function ukur(){const s=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*s),h=Math.round(cv.clientHeight*s);if(w&&h&&(w!==cv.width||h!==cv.height)){cv.width=w;cv.height=h}minta()}
new ResizeObserver(ukur).observe(cv);
const batas=()=>{K.p=Math.max(-.25,Math.min(1.45,K.p));K.d=Math.max(14,Math.min(330,K.d));K.t=K.t.map((v,i)=>i<2?Math.max(-45,Math.min(45,v)):Math.max(-85,Math.min(45,v)))};
const geser=(dx,dy)=>{const k=lengkap(),s=2*k.f*K.d/cv.clientHeight;K.t=tmb(tmb(K.t,k.x,-dx*s),k.y,dy*s)};
function zum(f,x=cv.clientWidth/2,y=cv.clientHeight/2){const d=K.d;K.d=d/f;batas();const r=1-K.d/d,k=lengkap(),s=2*k.f*d/cv.clientHeight;K.t=tmb(tmb(K.t,k.x,(x-cv.clientWidth/2)*s*r),k.y,-(y-cv.clientHeight/2)*s*r);batas();minta()}
// bagian apa yang ada di bawah jari
const fI=g.createFramebuffer(),rW=g.createRenderbuffer(),rZ=g.createRenderbuffer();let uk="";
function kena(x,y){const W=cv.width,H=cv.height;g.bindFramebuffer(g.FRAMEBUFFER,fI);if(uk!==W+"x"+H){uk=W+"x"+H;g.bindRenderbuffer(g.RENDERBUFFER,rW);g.renderbufferStorage(g.RENDERBUFFER,g.RGBA8,W,H);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,rW);g.bindRenderbuffer(g.RENDERBUFFER,rZ);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,W,H);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rZ)}
 g.viewport(0,0,W,H);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(PI3.p);g.uniformMatrix4fv(PI3.u("M"),false,lengkap().M);gmbr(0,adaAir?NO:NP);
 const s=W/cv.clientWidth,j=Math.round(9*s),n=2*j+1,b=new Uint8Array(n*n*4);g.readPixels(Math.round(x*s)-j,H-Math.round(y*s)-j,n,n,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.FRAMEBUFFER,null);let q=1e9,t=0;for(let i=0;i<n*n;i++)if(b[i*4]){const e=(i%n-j)**2+((i/n|0)-j)**2;if(e<q){q=e;t=b[i*4]}}return NAMA3D[t]||null}
// ---------- jari, tetikus, papan ketik
const J=new Map();let gerak=0,jrk=0,tgh=null;const letak=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!J.size)gerak=0;J.set(e.pointerId,letak(e));jrk=0;if(J.size>1)gerak=99};
cv.onpointermove=e=>{const a=J.get(e.pointerId);if(!a)return;const b=letak(e),dx=b[0]-a[0],dy=b[1]-a[1];J.set(e.pointerId,b);gerak+=Math.hypot(dx,dy);
 if(J.size===1){if(gerak<5)return;if(e.buttons&2||e.shiftKey)geser(dx,dy);else{K.y-=dx*.0075;K.p+=dy*.0065}}
 else{const[p,q]=[...J.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(jrk){geser(m[0]-tgh[0],m[1]-tgh[1]);zum(d/jrk,...m)}jrk=d;tgh=m}
 batas();minta()};
cv.onpointerup=e=>{const a=J.get(e.pointerId);J.delete(e.pointerId);jrk=0;if(a&&!J.size&&gerak<5&&e.button===0){const k=kena(...a);if(k)opsi.pilih(k)}};
cv.onpointercancel=e=>{J.delete(e.pointerId);jrk=0};cv.oncontextmenu=e=>e.preventDefault();
cv.addEventListener("wheel",e=>{e.preventDefault();zum(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.0028),...letak(e))},{passive:false});
cv.onkeydown=e=>{const a={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(a){e.preventDefault();K.y+=a[0];K.p+=a[1];batas();minta()}else if(e.key==="+"||e.key==="=")zum(1.25);else if(e.key==="-")zum(.8)};
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();opsi.hilang&&opsi.hilang()});
ukur();return{sorot(k){sel=Math.max(0,NAMA3D.indexOf(k||""));minta()},perbesar:zum,awal(){K={...AWAL,t:[...AWAL.t]};minta()},ukur,air(v){adaAir=v;minta()},kena,kamera:()=>K,lukis}}
