// 3D without a graphics card: the few WebGL calls these viewers use, drawn by the processor.
function softGL(canvas){
 const g=canvas.getContext('2d');if(!g)return null;
 const off=document.createElement('canvas'),og=off.getContext('2d'),u={},caps={},A={soft:true,redraw:null},none=()=>{};
 ['VERTEX_SHADER','FRAGMENT_SHADER','COMPILE_STATUS','ARRAY_BUFFER','STATIC_DRAW','FLOAT','TEXTURE_2D','RGB','UNSIGNED_BYTE','TEXTURE_MIN_FILTER','LINEAR_MIPMAP_LINEAR','DEPTH_TEST','LEQUAL','BLEND','SRC_ALPHA','ONE_MINUS_SRC_ALPHA','TRIANGLES','LINES'].forEach((n,i)=>A[n]=i+1);A.COLOR_BUFFER_BIT=1;A.DEPTH_BUFFER_BIT=2;
 for(const n of['shaderSource','compileShader','attachShader','linkProgram','useProgram','enableVertexAttribArray','bindAttribLocation','generateMipmap','texParameteri','depthFunc','blendFunc'])A[n]=none;
 for(const n of['createShader','createProgram','createBuffer','createTexture','createVertexArray','getExtension'])A[n]=()=>({});
 A.getShaderParameter=()=>true;A.getShaderInfoLog=()=>'';A.getUniformLocation=(p,n)=>n;A.getAttribLocation=()=>0;
 let W=1,H=1,w=0,h=0,k=1,img=null,px=null,zb=null,bg=0,array=null,vao={},tex=null,fast=.6,fine=false,timer=0,due=false,t0=0;
 A.bindBuffer=(t,b)=>{array=b};A.bufferData=(t,a)=>{array.a=a instanceof Float32Array?a:new Float32Array(a.buffer,a.byteOffset,a.byteLength/4)};
 A.bindVertexArray=v=>{vao=v||{}};A.vertexAttribPointer=()=>{vao.b=array};A.bindTexture=(t,q)=>{tex=q};
 A.texImage2D=(...a)=>{const s=a[a.length-1];if(!s.width)return;const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const q=c.getContext('2d');q.drawImage(s,0,0);let l={w:s.width,h:s.height,d:q.getImageData(0,0,s.width,s.height).data};tex.l=[l];
  while(l.w>1&&l.h>1){const n={w:l.w>>1,h:l.h>>1};n.d=new Uint8ClampedArray(n.w*n.h*4);for(let y=0;y<n.h;y++)for(let x=0;x<n.w;x++)for(let i=0;i<3;i++){const p=(2*y*l.w+2*x)*4+i;n.d[(y*n.w+x)*4+i]=(l.d[p]+l.d[p+4]+l.d[p+l.w*4]+l.d[p+l.w*4+4])/4}tex.l.push(n);l=n}};
 A.enable=c=>{caps[c]=1};A.disable=c=>{caps[c]=0};A.viewport=(x,y,a,b)=>{W=a;H=b};
 A.uniform1f=(n,a)=>{u[n]=a};A.uniform3f=(n,...a)=>{u[n]=a};A.uniform3fv=A.uniform2fv=(n,a)=>{u[n]=a};A.uniformMatrix4fv=(n,t,m)=>{u[n]=m};
 const pack=(r,q,b)=>(255<<24|(b>1?255:b<0?0:b*255)<<16|(q>1?255:q<0?0:q*255)<<8|(r>1?255:r<0?0:r*255))>>>0;
 A.clearColor=(r,q,b,a)=>{bg=a?pack(r,q,b):0};
 // quick and coarse while something moves, fine as soon as it rests
 A.clear=()=>{t0=performance.now();k=fine?Math.min(2,Math.max(1,Math.sqrt(5e6/(W*H)))):fast;const a=Math.max(1,Math.round(W*k)),b=Math.max(1,Math.round(H*k));if(a!==w||b!==h||!img){w=a;h=b;off.width=w;off.height=h;img=og.createImageData(w,h);px=new Uint32Array(img.data.buffer);zb=new Float32Array(w*h)}px.fill(bg);zb.fill(1e9);
  if(!due){due=true;queueMicrotask(show)}};
 function show(){due=false;og.putImageData(img,0,0);g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(off,0,0,W,H);const ms=performance.now()-t0;clearTimeout(timer);if(fine)fine=false;else{fast=Math.max(.55,Math.min(1,fast*Math.sqrt(Math.max(.4,Math.min(1.6,38/ms)))));timer=setTimeout(()=>{fine=true;if(A.redraw)A.redraw();fine=false},170)}}
 const [X,Y,Z,Q,S,T]=[0,0,0,0,0,0].map(()=>new Float64Array(3));
 // wood of the inlay board, worked out once for every part
 const grain={},hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const p=hash(i,j),q=hash(i,j+1);return(p+(hash(i+1,j)-p)*a)*(1-b)+(q+(hash(i+1,j+1)-q)*a)*b};
 const wood=s=>{if(!grain[s]){const o=grain[s]=new Float32Array(1024*768);for(let j=0;j<768;j++)for(let i=0;i<1024;i++){const x=i*.5*.012+s*7,y=j*.5*.16+s*3,n=noise(x*.7,y*.7)*2;o[j*1024+i]=.8+.36*(noise(x+n,y*2+n)*.5+noise(x*3,y*11)*.3+noise(x*6,y*40)*.2)}}return grain[s]};
 function tri(paint){// paint: 0 one colour, 1 picture, 2 wood
  const x0=X[0],y0=Y[0],x1=X[1],y1=Y[1],x2=X[2],y2=Y[2],ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!ar||ar!==ar)return;
  const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),bot=Math.min(h-1,Math.ceil(Math.max(y0,y1,y2)-.5)-1);if(top>bot)return;
  const dx=v=>((v[1]-v[0])*(y2-y0)-(v[2]-v[0])*(y1-y0))/ar,dy=v=>((v[2]-v[0])*(x1-x0)-(v[1]-v[0])*(x2-x0))/ar,zx=dx(Z),zy=dy(Z),test=caps[A.DEPTH_TEST],al=caps[A.BLEND]?u.alpha:1,r=C[0],q=C[1],b=C[2],solid=pack(r,q,b);
  let sx,sy,tx,ty,qx,qy,L,D,mw,mh,gr;if(paint){sx=dx(S);sy=dy(S);tx=dx(T);ty=dy(T)}
  if(paint===1){const f=tex.l[0],e=Math.max(Math.hypot(sx*f.w,tx*f.h),Math.hypot(sy*f.w,ty*f.h));L=tex.l[Math.max(0,Math.min(tex.l.length-1,Math.round(Math.log2(e||1))))];D=L.d;mw=L.w;mh=L.h}else if(paint===2){qx=dx(Q);qy=dy(Q);gr=wood(u.seed)}
  for(let y=top;y<=bot;y++){const c=y+.5;let lo=1e9,hi=-1e9;
   if((y0<=c)!==(y1<=c)){const x=x0+(c-y0)*(x1-x0)/(y1-y0);if(x<lo)lo=x;if(x>hi)hi=x}if((y1<=c)!==(y2<=c)){const x=x1+(c-y1)*(x2-x1)/(y2-y1);if(x<lo)lo=x;if(x>hi)hi=x}if((y2<=c)!==(y0<=c)){const x=x2+(c-y2)*(x0-x2)/(y0-y2);if(x<lo)lo=x;if(x>hi)hi=x}
   const a=Math.max(0,Math.ceil(lo-.5)),e=Math.min(w-1,Math.ceil(hi-.5)-1);if(a>e)continue;const rx=a+.5-x0,ry=c-y0;let z=Z[0]+rx*zx+ry*zy,i=y*w+a;const end=y*w+e;
   if(!paint){if(al<1){for(;i<=end;i++){const p=px[i];px[i]=(255<<24|((p>>16&255)*(1-al)+b*255*al)<<16|((p>>8&255)*(1-al)+q*255*al)<<8|((p&255)*(1-al)+r*255*al))>>>0}}else for(;i<=end;i++,z+=zx)if(!test||z<=zb[i]){if(test)zb[i]=z;px[i]=solid}continue}
   let s=S[0]+rx*sx+ry*sy,t=T[0]+rx*tx+ry*ty;
   if(paint===1){for(;i<=end;i++,z+=zx,s+=sx,t+=tx)if(z<=zb[i]){zb[i]=z;const o=(Math.min(mh-1,(t-Math.floor(t))*mh|0)*mw+Math.min(mw-1,(s-Math.floor(s))*mw|0))*4;px[i]=pack(D[o]/255*K+J[0],D[o+1]/255*K+J[1],D[o+2]/255*K+J[2])}}
   else{let v=Q[0]+rx*qx+ry*qy;for(;i<=end;i++,z+=zx,s+=sx,t+=tx,v+=qx)if(z<=zb[i]){zb[i]=z;const m=1/v,j=gr[(Math.max(0,Math.min(767,t*m*2|0))<<10)+Math.max(0,Math.min(1023,s*m*2|0))];px[i]=pack(r*j,q*j,b*j)}}}}
 let C=[0,0,0],K=1,J=[0,0,0];
 function line(){const n=Math.ceil(Math.max(Math.abs(X[1]-X[0]),Math.abs(Y[1]-Y[0])))||1;if(n>2e4)return;const fat=k>1.4,c=pack(C[0],C[1],C[2]),steep=Math.abs(Y[1]-Y[0])>Math.abs(X[1]-X[0]);for(let i=0;i<=n;i++){const f=i/n,x=X[0]+(X[1]-X[0])*f|0,y=Y[0]+(Y[1]-Y[0])*f|0,z=Z[0]+(Z[1]-Z[0])*f;if(x<0||y<0||x>=w||y>=h)continue;const p=y*w+x;if(z<=zb[p]){zb[p]=z;px[p]=c}if(fat){const o=steep?(x+1<w?p+1:p):(y+1<h?p+w:p);if(z<=zb[o]){zb[o]=z;px[o]=c}}}}
 const mix=(a,b,t)=>a+(b-a)*t,sun=[-.3/1.0169,.5/1.0169,.82/1.0169].map((v,i,a)=>v/Math.hypot(...a)),lamp=[-.45,-.5,.9].map((v,i,a)=>v/Math.hypot(...a));
 A.drawArrays=(mode,first,count)=>{const a=vao.b&&vao.b.a;if(!a)return;const board=!u.V,n=mode===A.LINES?2:3,near=u.near_||0;let m;
  if(board)m=u.m;else{const V=u.V,M=u.M;m=new Float64Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let q=0;q<4;q++)m[j*4+i]+=V[q*4+i]*M[j*4+q]}
  const pic=!board&&u.tex>.5&&u.flat_<.5&&tex&&tex.l,E=[0,0,0,0,0,0,0,0,0],ex=board?0:u.as[0]*2/w,ey=board?0:u.as[1]*2/h,ez=board?0:u.as[2];
  const m0=m[0],m1=m[1],m2=m[2],m4=m[4],m5=m[5],m6=m[6],m8=m[8],m9=m[9],m10=m[10],m12=m[12],m13=m[13],m14=m[14],w2=w/2,h2=h/2;
  if(!board&&u.flat_>.5)C=[mix(u.color[0],.3,u.dim),mix(u.color[1],.36,u.dim),mix(u.color[2],.43,u.dim)];
  for(let i=first*3,end=(first+count)*3;i<end;i+=n*3){
   if(!board)for(let j=0;j<n;j++){const x=a[i+j*3],y=a[i+j*3+1],z=a[i+j*3+2];X[j]=(m0*x+m4*y+m8*z+m12+1)*w2;Y[j]=(1-m1*x-m5*y-m9*z-m13)*h2;Z[j]=m2*x+m6*y+m10*z+m14-near}
   else for(let j=0;j<n;j++){const x=a[i+j*3],y=a[i+j*3+1],z=a[i+j*3+2]+(board?u.up:0),q=board?m[3]*x+m[7]*y+m[11]*z+m[15]:1,cx=(m[0]*x+m[4]*y+m[8]*z+m[12])/q,cy=(m[1]*x+m[5]*y+m[9]*z+m[13])/q,cz=(m[2]*x+m[6]*y+m[10]*z+m[14])/q;
    X[j]=(cx+1)*w/2;Y[j]=(1-cy)*h/2;Z[j]=cz-near;if(board){Q[j]=1/q;S[j]=x/q;T[j]=(y+1.25*a[i+j*3+2])/q}}
   if(n===2){line();continue}
   {const p=Y[0],q=Y[1],r=Y[2],lo=p<q?(p<r?p:r):(q<r?q:r),hi=p>q?(p>r?p:r):(q>r?q:r);if(hi<0||lo>h||Math.ceil(lo-.5)>=Math.ceil(hi-.5))continue;const a=X[0],b=X[1],c=X[2],l=a<b?(a<c?a:c):(b<c?b:c),o=a>b?(a>c?a:c):(b>c?b:c);if(o<0||l>w||Math.ceil(l-.5)>=Math.ceil(o-.5))continue}
   if(board){const p=a[i+3]-a[i],q=a[i+4]-a[i+1],r=a[i+5]-a[i+2],s=a[i+6]-a[i],t=a[i+7]-a[i+1],v=a[i+8]-a[i+2];let nx=q*v-r*t,ny=r*s-p*v,nz=p*t-q*s;const f=((X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0])>0?-1:1)/(Math.hypot(nx,ny,nz)||1);nx*=f;ny*=f;nz*=f;const l=.42+.58*Math.max(0,nx*lamp[0]+ny*lamp[1]+nz*lamp[2])+.12*Math.max(0,nz);C=[u.c[0]*l,u.c[1]*l,u.c[2]*l];tri(2);continue}
   if(u.flat_>.5){tri(0);continue}
   for(let j=0;j<3;j++){E[j*3]=X[j]*ex;E[j*3+1]=-Y[j]*ey;E[j*3+2]=-Z[j]*ez;if(pic){const o=u.org,p=a[i+j*3]-o[0],r=a[i+j*3+1]-o[1],s=a[i+j*3+2]-o[2];S[j]=(p*u.ga[0]+r*u.ga[1]+s*u.ga[2])/u.per[0];T[j]=(p*u.gb[0]+r*u.gb[1]+s*u.gb[2])/u.per[1]}}
   const p=E[3]-E[0],q=E[4]-E[1],r=E[5]-E[2],s=E[6]-E[0],t=E[7]-E[1],v=E[8]-E[2];let nx=q*v-r*t,ny=r*s-p*v,nz=p*t-q*s;const f=(nz<0?-1:1)/(Math.hypot(nx,ny,nz)||1),d=Math.max(0,(nx*sun[0]+ny*sun[1]+nz*sun[2])*f),sh=.5+.58*d,l=u.lit,o=u.dim,e=.7+.5*d;
   J=[(.31*l)*(1-o)+.27*e*o,(.69*l)*(1-o)+.34*e*o,l*(1-o)+.42*e*o];K=sh*(1-l)*(1-o);if(pic)tri(1);else{C=[u.color[0]*K+J[0],u.color[1]*K+J[1],u.color[2]*K+J[2]];tri(0)}}};
 return A}
