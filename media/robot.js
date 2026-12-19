(() => {
  const canvas = document.querySelector('#bot');
  const intro = document.querySelector('#curtain-intro');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  } catch {
    canvas.hidden = document.querySelector('#bot-hint').hidden = true;
    document.querySelector('#bot-still').hidden = false;
    return;
  }
  const T = THREE, scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3.6,3.6,2.7,-2.7,.1,30);
  camera.position.set(0,2.85,9);
  camera.lookAt(0,2.1,0);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  new ResizeObserver(() => renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)).observe(canvas);
  scene.add(new T.HemisphereLight(0xfffaff,0xa3aec1,.85));
  for(const [x,y,z,power] of [[-4,7,4,.85],[4,3,-4,1.25],[4,1,3,.25]]){
    const light = new T.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const shell = new T.MeshPhysicalMaterial({color:0xe4e9f3,roughness:.29,clearcoat:.8});
  const armor = new T.MeshPhysicalMaterial({color:0xe84908,emissive:0x360900,roughness:.48,clearcoat:.26});
  armor.emissive.convertSRGBToLinear();
  const graphite = new T.MeshStandardMaterial({color:0x29303d,roughness:.4});
  const glass = new T.MeshPhysicalMaterial({color:0x091425,roughness:.2,clearcoat:1});
  const blue = new T.MeshBasicMaterial({color:0x39ceff});
  const orange = new T.MeshStandardMaterial({color:0xff531c});
  const sphere = new T.SphereGeometry(1,36,24);
  function attach(parent,obj,x,y,z){
    parent.add(obj);
    obj.position.set(x,y,z);
    return obj;
  }
  const joint = (parent,x,y,z=0) => attach(parent,new T.Group(),x,y,z);
  function part(parent,material,x,y,z,w,h,d){
    const obj = attach(parent,new T.Mesh(sphere,material),x,y,z);
    obj.scale.set(w,h,d);
    return obj;
  }
  const base = joint(scene,-1.62,0);
  const torso = joint(base,0,1.59);
  part(torso,graphite,0,.04,0,.38,.32,.3);
  part(torso,armor,0,.55,0,.57,.62,.38);
  part(torso,graphite,0,1.11,0,.23,.23,.23);
  part(torso,graphite,0,.58,.377,.105,.105,.025);
  part(torso,shell,0,.58,.405,.052,.052,.01);
  const head = joint(torso,0,1.18);
  part(head,armor,0,.64,0,.89,.83,.78);
  part(head,glass,0,.57,.48,.788,.412,.344);
  const limbs = [];
  for(const side of [-1,1]){
    const eye = part(head,blue,side*.29,.58,.795,.096,.125,.034);
    part(head,graphite,side*.858,.63,0,.074,.255,.245);
    part(head,shell,side*.9,.63,0,.065,.204,.19);
    const arm = joint(torso,side*.59,.83);
    part(arm,shell,0,0,0,.195,.195,.195);
    part(arm,graphite,0,-.26,0,.115,.32,.115);
    part(arm,armor,0,-.26,0,.146,.22,.146);
    const elbow = joint(arm,0,-.53);
    part(elbow,graphite,0,0,0,.145,.145,.145);
    part(elbow,armor,0,-.28,0,.18,.285,.175);
    part(elbow,graphite,0,-.53,0,.12,.12,.12);
    part(elbow,shell,0,-.66,0,.172,.18,.12);
    part(elbow,shell,-side*.15,-.59,.07,.072,.118,.07);
    const leg = joint(base,side*.285,1.49);
    part(leg,graphite,0,0,0,.205,.205,.205);
    part(leg,armor,0,-.32,0,.221,.333,.224);
    const knee = joint(leg,0,-.63);
    part(knee,graphite,0,0,0,.189,.189,.189);
    part(knee,shell,0,0,.13,.165,.166,.102);
    part(knee,armor,0,-.35,0,.23,.35,.24);
    part(knee,graphite,0,-.59,0,.231,.134,.237);
    part(knee,armor,0,-.684,.126,.266,.176,.397);
    limbs.push({side,arm,elbow,leg,knee,eye});
  }
  // Desktop filament printer, with a rising gantry and moving bed.
  const printer=joint(scene,1.79,0,-.12);
  printer.rotation.y=-.27;
  const box=(parent,mat,x,y,z,w,h,d)=>attach(parent,new T.Mesh(new T.BoxGeometry(w,h,d),mat),x,y,z);
  const metal=new T.MeshStandardMaterial({color:0x89929e,metalness:.45,roughness:.35});
  const filament=new T.MeshStandardMaterial({color:0xff641c,roughness:.5});
  box(printer,graphite,0,.22,0,2.56,.4,1.95);
  box(printer,orange,0,.37,0,2.58,.055,1.98);
  box(printer,glass,.52,.2,.99,.83,.23,.06);
  box(printer,blue,.48,.2,1.03,.55,.07,.02);
  for(const side of [-1,1]){
    box(printer,graphite,side*1.13,1.81,-.32,.21,2.84,.28);
    box(printer,metal,side*1.13,1.81,-.16,.065,2.78,.04);
    box(printer,metal,side*.56,.475,0,.09,.11,1.74);
    box(printer,orange,side*1.13,3.22,-.32,.24,.23,.32);
  }
  box(printer,shell,0,3.22,-.32,2.03,.19,.26);
  const spool=joint(printer,.52,3.86,-.32);
  for(const z of [-.21,.21]){
    attach(spool,new T.Mesh(new T.TorusGeometry(.47,.052,10,48),metal),0,0,z);
    for(let n=0;n<3;n++) box(spool,graphite,0,0,z,.065,.94,.05).rotation.z=n*Math.PI/3;
  }
  attach(spool,new T.Mesh(new T.CylinderGeometry(.415,.415,.38,48),filament),0,0,0).rotation.x=Math.PI/2;
  part(spool,graphite,0,0,.23,.12,.12,.07);
  const bed=joint(printer,0,.58);
  box(bed,metal,0,0,0,1.98,.11,1.42);
  box(bed,glass,0,.065,0,1.96,.024,1.4);
  const gantry=joint(printer,0,1);
  box(gantry,metal,0,.39,-.08,2.44,.14,.14);
  const tool=joint(gantry,0,0,.12);
  box(tool,orange,0,.4,0,.51,.48,.42);
  part(tool,glass,0,.41,.214,.175,.175,.04);
  part(tool,metal,0,.41,.255,.06,.06,.02);
  attach(tool,new T.Mesh(new T.CylinderGeometry(.105,.025,.17,16),metal),0,.08,0);
  const feed=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xff863d}));
  printer.add(feed);
  // Contoured layers form a small orange vase.
  const layers=[];
  const radius=t=>.31+.16*Math.sin(t*5)+.17*t*t;
  for(let i=0;i<44;i++){
    const ring=new T.Mesh(new T.TorusGeometry(radius(i/44),.024,8,48),filament);
    attach(bed,ring,0,.1+i*.031,0).rotation.x=Math.PI/2;
    layers.push(ring);
  }
  const smile=attach(head,new T.Mesh(new T.TorusGeometry(.11,.018,8,32,Math.PI),blue),0,.425,.819);
  smile.rotation.z=Math.PI;
  for(const limb of limbs){
    limb.happy=attach(head,new T.Mesh(new T.TorusGeometry(.105,.029,10,24,Math.PI),blue),limb.side*.29,.57,.818);
    limb.happy.rotation.y=limb.side*.17;
  }
  function printFrame(time){
    const cycle=time%14;
    const progress=Math.min(1,cycle/11);
    const angle=progress*44*Math.PI*2;
    const r=radius(progress);
    const park=Math.min(1,Math.max(0,(cycle-11)*2));
    tool.position.x=r*Math.cos(angle)*(1-park)+.79*park;
    bed.position.z=.12-r*Math.sin(angle)*(1-park)+.32*park;
    gantry.position.y=.7+progress*1.36+.28*park;
    spool.rotation.z=-time*.8;
    feed.geometry.attributes.position.setXYZ(0,.1,3.86,-.32);
    feed.geometry.attributes.position.setXYZ(1,tool.position.x,gantry.position.y+.62,.12);
    feed.geometry.attributes.position.needsUpdate=true;
    feed.frustumCulled=false;
    layers.forEach((ring,i)=>ring.visible=i<=progress*44);
    return cycle;
  }
  let yaw=.12, gaze=0, pitch=0, drag, wave=0, beat=0, last=0;
  let dancing=!reduced.matches, visible=true;
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
  reduced.onchange=()=>{ dancing=!reduced.matches; };
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw};
  };
  canvas.onpointermove=e=>{
    const r=canvas.getBoundingClientRect();
    if(drag) yaw=drag.yaw+(e.clientX-drag.x)*6/r.width;
    else if(!reduced.matches){
      gaze=((e.clientX-r.left)/r.width-.5)*.85;
      pitch=((e.clientY-r.top)/r.height-.5)*.48;
    }
  };
  canvas.onpointerleave=()=>{gaze=pitch=0;};
  canvas.onpointerup=e=>{
    if(drag && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) wave=1.45;
    drag=null;
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft') yaw-=.3;
    else if(e.key==='ArrowRight') yaw+=.3;
    else if(['Enter',' '].includes(e.key)) wave=1.45;
    else return;
    e.preventDefault();
  };
  // Render the same articulated model separately while it leaves the printer.
  const flyer=document.createElement('canvas');
  flyer.setAttribute('aria-hidden','true');
  flyer.style.cssText='position:fixed;left:0;top:0;width:120px;height:120px;pointer-events:none;z-index:45;filter:drop-shadow(0 0 1px #151515) drop-shadow(0 0 1px #ffffffcc) drop-shadow(0 5px 5px #27150d40);transform-origin:center';
  flyer.hidden=true;
  document.body.append(flyer);
  // Three r128 expects linear material colours before the renderer's sRGB output.
  const finishes = new Set();
  base.traverse(node => { if(node.material) finishes.add(node.material); });
  finishes.forEach(material => material.color.convertSRGBToLinear());
  flyer.style.filter='drop-shadow(1px 0 0 #201913) drop-shadow(-1px 0 0 #201913) drop-shadow(0 1px 0 #201913) drop-shadow(0 -1px 0 #201913) drop-shadow(0 4px 4px #0004)';
  const sky=new T.Scene();
  scene.children.filter(obj=>obj.isLight).forEach(light=>sky.add(light.clone()));
  const flightCamera=new T.OrthographicCamera(-2.8,2.8,2.8,-2.8,.1,30);
  flightCamera.position.set(0,2.1,9);
  const pivot=joint(sky,0,2.1);
  let air, target, x=0, y=0, size=1, returning=false;
  const land=()=>{target=null;};
  window.addEventListener('blur',land);
  document.documentElement.addEventListener('pointerleave',land);
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons||drag||reduced.matches||intro.open||
       e.target.closest('#hero-bot-stage, input, textarea, select, form, [role="dialog"], canvas')) {
      land();
      return;
    }
    if(!air){
      try {
        air=new T.WebGLRenderer({canvas:flyer,alpha:true,antialias:true});
        air.outputEncoding=T.sRGBEncoding;
        air.setSize(240,240,false);
      } catch { return; }
    }
    target={x:e.clientX,y:e.clientY};
  });
  function fly(now,dt){
    if(reduced.matches||intro.open||document.querySelector('[role="dialog"]:not([hidden]),input:focus,textarea:focus')) land();
    if(!target && flyer.hidden) return;
    const rect=canvas.getBoundingClientRect();
    const homeX=rect.left+rect.width*.275, homeY=rect.top+rect.height*.5;
    const homeSize=rect.height*5.6/5.4/120;
    if(flyer.hidden){
      x=homeX; y=Math.max(-80,homeY); size=homeSize;
      pivot.add(base);
      base.position.x=0;
      flyer.hidden=false;
    }
    returning=!target;
    const tx=returning?homeX:target.x+(target.x>innerWidth-125?-72:72);
    const ty=returning?homeY:Math.max(60,Math.min(innerHeight-60,target.y-46))+5*Math.sin(now*.004);
    const ease=1-Math.exp(-dt*9);
    x+=(tx-x)*ease;
    y+=(ty-y)*ease;
    size+=((returning?homeSize:1.22)-size)*ease;
    if(returning && (reduced.matches||intro.open||Math.hypot(tx-x,ty-y)<2)){
      scene.add(base);
      base.position.x=-1.62;
      flyer.hidden=true;
      return;
    }
    pivot.rotation.z=T.MathUtils.clamp((x-tx)*.002,-.32,.32);
    pivot.rotation.y=T.MathUtils.clamp((tx-x)*.003,-.55,.55);
    base.position.y-=2.1;
    flyer.style.transform='translate3d('+(x-60)+'px,'+(y-60)+'px,0) scale('+size+')';
    air.render(sky,flightCamera);
    base.position.y+=2.1;
  }
  function draw(now){
    requestAnimationFrame(draw);
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    if(document.hidden || ((!visible || intro.open) && !target && flyer.hidden)) return;
    if(dancing) beat+=dt*5.5;
    wave=Math.max(0,wave-dt);
    const phase=printFrame(reduced.matches && !dancing ? 8 : beat/5.5);
    const cheer=phase>11.5 && dancing;
    const watch=phase>7 && phase<11.5 && !wave && dancing && !gaze;
    smile.visible=cheer || wave>0;
    const sway=Math.sin(beat), bounce=Math.sin(beat*2);
    const greet=Math.min(1,wave*5,(1.45-wave)*5);
    base.rotation.y=yaw+(reduced.matches?0:Math.min(scrollY/850,.55));
    torso.rotation.z=.11*sway;
    torso.rotation.y=.16*Math.cos(beat);
    torso.position.y=1.59+.048*bounce;
    head.rotation.set(pitch+.08*bounce+(watch?.32:0),gaze+(watch?.66:0),-.19*sway);
    base.position.y=cheer?.21*Math.abs(sway):0;
    for(const {side,arm,elbow,leg,knee,eye,happy} of limbs){
      const lift=Math.max(0,side*sway);
      const hello=cheer?.82:(side===-1?greet:0);
      eye.visible=!smile.visible;
      happy.visible=smile.visible;
      arm.rotation.z=side*(.32+.65*lift+hello*1.25);
      arm.rotation.x=-.22+side*.37*sway;
      elbow.rotation.z=side*(.28+.5*lift+hello*(1.05+.36*Math.sin(wave*15)));
      elbow.rotation.x=-.36*(1-hello);
      leg.rotation.x=-.48*lift;
      knee.rotation.x=.78*lift;
      eye.scale.y=(watch?.072:.125)*(dancing && beat%19>18.45?.14:1);
    }
    fly(now,dt);
    if(visible) renderer.render(scene,camera);
  }
  requestAnimationFrame(draw);
})();
