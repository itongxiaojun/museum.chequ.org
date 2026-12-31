// Local-time aesthetic sky. No location, network, external images or real ephemeris.
const keys=[
 [0,0x08152d,0x263b60,0], [5,0x122843,0x505875,0],
 [6,0x547eb4,0xf4b07e,.24], [7,0x439bd5,0xcde9ef,.92],
 [9,0x2c86ca,0xd7f0f8,1], [15,0x328bc5,0xd2eafa,1],
 [17,0x5485bd,0xf4c997,.85], [18,0x58638f,0xf6a36b,.28],
 [19,0x213b60,0x575878,0], [21,0x08152d,0x263b60,0],
 [24,0x08152d,0x263b60,0],
];
export function skyTime(hour){
  hour=((hour%24)+24)%24;let i=0;while(i<keys.length-2&&hour>=keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],u=(hour-a[0])/(b[0]-a[0]),t=u*u*(3-2*u);
  const daylight=a[3]+(b[3]-a[3])*t;
  const sunPhase=(hour-6)/12*Math.PI,moonPhase=(((hour-18+24)%24)/12)*Math.PI;
  return {hour,a,b,t,daylight,sunVisible:hour>=6&&hour<18,moonVisible:hour>=18||hour<6,sunPhase,moonPhase,starsOpacity:Math.pow(1-daylight,2)};
}
export function installClockSky(T,scene,paint){
  const radius=96,root=new T.Group();scene.add(root);
  const geometry=new T.SphereGeometry(radius,36,20),positions=geometry.attributes.position;
  const colors=new Float32Array(positions.count*3);geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  const dome=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false,toneMapped:false}));dome.frustumCulled=false;dome.renderOrder=-100;root.add(dome);
  function sprite(map){const m=new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false});const s=new T.Sprite(m);s.renderOrder=-8;root.add(s);return s;}
  const sunMap=paint(128,128,(c)=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#fffceb');g.addColorStop(.25,'#fff5b6');g.addColorStop(.30,'#fff4a9');g.addColorStop(.43,'#ffd36b66');g.addColorStop(1,'#ffd36b00');c.fillStyle=g;c.fillRect(0,0,128,128);});
  const sun=sprite(sunMap);sun.scale.set(15,15,1);
  const moonMap=paint(128,128,(c)=>{const glow=c.createRadialGradient(64,64,23,64,64,64);glow.addColorStop(0,'#ebf5ff55');glow.addColorStop(1,'#b7d7f800');c.fillStyle=glow;c.fillRect(0,0,128,128);const g=c.createRadialGradient(53,46,4,64,64,40);g.addColorStop(0,'#fffdf0');g.addColorStop(1,'#becbe0');c.fillStyle=g;c.beginPath();c.arc(64,64,34,0,Math.PI*2);c.fill();for(const [x,y,r] of [[52,51,8],[72,76,9],[78,45,5],[43,68,4],[63,61,6]]){c.fillStyle='#7589aa30';c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();}});
  const moon=sprite(moonMap);moon.scale.set(10,10,1);
  // One point cloud for the entire sky, deterministic and independent of frame rate.
  let seed=17283;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const starPos=[],starColors=[];for(let i=0;i<320;i++){const y=.09+.91*rand(),az=2*Math.PI*rand(),r=Math.sqrt(1-y*y)*90;starPos.push(Math.sin(az)*r,y*90,Math.cos(az)*r);const lum=.56+.44*rand();starColors.push(lum,lum*(.89+.11*rand()),lum*(.84+.16*rand()));}
  const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(starPos,3));starGeo.setAttribute('color',new T.Float32BufferAttribute(starColors,3));
  const starMat=new T.PointsMaterial({size:.24,vertexColors:true,transparent:true,opacity:0,depthWrite:false,toneMapped:false});const stars=new T.Points(starGeo,starMat);stars.frustumCulled=false;stars.renderOrder=-9;root.add(stars);
  // A decorative Milky Way band: a soft procedural ribbon plus one star point cloud.
  const planeN=new T.Vector3(.40,.82,-.40).normalize();
  const axisU=new T.Vector3().crossVectors(new T.Vector3(0,1,0),planeN).normalize();
  const axisV=new T.Vector3().crossVectors(planeN,axisU).normalize();
  function galaxyDirection(angle,latitude,radius){return axisU.clone().multiplyScalar(Math.cos(angle)*Math.cos(latitude)).addScaledVector(axisV,Math.sin(angle)*Math.cos(latitude)).addScaledVector(planeN,Math.sin(latitude)).multiplyScalar(radius);}
  const galaxyMap=paint(1024,128,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#b8c9ff00');gradient.addColorStop(.22,'#adc0ff12');gradient.addColorStop(.43,'#c3d0ee27');gradient.addColorStop(.58,'#d2cce827');gradient.addColorStop(.80,'#aac2ff10');gradient.addColorStop(1,'#b8c9ff00');c.fillStyle=gradient;c.fillRect(0,0,w,h);
    for(let i=0;i<85;i++){const x=rand()*w,y=h*.5+(rand()-.5)*h*.54,r=15+rand()*41;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3?'#d5d9ec13':'#c3bbef12');g.addColorStop(1,'#d4e0ff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
    for(let i=0;i<900;i++){const x=rand()*w,y=h*.5+(rand()+rand()-1)*h*.43;c.fillStyle=i%7?'#dce7f83a':'#fff4dc68';c.fillRect(x,y,i%9===0?1.5:.8,i%9===0?1.5:.8);}
    // Feather the star band unevenly along its length so it does not read as a solid strip.
    c.globalCompositeOperation='destination-in';const fade=c.createLinearGradient(0,0,w,0);for(const [at,alpha] of [[0,.55],[.12,.32],[.25,.76],[.38,.48],[.52,.85],[.64,.46],[.78,.68],[.90,.38],[1,.55]])fade.addColorStop(at,`rgba(255,255,255,${alpha})`);c.fillStyle=fade;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
  });
  const ribbonPos=[],ribbonUV=[],ribbonIdx=[];for(let i=0;i<=120;i++)for(let j=0;j<=6;j++){
    const a=2*Math.PI*i/120,lat=(j/6-.5)*(.48+.105*Math.sin(a*3+.7)+.04*Math.sin(a*7)); ribbonPos.push(...galaxyDirection(a,lat,92).toArray());ribbonUV.push(i/120,j/6);
    if(i<120&&j<6){const k=i*7+j;ribbonIdx.push(k,k+1,k+7,k+1,k+8,k+7);}
  }
  const ribbonGeo=new T.BufferGeometry();ribbonGeo.setAttribute('position',new T.Float32BufferAttribute(ribbonPos,3));ribbonGeo.setAttribute('uv',new T.Float32BufferAttribute(ribbonUV,2));ribbonGeo.setIndex(ribbonIdx);
  const galaxyMat=new T.MeshBasicMaterial({map:galaxyMap,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});const galaxy=new T.Mesh(ribbonGeo,galaxyMat);galaxy.frustumCulled=false;galaxy.renderOrder=-10;root.add(galaxy);
  const clusterPos=[],clusterColors=[];for(let i=0;i<1800;i++){const a=2*Math.PI*rand(),lat=(rand()+rand()+rand()-1.5)*.20,p=galaxyDirection(a,lat,89);if(p.y<4)continue;clusterPos.push(...p.toArray());const lum=.36+.50*rand();clusterColors.push(lum*(.83+.17*rand()),lum*(.87+.13*rand()),lum);}
  const clusterGeo=new T.BufferGeometry();clusterGeo.setAttribute('position',new T.Float32BufferAttribute(clusterPos,3));clusterGeo.setAttribute('color',new T.Float32BufferAttribute(clusterColors,3));const clusterMat=new T.PointsMaterial({size:.17,vertexColors:true,transparent:true,opacity:0,depthWrite:false,toneMapped:false});const cluster=new T.Points(clusterGeo,clusterMat);cluster.frustumCulled=false;cluster.renderOrder=-9;root.add(cluster);
  // Small procedurally painted clouds, shared texture; no added image files.
  const cloudMap=paint(256,96,(c)=>{for(const [x,y,r] of [[58,55,33],[100,42,42],[140,49,35],[189,56,28],[123,62,38]]){const g=c.createRadialGradient(x,y,r*.12,x,y,r);g.addColorStop(0,'#ffffffc7');g.addColorStop(.56,'#f8fbffc0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,96);}});
  const clouds=[[-46,31,64,29],[36,38,54,24],[5,55,-59,30]].map(([x,y,z,w])=>{const s=sprite(cloudMap);s.position.set(x,y,z);s.scale.set(w,w*.375,1);return s;});
  let lastMinute=-1,state;
  function bodyPosition(mesh,phase){mesh.position.set(Math.cos(phase)*.78,Math.sin(phase)*.80+.025,.78).normalize().multiplyScalar(87);}
  function update(camera,now=new Date()){
    root.position.copy(camera.position);
    const minute=Math.floor(now.getTime()/60000);
    if(minute===lastMinute&&state)return state;lastMinute=minute;
    state=skyTime(now.getHours()+now.getMinutes()/60+now.getSeconds()/3600);
    const zcol=new T.Color(state.a[1]).lerp(new T.Color(state.b[1]),state.t),hcol=new T.Color(state.a[2]).lerp(new T.Color(state.b[2]),state.t),c=new T.Color();
    for(let i=0;i<positions.count;i++){const y=Math.max(0,positions.getY(i)/radius),w=Math.pow(Math.min(1,y*1.25),.65);c.lerpColors(hcol,zcol,w).toArray(colors,i*3);}
    geometry.attributes.color.needsUpdate=true;
    sun.visible=state.sunVisible;moon.visible=state.moonVisible;bodyPosition(sun,state.sunPhase);bodyPosition(moon,state.moonPhase);
    stars.visible=state.starsOpacity>.03;starMat.opacity=state.starsOpacity*.92;
    galaxy.visible=cluster.visible=state.starsOpacity>.08;galaxyMat.opacity=state.starsOpacity*.42;clusterMat.opacity=state.starsOpacity*.58;
    for(const cloud of clouds){cloud.visible=state.daylight>.08;cloud.material.opacity=state.daylight*.52;}
    return state;
  }
  return {update,root,sun,moon,stars,galaxy,cluster,clouds};
}
