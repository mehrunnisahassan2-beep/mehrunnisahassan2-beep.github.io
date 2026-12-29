/* Self-contained WebGL renderer. Orthographic camera, rounded glass plates and
   polished beads, evaluated front to back. No external textures or libraries. */
(() => {
  'use strict';
  const canvas = document.querySelector('#glass');
  const model = canvas.closest('.model');
  const panel = model.querySelector('.layer-panel');
  const inspect = model.querySelector('.inspect');
  const pause = model.querySelector('.motion');
  const layerButtons = [...panel.querySelectorAll('[data-layer]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const descriptions = [
    'I bring records from APIs, databases and event streams into a single landing layer in the lakehouse.',
    'I use Spark to reconcile records, check data quality and organize the results into reusable tables.',
    'I define measures in Power BI so different teams can use the same definitions in every report.'
  ];
  const vertex = `#version 300 es
    void main() {
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(p*2.0-1.0,0,1);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    out vec4 pixel;
    uniform vec2 res, view;
    uniform float t, openAmount, selected;
    const float SIDE=1.34, HIGH=0.182;
    const vec3 white=vec3(1);
    const vec3 blue=vec3(.39,.28,.96);
    const vec3 plum=vec3(.29,.12,.66);
    const vec3 ice=vec3(.57,.905,1.);
    const vec3 rose=vec3(1.,.61,.91);
    const vec3 lavender=vec3(.80,.74,1.);
    float sat(float a){return clamp(a,0.,1.);}
    float sq(float x){return x*x;}
    float gauss(float x,float w){return exp(-sq(x/w));}
    float rr(vec2 p,float size,float radius){
      vec2 d=abs(p)-(size-radius);
      return min(max(d.x,d.y),0.)+length(max(d,0.))-radius;
    }
    // Rounded horizontal profile and independently rounded bevel.
    float slab(vec3 q) {
      vec2 d=vec2(rr(q.xz,SIDE,.235),abs(q.y)-HIGH)+.055;
      return length(max(d,0.))+min(0.,max(d.x,d.y))-.055;
    }
    vec3 surface(vec3 p){
      vec2 h=vec2(.002,0.);
      return normalize(vec3(slab(p+h.xyy)-slab(p-h.xyy),
                            slab(p+h.yxy)-slab(p-h.yxy),
                            slab(p+h.yyx)-slab(p-h.yyx)));
    }
    float trace(vec3 o,vec3 r) {
      vec3 z=(sign(-r)*vec3(SIDE,HIGH,SIDE)-o)/r;
      float d=max(z.x,max(z.y,z.z));
      if(abs((o+r*d).y)>HIGH+.003)return -1.;
      for(int i=0;i<13;i++){
        float s=slab(o+r*d);
        if(s<.0009)return d;
        d+=s;
        if(d>11.)break;
      }
      return -1.;
    }
    vec3 room(vec3 r) {
      float h=r.y+.14*r.x-.15*r.z;
      vec3 env=mix(vec3(.20,.095,.64),vec3(.95,.94,1.),smoothstep(-.46,.38,h));
      env=mix(env,blue,.45*gauss(h+.82,.2));
      env+=vec3(.64,.55,.72)*gauss(h-.51,.10);
      env+=vec3(.85,.76,.98)*gauss(h+.25,.047);
      env+=vec3(.5,.8,.9)*gauss(h+.79,.087);
      float a=atan(r.x,r.z);
      env=mix(env,plum,.61*gauss(a-.25,.29));
      env+=white*(gauss(a+.66,.095)+gauss(a-1.66,.08)+gauss(a+2.35,.17));
      env+=rose*.5*gauss(a-2.5,.15);
      return env;
    }
    float random(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      p3+=dot(p3,p3.yzx+19.19);
      return fract((p3.x+p3.y)*p3.z);
    }
    float grid(vec2 p,float interval,float radius) {
      vec2 v=abs(mod(p+.5*interval,interval)-.5*interval);
      return 1.-smoothstep(radius,radius+.005,min(v.x,v.y));
    }
    // The thin etched traces live in object space and turn with each plane.
    vec3 etch(vec3 color,vec2 p,float layer,float edge){
      float a=.27;
      vec2 id=floor(p/a+.5);
      float seed=random(id+layer*7.);
      float l=length(p-id*a);
      float dots=(1.-smoothstep(.007,.017,l));
      float lit=smoothstep(.72,1.,seed);
      float flow=.7+.3*sin(t*1.9+seed*23.);
      float wire=grid(p,a,.0003);
      float mask=smoothstep(.075,.17,edge);
      float intensity=mask*(.15*wire+.42*dots);
      color=mix(color,white,intensity);
      float lamp=mask*lit*flow;
      color+=lamp*(.29*gauss(l,.068)+1.40*gauss(l,.018))*vec3(.8,1.,1.);
      // Moving pulses follow the etched routes, in object space.
      float pulse=gauss(fract((p.x+p.y*.63)*.38-t*.18+layer*.21)-.5,.075);
      color+=mask*wire*pulse*.31*ice;
      if(layer>1.5){
        float border=gauss(edge-.12,.005)+gauss(edge-.151,.002);
        color+=.26*border;
      }
      return color;
    }
    vec3 plate(vec3 p,vec3 ray,float layer,vec3 behind,vec2 screen) {
      vec3 n=surface(p);
      float edge=-rr(p.xz,SIDE,.235);
      float face=smoothstep(.78,.999,n.y);
      float facing=sat(dot(-ray,n));
      vec3 reflected=reflect(ray,n);
      vec3 transmitted=refract(ray,n,.70);
      vec3 env=room(reflected);
      vec3 q=p+transmitted*((-HIGH-p.y)/min(-.03,transmitted.y));
      float inside=-rr(q.xz,SIDE,.235);
      float mid=1.-abs(layer-1.);
      float base=1.-step(.5,layer);
      vec2 uv=p.xz/SIDE*.5+.5;
      float wave=sin(p.x*2.3+p.z*1.95+t*.32+layer)*.5+.5;
      float diag=uv.x*.62+uv.y*.38;
      vec3 body=mix(vec3(.63,.49,.995),vec3(.87,.86,1.),smoothstep(.09,.77,diag));
      body=mix(body,vec3(.57,.39,.99),.56*wave);
      body=mix(body,ice,.50*gauss(p.z-.85*p.x-1.20,.81));
      body=mix(body,rose,.36*gauss(p.x-p.z-1.23,.56));
      body=mix(body,vec3(.31,.17,.91),.54*mid+.32*base);
      body+=.20*gauss(p.x*.87+p.z-1.67,.66);
      // A soft violet caustic under the plates above.
      float shadow=smoothstep(-.15,.84,-rr(p.xz+.09,1.19,.25));
      body=mix(body,plum,(.52*base+.35*mid)*shadow);
      vec3 top=mix(body,clamp(behind,0.,1.),.24-.12*mid);
      top*=vec3(.95,.94,1.);
      top=mix(top,body*.72,.48*gauss(inside-.016,.028));
      top+=ice*(.31*gauss(inside-.047,.015)+.2*gauss(inside,.13));
      top=mix(top,env,.034+.11*pow(1.-facing,3.));
      top=etch(top,p.xz,layer,edge);
      top+=.25*gauss(edge-.073,.008)+.105*gauss(edge-.055,.035);
      top+=.12*gauss(edge-.20,.008);
      top+=vec3(.095,.10,.12)*gauss(p.x+p.z*.8-.3,.2);
      // Edge absorption, chromatic splitting and narrow studio light bands.
      vec3 tint=mix(vec3(.35,.15,.87),vec3(.60,.54,1.),.5+.5*cos(p.x*3.1-p.z*3.9+layer*.6));
      tint=mix(tint,ice,.60*gauss(p.x+.7*p.z-.25,.48));
      tint=mix(tint,rose,.64*gauss(p.x-p.z-.67,.33));
      float v=p.y/HIGH;
      vec3 side=mix(tint,env,.31);
      side*=.76+.24*wave;
      side+=vec3(.23,.25,.25)*gauss(v-.47,.48);
      side=mix(side,plum,.60*gauss(v+.59,.15));
      side+=vec3(.65,.97,1.)*gauss(v+.79,.071);
      side+=vec3(1.,.72,.91)*gauss(v-.63,.046);
      side+=vec3(.38,.47,.42)*gauss(v+.30,.055);
      side+=vec3(.37,.26,.56)*gauss(v+.4,.04);
      side+=vec3(.19,.13,.22)*gauss(v-.28,.10);
      side+=.70*gauss(abs(p.x)-1.085,.024)*step(.5,abs(n.z));
      side+=.70*gauss(abs(p.z)-1.085,.024)*step(.5,abs(n.x));
      side+=.44*gauss(abs(p.z)-.51,.045)*step(.5,abs(n.x));
      side+=.59*gauss(abs(p.x)-.57,.097)*step(.5,abs(n.z));
      float bevel=1.-smoothstep(.75,.998,n.y);
      side=mix(side,env,(.13+.47*abs(n.y))*bevel);
      side+=gauss(n.y-.65,.085)*.42+gauss(n.y+.7,.11)*.4;
      vec3 c=mix(side*vec3(.84,.80,.98),top,face);
      c+=vec3(.38,.37,.45)*pow(1.-facing,3.);
      c+=.4*gauss(n.y-.897,.032);
      c+=ice*.13*gauss(edge-.11,.07)*face;
      float selectedLayer=1.-smoothstep(.07,.96,abs(selected-layer));
      c=mix(c,mix(c,vec3(.88,.87,1.),.68),openAmount*(1.-selectedLayer));
      c*=1.-openAmount*selectedLayer*vec3(.14,.20,.0);
      c+=white*openAmount*selectedLayer*.16*gauss(edge-.07,.035);
      return c;
    }
    // True 3D particles travel around and between the plates, with occlusion.
    void packet(inout vec4 f,inout float depth,vec3 origin,vec3 ray,vec3 center,float size,vec3 tint){
      vec3 oc=origin-center;
      float b=dot(oc,ray);
      float discriminant=b*b-dot(oc,oc)+size*size;
      if(discriminant<=0.)return;
      float d=-b-sqrt(discriminant);
      if(d<0.||d>=depth)return;
      vec3 n=normalize(origin+ray*d-center);
      vec3 env=room(reflect(ray,n));
      vec3 L=normalize(vec3(-.6,.9,.7));
      float fresnel=pow(1.-sat(dot(-ray,n)),2.5);
      float highlight=pow(sat(dot(reflect(ray,n),L)),24.);
      vec3 color=mix(tint,env*.88,.36)*(.69+.31*sat(dot(n,L)));
      color+=white*(highlight*.72+fresnel*.28);
      color+=ice*.20*gauss(n.y+.35,.22);
      f=vec4(clamp(color,0.,1.),1.);
      depth=d;
    }
    // A slim translucent data-transfer column, visible only in front of the glass.
    void stream(inout vec4 f,float depth,vec3 origin,vec3 ray,vec2 position,float gap,float phase){
      vec2 u=origin.xz-position;
      float denominator=max(dot(ray.xz,ray.xz),.001);
      float d=-dot(u,ray.xz)/denominator;
      if(d<0.||d>=depth)return;
      vec3 p=origin+ray*d;
      float radial=length(p.xz-position);
      float inRange=1.-smoothstep(gap*.95,gap+HIGH,abs(p.y));
      float pulse=gauss(p.y/gap-(fract(t*.26+phase)*2.-1.),.24);
      float strength=inRange*(gauss(radial,.018)*.55+gauss(radial,.057)*.16)*(.31+.69*pulse);
      vec3 light=mix(vec3(.58,.42,1.),vec3(.65,.94,1.),pulse);
      f=mix(f,vec4(light,1.),strength);
    }
    vec4 over(vec4 background,vec4 item){
      return mix(background,vec4(item.rgb,1.),item.a);
    }
    void main(){
      vec2 st=(gl_FragCoord.xy-.5*res.xy)/res.x*4.85;
      vec2 xy=st-vec2(.04,.075+.036*sin(t*1.32)+openAmount*.36);
      xy*=1.+openAmount*.29;
      float a=view.x;
      float b=view.y;
      vec3 cam=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));
      vec3 right=vec3(cos(a),0.,-sin(a));
      vec3 up=cross(cam,right);
      // Slight perspective adds dimensional depth without losing the architectural silhouette.
      vec3 offset=right*xy.x+up*xy.y;
      vec3 o=cam*6.5+offset*.74;
      vec3 ray=normalize(-cam+offset*.04+vec3(.00001));
      vec3 c=vec3(.945,.937,1.);
      float alpha=0.;
      float depth=12.;
      // Evaluate back-most layers first to retain the glass overlaps.
      float gap=.78+openAmount*.32;
      for(int i=0;i<3;i++){
        float level=float(i);
        vec3 start=o-vec3(0,(level-1.)*gap,0);
        float d=trace(start,ray);
        if(d<0.)continue;
        vec3 p=start+ray*d;
        c=plate(p,ray,level,c,xy);
        depth=min(depth,d);
        alpha=1.;
      }
      vec4 f=vec4(c,alpha);
      // Three spatial transfer lanes and animated glass packets link the data tiers.
      vec2 laneA=vec2(1.16,1.16);
      vec2 laneB=vec2(-1.16,1.16);
      vec2 laneC=vec2(1.16,-1.16);
      stream(f,depth,o,ray,laneA,gap,.0);
      stream(f,depth,o,ray,laneB,gap,.33);
      stream(f,depth,o,ray,laneC,gap,.67);
      for(int j=0;j<3;j++){
        float k=float(j);
        vec2 lane=j==0?laneA:(j==1?laneB:laneC);
        float phase=fract(t*.28+k*.333);
        float py=mix(-gap+.16,gap-.16,phase);
        packet(f,depth,o,ray,vec3(lane.x,py,lane.y),.071,vec3(.56,.69,1.));
      }
      // Orbits are in world space rather than fixed on the screen. The stack
      // correctly obscures particles passing behind it as the viewer rotates.
      for(int j=0;j<5;j++){
        float k=float(j);
        float a=t*.22+k*1.256637;
        float radius=1.91+.14*sin(k*2.7);
        vec3 center=vec3(cos(a)*radius,.66*sin(a*.86+k*.8),sin(a)*radius);
        packet(f,depth,o,ray,center,.066+.042*fract(k*.618),mix(lavender,ice,fract(k*.41)));
      }
      pixel=vec4(clamp(f.rgb,0.,1.),f.a);
    }`;
  let painter;
  function compile() {
    const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'});
    if (!gl) return null;
    const program=gl.createProgram();
    function attach(type, code){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc=name=>gl.getUniformLocation(program,name);
    const res=loc('res'),view=loc('view'),clock=loc('t'),spread=loc('openAmount'),pick=loc('selected');
    return (x,y,time,amount,index)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(res,canvas.width,canvas.height);
      gl.uniform2f(view,x,y);
      gl.uniform1f(clock,time);
      gl.uniform1f(spread,amount);
      gl.uniform1f(pick,index);
      gl.drawArrays(gl.TRIANGLES,0,3);
      model.classList.add('rendered');
    };
  }
  function prepare(){
    try{painter=compile()}catch(error){console.warn('Using CSS model.',error);painter=null}
    if(!painter)model.classList.remove('rendered');
  }
  const home=[.676,.56];
  let [az,el]=home, x=az,y=el,spread=0,layer=0,highlight=0,time=.1;
  let hoverX=0,hoverY=0,hx=0,hy=0;
  let dragging=null, paused=reduced.matches, inView=true, frame=0,last=0;
  let quality=1, warmup=0, slowFrames=0;
  function resize(){
    const ratio=Math.min(2,devicePixelRatio||1,1220/canvas.clientWidth)*quality;
    const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
    if(width&&height&&(canvas.width!==width||canvas.height!==height)){
      canvas.width=width; canvas.height=height;
    }
    wake();
  }
  function wake(){
    if(!frame&&inView&&!document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!inView||document.hidden)return;
    const elapsed=last?now-last:16;
    const animate=!paused&&!dragging&&panel.hidden;
    if(last&&animate&&elapsed<30&&elapsed>0){wake();return}
    const dt=Math.min(.07,elapsed/1000);
    last=now;
    if(animate)time+=dt;
    const amount=Number(!panel.hidden);
    const k=reduced.matches?1:1-Math.exp(-dt*(dragging?22:9));
    x+=(az-x)*k; y+=(el-y)*k; spread+=(amount-spread)*k;
    highlight+=(layer-highlight)*k;
    const parallax=animate&&!reduced.matches;
    hx+=((parallax?hoverX:0)-hx)*k;hy+=((parallax?hoverY:0)-hy)*k;
    const angle=x+.15*Math.sin(time*.54)+hx,tilt=y+.035*Math.cos(time*.69)+hy;
    if(painter) painter(angle,tilt,time,spread,highlight);
    else{
      model.style.setProperty('--turn',-angle+'rad');
      model.style.setProperty('--tilt',(Math.PI/2-tilt)+'rad');
      model.style.setProperty('--gap',(1+spread*.42).toString());
    }
    if(animate&&painter&&warmup++<95&&elapsed>54&&elapsed<170&&++slowFrames>12&&quality>.64){
      quality*=.76;slowFrames=0;resize();
    }
    if(animate||Math.abs(x-az)+Math.abs(y-el)+Math.abs(spread-amount)+Math.abs(layer-highlight)+(!parallax?Math.abs(hx)+Math.abs(hy):0)>.0005)wake();
  }
  function setMotion(value){
    paused=value;
    model.classList.toggle('motion-paused',paused);
    const title=paused?'Play motion':'Pause motion';
    pause.setAttribute('aria-label',title);
    pause.title=title;
    pause.querySelector('use').setAttribute('href',paused?'#play':'#pause');
    wake();
  }
  function choose(i){
    layer=i;
    layerButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    panel.querySelector('p').textContent=descriptions[i];
    model.dataset.layer=String(i);
    wake();
  }
  function toggle(open){
    if(open===!panel.hidden)return;
    panel.hidden=!open;
    inspect.setAttribute('aria-expanded',String(open));
    model.querySelector('.model-controls').hidden=open;
    if (open){
      choose(layer);
      layerButtons[layer].focus({preventScroll:true});
    }else inspect.focus({preventScroll:true});
    wake();
  }
  inspect.onclick=()=>toggle(true);
  panel.querySelector('.close').onclick=()=>toggle(false);
  layerButtons.forEach((btn,i)=>btn.onclick=()=>choose(i));
  model.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false)});
  pause.onclick=()=>setMotion(!paused);
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    dragging={id:e.pointerId,x:e.clientX,y:e.clientY,a:az,b:el};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!dragging&&e.pointerType==='mouse'&&!paused&&!reduced.matches){
      const rect=canvas.getBoundingClientRect();
      hoverX=((e.clientX-rect.left)/rect.width-.5)*.24;
      hoverY=((e.clientY-rect.top)/rect.height-.5)*-.13;
      wake();
    }
    if(dragging?.id!==e.pointerId)return;
    az=dragging.a+(e.clientX-dragging.x)*5/canvas.clientWidth;
    el=clamp(dragging.b+(e.clientY-dragging.y)*1.8/canvas.clientHeight,.24,.92);
    wake();
  });
  canvas.addEventListener('pointerleave',()=>{hoverX=hoverY=0;wake()});
  canvas.addEventListener('lostpointercapture',()=>{dragging=null;wake()});
  canvas.addEventListener('keydown',e=>{
    switch(e.key){
      case 'ArrowLeft':az-=.24;break;
      case 'ArrowRight':az+=.24;break;
      case 'ArrowUp':el=clamp(el+.07,.24,.92);break;
      case 'ArrowDown':el=clamp(el-.07,.24,.92);break;
      case 'Home':[az,el]=home;break;
      default:return;
    }
    e.preventDefault();wake();
  });
  function resetView(){[az,el]=home;hoverX=hoverY=hx=hy=0;wake()}
  model.querySelector('.reset-view').onclick=resetView;
  canvas.addEventListener('dblclick',resetView);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();painter=null;model.classList.remove('rendered');wake();
  });
  canvas.addEventListener('webglcontextrestored',()=>{prepare();resize()});
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;last=0;wake()}).observe(model);
  new ResizeObserver(resize).observe(model.querySelector('.scene'));
  document.addEventListener('visibilitychange',()=>{last=0;wake()});
  reduced.addEventListener('change',()=>setMotion(reduced.matches));
  prepare();resize();setMotion(paused);
})();
