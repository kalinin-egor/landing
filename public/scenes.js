// Lazily initialize the 3D timeline. Keep the inline SVG when WebGL is unavailable.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stack = document.querySelector('.machine');
const hold = document.querySelector('.hold');
let paused=false;
const clamp = x => Math.min(1,Math.max(0,x));
const ease = x => x*x*(3-2*x);
const mix = (a,b,k) => a+(b-a)*k;


function pipeline(gl, vertex, fragment) {
  const program = gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const message=gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message);
  }
  const slots = {};
  for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
    const {name}=gl.getActiveUniform(program,i);
    slots[name]=gl.getUniformLocation(program,name);
  }
  return uniforms=>{
    gl.useProgram(program);
    for(const key in slots){
      const value=uniforms[key];
      if(value===undefined) continue;
      if(typeof value==='number') gl.uniform1f(slots[key],value);
      else gl['uniform'+value.length+'fv'](slots[key],value);
    }
  };
}

function mount(){
  const canvas=stack.querySelector('canvas');
  paused=hold.getAttribute('aria-pressed')==='true';
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false});
  if(!gl)return;
  let draw,visible=false,frame,then,elapsed=0,rect,dirty=true,active=true;
  const pen=[.5,.5,0],destination=[.5,.5,0];
  function controls(on) {
    stack.classList.toggle('running',on);
  }
  function init(){
    try{
      draw=makeSculpture(gl,canvas);
      controls(!motion.matches);
      invalidate();
    }catch(error){
      controls(false);
      console.warn('Using static artwork.',error);
    }
  }
  function wake(){
    if(!frame && draw && visible && !motion.matches && !document.hidden && !gl.isContextLost())
      frame=requestAnimationFrame(render);
  }
  function invalidate(){
    dirty=true;
    wake();
  }
  function render(now){
    frame=0;
    if(!visible || motion.matches || document.hidden || gl.isContextLost())return;
    // Limit passive motion to 30 fps. Transitions and input get up to 60.
    if(!paused && !dirty && then && now-then<(active||destination[2]?15:32)){
      wake();
      return;
    }
    const dt=then?Math.min(.10,(now-then)*.001):.016;
    then=now;
    if(dirty){
      dirty=false;
      rect=canvas.getBoundingClientRect();
      const ratio=Math.min(2,devicePixelRatio,1550/Math.max(1,rect.width));
      canvas.width=Math.max(1,Math.round(rect.width*ratio));
      canvas.height=Math.max(1,Math.round(rect.height*ratio));
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    if(!paused)elapsed+=dt;
    for(let i=0;i<3;i++)pen[i]=mix(pen[i],destination[i],1-Math.exp(-dt*10));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    active=draw({time:elapsed,dt,pen,staticFrame:paused});
    if(!paused)wake();
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    then=0;
    wake();
  });
  observer.observe(stack);
  new ResizeObserver(invalidate).observe(canvas);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();controls(false);});
  canvas.addEventListener('webglcontextrestored',init);
  document.addEventListener('visibilitychange',()=>{then=0;wake();});
  function point(e){
    if(paused||motion.matches)return;
    const box=canvas.getBoundingClientRect();
    destination[0]=clamp((e.clientX-box.left)/box.width);
    destination[1]=clamp((e.clientY-box.top)/box.height);
    destination[2]=1;
  }
  const clear=()=>{destination[2]=0;};
  canvas.addEventListener('pointermove',point);
  canvas.addEventListener('pointerdown',point);
  canvas.addEventListener('pointerleave',clear);
  canvas.addEventListener('pointercancel',clear);
  canvas.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')clear();});
  motion.addEventListener('change',()=>{
    controls(!motion.matches && !!draw && !gl.isContextLost());
    clear();
    invalidate();
  });
  new MutationObserver(wake).observe(stack,{attributes:true,attributeFilter:['data-chapter']});
  new MutationObserver(()=>{
    paused=hold.getAttribute('aria-pressed')==='true';
    clear();
    wake();
  }).observe(hold,{attributes:true,attributeFilter:['aria-pressed']});
  init();
}

function start(){
  const near=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    near.disconnect();
    mount();
  },{rootMargin:'160px'});
  near.observe(document.querySelector('.journey-aside'));
}
if(!motion.matches) start();
else motion.addEventListener('change',start,{once:true});

