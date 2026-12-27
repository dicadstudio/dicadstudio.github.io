// 3D without a graphics card: the few WebGL calls these viewers use, drawn by the processor.
function softGL(canvas){
 const g=canvas.getContext('2d');if(!g)return null;
 const off=document.createElement('canvas'),og=off.getContext('2d'),u={},caps={},A={soft:true,redraw:null},none=()=>{};
 ['VERTEX_SHADER','FRAGMENT_SHADER','COMPILE_STATUS','ARRAY_BUFFER','STATIC_DRAW','FLOAT','TEXTURE_2D','RGB','UNSIGNED_BYTE','TEXTURE_MIN_FILTER','LINEAR_MIPMAP_LINEAR','DEPTH_TEST','LEQUAL','BLEND','SRC_ALPHA','ONE_MINUS_SRC_ALPHA','TRIANGLES','LINES','R8','RED','TEXTURE_WRAP_S'].forEach((n,i)=>A[n]=i+1);A.COLOR_BUFFER_BIT=1;A.DEPTH_BUFFER_BIT=2;
 for(const n of['shaderSource','compileShader','attachShader','linkProgram','useProgram','enableVertexAttribArray','bindAttribLocation','generateMipmap','texParameteri','depthFunc','blendFunc'])A[n]=none;
 for(const n of['createShader','createProgram','createBuffer','createTexture','createVertexArray','getExtension'])A[n]=()=>({});
 A.getShaderParameter=()=>true;A.getShaderInfoLog=()=>'';A.getUniformLocation=(p,n)=>n;A.getAttribLocation=()=>0;
 let W=1,H=1,w=0,h=0,k=1,img=null,px=null,zb=null,bg=0,array=null,vao={},tex=null,fast=.6,fine=false,timer=0,due=false,t0=0;
 A.bindBuffer=(t,b)=>{array=b};A.bufferData=(t,a)=>{array.a=a instanceof Float32Array?a:new Float32Array(a.buffer,a.byteOffset,a.byteLength/4)};
 A.bindVertexArray=v=>{vao=v||{}};A.vertexAttribPointer=()=>{vao.b=array};A.bindTexture=(t,q)=>{tex=q};
 A.texImage2D=(...a)=>{const s=a[a.length-1];if(!s||!s.width)return;const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const q=c.getContext('2d');q.drawImage(s,0,0);let l={w:s.width,h:s.height,d:q.getImageData(0,0,s.width,s.height).data};tex.l=[l];
  while(l.w>1&&l.h>1){const n={w:l.w>>1,h:l.h>>1};n.d=new Uint8ClampedArray(n.w*n.h*4);for(let y=0;y<n.h;y++)for(let x=0;x<n.w;x++)for(let i=0;i<3;i++){const p=(2*y*l.w+2*x)*4+i;n.d[(y*n.w+x)*4+i]=(l.d[p]+l.d[p+4]+l.d[p+l.w*4]+l.d[p+l.w*4+4])/4}tex.l.push(n);l=n}};
 A.enable=c=>{caps[c]=1};A.disable=c=>{caps[c]=0};A.viewport=(x,y,a,b)=>{W=a;H=b};
 A.uniform1f=(n,a)=>{u[n]=a};A.uniform3f=(n,...a)=>{u[n]=a};A.uniform3fv=A.uniform2fv=(n,a)=>{u[n]=a};A.uniformMatrix4fv=(n,t,m)=>{u[n]=m};
 const pack=(r,q,b)=>(255<<24|(b>1?255:b<0?0:b*255)<<16|(q>1?255:q<0?0:q*255)<<8|(r>1?255:r<0?0:r*255))>>>0;
 A.clearColor=(r,q,b,a)=>{bg=a?pack(r,q,b):0};
 // quick and coarse while something moves, fine as soon as it rests
 A.clear=()=>{t0=performance.now();k=fine?Math.min(2,Math.max(1,Math.sqrt(5e6/(W*H)))):fast;const a=Math.max(1,Math.round(W*k)),b=Math.max(1,Math.round(H*k));if(a!==w||b!==h||!img){w=a;h=b;off.width=w;off.height=h;img=og.createImageData(w,h);px=new Uint32Array(img.data.buffer);zb=new Float32Array(w*h)}px.fill(bg);zb.fill(1e9);
  if(!due){due=true;queueMicrotask(show)}};
 function show(){due=false;og.putImageData(img,0,0);g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(off,0,0,W,H);const ms=performance.now()-t0;clearTimeout(timer);if(fine)fine=false;else{fast=Math.max(.55,Math.min(1,fast*Math.sqrt(Math.max(.4,Math.min(1.6,38/ms)))));if(A.redraw)timer=setTimeout(()=>{fine=true;A.redraw();fine=false},170)}}
 const [X,Y,Z,Q,S,T]=[0,0,0,0,0,0].map(()=>new Float64Array(3));
 function tri(paint){// paint: 0 one colour, 1 picture, 2 wood
  const x0=X[0],y0=Y[0],x1=X[1],y1=Y[1],x2=X[2],y2=Y[2],ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!ar||ar!==ar)return;
  const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),bot=Math.min(h-1,Math.ceil(Math.max(y0,y1,y2)-.5)-1);if(top>bot)return;
  const dx=v=>((v[1]-v[0])*(y2-y0)-(v[2]-v[0])*(y1-y0))/ar,dy=v=>((v[2]-v[0])*(x1-x0)-(v[1]-v[0])*(x2-x0))/ar,zx=dx(Z),zy=dy(Z),test=caps[A.DEPTH_TEST],al=caps[A.BLEND]?u.alpha:1,r=C[0],q=C[1],b=C[2],solid=pack(r,q,b);
  let sx,sy,tx,ty,qx,qy,L,D,mw,mh,gr;if(paint){sx=dx(S);sy=dy(S);tx=dx(T);ty=dy(T)}
  if(paint===1){const f=tex.l[0],e=Math.max(Math.hypot(sx*f.w,tx*f.h),Math.hypot(sy*f.w,ty*f.h));L=tex.l[Math.max(0,Math.min(tex.l.length-1,Math.round(Math.log2(e||1))))];D=L.d;mw=L.w;mh=L.h}else if(paint===2){qx=dx(Q);qy=dy(Q);gr=woodOf()}
  for(let y=top;y<=bot;y++){const c=y+.5;let lo=1e9,hi=-1e9;
   if((y0<=c)!==(y1<=c)){const x=x0+(c-y0)*(x1-x0)/(y1-y0);if(x<lo)lo=x;if(x>hi)hi=x}if((y1<=c)!==(y2<=c)){const x=x1+(c-y1)*(x2-x1)/(y2-y1);if(x<lo)lo=x;if(x>hi)hi=x}if((y2<=c)!==(y0<=c)){const x=x2+(c-y2)*(x0-x2)/(y0-y2);if(x<lo)lo=x;if(x>hi)hi=x}
   const a=Math.max(0,Math.ceil(lo-.5)),e=Math.min(w-1,Math.ceil(hi-.5)-1);if(a>e)continue;const rx=a+.5-x0,ry=c-y0;let z=Z[0]+rx*zx+ry*zy,i=y*w+a;const end=y*w+e;
   if(!paint){if(al<1){for(;i<=end;i++){const p=px[i];px[i]=(255<<24|((p>>16&255)*(1-al)+b*255*al)<<16|((p>>8&255)*(1-al)+q*255*al)<<8|((p&255)*(1-al)+r*255*al))>>>0}}else for(;i<=end;i++,z+=zx)if(!test||z<=zb[i]){if(test)zb[i]=z;px[i]=solid}continue}
   let s=S[0]+rx*sx+ry*sy,t=T[0]+rx*tx+ry*ty;
   if(paint===1){for(;i<=end;i++,z+=zx,s+=sx,t+=tx)if(z<=zb[i]){zb[i]=z;const o=(Math.min(mh-1,(t-Math.floor(t))*mh|0)*mw+Math.min(mw-1,(s-Math.floor(s))*mw|0))*4;px[i]=pack(D[o]/255*K+J[0],D[o+1]/255*K+J[1],D[o+2]/255*K+J[2])}}
   else{let v=Q[0]+rx*qx+ry*qy;for(;i<=end;i++,z+=zx,s+=sx,t+=tx,v+=qx)if(z<=zb[i]){zb[i]=z;const m=1/v,j=.8+.36/255*gr[(Math.max(0,Math.min(1023,t*m*2+u.seed*90|0))<<11)+Math.max(0,Math.min(2047,s*m*2+u.seed*137|0))];px[i]=pack(r*j,q*j,b*j)}}}}
 let C=[0,0,0],K=1,J=[0,0,0];
 function line(){const n=Math.ceil(Math.max(Math.abs(X[1]-X[0]),Math.abs(Y[1]-Y[0])))||1;if(n>2e4)return;const fat=k>1.4,c=pack(C[0],C[1],C[2]),steep=Math.abs(Y[1]-Y[0])>Math.abs(X[1]-X[0]);for(let i=0;i<=n;i++){const f=i/n,x=X[0]+(X[1]-X[0])*f|0,y=Y[0]+(Y[1]-Y[0])*f|0,z=Z[0]+(Z[1]-Z[0])*f;if(x<0||y<0||x>=w||y>=h)continue;const p=y*w+x;if(z<=zb[p]){zb[p]=z;px[p]=c}if(fat){const o=steep?(x+1<w?p+1:p):(y+1<h?p+w:p);if(z<=zb[o]){zb[o]=z;px[o]=c}}}}
 const mix=(a,b,t)=>a+(b-a)*t,sun=[-.3/1.0169,.5/1.0169,.82/1.0169].map((v,i,a)=>v/Math.hypot(...a)),lamp=[-.45,-.5,.9].map((v,i,a)=>v/Math.hypot(...a));
 A.drawArrays=(mode,first,count)=>{const a=vao.b&&vao.b.a;if(!a)return;const board=!u.V,n=mode===A.LINES?2:3,near=u.near_||0;let m;
  if(board)m=u.m;else{const V=u.V,M=u.M;m=new Float64Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let q=0;q<4;q++)m[j*4+i]+=V[q*4+i]*M[j*4+q]}
  const pic=!board&&u.tex>.5&&u.flat_<.5&&tex&&tex.l,E=[0,0,0,0,0,0,0,0,0],ex=board?0:u.as[0]*2/w,ey=board?0:u.as[1]*2/h,ez=board?0:u.as[2];
  const m0=m[0],m1=m[1],m2=m[2],m4=m[4],m5=m[5],m6=m[6],m8=m[8],m9=m[9],m10=m[10],m12=m[12],m13=m[13],m14=m[14],w2=w/2,h2=h/2;
  if(!board&&u.flat_>.5)C=[mix(u.color[0],.55,u.dim),mix(u.color[1],.59,u.dim),mix(u.color[2],.63,u.dim)];
  for(let i=first*3,end=(first+count)*3;i<end;i+=n*3){
   if(!board)for(let j=0;j<n;j++){const x=a[i+j*3],y=a[i+j*3+1],z=a[i+j*3+2];X[j]=(m0*x+m4*y+m8*z+m12+1)*w2;Y[j]=(1-m1*x-m5*y-m9*z-m13)*h2;Z[j]=m2*x+m6*y+m10*z+m14-near}
   else for(let j=0;j<n;j++){const x=a[i+j*3],y=a[i+j*3+1],z=a[i+j*3+2]+(board?u.up:0),q=board?m[3]*x+m[7]*y+m[11]*z+m[15]:1,cx=(m[0]*x+m[4]*y+m[8]*z+m[12])/q,cy=(m[1]*x+m[5]*y+m[9]*z+m[13])/q,cz=(m[2]*x+m[6]*y+m[10]*z+m[14])/q;
    X[j]=(cx+1)*w/2;Y[j]=(1-cy)*h/2;Z[j]=cz-near;if(board){Q[j]=1/q;S[j]=x/q;T[j]=(y+1.25*a[i+j*3+2])/q}}
   if(n===2){line();continue}
   {const p=Y[0],q=Y[1],r=Y[2],lo=p<q?(p<r?p:r):(q<r?q:r),hi=p>q?(p>r?p:r):(q>r?q:r);if(hi<0||lo>h||Math.ceil(lo-.5)>=Math.ceil(hi-.5))continue;const a=X[0],b=X[1],c=X[2],l=a<b?(a<c?a:c):(b<c?b:c),o=a>b?(a>c?a:c):(b>c?b:c);if(o<0||l>w||Math.ceil(l-.5)>=Math.ceil(o-.5))continue}
   if(board){const p=a[i+3]-a[i],q=a[i+4]-a[i+1],r=a[i+5]-a[i+2],s=a[i+6]-a[i],t=a[i+7]-a[i+1],v=a[i+8]-a[i+2];let nx=q*v-r*t,ny=r*s-p*v,nz=p*t-q*s;const f=((X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0])>0?-1:1)/(Math.hypot(nx,ny,nz)||1);nx*=f;ny*=f;nz*=f;const l=.42+.58*Math.max(0,nx*lamp[0]+ny*lamp[1]+nz*lamp[2])+.12*Math.max(0,nz);C=[u.c[0]*l,u.c[1]*l,u.c[2]*l];tri(2);continue}
   if(u.flat_>.5){tri(0);continue}
   for(let j=0;j<3;j++){E[j*3]=X[j]*ex;E[j*3+1]=-Y[j]*ey;E[j*3+2]=-Z[j]*ez;if(pic){const o=u.org,p=a[i+j*3]-o[0],r=a[i+j*3+1]-o[1],s=a[i+j*3+2]-o[2];S[j]=(p*u.ga[0]+r*u.ga[1]+s*u.ga[2])/u.per[0];T[j]=(p*u.gb[0]+r*u.gb[1]+s*u.gb[2])/u.per[1]}}
   const p=E[3]-E[0],q=E[4]-E[1],r=E[5]-E[2],s=E[6]-E[0],t=E[7]-E[1],v=E[8]-E[2];let nx=q*v-r*t,ny=r*s-p*v,nz=p*t-q*s;const f=(nz<0?-1:1)/(Math.hypot(nx,ny,nz)||1),sv=u.sunv,uv=u.upv,d=Math.max(0,(nx*sv[0]+ny*sv[1]+nz*sv[2])*f),sh=.52+.2*(.5+.5*(nx*uv[0]+ny*uv[1]+nz*uv[2])*f)+.36*d,l=u.lit,o=u.dim,e=.8+.25*d;
   J=[(.31*l)*(1-o)+.72*e*o,(.69*l)*(1-o)+.76*e*o,l*(1-o)+.80*e*o];K=sh*(1-l)*(1-o);if(pic)tri(1);else{C=[u.color[0]*K+J[0],u.color[1]*K+J[1],u.color[2]*K+J[2]];tri(0)}}};
 return A}
