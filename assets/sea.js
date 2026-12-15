// All geometry is built locally. Links and the static poster work without WebGL.
(() => {
  'use strict';
  const target = document.querySelector('#scene');
  const map = document.querySelector('#map');
  const control = document.querySelector('#motion');
  const T = window.THREE;
  if (!T) return;
  const canvas = document.createElement('canvas');
  const opts = {alpha:true, antialias:true, powerPreference:'low-power'};
  const context = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts);
  if (!context) return;
  const renderer = new T.WebGLRenderer({...opts,canvas,context});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const world = new T.Scene();
  const W=24, H=W*.8, tilt=.57, sin=Math.sin(tilt), cos=Math.cos(tilt);
  const camera = new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,120);
  camera.position.set(0,55*sin,55*cos);
  camera.lookAt(0,0,0);
  world.add(new T.HemisphereLight(0xfff9eb,0x99bfd3,1.95));
  const sun = new T.DirectionalLight(0xfff2d9,2.04);
  sun.position.set(-12,18,9);
  Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.5,far:60});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.0003;
  sun.shadow.normalBias=.019;
  sun.castShadow=true;
  world.add(sun);
  const V = (x,y,z)=>new T.Vector3(x,y,z);
  const pi=Math.PI, tau=2*pi;
  let seed=6075;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const between=(a,b)=>a+random()*(b-a);
  const pick=arr=>arr[Math.floor(random()*arr.length)];
  const inks=['#264854','#193d49','#315666'];
  const ink=inks[1], ivory='#fff2cf',red='#ee4a29',wood='#ba7647',teal='#267e79',gold='#ffb13e';
  const rocks=['#697c80','#7f9090','#98a4a0','#889094','#bac0af'];
  const groups = new Map();
  const materials = new Map();
  const geos = new Map();
  function cached(key,fn) {
    if(!geos.has(key))geos.set(key,fn());
    return geos.get(key);
  }
  function paint(color) {
    if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color,flatShading:true}));
    return materials.get(color);
  }
  function basic(color,opacity=1){
    return new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide});
  }
  function put(group,obj,x=0,y=0,z=0) {
    group.add(obj);obj.position.set(x,y,z);return obj;
  }
  function group(parent,x,y,z,angle=0){
    const g=put(parent,new T.Group(),x,y,z);g.rotation.y=angle;return g;
  }
  function mesh(g,geo,color,x,y,z){
    const obj=put(g,new T.Mesh(geo,typeof color==='string'?paint(color):color),x,y,z);
    obj.castShadow=obj.receiveShadow=obj.material.isMeshLambertMaterial || false;return obj;
  }
  function box(g,x,y,z,w,h,d,c,a=0){
    const b=mesh(g,cached('box',()=>new T.BoxGeometry()),c,x,y,z);
    b.scale.set(w,h,d);b.rotation.y=a;return b;
  }
  function cyl(g,x,y,z,r1,r2,h,c,n=12) {
    return mesh(g,cached(['c',r1,r2,h,n].join(),()=>new T.CylinderGeometry(r1,r2,h,n)),c,x,y,z);
  }
  function gem(g,x,y,z,rx,ry,rz,c){
    const b=mesh(g,cached('gem',()=>new T.DodecahedronGeometry(1,0)),c,x,y,z);
    b.scale.set(rx,ry,rz);b.rotation.set(.17,random()*pi,.15);return b;
  }
  function beam(g,a,b,r,c,n=6) {
    const center=a.clone().lerp(b,.5);
    const rod=mesh(g,cached('beam'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,center.x,center.y,center.z);
    rod.scale.set(r,a.distanceTo(b),r);
    rod.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
    return rod;
  }
  function faces(points){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();return geo;
  }
  function triangle(g,a,b,c,color) {
    return mesh(g,faces([...a,...b,...c,...a,...c,...b]),color,0,0,0);
  }
  // Bake static buildings and landscaping into one draw per island.
  const bakedMat = new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
  function bake(parent){
    parent.updateWorldMatrix(true,true);
    const inv=parent.matrixWorld.clone().invert(),v=new T.Vector3(),positions=[],colors=[],items=[];
    parent.traverse(o=>{
      if(!o.isMesh||!o.material.isMeshLambertMaterial)return;
      const transform=inv.clone().multiply(o.matrixWorld),{geometry:geo}=o,c=o.material.color;
      const pos=geo.attributes.position, idx=geo.index;
      for(let i=0;i<(idx?idx.count:pos.count);i++){
        v.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(transform);
        positions.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
      }
      items.push(o);
    });
    for(const o of items)o.removeFromParent();
    const geo=faces(positions);
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const model=mesh(parent,geo,bakedMat,0,0,0);
    model.castShadow=model.receiveShadow=true;
    return model;
  }

  // Island heights are in world units. Waterline positions use fractions of the view.
  const nodes = [
    ['dod',.43,.527,3.36,.9],
    ['checkout',.192,.272,2.35,.68],
    ['mysql',.79,.358,2.49,.69],
    ['team',.68,.791,2.49,.72]
  ];
  const onSea=(u,v)=>V((u-.5)*W,0,(v-.5)*H/sin);
  function outline(g,rx,rz,y,color,opacity,phase=0){
    const pts=[];
    for(let k=0;k<80;k++){
      const a=tau*k/80,noise=1+.032*Math.sin(a*5+phase)+.02*Math.sin(7*a+.7);
      pts.push(V(rx*Math.cos(a)*noise,y,rz*Math.sin(a)*noise));
    }
    const m=new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});
    return put(g,new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),m));
  }
  function tree(g,x,y,z,s){
    const p=group(g,x,y,z,random());
    cyl(p,0,.24*s,0,.05,.075,.56*s,wood,5);
    const colors=pick([['#226552','#348260','#64a06d'],['#185c59','#19776a','#429974'],['#3c7252','#57904b','#85ae5e']]);
    for(let i=0;i<3;i++)cyl(p,0,(.66+i*.34)*s,0,0,(.46-i*.073)*s,.92*s,colors[i],7);
  }
  function bush(g,x,y,z,s) {gem(g,x,y+s*.34,z,s,s*.86,s,pick(['#829d4e','#b9be49','#4a925d','#418c65']))}
  function rock(g,x,z,s){
    gem(g,x,s*.18,z,s,s*between(.65,1.15),s*.78,pick(rocks));
  }
  function jetty(g,r,angle,n=9){
    const d=group(g,0,0,0,angle),start=r*.58;
    for(let i=0;i<n;i++){
      const z=start+i*.175;
      box(d,0,.32,z,.62,.095,.158,pick(['#da9f63','#ce9056','#ecc089']));
      if(i%4===0)for(const sign of [-1,1]){
        cyl(d,sign*.32,.23,z,.057,.06,.54,wood,7);
        cyl(d,sign*.32,.5,z,.059,.059,.065,ivory,7);
      }
    }
    for(const sign of [-1,1])box(d,sign*.22,.24,start+.087*(n-1),.09,.1,.175*n,wood);
  }
  function island([id,u,v,r,h]){
    const root=group(world,...onSea(u,v).toArray());
    const ground=group(root,0,h,0);
    const rings=[[-.17,.95],[.07,1],[.25,.94],[h-.16,.86],[h,.8]],N=16;
    const scale=Array.from({length:N},()=>between(.927,1.07));
    const edges=rings.map(([y,s],j)=>scale.map((f,i)=>{
      const a=i*tau/N,q=r*f*s;
      return [Math.cos(a)*q, y+(j===3?between(-.09,.06):0), Math.sin(a)*q*.85];
    }));
    const palette=[['#987867','#887965'],['#f2cd91','#f9ddab','#f2d39c'],['#cc9d71','#dfb483','#bd8b60','#b7a486'],['#89ac58','#a3c16b','#bed375','#97b962']];
    for(let i=0;i<N;i++){
      let k=(i+1)%N;
      for(let j=0;j<4;j++){
        const a=edges[j][i],b=edges[j][k],c=edges[j+1][k],d=edges[j+1][i];
        mesh(root,faces([...a,...d,...b,...b,...d,...c]),pick(palette[j]),0,0,0);
      }
      mesh(root,faces([0,h,0,...edges[4][k],...edges[4][i]]),pick(['#b9d579','#b3ce70','#c0d779','#bed67c']),0,0,0);
    }
    for(let i=0;i<21;i++){
      const a=random()*tau,q=r*between(.88,1.11);
      rock(root,Math.cos(a)*q,Math.sin(a)*q*.85,between(.1,.35));
    }
    for(let i=0;i<15;i++){
      const a=random()*tau;
      if(Math.sin(a)>.65)continue;
      bush(ground,Math.cos(a)*r*.72,0,Math.sin(a)*r*.6,between(.15,.35));
    }
    for(let i=0;i<45;i++){
      let a=random()*tau,q=r*between(.39,.69);
      const x=Math.cos(a)*q,z=Math.sin(a)*q*.84;
      cyl(ground,x,.045,z,0,.04,.11,pick(['#fff1b5','#f8bc33','#78aa45','#71a643']),4);
    }
    const shallows=group(world,root.position.x,0,root.position.z);
    for(const [size,c,alpha,offset] of [[1.30,'#cbffdd',.23,0],[1.14,'#56c2ba',.35,0],[1.04,'#23675f',.35,.14]]){
      const o=cyl(shallows,offset,-.08+1/size*.06,-offset,r*size,r*size,.02,basic(c,alpha),22);
      o.scale.z=.85;o.renderOrder=1/size;
    }
    const ripple=outline(shallows,r*1.2,r*1.00,.013,'#fffcde',.83);
    outline(shallows,r*1.32,r*1.12,.01,'#ffffff',.57,1.2);
    const inner=outline(shallows,r*1.062,r*.90,.015,'#ffffed',.91,1.8);
    groups.set(id,{root,ground,ripple,inner,el:map.querySelector('[data-id="'+id+'"]'),u,v,r,h});
    return ground;
  }
  const [home,port,store,hill]=nodes.map(island);

  function cabin(g,x,z,s,a,roof=red) {
    const p=group(g,x,0,z,a);p.scale.setScalar(s);
    box(p,0,.43,0,1.28,.86,.95,ivory);
    for(const sign of [-1,1]){
      triangle(p,[-.64,.855,sign*.47],[.64,.855,sign*.47],[0,1.37,sign*.47],ivory);
      box(p,.365*sign,1.09,0,.95,.105,1.16,roof).rotation.z=-sign*.68;
      box(p,.41*sign,.47,.49,.22,.29,.04,ink);
      box(p,.656*sign,.47,.1,.035,.27,.35,teal);
    }
    box(p,0,.3,.494,.27,.6,.047,wood);
    box(p,.39,1.24,-.27,.17,.6,.19,'#d39362');
    box(p,.39,1.56,-.27,.23,.1,.24,ivory);
    box(p,0,.048,.66,.43,.09,.28,'#bfae91');
  }
  function fence(g,r,start,end,n) {
    let last;
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/(n-1),x=r*Math.cos(a),z=r*Math.sin(a)*.88;
      box(g,x,.18,z,.065,.36,.065,ivory);
      if(last)beam(g,last,V(x,.26,z),.025,ivory);
      last=V(x,.26,z);
    }
  }
  // The lighthouse and keeper's cottage.
  const tower=group(home,-.22,0,-.31,-.25);
  cyl(tower,0,.12,0,.89,.99,.24,'#887e72',12);
  cyl(tower,0,.26,0,.76,.87,.1,ivory);
  for(let i=0;i<5;i++){
    const r=.75-.067*i;
    cyl(tower,0,.65+i*.68,0,r-.067,r,.685,i%2?red:ivory,14);
    if(i===2||i===4)box(tower,0,.65+i*.68,r-.03,.16,.29,.035,ink);
  }
  box(tower,0,.7,.715,.33,.78,.052,ink);
  box(tower,0,.66,.75,.24,.69,.03,wood);
  cyl(tower,0,3.79,0,.72,.47,.21,ink,16);
  cyl(tower,0,3.93,0,.74,.74,.09,ink,16);
  cyl(tower,0,4.32,0,.406,.41,.75,basic('#ffdb78'),10);
  for(let i=0;i<14;i++){
    const a=i/14*tau,b=(i+1)/14*tau;
    const point=(r,ang,h)=>V(r*Math.cos(ang),h,r*Math.sin(ang));
    beam(tower,point(.68,a,3.96),point(.68,a,4.26),.022,ink);
    beam(tower,point(.68,a,4.26),point(.68,b,4.26),.021,ink);
    if(i%2===0)beam(tower,point(.42,a,3.93),point(.42,a,4.7),.032,ink);
  }
  cyl(tower,0,4.71,0,.53,.55,.085,ink);
  cyl(tower,0,4.96,0,.1,.61,.44,red,12);
  cyl(tower,0,5.31,0,.035,.04,.35,ink,8);
  gem(tower,0,5.51,0,.085,.085,.085,gold);
  cabin(home,1.16,.53,.92,.43);
  for(const [x,z,s] of [[-1.48,-.6,1.22],[-1.9,.3,.82],[-1.22,1,.61],[1.03,-1.08,.86],[1.86,-.58,.62],[2.07,.34,.42],[-.64,-1.56,.7]])tree(home,x,0,z,s);
  for(let i=0;i<6;i++)box(home,-.04-i*.06,.027,.72+i*.23,.43,.05,.168,'#eed8ae',-.16);
  fence(home,2.31,.12,1.25,8);
  jetty(groups.get('dod').root,3.36,-.24,10);
  jetty(groups.get('dod').root,3.75,1.66,10);
  // Cranes and stacked freight at the Checkout terminal.
  function crane(g,x,z,scale,a) {
    const p=group(g,x,0,z,a);p.scale.setScalar(scale);
    for(const side of [-1,1]){
      box(p,0,.09,.32*side,1.08,.18,.22,ink);
      for(const t of [-1,1])beam(p,V(t*.45,.12,.32*side),V(t*.22,1.53,.24*side),.09,gold);
      beam(p,V(-.24,1.51,.245*side),V(-.2,2.37,.2*side),.054,red);
      for(const t of [-1.04,1.46])beam(p,V(-.2,2.37,.2*side),V(t,1.61,.2*side),.023,ink);
    }
    box(p,.28,1.56,0,2.86,.16,.66,gold);
    box(p,-.81,1.78,0,.41,.38,.52,red);
    box(p,-.82,1.81,.27,.3,.17,.035,ink);
    box(p,-.21,2.35,0,.16,.13,.52,ivory);
    for(const dx of [-.21,.21])box(p,1.15+dx,1.16,0,.023,.78,.023,ink);
    box(p,1.15,.77,0,.68,.08,.35,ink);
    box(p,1.15,.56,0,.66,.36,.35,red);
  }
  crane(port,-.54,-.32,1.13,-.32);
  for(let i=0;i<5;i++){
    const p=group(port,-.82+i%3*.84,.02+Math.floor(i/3)*.41,.72,.18);
    const c=[teal,'#f27239','#346894',gold,'#f7e8bf'][i];
    box(p,0,.21,0,.79,.4,.47,c);
    for(let j=-3;j<=3;j++)box(p,j*.1,.21,.25,.025,.33,.021,c);
  }
  tree(port,-1.39,0,-.23,.72);tree(port,1.19,0,-.58,.83);tree(port,1.48,0,.13,.52);
  jetty(groups.get('checkout').root,2.4,1.1,10);
  // Storage volumes repeat the stacked cylinder shape of a database icon.
  function silo(g,x,z,s) {
    const p=group(g,x,0,z,-.32);p.scale.setScalar(s);
    cyl(p,0,.07,0,.68,.72,.14,ink,16);
    for(let j=0;j<3;j++){
      const y=.47+.67*j;
      cyl(p,0,y,0,.64,.64,.62,j===1?'#87c3cb':'#d1ece7',16);
      cyl(p,0,y+.305,0,.67,.67,.095,'#256882',16);
      box(p,-.05,y,.64,.49,.14,.05,ink);
      box(p,.12,y,.678,.064,.072,.03,gold);
    }
    cyl(p,0,2.16,0,.57,.65,.184,'#ecf4e1',16);
    cyl(p,0,2.27,0,.35,.36,.08,teal,14);
    cyl(p,0,2.32,0,.17,.18,.045,ivory,14);
  }
  silo(store,0,-.46,1.13);silo(store,-.87,.6,.72);silo(store,.84,.58,.82);
  for(const [x,z,s] of [[-1.28,-.4,.86],[-1.58,.31,.51],[1.28,-.44,.95],[1.53,.28,.65]])tree(store,x,0,z,s);
  fence(store,1.82,.84,2.4,7);jetty(groups.get('mysql').root,2.65,2.06,8);
  // A satellite dish above the research station.
  const dishBase=group(hill,.29,0,-.1,.63);
  cyl(dishBase,0,.28,0,.56,.8,.56,'#cbd0c2',10);
  cyl(dishBase,0,.59,0,.63,.64,.13,ink,10);
  for(const z of [-.26,.26])box(dishBase,0,.99,z,.21,.75,.12,teal);
  const dish=group(dishBase,0,1.24,0);
  dish.rotation.x=.78;
  const bowl=new T.LatheGeometry([new T.Vector2(.001,.01),new T.Vector2(.41,.06),new T.Vector2(.81,.2),new T.Vector2(1.11,.43),new T.Vector2(1.1,.34),new T.Vector2(.78,.11),new T.Vector2(.37,-.04),new T.Vector2(.001,-.1)],20);
  mesh(dish,bowl,'#fff7e4',0,0,0);
  for(let i=0;i<3;i++)beam(dish,V(Math.cos(tau*i/3)*.76,.19,Math.sin(tau*i/3)*.76),V(0,1.04,0),.026,ink);
  cyl(dish,0,1.05,0,.113,.113,.22,red,8);
  cabin(hill,-.91,.43,.68,-.42,'#4175a2');
  tree(hill,-1.36,0,-.44,.92);tree(hill,-.87,0,-.82,.56);tree(hill,1.35,0,.43,.67);tree(hill,1,0,-.77,.74);
  fence(hill,1.77,.61,1.92,6);
  jetty(groups.get('team').root,2.54,-1.32,10);
  for(const g of groups.values())g.solid=bake(g.root);

  // Short, broken highlights and reefs make the negative space read as water.
  const reefs=group(world,0,0,0);
  for(const [u,v,s] of [[.155,.482,.26],[.92,.658,.49],[.48,.81,.38],[.642,.242,.24],[.098,.341,.18],[.77,.61,.25],[.30,.17,.21],[.91,.24,.26],[.352,.764,.19],[.89,.84,.18],[.16,.682,.26]]){
    const p=onSea(u,v);
    for(let i=0;i<4;i++)rock(reefs,p.x+between(-1,1)*s,p.z+between(-.6,.6)*s,i?s*.44:s);
    const foam=group(world,p.x,0,p.z);
    outline(foam,s*1.68,s*1.15,.01,'#fffef3',.8);
  }
  bake(reefs);
  const waterSparkles=[];
  for(let i=0;i<270;i++){
    const u=between(.008,.992),v=between(.086,.98);
    if(nodes.some(([,a,b,r])=>Math.hypot((a-u)*W,(b-v)*H/sin)<r*.93))continue;
    const p=onSea(u,v),s=between(.057,.266);
    waterSparkles.push(p.x-s,0,p.z, p.x+s,0,p.z-.012);
    if(i%3===0)waterSparkles.push(p.x,0,p.z+.073,p.x+s,0,p.z+.073);
  }
  const water=new T.BufferGeometry();
  water.setAttribute('position',new T.Float32BufferAttribute(waterSparkles,3));
  const waves=put(world,new T.LineSegments(water,new T.LineBasicMaterial({color:'#fafff2',transparent:true,opacity:.51,depthWrite:false})));
  function path(curve,color,dash,gap,opacity){
    const geo=new T.BufferGeometry().setFromPoints(curve.getPoints(120));
    const m=new T.LineDashedMaterial({color,dashSize:dash,gapSize:gap,transparent:true,opacity,depthWrite:false});
    const line=new T.Line(geo,m);line.computeLineDistances();world.add(line);return line;
  }
  const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=128;
  const pen=glowMap.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'rgba(255,255,238,1)');gradient.addColorStop(.15,'rgba(255,247,190,.93)');
  gradient.addColorStop(.4,'rgba(255,181,103,.48)');gradient.addColorStop(1,'rgba(255,143,63,0)');
  pen.fillStyle=gradient;pen.fillRect(0,0,128,128);
  const lightTex=new T.CanvasTexture(glowMap);
  function glow(size) {
    const s=new T.Sprite(new T.SpriteMaterial({map:lightTex,transparent:true,depthWrite:false}));
    s.scale.setScalar(size);s.renderOrder=4;world.add(s);return s;
  }
  const point=groups.get('dod').root.position.clone().add(V(-.22,5.22,-.31));
  const lamp=glow(2.54);lamp.position.copy(point).add(V(0,.33,.56));
  const signals=[];
  for(const [id,dx,y,dz,arch] of [['checkout',-.66,3.26,-.22,1.7],['mysql',0,3.43,-.46,3.9],['team',.58,2.9,.18,2.6]]){
    const end=groups.get(id).root.position.clone().add(V(dx,y,dz));
    const curve=new T.QuadraticBezierCurve3(point,point.clone().lerp(end,.54).add(V(id==='team'?3:0,arch,0)),end);
    path(curve,'#fffbdd',100,0,.97);
    path(new T.QuadraticBezierCurve3(point,curve.v1.clone().add(V(.23,-.4,0)),end),'#ffedcb',.095,.14,.88);
    signals.push({curve,sprite:glow(.82)});
  }
  const routes=[
    [[.012,.81],[.14,.835],[.27,.74],[.393,.595]],
    [[.715,.786],[.898,.638],[.934,.534],[.832,.382]],
    [[.237,.23],[.438,.09],[.657,.11],[.755,.31]]
  ];
  for(const points of routes)path(new T.CubicBezierCurve3(...points.map(p=>onSea(...p))),'#fcffff',.15,.12,.88);
  function boat(u,v,s,a){
    const origin=onSea(u,v),b=group(world,...origin.toArray(),a);b.scale.setScalar(s);
    const hull=cyl(b,0,.14,0,.45,.3,.3,ink,8);hull.scale.x=1.95;
    const trim=cyl(b,0,.3,0,.46,.46,.08,red,8);trim.scale.x=2;
    box(b,0,1.1,0,.055,1.74,.055,wood);
    triangle(b,[-.06,1.98,0],[-.06,.48,0],[-.82,.48,0],ivory);
    triangle(b,[.06,1.8,0],[.06,.48,0],[.71,.56,0],'#fffdf1');
    triangle(b,[0,2.15,0],[0,1.94,0],[-.36,2.05,0],red);
    for(const sign of [-1,1])beam(b,V(-.42,.04,.28*sign),V(-1.89,.04,.56*sign),.02,ivory);
    bake(b);
    return {b,origin};
  }
  const boats=[boat(.241,.763,.68,.52),boat(.911,.535,.5,2.05),boat(.538,.114,.38,-.1)];
  const gulls=group(world,0,0,0);
  for(const [u,v,s] of [[.33,.132,.72],[.30,.149,.5],[.36,.155,.57],[.63,.533,.66],[.658,.552,.4],[.157,.605,.61],[.186,.598,.45]]){
    const p=onSea(u,v);
    const g=group(gulls,p.x,2,p.z+2*cos/sin,.14);g.scale.setScalar(s);
    for(const d of [-1,1]){
      triangle(g,[0,0,0],[.22*d,.16,.045],[.11*d,.16,-.07],ink);
      triangle(g,[.11*d,.16,-.07],[.22*d,.16,.045],[.405*d,.095,0],ink);
    }
  }
  bake(gulls);

  let active=null,px=0,py=0,cx=0,cy=0,clock=0,disposed=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduce.matches,running=false,visible=true,frame=0,last=0;
  function draw(){
    camera.position.set(cx*2.8,55*sin+cy*1.2,55*cos);
    camera.lookAt(0,0,0);
    groups.forEach((g,id)=>{
      g.ripple.scale.setScalar(1+.031*Math.sin(clock*1.63+g.u*8));
      g.ripple.material.opacity=active===id?1:.69+.17*Math.sin(clock+g.v*7);
      g.inner.material.color.set(active===id?'#fff295':'#fffef2');
    });
    boats.forEach(({b,origin},i)=>{
      b.position.copy(origin);
      b.position.y+=.034*Math.cos(clock*1.6+i);
      b.position.x+=.48*Math.sin(clock*.29+i);
      b.position.z-=.36*Math.sin(clock*.29+i);
      b.rotation.z=.038*Math.cos(clock*1.18+i);
    });
    gulls.position.x=Math.sin(clock*.19)*.85;gulls.position.y=Math.sin(clock*.8)*.16;
    waves.position.x=Math.sin(clock*.45)*.14;
    signals.forEach(({curve,sprite},i)=>sprite.position.copy(curve.getPoint((clock*.18+.2+i*.28)%1)));
    lamp.scale.setScalar(2.16+.18*Math.cos(clock*1.7));
    renderer.render(world,camera);
  }
  function tick(now){
    if(!running)return;
    frame=requestAnimationFrame(tick);
    if(now-last<1000/32)return;
    clock+=Math.min((now-last)/1000,.08);last=now;
    cx+=(px-cx)*.066;cy+=(py-cy)*.066;
    draw();
  }
  function refresh(){
    const play=visible&&!document.hidden&&!paused&&!disposed;
    if(running===play)return;
    running=play;cancelAnimationFrame(frame);
    if(play){last=performance.now();frame=requestAnimationFrame(tick)}
    else if(!disposed){cx=cy=0;draw()}
  }
  function resize(){
    if(disposed||!map.clientWidth||!map.clientHeight)return;
    renderer.setPixelRatio(Math.min(Math.max(1.5,window.devicePixelRatio||1),2));
    renderer.setSize(Math.round(map.clientWidth),Math.round(map.clientHeight),false);
    renderer.shadowMap.needsUpdate=true;
    draw();
  }
  const collision = new T.Raycaster();
  function fromPoint(e){
    const b=target.getBoundingClientRect(),u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height;
    px=u*2-1;py=v*2-1;
    collision.setFromCamera({x:px,y:-py},camera);
    for(const [id,g] of groups){
      if(Math.abs(u-g.u)>(g.r+1)/W||v<g.v-.29||v>g.v+.103)continue;
      if(collision.intersectObject(g.solid,false).length)return id;
      if(Math.hypot((u-g.u)*W,(v-g.v)*H/(sin*.87))<g.r)return id;
    }
    return null;
  }
  function select(id){
    if(active===id)return;
    active=id;
    for(const [k,g] of groups)g.el.classList.toggle('active',k===id);
    target.style.cursor=id?'pointer':'';
    if(paused&&!disposed)draw();
  }
  target.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')select(fromPoint(e))});
  map.addEventListener('pointerleave',()=>{select(null);px=py=0});
  target.addEventListener('click',e=>{
    const island=groups.get(fromPoint(e));
    if(island)island.el.querySelector('a').click();
  });
  for(const [id,g] of groups){
    g.el.addEventListener('pointerenter',()=>select(id));
    g.el.addEventListener('focusin',()=>select(id));
    g.el.addEventListener('focusout',()=>select(null));
  }
  function motion(value){
    paused=value;
    control.classList.toggle('paused',paused);
    control.title=paused?'播放动画':'暂停动画';
    control.setAttribute('aria-label',control.title);
    refresh();
  }
  canvas.addEventListener('webglcontextlost',()=>{
    disposed=true;refresh();target.classList.remove('live');canvas.remove();control.hidden=true;
  });
  resize();
  target.append(canvas);target.classList.add('live');control.hidden=false;
  control.addEventListener('click',()=>motion(!paused));
  reduce.addEventListener('change',e=>motion(e.matches));
  document.addEventListener('visibilitychange',refresh);
  new ResizeObserver(resize).observe(map);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()}).observe(map);
  motion(paused);
})();
