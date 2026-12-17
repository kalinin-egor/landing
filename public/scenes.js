// Two independent procedural drawings. An unsupported context leaves the HTML and SVG intact.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = document.querySelector('.portrait');
const stack = document.querySelector('.machine');
const switcher = portrait.querySelector('.switch-art');
const hold = portrait.querySelector('.hold');
const clamp = x => Math.min(1,Math.max(0,x));
const ease = x => x*x*(3-2*x);
const mix = (a,b,k) => a+(b-a)*k;
const scenes = [];
let paused = false;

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

const base = `
uniform vec4 bounds;
uniform vec2 pixels;
uniform vec3 pen;
uniform float time, intro, mode, scroll;
uniform sampler2D portrait;
const float TAU=6.28318530718;
vec4 project(vec2 q,float depth){
  vec2 screen=(q+bounds.xy)/bounds.zw*2.-1.;
  return vec4(screen.x,-screen.y,depth,1.);
}
vec3 samplePhoto(vec2 uv){
  float aspect=pixels.x/pixels.y;
  vec2 cover=min(vec2(aspect,1./aspect),vec2(1.));
  return texture( portrait,uv*cover+vec2(.55,.5)*(1.-cover) ).rgb;
}
float hash(float f){return fract(sin(mod(f,10000.)*34.2456)*43274.32);}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
`;

// One continuous sheet of individually lit strands. The far side disappears
// behind the photograph, the near side ripples in front of it.
const warp = base+`
out vec2 local;
out vec4 tint;
out float z;
uniform float margin;
vec3 thread(float a,float s){
  float spin=a+time*.55;
  float v=cos(a),d=sin(a);
  float wave=sin(3.*a-1.1*time+scroll*5.);
  float tilt=sin(2.*a+.62*time+scroll*2.4)*1.65+a-.9;
  float fold=sin(tilt)*s;
  float swell=.62+.38*sin(a*2.+time*.86+1.3);
  vec2 arm=vec2(.5+margin*.56,-.24+.035*sin(time*.75)+scroll*.12);
  vec2 lift=vec2(.038+margin*.28,.155+.033*wave);
  vec2 p=vec2(.49,.576)+v*arm+d*lift;
  p.y+=.016*sin(a*4.+time)+.035*wave;
  p+=vec2((.005+margin*.084)*v, .033+.039*swell)*fold;
  p.y+=.024*cos(tilt)*s*s+.009*cos(spin*4.+s*3.);
  p+=vec2(.004,.038)*s*cos(tilt)*v;
  p.y+=.04*v*pen.z*(pen.y-.5);
  vec2 delta=(p-pen.xy)*vec2(1.,1.18);
  float influence=exp(-12.*dot(delta,delta))*pen.z;
  p+=influence*(delta*vec2(.035,.27)+vec2(.004*sin(time*3.),s*.08));
  p.y+=scroll*.065*wave;
  return vec3(p,d*.8+s*.085*cos(tilt));
}
`;