// The picture at rest: sun, soft shadows, shaded corners and smooth edges, worked out by the processor.
const STILL={wood:{},lin:new Float32Array(256),out:new Uint8ClampedArray(4097)};for(let i=0;i<256;i++)STILL.lin[i]=Math.pow(i/255,2.2);for(let i=0;i<=4096;i++)STILL.out[i]=Math.round(255*Math.pow(i/4096,1/2.2));
// one sheet of wood, two samples a millimetre; every part is cut from its own place in it
function woodOf(){if(STILL.wood.t)return STILL.wood.t;const R=new Float32Array(65536);let q=7;for(let i=0;i<65536;i++){q=q*16807%2147483647;R[i]=q/2147483647}const noise=(x,y)=>{const i=x|0,j=y|0;let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const p=(i&255)|(j&255)<<8,n=(i+1&255)|(j&255)<<8,r=(i&255)|(j+1&255)<<8,s=(i+1&255)|(j+1&255)<<8;return(R[p]+(R[n]-R[p])*a)*(1-b)+(R[r]+(R[s]-R[r])*a)*b},o=STILL.wood.t=new Uint8Array(2048*1024);
 for(let j=0;j<1024;j++)for(let i=0;i<2048;i++){const x=i*.006,y=j*.08,n=noise(x*.7,y*.7)*2;o[j*2048+i]=255*(noise(x+n,y*2+n)*.5+noise(x*3,y*11%256)*.3+noise(x*6,y*40%256)*.2)}return o}
