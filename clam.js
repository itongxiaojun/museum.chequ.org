// Stylized, solid two-valve sculpture based on Xiao Yi's cream-and-blue drawing.
export function makeClam(T, parent, living=false) {
  const TAU=Math.PI*2, N=living?48:96, R=living?9:14;
  const shell=new T.MeshPhongMaterial({color:living?0xe6ceb0:0xffedce,shininess:32,specular:0xeeeefa,side:T.DoubleSide,vertexColors:true});
  const cobalt=new T.MeshPhongMaterial({color:living?0x26777d:0x17489c,shininess:25,side:T.DoubleSide});
  const azure=new T.MeshPhongMaterial({color:0x2f9abe,shininess:24,side:T.DoubleSide});
  const pearl=new T.MeshPhongMaterial({color:0xfff7ed,shininess:100,specular:0xffffff,emissive:0x6b6251,emissiveIntensity:.16});
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  function point(a,r,outer=false){
    const lobe=1+.072*Math.cos(8*a)+.022*Math.cos(16*a);
    const x=1.69*r*lobe*Math.cos(a);
    const z=1.00*r*lobe*Math.sin(a)+.06*r*Math.cos(2*a);
    const y=.065+.48*r*r+.075*Math.pow(r,2.8)*Math.cos(8*a);
    return V(x,y-(outer?.115:0),z);
  }
  function add(geo,mat,g){
    const o=new T.Mesh(geo,mat);g.add(o);return o;
  }
  function curve(points,g,mat,r=.027,closed=false){
    return add(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),Math.max(24,points.length*2),r,6,closed),mat,g);
  }
  function valve(g,upper=false){
    for(const outer of [false,true]){
      const pos=[],colors=[],index=[];
      for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
        const a=TAU*i/N,r=j/R,p=point(a,r,outer);
        pos.push(p.x,p.y,p.z);
        const c=new T.Color().setRGB(1,.97,.90);
        const accent=(.5+.5*Math.sin(8*a))*Math.pow(r,5)*.24;
        const tint=.5+.5*Math.cos(5*a+.7);
        c.lerp(new T.Color(tint>.45?0xb4e0e2:0x74bdd0),accent);
        colors.push(c.r,c.g,c.b);
      }
      for(let j=0;j<R;j++)for(let i=0;i<N;i++){
        const k=j*(N+1)+i;
        if(!outer)index.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);
        else index.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);
      }
      const g0=new T.BufferGeometry();
      g0.setAttribute("position",new T.Float32BufferAttribute(pos,3));
      g0.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      g0.setIndex(index);g0.computeVertexNormals();add(g0,shell,g);
    }
    const edge=[];for(let i=0;i<N;i++){const p=point(TAU*i/N,1);p.y-=.035;edge.push(p);}
    curve(edge,g,cobalt,.061,true);
    const inner=[];for(let i=0;i<N;i++){const p=point(TAU*i/N,.79);p.y+=.023;inner.push(p);}
    curve(inner,g,cobalt,.033,true);
    // Crest lines are individually curved, as in the child's original ink marks.
    for(let k=0;k<(upper?9:10);k++){
      const a=TAU*k/(upper?9:10)+.08;
      const pts=[];
      for(let j=0;j<=12;j++){
        const r=(upper?.24:.79)+(upper?.76:.20)*j/12;
        const p=point(a+.085*Math.sin(Math.PI*j/12),r,upper);
        p.y+=upper?-.019:.022;pts.push(p);
      }
      curve(pts,g,k%3===0?azure:cobalt,.024);
    }
  }
  const lower=new T.Group();lower.position.y=.14;parent.add(lower);valve(lower);
  const hinge=new T.Group();hinge.position.set(0,.69,-1.05);hinge.rotation.x=-.46;parent.add(hinge);
  const upper=new T.Group();upper.position.set(0,.52,1.02);upper.scale.y=-1;hinge.add(upper);valve(upper,true);
  // A short rear hinge physically joins the matching shell rims.
  const joint=add(new T.CylinderGeometry(.10,.10,.62,16),cobalt,parent);joint.rotation.z=Math.PI/2;joint.position.set(0,.60,-1.02);
  if(living){
    // Living animal: a colorful, rippled mantle (not an artificial pearl).
    const positions=[],colors=[],indices=[];
    const A=64,B=7;
    for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){
      const a=TAU*i/A,r=.28+.66*j/B;
      const p=point(a,r);
      p.y+=.18+.14*Math.sin(r*Math.PI)+.045*Math.sin(a*12)*Math.pow(r,2);
      positions.push(p.x,p.y,p.z);
      const t=.5+.5*Math.sin(a*11+r*21);
      const col=new T.Color(0x075f71).lerp(new T.Color(0x76efc3),.2+.7*t);
      colors.push(col.r,col.g,col.b);
    }
    for(let i=0;i<A;i++)for(let j=0;j<B;j++){
      const k=i*(B+1)+j;indices.push(k,k+1,k+B+1,k+1,k+B+2,k+B+1);
    }
    const mantleGeo=new T.BufferGeometry();
    mantleGeo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    mantleGeo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    mantleGeo.setIndex(indices);mantleGeo.computeVertexNormals();
    add(mantleGeo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:45,emissive:0x0a4040,emissiveIntensity:.25}),lower);
    // Xiao YI's playful pink pearl, part of the fictional living display.
    const pinkPearlMat=new T.MeshPhongMaterial({color:0xffacc9,shininess:105,specular:0xfff5eb,emissive:0x7b344c,emissiveIntensity:.22});
    const pinkPearl=add(new T.SphereGeometry(.34,24,18),pinkPearlMat,lower);
    pinkPearl.position.set(0,.70,.63);
    parent.userData.pinkPearl=pinkPearl;
    parent.userData.clamHinge=hinge;
    return parent;
  }
  // A small blue-outlined pearl recalls the simple loop motif in the source.
  const p=add(new T.SphereGeometry(.39,32,24),pearl,lower);p.position.set(0,.58,.52);p.scale.set(1,.98,1);
  // Low, visible cradle under the pearl; no floating parts.
  const cradleMat=new T.MeshPhongMaterial({color:0x92cdd6,shininess:75,specular:0xffffff});
  const cradle=add(new T.CylinderGeometry(.24,.30,.12,32),cradleMat,lower);
  cradle.position.set(0,.19,.52);
  const cradleEdge=add(new T.TorusGeometry(.22,.035,8,36),cobalt,lower);
  cradleEdge.rotation.x=Math.PI/2;cradleEdge.position.set(0,.25,.52);
  const loop=[];for(let i=0;i<40;i++)loop.push(V(.44*Math.cos(i*TAU/40),.29,.48+.44*Math.sin(i*TAU/40)));
  curve(loop,lower,cobalt,.025,true);
  const line=[V(-.42,.15,.31),V(-.20,.13,.22),V(0,.14,.23),V(.23,.15,.22),V(.44,.16,.29)];
  curve(line,lower,cobalt,.028);
  return parent;
}