const fibers=warp+`
void main(){
  float s=(float(gl_InstanceID)-20.)/20.;
  float ratio=float(gl_VertexID/2)/300.;
  float a=ratio*TAU;
  vec3 c=thread(a,s);
  vec2 dir=(thread(a+.001,s).xy-c.xy)*pixels;
  vec2 n=normalize(vec2(-dir.y,dir.x)+.00001);
  float edge=float(gl_VertexID%2)*2.-1.;
  float strand=hash(float(gl_InstanceID));
  float highlight=pow(.5+.5*cos(4.*a-time*1.8+s*.9),7.);
  float warm=.5+.5*sin(s*2.4+3.*a-time*1.3);
  vec3 color=mix(vec3(.74,.105,.008),vec3(1.,.34,.045),warm*.84+.16*strand);
  color=mix(color,vec3(1.,.83,.45),highlight*.80);
  float alpha=.83*intro*mix(1.,.14,mode);
  float thick=max(.54,pixels.x*(.00065+.00065*strand));
  if (gl_InstanceID%9==0) thick*=1.45;
  tint=vec4(color,alpha);
  local=c.xy+n*edge*thick/pixels;
  z=c.z;
  gl_Position=project(local,-.3*c.z);
}
`;
const fiberColor=`
in vec4 tint;
in vec2 local;
in float z;
out vec4 outColor;
void main(){
  if(z<0. && min(min(local.x,local.y),min(1.-local.x,1.-local.y))>0.)discard;
  outColor=tint;
}
`;
const sparks=warp+`
void main(){
  float id=float(gl_VertexID);
  float r=hash(id+1.2),q=hash(id+2.74);
  float a=TAU*r-time*(.24+.45*q);
  float s=2.*hash(id+33.23)-1.;
  vec3 c=thread(a,s);
  float width=.014+.062*q*q+mode*.08;
  c.xy+=vec2(hash(id+117.),hash(id+31.)) * width-width*.5;
  float big=step(.965,r);
  float hot=pow(.5+.5*sin(time*2.+q*4.+a),3.);
  vec3 glow=mix(vec3(1.,.24,.02),vec3(1.,.82,.42),hot*.94);
  float radius=.002+.003*q+.006*big;
  if(gl_VertexID<3){
    c=thread(time*.66+float(gl_VertexID)*2.0944,.12);
    radius=gl_VertexID==0?.038:.02;
    glow=vec3(1.,.29,.045);
    big=1.;
  }
  tint=vec4(glow,intro*(.54+big*.46));
  z=c.z; local=c.xy;
  gl_Position=project(c.xy,-.35*c.z);
  gl_PointSize=max(1.,pixels.x*radius)*(1.-.4*mode);
}
`;
const sparkColor=fiberColor.replace('outColor=tint;',`
  vec2 v=gl_PointCoord*2.-1.;
  float r=dot(v,v);
  if(r>1.) discard;
  vec3 normal=vec3(v,sqrt(max(0.,1.-r)));
  float shine=pow(max(0.,dot(normal,normalize(vec3(-.44,-.56,.7)))),14.);
  outColor=vec4(tint.rgb*(.95-.26*v.y)+vec3(1.,.86,.5)*shine,tint.a);
`);

const sheet=base+`
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID%2,gl_VertexID/2);
  gl_Position=project(uv,.8);
}
`;
const develop=base+`
in vec2 uv;
out vec4 outColor;
void main(){
  vec2 p=(uv-pen.xy)*vec2(1.,pixels.y/pixels.x);
  float dist=length(p);
  vec2 grid=floor(uv*pixels/5.);
  float noise=hash(dot(grid,vec2(81.,17.)));
  float sweep=clamp(intro*2.35-.50*uv.x-.82*uv.y+noise*.27,0.,1.);
  float aperture=(1.-smoothstep(.13,.32,dist+.036*noise))*pen.z;
  float cell=1.+floor(18.*pow(1.-sweep,2.));
  vec2 sampleUV=(floor(uv*pixels/cell)+.5)*cell/pixels;
  vec3 source=samplePhoto(sampleUV);
  float light=luma(source);
  vec3 photo=mix(vec3(1.09*(light-.5)+.5),source,aperture);
  float edge=4.*aperture*(1.-aperture);
  float ink=step(.78,noise)*edge;
  photo=mix(photo,vec3(1.,.32,.06),ink*.29);
  float dots=length(fract(uv*pixels/vec2(8.))-.5);
  vec3 printInk=mix(vec3(.08,.075,.07),vec3(1.,.36,.06),step(.91,noise));
  photo=mix(mix(printInk,vec3(.98,.98,.96),smoothstep(.40,.48,dots+light*.32)),photo,smoothstep(.0,.60,sweep));
  float fade=smoothstep(.04,.49,mode);
  vec3 back=vec3(.045,.044,.043)+.018*noise;
  outColor=vec4(mix(photo,back,fade),1.);
}
`;