function inv4(m){const a=[];for(let r=0;r<4;r++)a.push([m[r],m[r+4],m[r+8],m[r+12],...[0,1,2,3].map(c=>c===r?1:0)]);for(let c=0;c<4;c++){let p=c;for(let r=c+1;r<4;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];const d=a[c][c];for(let k=0;k<8;k++)a[c][k]/=d;for(let r=0;r<4;r++)if(r!==c){const f=a[r][c];if(f)for(let k=0;k<8;k++)a[r][k]-=f*a[c][k]}}const o=new Float64Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=a[r][c+4];return o}
// o: W,H pixels, m world to clip, persp [near,far] or null, eye(x) direction to the viewer, sun, right, up, list of {a,from,count,M,color,pic,wood,lit}, lines, ground z, size, bg or null, dim
async function still(o,alive){
 const {W,H,m,list,sun}=o,phone=Math.min(screen.width,screen.height)<700,s=Math.max(1,Math.min(3,Math.floor(Math.sqrt((phone?2.6e6:5.5e6)/(W*H))))),w=W*s,h=H*s,zb=new Float32Array(w*h).fill(1e9),tb=new Int32Array(w*h),pb=new Uint16Array(w*h),mark=new Uint8Array(w*h);
 let t0=performance.now();const rest=async()=>{if(performance.now()-t0<14)return true;await new Promise(r=>setTimeout(r));t0=performance.now();return alive()};
 // fill triangles: id 0 depth only, else depth and part, mask marks the lit parts through everything
 const fill=(a,from,count,m,w,h,z,id,mask)=>{const m0=m[0],m1=m[1],m2=m[2],m3=m[3],m4=m[4],m5=m[5],m6=m[6],m7=m[7],m8=m[8],m9=m[9],m10=m[10],m11=m[11],m12=m[12],m13=m[13],m14=m[14],m15=m[15],per=m3||m7||m11,w2=w/2,h2=h/2;
  for(let i=from*3,e=(from+count)*3;i<e;i+=9){let q=1;const f=j=>{};let x=a[i],y=a[i+1],c=a[i+2];if(per)q=1/(m3*x+m7*y+m11*c+m15);const x0=((m0*x+m4*y+m8*c+m12)*q+1)*w2,y0=(1-(m1*x+m5*y+m9*c+m13)*q)*h2,z0=(m2*x+m6*y+m10*c+m14)*q;
   x=a[i+3];y=a[i+4];c=a[i+5];if(per)q=1/(m3*x+m7*y+m11*c+m15);const x1=((m0*x+m4*y+m8*c+m12)*q+1)*w2,y1=(1-(m1*x+m5*y+m9*c+m13)*q)*h2,z1=(m2*x+m6*y+m10*c+m14)*q;
   x=a[i+6];y=a[i+7];c=a[i+8];if(per)q=1/(m3*x+m7*y+m11*c+m15);const x2=((m0*x+m4*y+m8*c+m12)*q+1)*w2,y2=(1-(m1*x+m5*y+m9*c+m13)*q)*h2,z2=(m2*x+m6*y+m10*c+m14)*q;
   const lo=y0<y1?(y0<y2?y0:y2):(y1<y2?y1:y2),hi=y0>y1?(y0>y2?y0:y2):(y1>y2?y1:y2),top=Math.max(0,Math.ceil(lo-.5)),bot=Math.min(h-1,Math.ceil(hi-.5)-1);if(top>bot)continue;const l=x0<x1?(x0<x2?x0:x2):(x1<x2?x1:x2),r=x0>x1?(x0>x2?x0:x2):(x1>x2?x1:x2);if(r<0||l>w||Math.ceil(l-.5)>Math.ceil(r-.5)-1)continue;
   const ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!ar)continue;const zx=((z1-z0)*(y2-y0)-(z2-z0)*(y1-y0))/ar,zy=((z2-z0)*(x1-x0)-(z1-z0)*(x2-x0))/ar;
   for(let yy=top;yy<=bot;yy++){const c=yy+.5;let p=1e9,g=-1e9;if((y0<=c)!==(y1<=c)){const t=x0+(c-y0)*(x1-x0)/(y1-y0);if(t<p)p=t;if(t>g)g=t}if((y1<=c)!==(y2<=c)){const t=x1+(c-y1)*(x2-x1)/(y2-y1);if(t<p)p=t;if(t>g)g=t}if((y2<=c)!==(y0<=c)){const t=x2+(c-y2)*(x0-x2)/(y0-y2);if(t<p)p=t;if(t>g)g=t}
    const b=Math.max(0,Math.ceil(p-.5)),n=yy*w+Math.min(w-1,Math.ceil(g-.5)-1);let k=yy*w+b,v=z0+(b+.5-x0)*zx+(c-y0)*zy;if(mask)for(;k<=n;k++)mask[k]|=2;else if(id)for(;k<=n;k++,v+=zx){if(v<zb[k]&&v>-1){zb[k]=v;tb[k]=i;pb[k]=id}}else for(;k<=n;k++,v+=zx)if(v<z[k])z[k]=v}}};
 const times=(a,b)=>{if(!b)return a;const q=new Float64Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)q[j*4+i]+=a[k*4+i]*b[j*4+k];return q},part=12000;
 const all=async(m,w,h,z,own,only,mask)=>{for(let n=0;n<list.length;n++){const q=list[n];if(only&&!q.lit)continue;const k=times(m,q.M);for(let f=0;f<q.count;f+=part){fill(q.a,q.from+f,Math.min(part,q.count-f),k,w,h,z,own?n+1:0,mask);if(!await rest())return false}}return true};
 if(!await all(m,w,h,zb,true))return null;if(o.dim&&!await all(m,w,h,zb,false,true,mark))return null;
 for(const q of o.lines||[]){const k=times(m,q.M),a=q.a;for(let i=q.from*3,e=(q.from+q.count)*3;i<e;i+=6){const P=[0,3].map(d=>{const x=a[i+d],y=a[i+d+1],z=a[i+d+2];return[(k[0]*x+k[4]*y+k[8]*z+k[12]+1)*w/2,(1-k[1]*x-k[5]*y-k[9]*z-k[13])*h/2,k[2]*x+k[6]*y+k[10]*z+k[14]-o.lift]}),[A,B]=P,n=Math.ceil(Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1])))||1;if(n>3e4)continue;const st=Math.abs(B[1]-A[1])>Math.abs(B[0]-A[0]);for(let j=0;j<=n;j++){const t=j/n,x=A[0]+(B[0]-A[0])*t|0,y=A[1]+(B[1]-A[1])*t|0,z=A[2]+(B[2]-A[2])*t;for(let u=0;u<(s>1?2:1);u++){const X=x+(st?u:0),Y=y+(st?0:u);if(X<0||Y<0||X>=w||Y>=h)continue;const p=Y*w+X;if(z<=zb[p])mark[p]|=1}}}if(!await rest())return null}
 // shadow of the sun, and shade right under the model
 const S=phone?1536:2048,N=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mid=o.mid,R=o.size;
 const from=L=>{const x=N(Math.abs(L[2])>.99?[1,0,0]:cross([0,0,1],L)),y=cross(L,x),d=v=>v[0]*mid[0]+v[1]*mid[1]+v[2]*mid[2],k=1/R;return new Float64Array([x[0]*k,y[0]*k,-L[0]*k,0,x[1]*k,y[1]*k,-L[1]*k,0,x[2]*k,y[2]*k,-L[2]*k,0,-d(x)*k,-d(y)*k,d(L)*k,1])};
 const Q=from(sun),sm=new Float32Array(S*S).fill(1e9);if(!await all(Q,S,S,sm))return null;
 const T=256,tm=new Float32Array(T*T).fill(1e9);let tq=null;if(o.ground!==null){tq=from([0,0,1]);if(!await all(tq,T,T,tm))return null;let a=Float32Array.from(tm,z=>z<1e8?1:0);for(let r=0;r<3;r++){for(const[dx,dy]of[[1,T],[T,1]]){const b=new Float32Array(T*T);for(let i=0;i<T;i++){let sum=0;for(let j=-4;j<T;j++){if(j+4<T)sum+=a[i*dy+(j+4)*dx];if(j-5>=0)sum-=a[i*dy+(j-5)*dx];if(j>=0)b[i*dy+j*dx]=sum/9}}a=b}}tm.set(a)}
 // light every sample, then average
 const I=inv4(m),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),D=im.data,acc=new Float32Array(W*4),lin=STILL.lin,out=STILL.out,n_=new Float64Array(3),aoR=R*.028,kx=2/(w*Math.hypot(m[0],m[4],m[8])),orth=!o.persp,A=o.persp?2*o.persp[0]*o.persp[1]/(o.persp[1]-o.persp[0]):0,B=o.persp?(o.persp[1]+o.persp[0])/(o.persp[1]-o.persp[0]):0,zk=orth?1/Math.hypot(m[2],m[6],m[10]):0;
 const cols=list.map(q=>q.color.map(c=>Math.pow(c,2.2))),nx=[],bias=R*2.4/S/R,shade=(x,y,z,r,seed,taps)=>{const u=(Q[0]*x+Q[4]*y+Q[8]*z+Q[12]+1)*S/2,v=(1-Q[1]*x-Q[5]*y-Q[9]*z-Q[13])*S/2,d=Q[2]*x+Q[6]*y+Q[10]*z+Q[14]-bias;let l=0;for(let i=0;i<taps;i++){const a=seed*6.283+i*2.4,q=r*Math.sqrt((i+.5)/taps),X=u+Math.cos(a)*q|0,Y=v+Math.sin(a)*q|0;if(X<0||Y<0||X>=S||Y>=S||sm[Y*S+X]>d)l++}return l/taps};
 let P=-1,K=-1,cn=[0,0,1],vn=[0,0,1],hash=1;const rx=o.right,ux=o.up,ex=o.eye,sky=o.bg,face={};
 for(let y=0;y<h;y++){if(y%s===0)acc.fill(0);if(y%4===0&&!await rest())return null;const Y=1-(y+.5)*2/h;
  for(let x=0;x<w;x++){const p=y*w+x,X=(x+.5)*2/w-1;let r,G,b,al=1;hash=hash*16807%2147483647;const rnd=hash/2147483647;const id=pb[p];
   if(!id){// background and floor
    let k=1;if(tq){const wa=I[3]*X+I[7]*Y+I[15],a=v=>{const q=wa+I[11]*v;return[(I[0]*X+I[4]*Y+I[8]*v+I[12])/q,(I[1]*X+I[5]*Y+I[9]*v+I[13])/q,(I[2]*X+I[6]*Y+I[10]*v+I[14])/q]},c=a(-1),d=a(1),t=(o.ground-c[2])/(d[2]-c[2]);if(d[2]<c[2]-1e-6&&t>0){const gx=c[0]+(d[0]-c[0])*t,gy=c[1]+(d[1]-c[1])*t,away=Math.hypot(gx-mid[0],gy-mid[1])/R,fade=Math.max(0,1-away*away*.5);if(fade>0){const sh=shade(gx,gy,o.ground,7,rnd,4),u=(tq[0]*gx+tq[4]*gy+tq[12]+1)*T/2|0,v=(1-tq[1]*gx-tq[5]*gy-tq[13])*T/2|0,c=u<0||v<0||u>=T||v>=T?0:tm[v*T+u];k=1-fade*(.42*(1-sh)+.38*c)}}}
    if(sky){const t=y/h;r=(sky[0][0]+(sky[1][0]-sky[0][0])*t)*k;G=(sky[0][1]+(sky[1][1]-sky[0][1])*t)*k;b=(sky[0][2]+(sky[1][2]-sky[0][2])*t)*k}else{r=G=b=0;al=1-k}
   }else{const q=list[id-1],i=tb[p],a=q.a,z=zb[p];
    if(i!==K||id!==P){K=i;P=id;const M=q.M;let e0=a[i+3]-a[i],e1=a[i+4]-a[i+1],e2=a[i+5]-a[i+2],f0=a[i+6]-a[i],f1=a[i+7]-a[i+1],f2=a[i+8]-a[i+2];if(M){[e0,e1,e2]=[M[0]*e0+M[4]*e1+M[8]*e2,M[1]*e0+M[5]*e1+M[9]*e2,M[2]*e0+M[6]*e1+M[10]*e2];[f0,f1,f2]=[M[0]*f0+M[4]*f1+M[8]*f2,M[1]*f0+M[5]*f1+M[9]*f2,M[2]*f0+M[6]*f1+M[10]*f2]}
     let a0=e1*f2-e2*f1,a1=e2*f0-e0*f2,a2=e0*f1-e1*f0;const wq=I[3]*X+I[7]*Y+I[11]*z+I[15],d=orth?a0*ex[0]+a1*ex[1]+a2*ex[2]:a0*(o.at[0]-(I[0]*X+I[4]*Y+I[8]*z+I[12])/wq)+a1*(o.at[1]-(I[1]*X+I[5]*Y+I[9]*z+I[13])/wq)+a2*(o.at[2]-(I[2]*X+I[6]*Y+I[10]*z+I[14])/wq),l=(d<0?-1:1)/(Math.hypot(a0,a1,a2)||1);cn=[a0*l,a1*l,a2*l];vn=[cn[0]*rx[0]+cn[1]*rx[1]+cn[2]*rx[2],cn[0]*ux[0]+cn[1]*ux[1]+cn[2]*ux[2],Math.max(.12,cn[0]*ex[0]+cn[1]*ex[1]+cn[2]*ex[2])]}
    const wq=1/(I[3]*X+I[7]*Y+I[11]*z+I[15]),wx=(I[0]*X+I[4]*Y+I[8]*z+I[12])*wq,wy=(I[1]*X+I[5]*Y+I[9]*z+I[13])*wq,wz=(I[2]*X+I[6]*Y+I[10]*z+I[14])*wq,c=cols[id-1];r=c[0];G=c[1];b=c[2];
    const lx=q.M?wx-q.M[12]:wx,ly=q.M?wy-q.M[13]:wy,lz=q.M?wz-q.M[14]:wz;
    if(q.lit){r=.078;G=.44;b=1}else if(q.pic){const t=q.pic,u=((lx-t.org[0])*t.a[0]+(ly-t.org[1])*t.a[1]+(lz-t.org[2])*t.a[2])/t.per[0],v=((lx-t.org[0])*t.b[0]+(ly-t.org[1])*t.b[1]+(lz-t.org[2])*t.b[2])/t.per[1],L=t.img,j=(Math.min(L.h-1,(v-Math.floor(v))*L.h|0)*L.w+Math.min(L.w-1,(u-Math.floor(u))*L.w|0))*4;r=lin[L.d[j]];G=lin[L.d[j+1]];b=lin[L.d[j+2]]}
    else if(q.wood){const f=.8+.36/255*q.wood[(Math.max(0,Math.min(1023,(ly+1.25*lz)*2+q.seed*90|0))<<11)+Math.max(0,Math.min(2047,lx*2+q.seed*137|0))],k=f*f;r*=k;G*=k;b*=k}
    // corners that see less of the sky
    const pers=orth?0:A/(B-z),px=orth?kx:kx*pers,rr=Math.min(70*s,aoR/px),d0=orth?z*zk:pers;let occ=0;for(let i=0;i<5;i++){const a=rnd*6.283+i*2.51,q=rr*(i+rnd*.9+.15)/5,dx=Math.cos(a)*q,dy=Math.sin(a)*q,X=x+dx|0,Y=y+dy|0;if(X<0||Y<0||X>=w||Y>=h)continue;const t=zb[Y*w+X];if(t>1e8)continue;const up=d0-(orth?t*zk:A/(B-t))+(vn[0]*dx-vn[1]*dy)*px/vn[2],l=up*vn[2];if(l>aoR*.05&&l<aoR*2)occ+=Math.min(1,l/(q*px+1e-6))*(1-l/(aoR*2))}
    const ao=1-Math.min(.85,occ*.24),nl=cn[0]*sun[0]+cn[1]*sun[1]+cn[2]*sun[2],off=bias*R*(nl<.4?1.6:.6),lit=nl>0?shade(wx+cn[0]*off,wy+cn[1]*off,wz+cn[2]*off,2.2,rnd,3)*nl:0,hemi=.5+.5*cn[2],e=orth?ex:null;
    let v0=orth?ex[0]:o.at[0]-wx,v1=orth?ex[1]:o.at[1]-wy,v2=orth?ex[2]:o.at[2]-wz;if(!orth){const l=1/Math.hypot(v0,v1,v2);v0*=l;v1*=l;v2*=l}const nv=Math.max(0,cn[0]*v0+cn[1]*v1+cn[2]*v2),fr=Math.pow(1-nv,4),rz=2*nv*cn[2]-v2,env=.35+.65*Math.max(0,Math.min(1,rz*.7+.4)),gl=(o.gloss*.018+o.gloss*.26*fr)*env*ao;let h0=v0+sun[0],h1=v1+sun[1],h2=v2+sun[2];const hl=1/Math.hypot(h0,h1,h2),sp=lit>0?Math.pow(Math.max(0,(cn[0]*h0+cn[1]*h1+cn[2]*h2)*hl),48)*.22*o.gloss*lit:0;
    const E=o.light||.9,lr=((.30+.40*hemi)*ao+lit*1.12)*E,lg=((.31+.42*hemi)*ao+lit*1.07)*E,lb=((.33+.46*hemi)*ao+lit*.98)*E;r=r*lr+gl+sp;G=G*lg+gl+sp;b=b*lb+gl*1.05+sp;
    if(o.dim&&!q.lit){const l=.36*(lr*.6+.35);r=r*.22+l*.93;G=G*.22+l;b=b*.22+l*1.08}if(mark[p]&1){const k=o.dim&&!q.lit?.8:.5;r*=k;G*=k;b*=k}
    // light parts keep their drawing: no burnt out white
    r=r>.7?.7+.3*(1-Math.exp((.7-r)/.3)):r;G=G>.7?.7+.3*(1-Math.exp((.7-G)/.3)):G;b=b>.7?.7+.3*(1-Math.exp((.7-b)/.3)):b}
   if(mark[p]&2&&!(id&&list[id-1].lit)){r=r*.18+.02;G=G*.18+.25;b=b*.18+.75;al=1}
   const j=(x/s|0)*4;acc[j]+=r;acc[j+1]+=G;acc[j+2]+=b;acc[j+3]+=al}
  if(y%s===s-1){const f=1/(s*s);let d=(y/s|0)*W*4;for(let j=0;j<W*4;j+=4,d+=4){const a=acc[j+3]*f,k=a>0?4096*f/a:0;D[d]=out[Math.min(4096,acc[j]*k)|0];D[d+1]=out[Math.min(4096,acc[j+1]*k)|0];D[d+2]=out[Math.min(4096,acc[j+2]*k)|0];D[d+3]=a*255}}}
 g.putImageData(im,0,0);return cv}