// Voxel models are sampled on an integer grid. Store only exposed cells.
// A changing chapter uses the last position of each cell, even mid-transition.
function model(id){
  const cells=new Map();
  const put=(x,y,z,c)=>cells.set(x+64*y+4096*z,[x,y,z,c]);
  function box(x,y,z,w,h,d,c){
    for(let a=0;a<w;a++)for(let b=0;b<h;b++)for(let k=0;k<d;k++)put(x+a,y+b,z+k,c);
  }
  function line(x,y,X,Y,w,c=1,d=4,z=0){
    const n=Math.max(1,Math.abs(x-X),Math.abs(y-Y));
    for(let k=0;k<=n;k++)box(Math.round(mix(x,X,k/n)),Math.round(mix(y,Y,k/n)),z,w,w,d,c);
  }
  function leg(x,y,X,Y,w=2,c=1){line(x,y,X,Y,w,c,2,0);}
  // x and y increase to the right and down. Positive z faces the reader.
  switch(id){
    case 'first-code':
      for(const sign of [-1,1]){
        for(const y of [-8,8])line(8*sign,y,16*sign,0,4,0,5);
      }
      line(3,-12,-3,12,4,1,6);
      break;
    case 'bottec':
      box(-11,-7,0,23,15,10,0);
      box(-9,-5,10,19,10,1,2);
      box(-6,-3,11,3,5,1,1);
      box(4,-3,11,3,5,1,1);
      box(-1,-11,4,3,4,3,0);
      box(-2,-15,3,5,5,5,1);
      box(-14,-3,2,3,7,6,1);
      box(12,-3,2,3,7,6,1);
      box(-5,8,5,11,2,3,1);
      break;
    case 'fastnetwork':
      // Two people and a speech bubble. Materials 3 and 4 mark the bubble and its dots.
      for(const sign of [-1,1]){
        const color=sign<0?0:1;
        for(let x=-7;x<=7;x++)for(let z=-5;z<=5;z++){
          for(let y=-5;y<=5;y++)if(x*x+y*y+z*z<=22)put(8*sign+x,y,z,color);
          for(let h=0;h<=6;h++)if(x*x+2*z*z+h*h<=53)put(8*sign+x,13-h,z,color);
        }
      }
      box(-7,-18,-2,15,9,4,3);
      box(-8,-17,-2,17,7,4,3);
      for(let i=0;i<3;i++)box(-5,-9+i,-2,4-i,1,4,3);
      for(let x=-4;x<=4;x+=4)box(x-1,-15,2,2,2,1,4);
      break;
    case 'lukky':
      [-3,-6,1,-6,-10].forEach((y,i)=>{
        const x=i*6-12;
        box(x,y-4,1,1,17,2,0);
        box(x-1,y,0,4,i%2?10:7,4,i===2||i===0?0:1);
      });
      break;
    case 'ispmanager':
      for(let i=0;i<3;i++){
        const y=8*i;
        box(0,y,0,24,6,17,i===0?1:0);
        for(let j=0;j<5;j++)box(2+j*2,y+1,17,1,4,1,i===0?0:2);
        box(19,y+2,17,3,2,1,i===0?2:1);
      }
      break;
    case 'berizaryad':
      box(-9,-13,0,19,27,6,0);
      box(-4,-16,1,9,3,4,1);
      box(-7,-11,6,15,23,1,2);
      line(1,-9,-6,-1,4,1,2,7);line(-5,-1,3,-1,3,1,2,7);line(3,-1,-3,7,4,1,2,7);
      break;
    case 'generext':
      box(0,0,0,30,22,4,0);box(2,5,4,26,15,1,2);
      for(let x=2;x<11;x+=3)box(x,1,4,2,2,1,1);
      for(let i=0;i<14;i++)box(14,9+i,5,i+1,1,3,1);
      line(19,18,25,25,4,1,3,5);
      break;
    case 'forbes-young':
      box(0,0,0,6,27,7,0);box(-4,0,0,23,4,7,0);
      box(-4,24,0,15,3,7,0);box(16,4,0,3,4,7,0);
      box(5,11,0,8,4,7,0);box(11,9,0,3,8,7,0);
      box(14,21,1,6,6,6,1);
      break;
    case 'statgram':
      [7,13,20,26].forEach((h,i)=>box(i*7,26-h,0,5,h,6,i===3?1:0));
      break;
    case 'personiqo':
      for(let i=0;i<6;i++){
        const a=Math.PI*i/3;
        const x=Math.round(12*Math.cos(a)),y=Math.round(12*Math.sin(a));
        leg(0,0,x,y,2,0);
        box(x-2,y-2,-2,6,6,6,1);
      }
      box(-3,-3,-3,8,8,9,0);
      break;
    case 'stormy':
      for(const [x,y,r] of [[-7,0,6],[0,-4,8],[8,1,6],[0,1,6]]){
        for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){
          if(a*a+b*b+c*c<r*r)put(x+a,y+b,c,0);
        }
      }
      line(0,3,-6,10,4,1,4,6);line(-5,10,2,10,3,1,4,6);line(2,10,-3,17,4,1,4,6);
      break;
    case 'gpuniq-cloud':
      box(0,0,0,22,22,6,0);box(3,3,6,16,16,1,2);box(5,5,7,12,12,3,1);
      for(let i=2;i<22;i+=4)for(let j of [-4,22]){
        box(i,j,2,2,4,2,0);box(j,i,2,4,2,2,0);
      }
      break;
    case 'video-journal':
      box(0,0,0,28,19,6,1);box(3,-2,0,22,23,6,1);
      for(let i=0;i<11;i++)box(10+i,3+Math.floor(i*.6),6,1,13-2*Math.floor(i*.6),2,2);
      break;
    case 'gpuniq-api':
      for(let i=0;i<3;i++){
        const y=10*i;
        box(17,y,0,7,7,7,1);
        leg(6,13,13,13,2,0);
        leg(12,y+3,12,13,2,0);
        leg(12,y+3,17,y+3,2,0);
      }
      box(-3,9,-2,10,10,10,0);
      break;
    case 'python':
      for(const sign of [-1,1]){
        const shade=sign<0?1:0;
        const rect=(x,y,w,h)=>box(sign>0?x:-x-w,sign>0?y:-y-h,0,w,h,6,shade);
        rect(-8,-13,16,6);rect(-8,-7,22,3);
        rect(9,-4,5,10);rect(-7,-4,14,3);
        rect(10,6,3,1);
        box(-sign*6-1,-sign*10-1,6,2,2,1,2);
      }
      break;
    case 'ml-course':
      for(let x=-1;x<=1;x++){
        const rows=x===0?[-12,-4,4,12]:[-8,0,8];
        for(const y of rows){
          if(x===0)for(const t of [-8,0,8]){
            for(const sign of [-1,1])line(0,y,sign*13,t,1,2,2);
          }
          box(13*x-2,y-2,2,5,5,5,x===0?1:0);
        }
      }
      break;
    case 'web-course':
      box(0,0,0,30,23,4,0);box(2,6,4,26,15,1,2);
      for(let x=2;x<13;x+=4)box(x,2,4,2,2,1,1);
      box(4,8,5,8,11,1,1);
      for(let y=9;y<19;y+=4)box(15,y,5,y===17?7:10,2,1,0);
      break;
    case 'python-sdk':
      box(0,0,0,22,20,20,0);box(8,0,0,6,1,20,1);
      box(8,0,20,6,7,1,1);
      line(4,10,7,13,2,2,1,20);line(7,13,4,16,2,2,1,20);
      box(11,16,20,7,2,1,1);
      break;
    case 'pre-seed':
      for(let i=0;i<3;i++){
        const h=[7,14,23][i];
        box(i*10,23-h,0,8,h,8,i===2?1:0);
      }
      line(0,7,16,-6,2,1);box(9,-6,0,9,2,4,1);box(16,-6,0,2,9,4,1);
      break;
    case 'providers':
      for(let y=0;y<3;y++){
        box(0,y*10,0,28,8,10,0);
        for(let x=3;x<16;x+=3)box(x,y*10+2,10,1,4,1,2);
        box(21,y*10+2,10,4,4,2,1);
      }
      break;
    case 'cli':
      box(0,0,0,32,23,5,0);box(2,2,5,28,19,1,2);
      line(6,5,11,10,3,1,2,6);line(11,10,6,15,3,1,2,6);
      box(16,15,6,9,3,2,0);
      break;
    case 'media-api':
      box(0,0,0,32,22,4,0);
      for(let x=2;x<=28;x+=5)for(const y of [1,18])box(x,y,4,3,3,1,2);
      for(let x=2;x<30;x+=10)box(x,5,4,8,12,2,x===12?1:2);
      line(23,8,26,10,2,0,1,6);line(26,10,23,12,2,0,1,6);
      break;
    case 'ide':
      box(0,0,0,30,24,4,0);box(2,3,4,12,19,1,2);box(16,3,4,12,19,1,2);
      box(4,10,5,8,3,2,0);box(18,10,5,8,3,2,1);box(21,7,5,2,9,2,1);
      break;
    case 'model-search':
      for(let x=-11;x<=11;x++)for(let y=-11;y<=11;y++){
        const r=x*x+y*y;
        if(r>=48&&r<=115)box(x,y,0,1,1,5,0);
      }
      line(7,7,16,16,4,1,5);
      for(let i=0;i<3;i++)box(-4+i*3,1-i*2,1,2,3+i*2,3,1);
      break;
    case 'next':
      for(let y=-11;y<=11;y++){
        const a=y*.28;
        for(let s of [-1,1]){
          const x=Math.round(s*Math.sin(a)*8),z=Math.round(s*Math.cos(a)*8);
          box(x,y,z,3,3,3,s>0?1:0);
          if(y%4===0)for(let k=0;k<9;k++)put(Math.round(x*k/8)+1,y+1,Math.round(z*k/8)+1,2);
        }
      }
  }
  const points=[];
  const lo=[99,99,99],hi=[-99,-99,-99];
  for(const [key,v] of cells){
    if([1,64,4096].every(d=>cells.has(key+d)&&cells.has(key-d)))continue;
    points.push(v);
    for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i]);}
  }
  const scale=27/Math.max(...hi.map((v,i)=>v-lo[i]+1));
  const values=new Float32Array(points.length*4);
  points.forEach((p,i)=>{
    for(let j=0;j<3;j++)values[4*i+j]=(p[j]-(lo[j]+hi[j])/2)*scale;
    values[4*i+3]=p[3];
  });
  return {values,scale};
}