const dust=base+`
out vec4 tint;
uniform vec2 gridSize;
void main(){
  float id=float(gl_VertexID);
  vec2 uv=(vec2(mod(id,gridSize.x),floor(id/gridSize.x))+.5)/gridSize;
  float r=hash(id+.89),s=hash(id+27.23),q=hash(id+135.6);
  vec3 rgb=samplePhoto(uv);
  float light=luma(rgb);
  float boundary=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  float loose=1.-smoothstep(.0,.17,boundary);
  float relief=.7*exp(-15.*dot(uv-vec2(.53,.34),uv-vec2(.53,.34)))+.3*light;
  float depth=(relief-.4)*.14+(q-.5)*(.003+loose*.15);
  vec2 p=uv-.5;
  float burst=pow(sin(mode*3.14159),2.);
  float yaw=(pen.x-.5)*pen.z*.56+.07*sin(time*.9);
  float pitch=(pen.y-.5)*pen.z*.37+.04*sin(time*1.6);
  vec2 xz=rot(yaw)*vec2(p.x,depth);
  vec2 yz=rot(pitch)*vec2(p.y,xz.y);
  p=vec2(xz.x,yz.x)*mix(1.,.94,mode);
  p=rot(burst*(.52+.28*r-length(p)))*p;
  p+=burst*(vec2(r,s)-.5)*vec2(.44,.48);
  p+=loose*loose*(vec2(q,s)-.5)*(.15+.07*sin(time*1.35+uv.y*24.));
  vec2 delta=p+.5-pen.xy;
  float dist=length(delta);
  float wave=.018*sin(55.*dist-time*5.)*exp(-6.*dist);
  float ripple=(wave+.11*exp(-130.*dist*dist)*(.45+.8*q))*pen.z;
  p+=mode*(delta/(dist+.001))*ripple;
  p+=mode*vec2(.0015*cos(28.*uv.y+time*1.6),.0018*sin(32.*uv.x+time));
  p+=.5;
  gl_Position=project(p,-yz.y);
  float edge=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
  float fade=smoothstep(.06,.52,mode)*smoothstep(-.08,.04,edge)*(1.-loose*.52);
  vec3 color=mix(vec3(1.,.962,.88),vec3(1.,.35,.04),smoothstep(.72,.95,q)*(.3+loose*.7));
  color=mix(color,vec3(1.,.29,.05),clamp(burst*.9+ripple*8.,0.,1.));
  tint=vec4(color,fade*(.08+.92*smoothstep(.05,.94,light)));
  gl_PointSize=max(1.,pixels.x/gridSize.x*(1.04+.28*light+.08*r+.67*burst));
}
`;
const particleColor=`
in vec4 tint;
out vec4 outColor;
void main(){
  vec2 q=gl_PointCoord-.5;
  if(dot(q,q)>.25)discard;
  outColor=tint;
}
`;

function makePortrait(gl,canvas){
  const img=portrait.querySelector('img');
  const developPhoto=pipeline(gl,sheet,develop);
  const weave=pipeline(gl,fibers,fiberColor);
  const sparkle=pipeline(gl,sparks,sparkColor);
  const particles=pipeline(gl,dust,particleColor);
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  let mode=0;
  return ({time,dt,pen,staticFrame})=>{
    const width=portrait.offsetWidth,height=portrait.offsetHeight;
    const margin=canvas.offsetWidth/width;
    const pixels=[canvas.width/margin,canvas.height/1.28];
    const side=width<410?212:315;
    const gridSize=[side,Math.round(side*height/width)];
    const target=switcher.getAttribute('aria-pressed')==='true'?1:0;
    mode=staticFrame?target:mode+Math.sign(target-mode)*Math.min(Math.abs(target-mode),dt*1.06);
    const uniforms={
      pen,time,pixels,gridSize,margin:margin>1.2?.154:.058,
      intro:staticFrame?1:clamp(time/1.25),mode:ease(mode),
      scroll:clamp((76-portrait.getBoundingClientRect().top)/height),
      bounds:[margin>1.2?.19:.06,.14,margin,1.28]
    };
    // Between interactions the HTML image already supplies the grayscale layer.
    if(uniforms.intro<1 || mode>0 || pen[2]>.005){
      developPhoto(uniforms);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
    if(mode>.01){
      particles(uniforms);
      gl.drawArrays(gl.POINTS,0,gridSize[0]*gridSize[1]);
    }
    weave(uniforms);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,602,41);
    sparkle(uniforms);
    gl.drawArrays(gl.POINTS,0,1150);
    return uniforms.intro<1 || mode>0 || pen[2]>.005;
  };
}