// lays the finished picture over the moving one
function overlay(c,make){const t={n:0,timer:0,pic:null};return()=>{const n=++t.n;clearTimeout(t.timer);if(t.pic){t.pic.remove();t.pic=null}t.timer=setTimeout(async()=>{if(!c.isConnected)return;const o=make();if(!o)return;const p=await still(o,()=>n===t.n&&c.isConnected).catch(e=>{console.warn(e);return null});if(!p||n!==t.n)return;p.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .25s';p.setAttribute('aria-hidden','true');c.after(p);t.pic=p;p.offsetWidth;p.style.opacity=1},200)}}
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
 precision highp float;in vec3 w;uniform vec3 c,eye;uniform float seed;uniform sampler2D T;out vec4 o;
 void main(){vec3 q=normalize(cross(dFdx(w),dFdy(w)));float r=texture(T,vec2(w.x*2.+seed*137.,(w.y+1.25*w.z)*2.+seed*90.)/vec2(2048.,1024.)).r;vec3 k=c*(.80+.36*r);
 vec3 s=normalize(vec3(-.45,-.5,.9));float t=.42+.58*max(dot(q,s),0.)+.12*max(q.z,0.);o=vec4(pow(k*t,vec3(.94)),1.);}`));
 gl.linkProgram(p);gl.useProgram(p);const U=n=>gl.getUniformLocation(p,n),um=U('m'),uu=U('up'),uc=U('c'),us=U('seed');
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,2048,1024,0,gl.RED,gl.UNSIGNED_BYTE,woodOf());gl.generateMipmap(gl.TEXTURE_2D);
 const parts=d.parts.map((q,i)=>{const b=Uint8Array.from(atob(q.data),c=>c.charCodeAt(0)),v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),3,gl.FLOAT,false,0,0);return{...q,v,i,pts:new Float32Array(b.buffer)}});
 let yaw=-.45,pitch=.85,zoom=1,want=0,queued=false;
 const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[i*4+j]+=b[i*4+k]*a[k*4+j];return r};
 const rest=overlay(canvas,()=>{const W=canvas.width,H_=canvas.height;if(!W||!MVP)return null;const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),up=+lift.value,right=[cy,-sy,0],top=[sy*sp,cy*sp,cp],eye=[-sy*cp,-cy*cp,sp],mid=[L/2,B/2,H/2+up*70],l=Math.hypot(.55,.5,.95),sun=[0,1,2].map(i=>(-.55*right[i]+.5*[-sy,-cy,0][i]+(i===2?.95:0))/l);
  return{W,H:H_,m:MVP,list:parts.map(q=>({a:q.pts,from:0,count:q.n,M:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,q.lift*up*28,1]),color:q.color,wood:woodOf(),seed:q.i})),persp:[100,3000],at:eye.map((e,i)=>e*1100+mid[i]),eye,right,up:top,sun,mid,size:Math.hypot(L,B,H+up*140)*.56,ground:0,bg:null,gloss:.35,light:.66}});let MVP=null;
 function draw(){queued=false;const s=Math.min(devicePixelRatio||1,2),W=Math.round(canvas.clientWidth*s),Q=Math.round(canvas.clientHeight*s);if(!W)return;if(canvas.width!==W||canvas.height!==Q){canvas.width=W;canvas.height=Q}
  gl.viewport(0,0,W,Q);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const up=+lift.value,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),asp=W/Q,D=1100,f=5.6*zoom*Math.min(1,asp/1.5),mid=up*70;
  const T=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,-L/2,-B/2,-H/2-mid,1]);
  const R=new Float32Array([cy,sy*sp,-sy*cp,0,-sy,cy*sp,-cy*cp,0,0,cp,sp,0,0,0,-D,1]);
  const near=100,far=3000,P=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
  MVP=mul(P,mul(R,T));rest();gl.uniformMatrix4fv(um,false,MVP);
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