const cubeVertex=`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 source;
layout(location=4) in vec4 target;
layout(location=5) in vec2 sizes;
uniform vec2 angle;
uniform float phase,time,conversation;
out vec2 face;
out vec3 tint;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 spin(vec3 p){
  p.xz=turn(angle.x)*p.xz;
  p.yz=turn(angle.y)*p.yz;
  return p;
}
vec3 material(float m){
  if(m>3.5)return vec3(1.,.48,.17);
  if(m>2.5)return vec3(.155,.16,.17);
  if(m<.5)return vec3(.155,.16,.17);
  if(m<1.5)return vec3(1.,.305,.068);
  return vec3(.90,.887,.845);
}
void main(){
  float id=float(gl_InstanceID);
  float r=fract(34.31*sin(id*26.78+2.41));
  float s=fract(95.43*cos(id*19.16));
  float phaseLocal=clamp((phase-.18*r)/.82,0.,1.);
  float t=smoothstep(0.,1.,phaseLocal);
  float burst=sin(t*3.14159265);
  vec3 p=mix(source.xyz,target.xyz,t);
  p+=burst*vec3(8.*(r-.5),10.*(s-.5),14.*(r*s-.25));
  p.xz=turn(burst*(.28+r*.85))*p.xz;
  float size=mix(sizes.x,sizes.y,t)*(.96-.42*burst);
  float speaking=0.;
  if(conversation>0. && t>.0){
    float beat=sin(time*2.35);
    if(target.w<2.5){
      float side=sign(target.x);
      p.x+=side*t*(.55-.52*beat);
      p.y-=t*.6*max(0.,beat*side);
    }else if(target.w>3.5){
      float dotIndex=floor((target.x+5.)/3.4);
      speaking=t*pow(max(0.,sin(time*4.7-dotIndex*.95)),3.);
      p.y-=speaking*1.2;
    }
  }
  vec3 pos=spin(p+point*size);
  pos.y+=sin(time*1.66)*.54;
  float perspective=1./(1.-pos.z/110.);
  gl_Position=vec4(pos.xy*vec2(1.,-1.)*perspective/21.,-pos.z*.022,1.);
  vec3 n=spin(normal);
  vec3 base=mix(material(source.w),material(target.w),t);
  base=mix(base,vec3(1.,.95,.82),speaking);
  float shine=max(0.,dot(n,normalize(vec3(.33,-.74,.56))));
  float light=.51+.58*shine;
  float sweep=pow(max(0.,sin(p.x*.13-p.y*.12-time*2.5)),32.);
  tint=base*light+vec3(.1,.09,.07)*shine*shine+vec3(.14,.11,.08)*sweep;
  face=uv;
}
`;
const cubeFragment=`
in vec2 face;
in vec3 tint;
out vec4 outColor;
void main(){
  vec2 d=min(face,1.-face);
  float rim=1.-smoothstep(.0,.095,min(d.x,d.y));
  outColor=vec4(tint*(1.-rim*.16)+rim*.035,1.);
}
`;