function mount(host,canvas,create){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:host===stack,stencil:false});
  if(!gl)return;
  let draw,visible=false,frame,then,elapsed=0,rect,dirty=true,active=true;
  const isPhoto=host===portrait;
  const pen=[.5,.5,0],destination=[.5,.5,0];
  function controls(on) {
    host.classList.toggle('running',on);
    if(isPhoto) switcher.hidden=hold.hidden=!on;
  }
  function init(){
    try{
      draw=create(gl,canvas);
      if(isPhoto)gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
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
  observer.observe(host);
  new ResizeObserver(invalidate).observe(canvas);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();controls(false);});
  canvas.addEventListener('webglcontextrestored',init);
  document.addEventListener('visibilitychange',()=>{then=0;wake();});
  function point(e){
    if(paused||motion.matches)return;
    const box=(isPhoto?host:canvas).getBoundingClientRect();
    destination[0]=clamp((e.clientX-box.left)/box.width);
    destination[1]=clamp((e.clientY-box.top)/box.height);
    destination[2]=1;
  }
  const surface=isPhoto?switcher:canvas;
  const clear=()=>{destination[2]=0;};
  surface.addEventListener('pointermove',point);
  surface.addEventListener('pointerdown',point);
  surface.addEventListener('pointerleave',clear);
  surface.addEventListener('pointercancel',clear);
  surface.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')clear();});
  motion.addEventListener('change',()=>{
    controls(!motion.matches && !!draw && !gl.isContextLost());
    clear();
    invalidate();
  });
  scenes.push(wake);
  init();
}

function toggle(button){
  const active=button.getAttribute('aria-pressed')!=='true';
  button.setAttribute('aria-pressed',String(active));
  for(const wake of scenes)wake();
  return active;
}
switcher.addEventListener('click',()=>toggle(switcher));
hold.addEventListener('click',()=>{paused=toggle(hold);});

async function start(){
  const photo=portrait.querySelector('img');
  try{await photo.decode();}catch{return;}
  mount(portrait,portrait.querySelector('canvas'),makePortrait);
  const loadStack=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    loadStack.disconnect();
    mount(stack,stack.querySelector('canvas'),makeSculpture);
    new MutationObserver(()=>{for(const wake of scenes)wake();}).observe(stack,{attributes:true,attributeFilter:['data-chapter']});
  },{rootMargin:'160px'});
  loadStack.observe(document.querySelector('.journey-aside'));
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
uniform float phase,time;
out vec2 face;
out vec3 tint;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 spin(vec3 p){
  p.xz=turn(angle.x)*p.xz;
  p.yz=turn(angle.y)*p.yz;
  return p;
}
vec3 material(float m){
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
  vec3 pos=spin(p+point*size);
  pos.y+=sin(time*1.66)*.54;
  float perspective=1./(1.-pos.z/110.);
  gl_Position=vec4(pos.xy*vec2(1.,-1.)*perspective/21.,-pos.z*.022,1.);
  vec3 n=spin(normal);
  vec3 base=mix(material(source.w),material(target.w),t);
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
    program({time,phase:age,angle:[yaw,tilt]});
    gl.drawArraysInstanced(gl.TRIANGLES,0,36,age>=1?previousCount:data.length/10);
    return age<1 || Math.abs(angle)>.01 || pen[2]>.005;
  };
}
