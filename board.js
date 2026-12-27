// 3D view of the inlay board: drag to turn, wheel to zoom, slider lifts the plugs out of their pockets.
async function diBoard(box,url){
 const canvas=box.querySelector('canvas'),lift=box.querySelector('input[type=range]'),gl=canvas.getContext('webgl2',{antialias:true});
 if(!gl){box.classList.add('no3d');return}
 await new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no;document.head.append(s)});const d=window.DI_BOARD,[L,B,H]=d.size;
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