function makeSculpture(gl,canvas){
  const program=pipeline(gl,cubeVertex,cubeFragment);
  const geometry=[];
  for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
    const n=[0,0,0];n[axis]=side;
    for(const [u,v] of [[0,0],[0,1],[1,1],[1,1],[1,0],[0,0]]){
      const p=n.map(x=>x/2);
      p[(axis+1)%3]=u-.5;
      p[(axis+2)%3]=v-.5;
      geometry.push(...p,...n,u,v);
    }
  }
  function buffer(locations,stride,instanced){
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for(const [location,size,start] of locations){
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location,size,gl.FLOAT,false,stride*4,start*4);
      gl.vertexAttribDivisor(location,instanced?1:0);
    }
  }
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  buffer([[0,3,0],[1,3,3],[2,2,6]],8,false);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.STATIC_DRAW);
  buffer([[3,4,0],[4,4,4],[5,2,8]],10,true);
  const chapters=[...document.querySelectorAll('.steps details')];
  const cache=new Map();
  let chapter,age=1,data=new Float32Array(),previousCount=0;
  let angle=0,drag=null,velocity=0;
  function moveTo(id){
    if(!cache.has(id))cache.set(id,model(id));
    const {values,scale}=cache.get(id);
    const count=values.length/4;
    const total=Math.max(count,previousCount);
    const output=new Float32Array(total*10);
    const phase=ease(clamp(age));
    for(let i=0;i<total;i++){
      const a=i*10,b=i*4;
      for(let j=0;j<4;j++){
        const from=i<previousCount?mix(data[a+j],data[a+4+j],phase):values[b+j];
        output[a+j]=i>=previousCount && j<3 ? from*.4:from;
        output[a+4+j]=i<count?values[b+j]:j===3?from:from*.38;
      }
      output[a+8]=i<previousCount?mix(data[a+8],data[a+9],phase):0;
      output[a+9]=i<count?scale:0;
    }
    gl.bufferData(gl.ARRAY_BUFFER,output,gl.DYNAMIC_DRAW);
    data=output;previousCount=count;
    chapter=id;age=0;
  }
  canvas.onpointerdown=e=>{
    if(paused)return;
    canvas.setPointerCapture(e.pointerId);
    drag=e.clientX;velocity=0;
  };
  canvas.onpointermove=e=>{
    if(drag===null || paused)return;
    velocity=(e.clientX-drag)/canvas.clientWidth*4.5;
    angle+=velocity;
    drag=e.clientX;
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  return ({time,dt,pen,staticFrame})=>{
    const id=chapters[Number(stack.dataset.chapter)||0].id;
    if(id!==chapter)moveTo(id);
    if(drag===null&&!staticFrame){
      angle+=velocity*dt*42;
      velocity*=Math.exp(-dt*8);
      angle*=Math.exp(-dt*2.3);
    }
    age=staticFrame?1:clamp(age+dt*1.58);
    const yaw=.32+.18*Math.sin(time*.92)+angle+.52*pen[2]*(pen[0]-.5);
    const tilt=-.23+.08*Math.cos(time*1.4)+.4*pen[2]*(pen[1]-.5);
    program({time,phase:age,angle:[yaw,tilt],conversation:id==='fastnetwork'?1:0});
    gl.drawArraysInstanced(gl.TRIANGLES,0,36,age>=1?previousCount:data.length/10);
    return age<1 || Math.abs(angle)>.01 || pen[2]>.005;
  };
}