// 3D view of the inlay board: drag to turn, wheel to zoom, slider lifts the plugs out of their pockets.
async function diBoard(box,url,nogpu){
 let canvas=box.querySelector('canvas');if(nogpu){const n=canvas.cloneNode();canvas.replaceWith(n);canvas=n}
 const lift=box.querySelector('input[type=range]'),gl=(nogpu?null:canvas.getContext('webgl2',{antialias:true}))||softGL(canvas);
 if(!gl){box.classList.add('no3d');return}
 canvas.addEventListener('webglcontextlost',()=>diBoard(box,url,true));
 if(!window.DI_BOARD)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no;document.head.append(s)});const d=window.DI_BOARD,[L,B,H]=d.size;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
 const p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
 in vec3 a;uniform mat4 m;uniform float up;out vec3 w;void main(){w=a;gl_Position=m*vec4(a.xy,a.z+up,1.);}`));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec3 w;uniform vec3 c,eye;uniform float seed;out vec4 o;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 q=normalize(cross(dFdx(w),dFdy(w)));vec2 g=vec2(w.x*.012+seed*7.,w.y*.16+w.z*.2+seed*3.);
 float r=n(g*vec2(1.,2.)+n(g*.7)*2.)*.5+n(g*vec2(3.,11.))*.3+n(g*vec2(6.,40.))*.2;vec3 k=c*(.80+.36*r);
 vec3 s=normalize(vec3(-.45,-.5,.9));float t=.42+.58*max(dot(q,s),0.)+.12*max(q.z,0.);o=vec4(pow(k*t,vec3(.94)),1.);}`));
 gl.linkProgram(p);gl.useProgram(p);const U=n=>gl.getUniformLocation(p,n),um=U('m'),uu=U('up'),uc=U('c'),us=U('seed');
 const parts=d.parts.map((q,i)=>{const b=Uint8Array.from(atob(q.data),c=>c.charCodeAt(0)),v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),3,gl.FLOAT,false,0,0);return{...q,v,i}});
 if(gl.soft)gl.redraw=()=>draw();
 let yaw=-.45,pitch=.85,zoom=1,want=0,queued=false;
 const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[i*4+j]+=b[i*4+k]*a[k*4+j];return r};
 function draw(){queued=false;const s=Math.min(devicePixelRatio||1,2),W=Math.round(canvas.clientWidth*s),Q=Math.round(canvas.clientHeight*s);if(!W)return;if(canvas.width!==W||canvas.height!==Q){canvas.width=W;canvas.height=Q}
  gl.viewport(0,0,W,Q);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const up=+lift.value,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),asp=W/Q,D=1100,f=4.1*zoom*Math.min(1,asp/1.5),mid=up*70;
  const T=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,-L/2,-B/2,-H/2-mid,1]);
  const R=new Float32Array([cy,sy*sp,-sy*cp,0,-sy,cy*sp,-cy*cp,0,0,cp,sp,0,0,0,-D,1]);
  const near=100,far=3000,P=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
  gl.uniformMatrix4fv(um,false,mul(P,mul(R,T)));
  for(const q of parts){gl.uniform1f(uu,q.lift*up*28);gl.uniform3fv(uc,q.color);gl.uniform1f(us,q.i);gl.bindVertexArray(q.v);gl.drawArrays(gl.TRIANGLES,0,q.n)}}
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
 const at=new Map();let gap=0;
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);at.set(e.pointerId,[e.clientX,e.clientY]);gap=0});
 canvas.addEventListener('pointermove',e=>{const o=at.get(e.pointerId);if(!o)return;if(at.size===1){yaw+=(e.clientX-o[0])*.008;pitch=Math.max(.05,Math.min(1.55,pitch+(e.clientY-o[1])*.008))}at.set(e.pointerId,[e.clientX,e.clientY]);if(at.size===2){const[a,b]=[...at.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom=Math.max(.6,Math.min(4,zoom*g/gap));gap=g}ask()});
 for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{at.delete(e.pointerId);gap=0});
 canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!box.matches(':focus-within'))return;e.preventDefault();zoom=Math.max(.6,Math.min(4,zoom*Math.exp(-e.deltaY*.001)));ask()},{passive:false});
 canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(k){yaw+=k[0];pitch=Math.max(.05,Math.min(1.55,pitch+k[1]));e.preventDefault();ask()}if(e.key==='+'||e.key==='='){zoom=Math.min(4,zoom*1.15);ask()}if(e.key==='-'){zoom=Math.max(.6,zoom/1.15);ask()}});
 lift.addEventListener('input',ask);new ResizeObserver(ask).observe(canvas);box.classList.add('ready');ask();
}
