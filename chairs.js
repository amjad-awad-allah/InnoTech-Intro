/* Chair shapes: one moulded chair and four more kinds, each as a colour part and a frame part. */
self.makeChairs=T=>{
const K={},clamp=K.clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,seg=K.seg=(p,a,b)=>clamp((p-a)/(b-a)),V=(x,y,z)=>new T.Vector3(x,y,z);K.lerp=lerp;K.io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
/* merge plain geometries; each may carry a matrix */
K.merge=list=>{
  const P=[],N=[],U=[];
  for(let g of list){ g=g.index?g.toNonIndexed():g; P.push(g.attributes.position.array);N.push(g.attributes.normal.array);
    U.push(g.attributes.uv?g.attributes.uv.array:new Float32Array(g.attributes.position.count*2)); }
  const cat=a=>{const o=new Float32Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(cat(P),3));g.setAttribute('normal',new T.BufferAttribute(cat(N),3));g.setAttribute('uv',new T.BufferAttribute(cat(U),2));
  return g;
};
K.rbox=(w,h,d,r=.02,s=3)=>{
  r=Math.min(r,w/2,h/2,d/2); const g=new T.BoxGeometry(w,h,d,s*2,s*2,s*2), p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3();
  const ix=w/2-r,iy=h/2-r,iz=d/2-r, f=(a,half,inn)=>{const k=a/half; return Math.sign(k)*inn+0};
  for(let i=0;i<p.count;i++){ // grid lines are pushed into the corners so flat faces stay flat
    v.fromBufferAttribute(p,i);
    const q=(a,half,inn)=>{const k=Math.round((a/half+1)*s); // 0..2s
      const e=k<s?-1:1; const t=k<s?1-k/(s-0):(k-s)/s; if(k===s) return [0,0];
      return [e, t]; };
    const X=q(v.x,w/2,ix),Y=q(v.y,h/2,iy),Z=q(v.z,d/2,iz);
    // first ring (t small) sits on the inner box edge, last ring on the outside
    const m=([e,t])=>t===0?0:e*Math.sin((t*s-1)/(s-1)*Math.PI/4)/Math.SQRT1_2;
    c.set(X[0]*ix,Y[0]*iy,Z[0]*iz);
    let dx=m(X),dy=m(Y),dz=m(Z); const l=Math.hypot(dx,dy,dz)||1; dx/=l;dy/=l;dz/=l;
    p.setXYZ(i,c.x+dx*r,c.y+dy*r,c.z+dz*r); n.setXYZ(i,dx,dy,dz);
  }
  return g;
};
K.tube=(a,b,r,r2=r,s=10)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B), g=new T.CylinderGeometry(r2,r,L,s,1);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());
  return g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new T.Vector3(1,1,1)));
};
K.at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));
function shell(nu,nv,th=.011){
  const pts=[[.25,.425],[.235,.446],[.16,.458],[.05,.448],[-.07,.437],[-.155,.452],[-.208,.505],[-.236,.59],[-.256,.70],[-.272,.80],[-.28,.845]].map(a=>V(0,a[1],a[0]));
  const c=new T.CatmullRomCurve3(pts), wC=new T.CatmullRomCurve3([[0,.2],[.12,.236],[.3,.25],[.46,.235],[.58,.205],[.72,.215],[.88,.215],[1,.18]].map(a=>V(a[0],a[1],0)));
  const cup=v=>v<.12?.012:v<.45?lerp(.012,.075,K.io(seg(v,.12,.45))):lerp(.075,.045,seg(v,.45,1));
  const pos=[],idx=[],M=nu*2;
  for(let j=0;j<=nv;j++){ const v=.5-.5*Math.cos(Math.PI*j/nv), P=c.getPointAt(v), t=c.getTangentAt(v), n=V(0,-t.z,t.y);
    const e=Math.pow(Math.max(0,1-Math.pow(Math.abs(2*v-1),9)),1/2.6), w=wC.getPoint(v).y*Math.max(.02,e);
    for(let i=0;i<M;i++){ const a=i/M*Math.PI*2, u=Math.cos(a)*(1-.0), s=Math.sin(a); const uu=Math.sign(u)*Math.pow(Math.abs(u),.8);
      const lift=cup(v)*Math.pow(Math.abs(uu),2.6)*Math.max(.02,e), k=Math.sign(s)*Math.pow(Math.abs(s),.45)*th*.5*Math.max(.05,e);
      pos.push(uu*w, P.y+n.y*(lift+k), P.z+n.z*(lift+k)); } }
  for(let j=0;j<nv;j++)for(let i=0;i<M;i++){const a=j*M+i,b=j*M+(i+1)%M,d=a+M,f=b+M; idx.push(a,d,b,b,d,f)}
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function wire(s,rad){ const L=[]; for(const x of[-1,1]){ L.push(K.tube([x*.235,0,.235],[x*.15,.425,.13],rad*.8,rad,s),K.tube([x*.225,0,-.255],[x*.14,.42,-.09],rad*.8,rad,s),K.tube([x*.15,.424,.13],[x*.14,.42,-.09],rad,rad,s)); }
  L.push(K.tube([-.15,.425,.13],[.15,.425,.13],rad,rad,s),K.tube([-.14,.42,-.09],[.14,.42,-.09],rad,rad,s)); return L }
const B=(w,h,d,x,y,z,rx=0,rad=.03)=>K.at(K.rbox(w,h,d,rad,2),x,y,z,rx), C=(ra,rb,h,x,y,z,s=12)=>K.at(new T.CylinderGeometry(ra,rb,h,s),x,y,z);
const star=[];for(let i=0;i<5;i++){const a=i*1.2566+.3;star.push(K.tube([0,.09,0],[Math.sin(a)*.27,.06,Math.cos(a)*.27],.022,.016,5),K.at(new T.SphereGeometry(.03,6,5),Math.sin(a)*.27,.03,Math.cos(a)*.27))}
const legs=(x,z,y,rr,sp=1.2)=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>K.tube([a*x*sp,0,b*z*sp],[a*x,y,b*z],rr,rr,6));
const kinds=[
 [shell(6,14,.016),K.merge(wire(5,.011))],
 [K.merge([B(.5,.09,.47,0,.47,.02,0,.04),B(.44,.52,.07,0,.83,-.24,-.12,.035),B(.05,.03,.26,-.3,.68,0),B(.05,.03,.26,.3,.68,0)]),K.merge([...star,C(.025,.025,.36,0,.26,0,8),K.tube([0,.42,-.15],[0,.72,-.24],.02,.02,6),K.tube([-.3,.45,0],[-.3,.67,0],.014,.014,5),K.tube([.3,.45,0],[.3,.67,0],.014,.014,5)])],
 [K.merge([C(.18,.17,.05,0,.68,0,18)]),K.merge([...legs(.1,.1,.66,.013,1.9),K.at(new T.TorusGeometry(.165,.01,5,18),0,.24,0,Math.PI/2)])],
 [K.merge([B(.74,.2,.68,0,.28,0,0,.06),B(.74,.42,.16,0,.55,-.28,-.1,.07),B(.14,.3,.66,-.36,.4,0,0,.06),B(.14,.3,.66,.36,.4,0,0,.06)]),K.merge(legs(.28,.26,.2,.016,1))],
 [K.merge([B(.44,.04,.42,0,.46,.01,0,.015),B(.44,.09,.025,0,.84,-.235,-.1,.012),B(.44,.07,.025,0,.68,-.22,-.1,.012)]),K.merge([...legs(.18,.17,.45,.016,1.05),K.tube([-.19,.45,-.19],[-.19,.88,-.245],.015,.014,6),K.tube([.19,.45,-.19],[.19,.88,-.245],.015,.014,6)])]
];
const phone=Math.min(innerWidth,innerHeight)<600;
return{kinds,seat:shell(phone?18:26,phone?40:60),legs:K.merge(wire(14,.011))}};
