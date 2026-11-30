import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
const cityParams=new URLSearchParams(location.search);
const xrRequested=cityParams.get('xr')==='1';
const detailedPlant=(cityParams.get('plant')??'detailed')==='detailed';
async function bootStep(progress,label){if(globalThis.atlasBoot)await globalThis.atlasBoot.step(progress,label);}
await bootStep(44,'Preparing the 3D workspace');
const scene=new THREE.Scene();scene.background=new THREE.Color('#eaf2f5');scene.fog=null;
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;document.querySelector('#scene').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,.5,4000);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=14;controls.maxDistance=1200;controls.maxPolarAngle=Math.PI*.46;controls.minPolarAngle=.15;controls.autoRotate=true;controls.autoRotateSpeed=.15;controls.target.set(-5,1,0);
const skyLight=new THREE.HemisphereLight('#f4fcff','#b3c6d4',3);scene.add(skyLight);const sun=new THREE.DirectionalLight('#ffffff',3.3);sun.position.set(-24,45,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-95,right:80,top:45,bottom:-40});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;sun.shadow.radius=4;scene.add(sun);
const materials=new Map();function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.48,metalness:.08}));return materials.get(color);}
function part(geo,color,x,y,z,parent=scene){const m=new THREE.Mesh(geo,typeof color==='string'?material(color):color);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(w,h,d,c,x,y,z,p){return part(new THREE.BoxGeometry(w,h,d),c,x,y,z,p);}
function cyl(r,h,c,x,y,z,p,top=r){return part(new THREE.CylinderGeometry(top,r,h,20),c,x,y,z,p);}
function beam(a,b,r,c,p=scene){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),m=cyl(r,v.length(),c,0,0,0,p);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m;}
const cyan=new THREE.MeshStandardMaterial({color:'#13c9ef',emissive:'#0bd4ff',emissiveIntensity:.4,roughness:.22,metalness:.25});const glass=new THREE.MeshPhysicalMaterial({color:'#77d7fa',roughness:.15,metalness:.08,transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide});
const groups={solar:new THREE.Group(),wind:new THREE.Group(),grid:new THREE.Group(),hydrogen:new THREE.Group(),power:new THREE.Group(),hydro:new THREE.Group(),refuel:new THREE.Group(),rail:new THREE.Group(),steel:new THREE.Group(),warehouse:new THREE.Group(),welding:new THREE.Group(),harbour:new THREE.Group(),pass:new THREE.Group(),capture:new THREE.Group()};Object.values(groups).forEach(g=>scene.add(g));
const floor=box(262.25,.2,164.49,'#d6e7ef',33,-1.4,24.12);floor.castShadow=false;
box(262,.9,164.24,'#f9fdff',33,-.65,24.12);box(262.25,.14,164.49,'#d6e7ef',33,-1.15,24.12);box(261.1,.09,121.1,'#e3f0f5',33,-.15,3);
const northDistrictEdge=3-121.1/2; // North edge of the grey upper floor.
// Individual terraces and cool-grey roads give the landscape its white model aesthetic.
box(82.6,.08,3.4,'#46545e',21.3,-.07,3);box(3.2,.08,49.2-northDistrictEdge,'#46545e',61,-.07,(49.2+northDistrictEdge)/2);
// Clean intersection: markings, curbs and planting stop before crossing traffic lanes.
for(let x=-19;x<62.6;x+=2.1)if(Math.abs(x-61)>3)box(.85,.02,.07,'#ffffff',x,-.005,3);
for(let z=northDistrictEdge+.6;z<49;z+=2.1)if(Math.abs(z-3)>3&&Math.abs(z-47.5)>3&&Math.abs(z+29.5)>2.4)box(.07,.02,.85,'#ffffff',61,-.005,z);
for(const z of[.95,5.05])for(const [lo,hi] of(z<3?[[-20,58.9]]:[[-20,16.6],[18.8,38],[42,58.9]])){box(hi-lo,.18,.25,'#fcffff',(lo+hi)/2,.01,z);box(hi-lo,.04,1.8,'#b4e884',(lo+hi)/2,-.02,z+(z<3?-1.1:1.1));}
function verticalVerge(x,width,ranges,green=false){for(const [lo,hi] of ranges)box(width,green?.04:.18,hi-lo,green?'#b4e884':'#ffffff',x,green?-.02:.01,(lo+hi)/2);}
const westVergeRanges=[[northDistrictEdge,-38],[-34,-31.9],[-27.1,.7],[5.3,36],[40,45.2]],eastVergeRanges=[[northDistrictEdge,-4.75],[-.25,16.5],[23.5,45.2]];
verticalVerge(58.95,.2,westVergeRanges);verticalVerge(63.05,.2,eastVergeRanges);
verticalVerge(57.8,2.1,westVergeRanges,true);verticalVerge(64.1,1.8,eastVergeRanges,true);
// Continuous L-shaped green corners connect the avenue verge to the North-South road.
for(const z of[.25,5.75])box(.35,.04,.9,'#b4e884',59.025,-.02,z);
// West approach landscaping follows the curved road to the bridge abutment.
for(const side of[-1,1]){const verts=[],indices=[];for(let i=0;i<=65;i++){const x=-67+i*17/65,z=3+roadShift(x)+side*2.85;verts.push(x,-.005,z-.9,x,-.005,z+.9);if(i<65){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();part(geo,new THREE.MeshStandardMaterial({color:'#b4e884',roughness:1,side:THREE.DoubleSide}),0,0,0);}let treeIndex=0;
const foliageMaterials=['#8bc64a','#acd867','#6da33f','#588e3c','#90c653','#badc76','#74b14a'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.96,metalness:0,flatShading:true})),goldenFoliageMaterials=['#eab53e','#f5c852','#e1a733','#ffda70'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.96,metalness:0,flatShading:true})),barkMaterial=new THREE.MeshStandardMaterial({color:'#8c5e3c',roughness:1,metalness:0}),treeModels=[];
// Shared low-poly geometry: softly bevelled blocks, cut facets and tiered conifers.
const treeCubeShape=new THREE.Shape();treeCubeShape.moveTo(-.46,-.46);treeCubeShape.lineTo(.46,-.46);treeCubeShape.lineTo(.46,.46);treeCubeShape.lineTo(-.46,.46);treeCubeShape.closePath();const treeCubeGeometry=new THREE.ExtrudeGeometry(treeCubeShape,{depth:.92,steps:1,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1});treeCubeGeometry.translate(0,0,-.46);
const treeFacetGeometry=new THREE.IcosahedronGeometry(1,0),treeConiferGeometry=new THREE.ConeGeometry(1,1,6),treeTimberGeometry=new THREE.BoxGeometry(1,1,1);
const treeStyles=['branching cubes','clustered blocks','stacked blocks','tiered conifer','faceted broadleaf','angular broadleaf'];
function tree(x,z,s=1){const index=treeIndex++,variant=index%6;s*=.78+((index*7+3)%13)/12*.4;const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=(index*2.399963)%(Math.PI*2);group.userData.treeStyle=treeStyles[variant];scene.add(group);const golden=variant===2||variant===4,palette=golden?goldenFoliageMaterials:foliageMaterials;let leaves=0;
 function timber(a,b,width=.12){const p=new THREE.Vector3(...a).multiplyScalar(s),q=new THREE.Vector3(...b).multiplyScalar(s),direction=q.clone().sub(p),mesh=part(treeTimberGeometry,barkMaterial,0,0,0,group);mesh.position.copy(p.add(q).multiplyScalar(.5));mesh.scale.set(width*s*1.2,direction.length(),width*s*1.2);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return mesh;}
 function canopy(geometry,dx,y,dz,w,h,d,turn=0){const m=part(geometry,palette[(index+leaves*2)%palette.length],dx*s,y*s,dz*s,group);m.scale.set(w*s,h*s,d*s);m.rotation.y=turn;leaves++;return m;}
 function branch(dx,y,dz){timber([0,.72,0],[dx,.72,dz],.1);timber([dx,.72,dz],[dx,y,dz],.085);}
 const trunkTop=variant===2?2.42:variant===3?1.45:1.65;timber([0,-.035,0],[variant===5?.12:0,trunkTop,0],variant===1?.19:.15);
 for(let i=0;i<3;i++){const angle=i*Math.PI*2/3;timber([0,.11,0],[Math.cos(angle)*.22,-.015,Math.sin(angle)*.22],.065);}
 if(variant===0){for(const [dx,y,dz,w]of[[-.47,1.57,.03,.57],[.43,1.82,.04,.62],[0,2.16,-.06,.78],[-.2,1.87,-.37,.52],[.2,1.53,.36,.49]]){branch(dx,y-.15,dz);canopy(treeCubeGeometry,dx,y,dz,w,w*.95,w*.86);}}
 else if(variant===1){canopy(treeCubeGeometry,0,1.98,0,1.18,1.12,1.02);branch(.48,1.7,.12);canopy(treeCubeGeometry,.48,1.8,.12,.53,.7,.56);branch(-.43,1.66,.24);canopy(treeCubeGeometry,-.43,1.66,.24,.45,.54,.45);}
 else if(variant===2){for(const [y,w,h]of[[1.1,.92,.68],[1.88,.65,.55],[2.51,.42,.38]])canopy(treeCubeGeometry,0,y,0,w,h,w*.88);}
 else if(variant===3){for(const [y,w,h]of[[1.03,.72,1.07],[1.61,.56,1.02],[2.17,.36,.96]])canopy(treeConiferGeometry,0,y,0,w,h,w,index*.1);}
 else{const clusters=variant===4?[[-.43,1.55,.08,.48],[.4,1.64,.05,.51],[0,2.21,-.05,.54],[-.12,1.9,-.36,.4],[.04,1.5,.4,.39]]:[[-.38,1.63,.05,.47],[.4,1.9,.02,.48],[.04,2.3,-.1,.47],[-.05,1.92,-.34,.37]];for(const [dx,y,dz,r]of clusters){timber([variant===5?.08:0,.75,0],[dx*.45,1.15,dz*.45],.07);timber([dx*.45,1.15,dz*.45],[dx,y-.15,dz],.05);canopy(treeFacetGeometry,dx,y,dz,r,r*(variant===4?.76:1.02),r*.9,index*.27+leaves*.4);}}
 treeModels.push({group,variant,golden,leaves,style:treeStyles[variant]});return group;
}
// Trees sit between panel columns, so their fuller canopies remain clear during rotation.
for(let x=-17;x<=7;x+=8){tree(x,.25,.85);tree(x,5.75,.85);}
for(const [lo,hi] of westVergeRanges)for(let z=lo+1.2;z<=hi-1.2;z+=4.3)tree(58,z,.78);
for(const [lo,hi] of eastVergeRanges)for(let z=lo+1.2;z<=hi-1.2;z+=4.3)tree(63.8,z,.82);
// Five slow vehicles on the main road; opposing lanes remain continuous through the junction.
const cars=[];
function car(x,z,direction,color,speed){const g=new THREE.Group();g.position.set(x,.04,z);g.rotation.y=direction===1?0:Math.PI;scene.add(g);box(1.6,.42,.77,color,0,.38,0,g);box(.82,.38,.67,glass,-.08,.75,0,g);box(.84,.055,.7,color,-.08,.97,0,g);for(const dx of[-.5,.5])for(const dz of[-.39,.39]){const wheel=cyl(.19,.1,'#4c6576',dx,.25,dz,g);wheel.rotation.x=Math.PI/2;}for(const dz of[-.23,.23]){box(.045,.12,.14,'#faffdd',.81,.44,dz,g);box(.045,.1,.14,'#e59389',-.81,.44,dz,g);}cars.push({group:g,direction,speed,baseSpeed:speed});}
for(const [x,d,c,s] of[[-52,1,'#f9fdff',1.1],[-36,1,'#56aac8',.85],[13,1,'#b6dbca',.95],[52,-1,'#f9fdff',1.05],[26,-1,'#638eae',.9]])car(x,d===1?2.1:3.9,d,c,s);
// Ground the lowest wheel contacts against the actual road/bridge surface.
const carWheelContacts=[[-.46,.06,-.351],[-.46,.06,.351],[.46,.06,-.351],[.46,.06,.351]];const wheelContact=new THREE.Vector3();
function roadSurfaceHeight(x){if(x> -50&&x< -20)return bridgeHeight(x)+.035;if(x>=-54&&x<=-50)return -.025+.06*THREE.MathUtils.smoothstep(x,-54,-50);return x< -25.5?-.025:-.03;}
function groundMovingCar(group){let y=-Infinity;for(const point of carWheelContacts){wheelContact.set(...point).applyEuler(group.rotation);y=Math.max(y,roadSurfaceHeight(group.position.x+wheelContact.x)-wheelContact.y);}group.position.y=y;}
// Continuous arc-length routes and short-angle steering prevent snapping at segment joins.
function smoothDrivingRoute(route){const length=route.getLength(),count=Math.max(80,Math.ceil(length/.5)),points=[];for(let i=0;i<count;i++)points.push(route.getPointAt(i/count));const smooth=new THREE.CatmullRomCurve3(points,true,'centripetal');smooth.arcLengthDivisions=Math.max(600,count*3);smooth.updateArcLengths();return smooth;}
function drivingDirection(route,distance,lookAhead=1){const length=route.getLength(),before=((distance-lookAhead*.55)%length+length)%length,after=(distance+lookAhead)%length;return route.getPointAt(after/length).sub(route.getPointAt(before/length)).normalize();}
function smoothVehicleYaw(group,target,dt){if(!group.userData.steeringReady){group.rotation.y=target;group.userData.steeringReady=true;}else{const delta=Math.atan2(Math.sin(target-group.rotation.y),Math.cos(target-group.rotation.y));group.rotation.y+=delta*(1-Math.exp(-7*dt));}}
let roadTrafficReady=false,roadTrafficClock=0,trafficSnapshot=null;
function roadTrafficActors(){const actors=[];function add(owner,route,distance,truck,priority,offset=0,speed=1){const p=route.getPointAt(distance/route.getLength()),t=drivingDirection(route,distance,truck?1.6:1);p.x+=offset;if(cars.includes(owner)){p.z+=roadShift(p.x);t.z+=roadShiftSlope(p.x)*t.x;t.normalize();}actors.push({owner,p,t,truck,priority,speed,halfLength:truck?2.1:.82,halfWidth:truck?.67:.4});}cars.forEach((c,i)=>add(c,c.route,c.distance,false,i,0,c.motionSpeed??c.baseSpeed));refuellingVisits.forEach((v,i)=>add(v,v.route,v.distance,v.isTruck,10+i,0,v.fuelLeft>0?0:(v.motionSpeed??v.speed)));harbourVehicles.forEach((v,i)=>add(v,v.route,v.distance,v.truck,20+i,43.5,v.motionSpeed));northRoadVehicles.forEach((v,i)=>add(v,v.route,v.distance,false,40+i,0,v.motionSpeed));return actors;}
function roadEnvelopesOverlap(a,b,pa=a.p,pb=b.p,pad=.12){const dx=pb.x-pa.x,dz=pb.z-pa.z;for(const axis of[a.t,new THREE.Vector3(-a.t.z,0,a.t.x),b.t,new THREE.Vector3(-b.t.z,0,b.t.x)]){const extent=v=>Math.abs(axis.dot(v.t))*v.halfLength+Math.abs(axis.x*(-v.t.z)+axis.z*v.t.x)*v.halfWidth;if(Math.abs(dx*axis.x+dz*axis.z)>extent(a)+extent(b)+pad)return false;}return true;}
const roadJunctions=[{x:-54,z:3+roadShift(-54)},{x:61,z:-30.75},{x:61,z:47.5},{x:104.5,z:47.5},{x:61,z:-46},{x:61,z:3}];
function junctionApproach(actor,junction){
 const dx=junction.x-actor.p.x,dz=junction.z-actor.p.z;
 return dx*actor.t.x+dz*actor.t.z>0 && Math.abs(dx*actor.t.z-dz*actor.t.x)<3;
}
function reserveRoadJunctions(actors){for(const junction of roadJunctions){const holder=actors.find(a=>a.owner===junction.owner);if(holder&&Math.hypot(holder.p.x-junction.x,holder.p.z-junction.z)<=5.2+holder.halfLength)continue;junction.owner=null;let nearest=Infinity;for(const actor of actors){if(actor.owner.fuelLeft>0)continue;const dx=junction.x-actor.p.x,dz=junction.z-actor.p.z,distance=Math.hypot(dx,dz);if(distance>5+actor.halfLength||!junctionApproach(actor,junction))continue;if(distance<nearest){nearest=distance;junction.owner=actor.owner;}}}}
function safeRoadStep(owner,step){if(!roadTrafficReady||step<=0)return step;const actors=trafficSnapshot??(trafficSnapshot=roadTrafficActors()),self=actors.find(a=>a.owner===owner);if(!self)return step;reserveRoadJunctions(actors);let allowed=step;for(const junction of roadJunctions){if(!junction.owner||junction.owner===owner)continue;const dx=junction.x-self.p.x,dz=junction.z-self.p.z,distance=Math.hypot(dx,dz);if(junctionApproach(self,junction)&&distance<12)allowed=Math.min(allowed,Math.max(0,distance-4.5-self.halfLength));}for(const other of actors){if(other===self||self.p.distanceToSquared(other.p)>144)continue;const delta=other.p.clone().sub(self.p),forward=delta.dot(self.t),lateral=Math.abs(delta.x*self.t.z-delta.z*self.t.x);if(self.t.dot(other.t)>.45&&forward>0&&lateral<self.halfWidth+other.halfWidth+.15)allowed=Math.min(allowed,Math.max(0,forward-self.halfLength-other.halfLength-.8));const next=self.p.clone().addScaledVector(self.t,allowed);if(roadEnvelopesOverlap(self,other,next)){const separating=next.distanceToSquared(other.p)>self.p.distanceToSquared(other.p)+.000001;if(!separating)allowed=0;}}return allowed;}
function updateTraffic(dt){trafficSnapshot=null;roadTrafficClock+=dt;
 const minGap=2.8,steps=new Map();
 for(const c of cars){const route=c.route,length=route.getLength();let gap=length,front=null;for(const other of cars){if(other===c||other.route!==route)continue;const d=(other.distance-c.distance+length)%length;if(d<gap){gap=d;front=other;}}c.trafficGap=gap;c.speed=THREE.MathUtils.lerp(c.speed,c.baseSpeed,Math.min(1,dt));if(front&&gap<6)front.speed=Math.min(1.7,Math.max(front.speed,c.speed+.3));let step=Math.max(0,Math.min(c.speed*dt,gap-minGap));
c.motionSpeed=THREE.MathUtils.damp(c.motionSpeed??c.baseSpeed,dt>0?step/dt:0,2.5,dt);const safeStep=safeRoadStep(c,Math.min(step,c.motionSpeed*dt));if(dt>0)c.motionSpeed=safeStep/dt;steps.set(c,safeStep);}
 for(const c of cars){const route=c.route,length=route.getLength();c.distance=(c.distance+steps.get(c))%length;const p=route.getPointAt(c.distance/length),t=drivingDirection(route,c.distance,1);c.group.position.set(p.x,0,p.z+roadShift(p.x));smoothVehicleYaw(c.group,Math.atan2(-(t.z+roadShiftSlope(p.x)*t.x),t.x),dt);c.group.rotation.z=THREE.MathUtils.damp(c.group.rotation.z,Math.atan(bridgeSlope(p.x)*t.x),9,dt);groundMovingCar(c.group);}
}
await bootStep(49,'Creating terrain, roads and trees');
// Solar panel assemblies: supports, pale frames, blue glass, and properly tilted cell grids.
const bladeAccentMaterial=cyan.clone();bladeAccentMaterial.roughness=.85;bladeAccentMaterial.metalness=0;
const panels=[];const solar=groups.solar;const solarGlass=new THREE.MeshPhysicalMaterial({color:'#398acb',roughness:.18,metalness:.25,clearcoat:1,transparent:true,opacity:.9});
// Mirror both asset types around the main road centerline at z=3.
const roadCenter=3;
for(const side of[-1,1])for(let row=0;row<3;row++)for(let col=0;col<3;col++){
 const x=-21+col*8,z=roadCenter+side*(9+row*6),g=new THREE.Group();g.position.set(x,1.35,z);g.rotation.set(.42,Math.PI/2,0,'YXZ');solar.add(g);box(4.3,.13,2.25,'#f8ffff',0,0,0,g);box(4.08,.055,2.04,solarGlass,0,.09,0,g);
 for(let i=-3;i<=3;i++)box(.022,.012,2.03,'#9defff',i*.51,.14,0,g);for(let j=-1;j<=1;j++)box(4.08,.012,.022,'#9defff',0,.156,j*.51,g);
 const support=new THREE.Group();support.position.set(x,0,z);support.rotation.y=g.rotation.y;solar.add(support);for(let dx of[-1.55,1.55]){beam([dx,.1,-.6],[dx,1.65,-.6],.055,'#fafefe',support);beam([dx,.1,.6],[dx,1.1,.6],.055,'#fafefe',support);}
 g.scale.setScalar(.82);g.position.y=1.35*.82;support.scale.setScalar(.82);g.userData.support=support;panels.push(g);
}
// Wind field with six tapered turbines and shaped, three-blade rotors.
const rotors=[];const wind=groups.wind;
function turbine(x,z,h){const parent=new THREE.Group();parent.position.set(x,0,z);parent.scale.setScalar(.82);parent.rotation.y=Math.PI/2;wind.add(parent);x=0;z=0;box(2.1,.16,2.1,'#ffffff',x,.08,z,parent);cyl(.3,.34,'#cae3ee',x,.32,z,parent);cyl(.2,h,'#f9ffff',x,h/2+.35,z,parent,.105);cyl(.21,.65,cyan,x,.9,z,parent);box(.55,.5,1.05,'#f8ffff',x,h+.35,z-.25,parent);const rotor=new THREE.Group();rotor.position.set(x,h+.35,z+.36);parent.add(rotor);part(new THREE.SphereGeometry(.27,20,12),'#f8ffff',0,0,0,rotor);
 const shape=new THREE.Shape();shape.moveTo(-.12,.18);shape.lineTo(-.22,1.05);shape.lineTo(-.1,3.2);shape.quadraticCurveTo(.06,3.65,.13,3.2);shape.lineTo(.27,.8);shape.lineTo(.12,.18);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2,steps:1});
 for(let i=0;i<3;i++){const pivot=new THREE.Group();pivot.rotation.z=i*Math.PI*2/3;rotor.add(pivot);part(geo,'#fbffff',0,0,0,pivot);box(.15,.28,.018,bladeAccentMaterial,.02,2.65,.09,pivot);}rotor.rotation.z=(rotors.length*2.399963+.37)%(Math.PI*2);rotor.userData.active=[0,2,4,7,9,11].includes(rotors.length);rotor.userData.faster=[0,4,7,11].includes(rotors.length);rotor.userData.rotationSpeed=(.065+((rotors.length*5+2)%17)/16*.055)*(rotor.userData.faster?9:1);rotors.push(rotor);
}
// Two columns by three rows per side, in the gaps behind the east-facing solar panels.
for(const side of[-1,1])for(const x of[-17,-9])for(let row=0;row<3;row++)turbine(x,roadCenter+side*(9+row*6),7.5);
// Equal service access on each side of the road.
for(const side of[-1,1])for(const x of[-17,-9])box(.65,.025,19,'#d2e2e9',x,-.075,roadCenter+side*12,wind);
// Grid connection. White structural steel with cyan insulators and suspended conductors.
const grid=groups.grid;
function pylon(x,z){box(3.1,.22,3.1,'#ffffff',x,.11,z,grid);const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const [dx,dz] of corners)beam([x+dx, .2,z+dz],[x+dx*.32,6.7,z+dz*.32],.065,'#f8feff',grid);for(let y=.5;y<5.5;y+=1.35){const a=1-y*.1,b=1-(y+1.35)*.1;for(let side=0;side<4;side++){const c=corners[side],d=corners[(side+1)%4];beam([x+c[0]*a,y,z+c[1]*a],[x+d[0]*b,y+1.35,z+d[1]*b],.038,'#d9f4ff',grid);beam([x+d[0]*a,y,z+d[1]*a],[x+c[0]*b,y+1.35,z+c[1]*b],.038,'#d9f4ff',grid);}}beam([x-2.3,6.2,z],[x+2.3,6.2,z],.07,'#ffffff',grid);for(let dx of[-1.8,0,1.8])cyl(.095,.5,cyan,x+dx,5.94,z,grid);// Complete the tapered head, upper crossarms, bracing and hanging insulators.
for(const [dx,dz] of corners)beam([x+dx*.32,6.7,z+dz*.32],[x,10.15,z],.055,'#f8feff',grid);
for(const [height,width] of[[7.7,2.1],[9.2,1.45]]){
 beam([x-width,height,z],[x+width,height,z],.065,'#f8feff',grid);
 beam([x-width,height,z],[x,height+.7,z],.045,'#d7f0fa',grid);beam([x+width,height,z],[x,height+.7,z],.045,'#d7f0fa',grid);
 for(const dx of[-width,width]){cyl(.08,.48,cyan,x+dx,height-.25,z,grid);for(let j=0;j<4;j++)cyl(.12,.035,'#def8ff',x+dx,height-.1-j*.1,z,grid);}
}
beam([x-.24,7.3,z-.24],[x+.17,8.4,z-.17],.035,'#c9e6f4',grid);beam([x+.24,7.3,z+.24],[x-.17,8.4,z+.17],.035,'#c9e6f4',grid);}
pylon(3.5,-7);pylon(3.5,13);
// Restore the three overhead conductors linking the two completed transmission towers.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=40;i++){const t=i/40;points.push(new THREE.Vector3(3.5+offset,8.7-Math.sin(t*Math.PI)*1.1,-7+20*t));}const curve=new THREE.CatmullRomCurve3(points);const cable=part(new THREE.TubeGeometry(curve,40,.023,5,false),'#648394',0,0,0,grid);cable.castShadow=false;}
for(const z of[-7,13]){cyl(.08,.48,cyan,3.5,8.95,z,grid);beam([3.5,9.2,z],[3.5,9.8,z],.045,'#f8feff',grid);}
// Transparent ground conduits use only straight axis-aligned segments.
const conduitGlass=new THREE.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.1,roughness:.04,metalness:.05,clearcoat:1,depthWrite:false});
const conduitEdge=new THREE.LineBasicMaterial({color:'#62bfdc',transparent:true,opacity:.55});const flowRoutes=[];let rebuildingEnergy=false;
const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;const glowCtx=glowCanvas.getContext('2d');const gradient=glowCtx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(255,207,0,.55)');gradient.addColorStop(.2,'rgba(255,198,0,.32)');gradient.addColorStop(1,'rgba(255,184,0,0)');glowCtx.fillStyle=gradient;glowCtx.fillRect(0,0,64,64);const glowTexture=new THREE.CanvasTexture(glowCanvas);const glowMaterial=new THREE.SpriteMaterial({map:glowTexture,transparent:true,blending:THREE.NormalBlending,depthWrite:false,toneMapped:false});const pulseMaterial=new THREE.MeshBasicMaterial({color:'#ffd000',transparent:true,opacity:1,toneMapped:false});const pulseGeometry=new THREE.SphereGeometry(.065,12,8);
const sparkGeometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.035,0,-.17),new THREE.Vector3(.055,0,-.06),new THREE.Vector3(-.045,0,.015),new THREE.Vector3(.04,0,.08),new THREE.Vector3(-.02,0,.17)]);const sparkMaterial=new THREE.LineBasicMaterial({color:'#ffe86c',transparent:true,opacity:.9,depthWrite:false,toneMapped:false});
const conduitSegments=new Map();let mergedConduitCount=0;
function conduit(points){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],axes=[0,1,2].filter(k=>Math.abs(a[k]-b[k])>.0001);if(!axes.length)continue;if(axes.length!==1)throw Error('Expected axis-aligned conduit');const axis=axes[0],fixed=[0,1,2].filter(k=>k!==axis),key=axis+':'+fixed.map(k=>a[k].toFixed(4)).join(':');if(!conduitSegments.has(key))conduitSegments.set(key,{axis,origin:[...a],ranges:[]});conduitSegments.get(key).ranges.push([Math.min(a[axis],b[axis]),Math.max(a[axis],b[axis])]);}}
function finalizeConduits(){for(const {axis,origin,ranges} of conduitSegments.values()){ranges.sort((a,b)=>a[0]-b[0]);const merged=[];for(const range of ranges){const last=merged.at(-1);if(last&&range[0]<=last[1]+.0001){last[1]=Math.max(last[1],range[1]);mergedConduitCount++;}else merged.push([...range]);}for(const [lo,hi] of merged){const a=[...origin],b=[...origin];a[axis]=lo;b[axis]=hi;const tube=beam(a,b,.09,conduitGlass,grid);tube.castShadow=false;}}}
function flowingRoute(points){if(!rebuildingEnergy)return;const pts=points.map(p=>new THREE.Vector3(...p));const lengths=[];let total=0;for(let i=1;i<pts.length;i++){const length=pts[i].distanceTo(pts[i-1]);lengths.push(length);total+=length;}const pulses=[];for(let i=0;i<Math.ceil(total/8)+1;i++){const pulse=new THREE.Group();const core=new THREE.Mesh(pulseGeometry,pulseMaterial);const halo=new THREE.Sprite(glowMaterial);halo.scale.set(.3,.3,.3);const ring=new THREE.Mesh(new THREE.RingGeometry(.1,.12,24),new THREE.MeshBasicMaterial({color:'#ffd523',transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));const spark=new THREE.Line(sparkGeometry,sparkMaterial);pulse.add(core,halo,ring,spark);pulse.userData.spark=spark;pulse.userData.ring=ring;grid.add(pulse);pulses.push(pulse);}flowRoutes.push({pts,lengths,total,pulses});}
let flowTravel=0,flowClock=0;const pulseAxis=new THREE.Vector3(0,0,1),pulseDirection=new THREE.Vector3();const currentPosition=new THREE.Vector3();
function updateCurrent(dt){
 // Use distance to the common tower to phase every route identically at shared junctions.
 // Shared pulses merge into one; a spatial buffer prevents overlap at junctions.
 flowClock+=dt;flowTravel=(flowTravel+dt*1.5)%8;const occupied=new Map();
 function accept(v){const bx=Math.floor(v.x/.3),by=Math.floor(v.y/.3),bz=Math.floor(v.z/.3);for(let x=bx-1;x<=bx+1;x++)for(let y=by-1;y<=by+1;y++)for(let z=bz-1;z<=bz+1;z++){const entries=occupied.get(x+','+y+','+z);if(entries&&entries.some(p=>p.distanceToSquared(v)<.09))return false;}const key=bx+','+by+','+bz;if(!occupied.has(key))occupied.set(key,[]);occupied.get(key).push(v.clone());return true;}
 for(const route of flowRoutes){for(let i=0;i<route.pulses.length;i++){const pulse=route.pulses[i];const fromEnd=i*8+(8-flowTravel);const distance=route.total-fromEnd;if(distance<0||distance>route.total){pulse.visible=false;continue;}let remaining=distance;let found=false;for(let j=0;j<route.lengths.length;j++){const length=route.lengths[j];if(remaining<=length&&length>0){currentPosition.lerpVectors(route.pts[j],route.pts[j+1],remaining/length);pulseDirection.subVectors(route.pts[j+1],route.pts[j]).normalize();pulse.quaternion.setFromUnitVectors(pulseAxis,pulseDirection);found=true;break;}remaining-=length;}pulse.visible=found&&accept(currentPosition);if(pulse.visible){pulse.position.copy(currentPosition);pulse.userData.spark.rotation.z=Math.sin(flowClock*2+i)*.35;pulse.userData.spark.scale.setScalar(.85+.15*Math.sin(flowClock*3+i));const phase=(flowClock*1.35+i*.17)%1;pulse.userData.ring.scale.setScalar(1+phase*2.5);pulse.userData.ring.material.opacity=.55*(1-phase);}}}
}function connectionBox(x,z){box(.62,.08,.62,'#f8feff',x,.04,z,grid);box(.46,.5,.46,'#d8eaf3',x,.32,z,grid);box(.5,.06,.5,glass,x,.6,z,grid);box(.025,.16,.21,cyan,x+.24,.4,z,grid);}
function powerStation(x,z,side){
 box(4.1,.2,3.1,'#fcffff',x,.12,z,grid);box(2.05,1.35,1.65,'#d9eaf3',x,.88,z,grid);box(2.2,.13,1.8,'#f8fdff',x,1.61,z,grid);
 for(let i=0;i<10;i++)box(.08,1.05,1.95,'#abcbdc',x-.94+i*.21,.9,z,grid);
 // Nine evenly spaced terminals in a compact 3 by 3 grid.
const terminals=[-.65,0,.65].flatMap(dx=>[-.53,0,.53].map(dz=>[dx,dz]));
for(const [dx,dz] of terminals){cyl(.09,.55,cyan,x+dx,1.95,z+dz,grid);for(let k=0;k<3;k++)cyl(.15,.05,'#d8f6ff',x+dx,1.78+k*.14,z+dz,grid);}
 for(const dx of[-1.85,1.85])for(const dz of[-1.35,1.35])cyl(.035,.72,'#b2ccd9',x+dx,.55,z+dz,grid);
 for(const dz of[-1.35,1.35])beam([x-1.85,.85,z+dz],[x+1.85,.85,z+dz],.026,'#b2ccd9',grid);
 }
for(const side of[-1,1]){
 const stationX=3.5,stationZ=side<0?-12:18,towerX=stationX,towerZ=side<0?-7:13; // Original stations stay anchored here.
 powerStation(stationX,stationZ,side);
 // Main collector bus joins the row circuits, station and tower with right-angle turns.
 const trunkZ=[0,1,2].map(row=>roadCenter+side*(11.5+row*6));
 conduit([[-.5,.12,trunkZ[0]],[-.5,.12,trunkZ[2]]]);
 conduit([[-.5,.12,stationZ],[stationX,.12,stationZ],[stationX,2.2,stationZ],[stationX+2.6,2.2,stationZ],[stationX+2.6,.12,stationZ],[stationX+2.6,.12,towerZ],[towerX,.12,towerZ],[towerX,8.7,towerZ]]);
 for(let row=0;row<3;row++){
  const rz=roadCenter+side*(9+row*6),tz=trunkZ[row];
  conduit([[-19.5,.12,tz],[-.5,.12,tz]]);
  for(const [kind,x] of[['solar',-21],['solar',-13],['solar',-5],['wind',-17],['wind',-9]]){
   const nx=x+(kind==='solar'?1.5:1.2),nz=rz+side*.65;connectionBox(nx,nz);
   const branch=[[x,.12,rz],[nx,.12,rz],[nx,.12,nz],[nx,.12,tz]];conduit(branch);
   flowingRoute([...branch,[-.5,.12,tz],[-.5,.12,stationZ],[stationX,.12,stationZ],[stationX,2.2,stationZ],[stationX+2.6,2.2,stationZ],[stationX+2.6,.12,stationZ],[stationX+2.6,.12,towerZ],[towerX,.12,towerZ],[towerX,8.7,towerZ]]);
  }
 }
}
// Compact office district in the clear parcel between the avenue and forecourt.
function cityOffice(x,z,width,depth,height,style){
 const group=new THREE.Group();
 group.name='City office · '+style; group.position.set(x,0,z); grid.add(group);
 const wall='#e6eef3', ledge='#cfdee6', windows='#6f9fb8';
 const block=(w,h,d,c,px,py,pz)=>box(w,h,d,c,px,py,pz,group);
 block(width+.42,.14,depth+.42,ledge,0,.07,0);
 const lobbyHeight=.78;
 block(width-.2,lobbyHeight,depth-.2,'#a6c6d5',0,.14+lobbyHeight/2,0);
 block(.76,.65,.04,'#517f97',0,.47,-depth/2+.08);
 function tier(w,d,base,h,vertical){
  block(w,h,d,wall,0,base+h/2,0);
  for(const side of [-1,1]){
   if(vertical){
    for(let i=1;i<=5;i++){
     block(w*.078,h-.38,.028,windows,w*(i/6-.5),base+h/2,side*(d/2+.016));
     block(.028,h-.38,d*.078,windows,side*(w/2+.016),base+h/2,d*(i/6-.5));
    }
   }else{
    const floors=Math.max(3,Math.round(h/.65));
    for(let i=0;i<floors;i++){
     const y=base+h*(i+.5)/floors;
     block(w-.42,.20,.028,windows,0,y,side*(d/2+.016));
     block(.028,.20,d-.42,windows,side*(w/2+.016),y,0);
    }
   }
  }
  block(w+.09,.12,d+.09,ledge,0,base+h+.061,0);
 }
 const base=.92;
 if(style==='stepped tower'){
  tier(width,depth,base,height*.53,true);
  tier(width*.77,depth*.81,base+height*.53,height*.47,true);
  block(width*.53,.33,depth*.59,ledge,0,base+height+.165,0);
  block(.64,.35,.64,'#638ba2',0,base+height+.505,0);
  cyl(.035,.85,'#688da0',0,base+height+1.105,0,group);
 }else{
  tier(width,depth,base,height,style==='ribbed office');
  block(width*.39,.32,depth*.37,ledge,-width*.14,base+height+.16,depth*.12);
 }
}
cityOffice(23,9,4.25,3.7,2.4,'ribbed office');
cityOffice(13,10,4.1,4.0,4.9,'banded mid-rise');
cityOffice(17.7,18.6,3.75,3.7,7.2,'stepped tower');
cityOffice(24.4,18.9,3.85,3.45,3.25,'banded low-rise');
// Partition the union of road rectangles so each junction has a single asphalt surface.
function officeAccess(rects){
 const cuts=[...new Set(rects.flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b);
 for(let i=1;i<cuts.length;i++){
  const left=cuts[i-1],right=cuts[i];
  const spans=rects.filter(r=>r[0]<right&&r[1]>left).map(r=>r.slice(2)).sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const span of spans){
   const last=merged.at(-1);
   if(last&&span[0]<=last[1])last[1]=Math.max(last[1],span[1]);
   else merged.push(span);
  }
  for(const [lo,hi] of merged)box(right-left,.035,hi-lo,'#526673',(left+right)/2,-.04,(lo+hi)/2,grid);
 }
}
officeAccess([[16.6,18.8,4.69,16.6],[12,24,5.65,7.05],[12,14,7,7.79],[22,24,7,7.15],[16.6,25.35,15.2,16.6],[23.4,25.4,16.5,16.97]]);
// East expansion: a third transmission tower turned east, followed by the hydrogen plant.
function eastFacingTower(x,z){const group=new THREE.Group();const first=grid.children.length;pylon(0,0);for(const child of grid.children.slice(first))group.add(child);group.position.set(x,0,z);group.rotation.y=Math.PI/2;grid.add(group);cyl(.08,.48,cyan,x,8.95,z,grid);beam([x,9.2,z],[x,9.8,z],.045,'#f8feff',grid);return group;}
const eastTower=eastFacingTower(10.5,-12);const hydrogenTower=eastFacingTower(24,-12);
// Visible incoming wires terminate on the station's three insulator terminals.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=32;i++){const t=i/32;points.push(new THREE.Vector3(THREE.MathUtils.lerp(3.5+offset,3.5+offset*.65/1.45,t),THREE.MathUtils.lerp(8.7,2.22,t)-Math.sin(Math.PI*t)*.25,THREE.MathUtils.lerp(-7,-12+.53,t)));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
// South-side tower feeds the nearby South station through its North-facing terminal row.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=32;i++){const t=i/32;points.push(new THREE.Vector3(THREE.MathUtils.lerp(3.5+offset,3.5+offset*.65/1.45,t),THREE.MathUtils.lerp(8.7,2.22,t)-Math.sin(Math.PI*t)*.25,THREE.MathUtils.lerp(13,18-.53,t)));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
// North tower -> North power station -> East-facing tower. No tower-to-tower bypass.
for(const offset of[-1.45,0,1.45]){
 const points=[];for(let i=0;i<=48;i++){const t=i/48;points.push(new THREE.Vector3(THREE.MathUtils.lerp(3.5+.65,10.5,t),THREE.MathUtils.lerp(2.22,8.7,t)-Math.sin(Math.PI*t)*.65,THREE.MathUtils.lerp(-12+offset*.53/1.45,-12+offset,t)));}
 part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,.023,5,false),'#648394',0,0,0,grid);
 if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));
}
// Matching east-facing crossarms link the station-side tower to the hydrogen-side tower.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=40;i++){const t=i/40;points.push(new THREE.Vector3(10.5+13.5*t,8.7-Math.sin(Math.PI*t)*.75,-12+offset));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),40,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
// Local station beside the hydrogen district, clear of both the tower and process equipment.
powerStation(29.5,-12,1);
// Incoming wires land on the West-facing row of the station's 3 by 3 terminal grid.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=32;i++){const t=i/32;points.push(new THREE.Vector3(THREE.MathUtils.lerp(24,29.5-.65,t),THREE.MathUtils.lerp(8.7,2.22,t)-Math.sin(Math.PI*t)*.22,THREE.MathUtils.lerp(-12+offset,-12+offset*.53/1.45,t)));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
const hydrogen=groups.hydrogen;hydrogen.position.set(1,0,-2.75); // Centre the 21m compound between roads at z=-29.5 and z=3.
box(25.35,.22,22.98,'#f8fdff',43.175,.02,-11.49,hydrogen);box(24.75,.035,22.38,'#deedf3',43.175,.15,-11.49,hydrogen);
// White electrolyser hall with blue glazing and visible roof equipment.
box(10.5,3.1,7,'#fafdff',38,1.75,-10,hydrogen);box(10.9,.2,7.4,'#e5f4fa',38,3.38,-10,hydrogen);
for(let x=33.6;x<43;x+=1.55){box(.94,1.65,.04,glass,x,1.85,-6.47,hydrogen);box(.06,1.9,.06,'#ffffff',x+.6,1.9,-6.4,hydrogen);}
for(let i=0;i<4;i++){box(1.65,.5,2.3,'#d1e7f0',34.6+i*2.25,3.72,-10,hydrogen);cyl(.53,.12,'#7eaebf',34.6+i*2.25,4.03,-10,hydrogen);}
// Open electrolyser skids: white frames, cyan process cells, and straight manifolds.
for(let i=0;i<4;i++){const x=33.8+i*2.5;box(1.9,.18,3.2,'#ffffff',x,.3,-17,hydrogen);for(const dx of[-.8,.8])for(const dz of[-1.4,1.4])box(.08,2.2,.08,'#faffff',x+dx,1.5,-17+dz,hydrogen);for(let j=0;j<5;j++)box(.16,1.6,1.45,glass,x-.55+j*.27,1.3,-17,hydrogen);box(1.9,.12,3.2,'#ffffff',x,2.65,-17,hydrogen);}
// Storage vessels stand separately, keeping clear access around the hall.
for(const x of[47,50.5,54]){cyl(1.05,5.4,'#f4fcff',x,2.95,-15,hydrogen);part(new THREE.SphereGeometry(1.05,20,12),'#f4fcff',x,5.65,-15,hydrogen).scale.y=.36;cyl(1.075,.25,cyan,x,3.65,-15,hydrogen);box(2.5,.2,2.5,'#ffffff',x,.28,-15,hydrogen);beam([x,5.95,-15],[x,6.4,-15],.075,'#7cc8dd',hydrogen);}
// Low horizontal buffer vessels and a compact compressor building.
for(let i=0;i<3;i++){const vessel=cyl(.64,4.2,'#eefaff',48+i*2.5,1.1,-8,hydrogen);vessel.rotation.x=Math.PI/2;for(const z of[-9.3,-6.7])box(.65,.55,.3,'#ccdee7',48+i*2.5,.45,z,hydrogen);}
box(5,1.8,3,'#fafdff',48,1.1,-3,hydrogen);box(5.3,.15,3.3,'#bce9f5',48,2.08,-3,hydrogen);for(let i=0;i<3;i++)box(.9,.8,.04,glass,46.5+i*1.4,1.2,-1.47,hydrogen);
// Sample each elbow independently so a short bend on a long run stays round.
function smoothPipeGeometry(path,radius){
 const centres=[],directions=[],distances=[];
 let length=0;
 for(const segment of path.curves){
  const rings=segment.isLineCurve3?1:32;
  const segmentLength=segment.getLength();
  for(let i=centres.length?1:0;i<=rings;i++){
   const t=i/rings;
   centres.push(segment.getPointAt(t));
   directions.push(segment.getTangentAt(t).normalize());
   distances.push(length+t*segmentLength);
  }
  length+=segmentLength;
 }
 const last=centres.length-1;
 const sampled=new THREE.Curve();
 sampled.getPointAt=(t,target=new THREE.Vector3())=>target.copy(centres[Math.round(t*last)]);
 sampled.getTangentAt=(t,target=new THREE.Vector3())=>target.copy(directions[Math.round(t*last)]);
 const sides=40,geometry=new THREE.TubeGeometry(sampled,last,radius,sides,false);
 const uv=geometry.attributes.uv;
 for(let ring=0;ring<=last;ring++)for(let side=0;side<=sides;side++)uv.setX(ring*(sides+1)+side,distances[ring]/length);
 return geometry;
}
function bentProcessPipe(points,radius,finish,parent){
  const path=roundedPipeCentreline(points,Math.max(.34,radius*3));
  return part(smoothPipeGeometry(path,radius),finish,0,0,0,parent);
}
function processPipe(points){return bentProcessPipe(points,.075,'#69c9d7',hydrogen);}
processPipe([[34,.6,-18.8],[54,.6,-18.8],[54,.6,-15]]);processPipe([[44.5,.6,-18.8],[44.5,.6,-5],[52,.6,-5],[52,.6,-8]]);
// Optional close-up detail for the local tour preview.
if (detailedPlant) {
  const steel = new THREE.MeshStandardMaterial({color: '#8da5ae', metalness: .42, roughness: .4});
  for (const x of [47, 50.5, 54]) {
    // A narrow inspection ladder on the outer face of each storage vessel.
    for (const offset of [-.2, .2]) {
      beam([x + offset, .42, -13.84], [x + offset, 5.94, -13.84], .035, steel, hydrogen);
      for (const y of [1, 3, 5]) {
        beam([x + offset, y, -14.04], [x + offset, y, -13.84], .03, steel, hydrogen);
      }
    }
    for (let step = 0; step < 17; step++) {
      const y = .55 + step * .31;
      beam([x - .2, y, -13.84], [x + .2, y, -13.84], .027, steel, hydrogen);
    }
  }
  // Louver blades on the hall's rooftop ventilation units.
  for (let unit = 0; unit < 4; unit++) {
    const x = 34.6 + unit * 2.25;
    for (let slat = 0; slat < 4; slat++) {
      box(1.36, .045, .055, steel, x, 3.55 + slat * .095, -11.16, hydrogen);
    }
  }
  // Paired support legs and saddles beneath the exposed rear pipe header.
  for (const x of [35, 39, 43, 47, 51, 53.5]) {
    for (const z of [-19, -18.6]) box(.09, .32, .09, steel, x, .34, z, hydrogen);
    box(.19, .08, .54, steel, x, .50, -18.8, hydrogen);
  }
}
// Grid feed to the hydrogen district remains schematic, using the same yellow current.
// Enclose the hydrogen district; leave a four-unit entrance facing the main avenue.
function compoundWall(w,d,x,z){box(w,.92,d,'#eff8fb',x,.68,z,hydrogen);box(w+.04,.08,d+.04,'#c8e2ed',x,1.18,z,hydrogen);}
compoundWall(.2,22.98,30.5,-11.49);compoundWall(.2,22.98,55.85,-11.49);compoundWall(25.35,.2,43.175,-22.98);
compoundWall(6,.2,33.5,0);compoundWall(15.35,.2,48.175,0);
for(const x of[36.5,40.5]){box(.4,1.4,.4,'#f8fdff',x,.9,0,hydrogen);box(.46,.12,.46,'#bbdce9',x,1.65,0,hydrogen);}
box(3.7,.025,2.1,'#c8dce6',38.5,.2,-.9,hydrogen);
// Three parked, insulated liquid-hydrogen tankers inside the compound forecourt.
const tankerMarking=industrialSign('LIQUID HYDROGEN\nLH₂ · CRYOGENIC',3.1,{maxHeight:.54,background:'#436776',ink:'#ffffff'});
const hydrogenTrucks=[];
const truckMarking=industrialSign('LIQUID HYDROGEN\nLH₂ · CRYOGENIC',3.1,{maxHeight:.54,background:'#436776',ink:'#ffffff'});
const tankerLamp=new THREE.MeshStandardMaterial({color:'#e9e9df',emissive:'#fff4d9',emissiveIntensity:0});
function tankLightRing(group,radius,y,z){
 const ring=part(new THREE.TorusGeometry(radius,.028,8,48),tankerLamp,0,y,z,group);
 ring.name='Illuminated tanker band';
}
function addHydrogenTank(truck,depth,back){
  for(const offset of [.16,depth-.16])tankLightRing(truck,.692,1.38,back+offset);
  const radius=.68;
  const shell=new THREE.CylinderGeometry(radius,radius,depth,64);
  shell.rotateX(Math.PI/2);
  const finish=new THREE.MeshPhysicalMaterial({color:'#f7f6f2',roughness:.56,metalness:.08,transmission:.055,thickness:.27,clearcoat:.8,clearcoatRoughness:.21});
  part(shell,finish,0,1.38,back+depth/2,truck);
  const inner=part(new THREE.CylinderGeometry(.42,.42,depth-.16,48),'#e6e8e6',0,1.18,back+depth/2,truck);
  inner.rotation.x=Math.PI/2;
  for(const side of[-1,1]){
    const label=part(truckMarking.geometry,truckMarking.material,side*(radius+.004),1.38,back+depth/2,truck);
    label.scale.setScalar(Math.min(1,depth*.61/truckMarking.geometry.parameters.width));label.rotation.y=side*Math.PI/2;
  }
}
function vehicleCabFairing(truck){
  const side=new THREE.Shape();
  side.moveTo(-.62,.61);side.lineTo(.66,.61);
  side.quadraticCurveTo(.64,1.34,.27,1.64);
  side.quadraticCurveTo(.19,1.72,-.57,1.72);
  side.lineTo(-.62,.61);
  const geometry=new THREE.ExtrudeGeometry(side,{depth:1.46,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2});
  const cab=part(geometry,'#9abfd0',-.73,0,1.72,truck);
  cab.rotation.y=-Math.PI/2;
  cab.position.x=.73;
}
function hydrogenTanker(x,z){const truck=new THREE.Group();truck.position.set(x,.1335,z);truck.scale.setScalar(.85);hydrogen.add(truck);box(1.35,.22,4.7,'#6b8795',0,.55,0,truck);box(1.45,1.15,1.15,'#f8fdff',0,1.04,1.72,truck);box(1.1,.48,.02,glass,0,1.32,2.35,truck);box(1.45,.1,1.2,cyan,0,1.67,1.72,truck);for(const x of[-.76,.76])for(const z of[-1.7,-.35,1.65]){const wheel=cyl(.28,.18,'#455c69',x,.32,z,truck);wheel.rotation.z=Math.PI/2;const hub=cyl(.13,.19,'#b5d0dd',x,.32,z,truck);hub.rotation.z=Math.PI/2;}
addHydrogenTank(truck,3.05,-2.1);
vehicleCabFairing(truck);
for(const x of[-.43,.43])box(.24,.13,.025,'#fff0b0',x,.85,2.35,truck);hydrogenTrucks.push(truck);}
for(const x of[34.5,38.5,42.5])hydrogenTanker(x,-3.25);
// One wall entry box replaces the three overhead wires into the hydrogen hall.
box(.62,.72,.78,'#edf8fc',31.65,.75,-14.75,grid);box(.035,.25,.4,glass,31.325,.84,-14.75,grid);box(.08,.06,.16,cyan,31.29,.7,-14.75,grid);
const hydrogenEntry=[[30.6,.18,-12],[30.6,.18,-14.75],[31.65,.18,-14.75],[31.65,.75,-14.75],[32.45,.75,-14.75],[32.45,.18,-14.75],[33.76,.18,-14.75],[33.76,1.3,-14.75]];conduit(hydrogenEntry);flowingRoute(hydrogenEntry);
for(let x=29;x<57;x+=4){if(x<37.5||x>41.5)tree(x,.65,.85);tree(x,5.8,.85);}
// A compact hydrogen-to-power facility beside the hydrogen district, across the main avenue.
const power=groups.power;box(25.35,.2,19,'#f8fdff',44.175,.04,15.5,power);box(24.75,.025,18.4,'#e0eef4',44.175,.16,15.5,power);
box(11,3.1,7,'#fafdff',40,1.8,13,power);box(11.4,.18,7.4,'#d0ecf6',40,3.45,13,power);
for(let x=35.3;x<45;x+=1.55){box(.95,1.8,.02,glass,x,1.9,9.44,power);box(.065,2,.08,'#ffffff',x+.62,1.9,9.42,power);}
for(const x of[36.5,40,43.5]){box(2.2,.5,2.5,'#d1e5ee',x,3.8,13,power);cyl(.72,.13,'#8baebb',x,4.13,13,power);}
for(const x of[35,39,43,47]){box(2.6,.16,4,'#ffffff',x,.35,21,power);box(2,2.25,3.4,'#f4fcff',x,1.55,21,power);box(.04,1.7,2.8,glass,x+1.07,1.65,21,power);for(let i=0;i<5;i++)box(.08,1.5,.035,'#88c5db',x-.65+i*.32,1.6,22.76,power);}
box(4,1.9,4,'#f7fcff',49,1.2,12,power);box(4.3,.15,4.3,'#a9dce9',49,2.22,12,power);
const powerFeed=[[29.5,2.22,-12],[31,2.22,-12],[31,.12,-12],[31,.12,7],[33,.12,7],[33,.12,13],[34.5,.12,13],[34.5,1.3,13]];conduit(powerFeed);flowingRoute(powerFeed);
// Compound wall around the power-generation site, with an entrance onto the avenue.
function powerWall(w,d,x,z){box(w,.95,d,'#eff8fb',x,.68,z,power);box(w+.04,.09,d+.04,'#c8e2ed',x,1.2,z,power);}
powerWall(.2,18.55,31.5,15.725);powerWall(.2,18.55,56.85,15.725);powerWall(25.35,.2,44.175,25);
powerWall(6.5,.2,34.75,6.45);powerWall(14.85,.2,49.425,6.45);
for(const x of[38,42]){box(.4,1.35,.4,'#f8fdff',x,.9,6.45,power);box(.46,.1,.46,'#bbdce9',x,1.63,6.45,power);}
box(3.6,.025,2.2,'#cbdfe8',40,.19,7.15,power);
const gateRamp=new THREE.BufferGeometry();
gateRamp.setAttribute('position',new THREE.Float32BufferAttribute([38.2,-.029,4.69,41.8,-.029,4.69,38.2,.20,6.06,41.8,.20,6.06],3));
gateRamp.setIndex([0,2,1,1,2,3]);gateRamp.computeVertexNormals();
part(gateRamp,'#526673',0,0,0,power);
for(let x=34;x<=50;x+=4)tree(x,26,.8);
// Compact carbon-capture facility in the vacant plot South of the power plant.
const carbonCapture=groups.capture;box(25.35,.18,16,'#f7fcff',44.175,.025,35.5,carbonCapture);box(24.75,.035,15.4,'#dfedf3',44.175,.135,35.5,carbonCapture);
const captureHall=box(7,3.2,6,'#f8fdff',42,1.77,35.5,carbonCapture);box(7.4,.2,6.4,'#cce7f1',42,3.47,35.5,carbonCapture);
for(const x of[39.8,44.2])box(1.1,1.45,.025,glass,x,1.54,38.515,carbonCapture);const captureSign=industrialSign('CO₂ CAPTURE',6.2,{maxHeight:.54});part(captureSign.geometry,captureSign.material,42,2.89,38.54,carbonCapture);
for(const [x,height] of[[44,7.2],[48,5.8]]){box(2.5,.2,2.5,'#f8fdff',x,.25,29.5,carbonCapture);cyl(.92,height,'#edf8fb',x,height/2+.35,29.5,carbonCapture);const cap=part(new THREE.SphereGeometry(.92,20,12),'#f7fdff',x,height+.35,29.5,carbonCapture);cap.scale.y=.3;for(const y of[1.5,3.6,5.2])if(y<height){cyl(.945,.16,'#80c5d7',x,y,29.5,carbonCapture);const deck=part(new THREE.TorusGeometry(1.1,.045,6,28),'#a4c5d3',x,y+.27,29.5,carbonCapture);deck.rotation.x=Math.PI/2;}for(const dx of[-1.1,1.1])beam([x+dx,.3,29.5],[x+dx,height-.3,29.5],.045,'#a1bdcb',carbonCapture);}
// Five columns and three vertical tiers, with half the previous gap between modules.
const captureFanBank=new THREE.Group();captureFanBank.position.set(16.3,1.195,20.85);captureFanBank.scale.setScalar(.5);carbonCapture.add(captureFanBank);const captureFans=[];for(let row=0;row<3;row++)for(let col=0;col<5;col++){const x=32+col*2.1,y=1.55+row*2.6,index=row*5+col;box(2,2.5,2.3,'#f2fbff',x,y-.1,39.5,captureFanBank);const backing=cyl(.72,.035,'#4c7688',x,y,40.67,captureFanBank);backing.rotation.x=Math.PI/2;part(new THREE.TorusGeometry(.72,.055,8,24),'#c3dce7',x,y,40.7,captureFanBank);const rotor=new THREE.Group();rotor.position.set(x,y,40.73);rotor.rotation.z=index*.71;rotor.userData.rotationSpeed=.45+((index*17)%31)*.025;captureFanBank.add(rotor);for(let i=0;i<6;i++){const angle=i*Math.PI/3,blade=box(.18,.55,.025,'#a9cedd',Math.sin(angle)*.3,Math.cos(angle)*.3,0,rotor);blade.rotation.z=-angle;}const hub=part(new THREE.SphereGeometry(.14,12,8),'#eef9ff',0,0,.04,rotor);hub.scale.z=.35;captureFans.push(rotor);}
// Fan deck matches the compound wall cap height, supported by an open X-braced frame.
const captureStandStart=carbonCapture.children.length;const captureFanPlatform=box(5.4,.12,1.55,'#c8e1ed',34.4,1.235,35.5,carbonCapture);for(const x of[31.85,37])for(const z of[34.85,36.15])box(.1,1.025,.1,'#97b6c7',x,.6625,z,carbonCapture);for(const z of[34.85,36.15]){beam([31.85,.23,z],[37,.23,z],.04,'#aac8d7',carbonCapture);for(let i=0;i<5;i++){const x=31.85+i*1.03;beam([x,.23,z],[x+1.03,1.175,z],.035,'#9fbfce',carbonCapture);beam([x,1.175,z],[x+1.03,.23,z],.035,'#9fbfce',carbonCapture);}}for(const x of[31.85,37]){beam([x,.23,34.85],[x,1.175,36.15],.035,'#9fbfce',carbonCapture);beam([x,1.175,34.85],[x,.23,36.15],.035,'#9fbfce',carbonCapture);}beam([37,.32,35.5],[37,1.4,35.5],.08,'#76bdcf',carbonCapture);const captureFanStand=new THREE.Group();for(const child of carbonCapture.children.slice(captureStandStart))captureFanStand.add(child);captureFanStand.position.z=5.1;carbonCapture.add(captureFanStand);
// A matching raised fan bank faces East beside the station-side compound wall.
const eastCaptureFanAssembly=new THREE.Group();eastCaptureFanAssembly.position.set(50.4,0,31.8);eastCaptureFanAssembly.rotation.y=Math.PI/2;carbonCapture.add(eastCaptureFanAssembly);const eastCaptureFanBank=captureFanBank.clone(true);eastCaptureFanBank.position.sub(new THREE.Vector3(34.4,0,40.6));eastCaptureFanAssembly.add(eastCaptureFanBank);const eastCaptureFanStand=captureFanStand.clone(true);eastCaptureFanStand.position.sub(new THREE.Vector3(34.4,0,40.6));eastCaptureFanAssembly.add(eastCaptureFanStand);eastCaptureFanBank.traverse(node=>{if(node.userData.rotationSpeed!==undefined){node.userData.rotationSpeed*=.91;node.rotation.z+=.17;captureFans.push(node);}});
function updateCaptureFans(dt){for(const rotor of captureFans)rotor.rotation.z-=dt*rotor.userData.rotationSpeed;}
box(3,1.5,2.5,'#f3fbff',35.5,1.03,35.5,carbonCapture);for(let i=0;i<6;i++)box(.1,1.1,2.6,'#98bdcd',34.4+i*.4,1.05,35.5,carbonCapture);
for(const x of[47.1,49.6]){const tank=cyl(.8,3.5,'#f4fcff',x,1.15,40.3,carbonCapture);tank.rotation.x=Math.PI/2;for(const z of[38.55,42.05]){const cap=part(new THREE.SphereGeometry(.8,20,12),'#f4fcff',x,1.15,z,carbonCapture);cap.scale.z=.25;}for(const z of[39.1,41.5]){box(1.5,.35,.3,'#abcad8',x,.36,z,carbonCapture);const band=cyl(.815,.1,'#80c7d7',x,1.15,z,carbonCapture);band.rotation.x=Math.PI/2;}}
const capturePipeRoutes=[];function capturePipe(points,color='#76bdcf',radius=.095){capturePipeRoutes.push(points);return bentProcessPipe(points,radius,color,carbonCapture);}
capturePipe([[47,.32,21],[53,.32,21],[53,-.65,21],[53,-.65,29.5],[53,.32,29.5],[48,.32,29.5]],'#9cbac7',.14);
capturePipe([[44,.32,29.5],[44,.32,31],[46.2,.32,31],[46.2,.32,40.3],[49.6,.32,40.3]]);
capturePipe([[37,.32,40.6],[38,.32,40.6],[38,.32,31],[43,.32,31],[43,.32,29.5],[44,.32,29.5]]);
capturePipe([[35.5,.32,35.5],[38,.32,35.5]]);
capturePipe([[46.2,.32,35.5],[45.5,.32,35.5]]);capturePipe([[48,.32,29.5],[50.4,.32,29.5],[50.4,.32,29.2]]);
function captureWall(w,d,x,z){box(w,1.05,d,'#eef8fb',x,.69,z,carbonCapture);box(w+.04,.08,d+.04,'#c3deea',x,1.255,z,carbonCapture);}captureWall(.2,16,31.5,35.5);captureWall(25.35,.2,44.175,27.5);captureWall(8.7,.2,35.85,43.5);captureWall(13.05,.2,50.325,43.5);captureWall(.2,8.5,56.85,31.75);captureWall(.2,3.5,56.85,41.75);for(const z of[36,40])box(.4,1.5,.4,'#f8fdff',56.85,.92,z,carbonCapture);
// South-facing front door and driveway connect directly to the coastal road.
box(1.9,2.18,.07,'#e6f2f8',42,1.25,38.55,carbonCapture);box(1.55,2,.025,glass,42,1.25,38.605,carbonCapture);box(.035,.48,.035,'#6f9eb3',42.5,1.2,38.64,carbonCapture);for(const x of[40.2,43.8])box(.4,1.5,.4,'#f8fdff',x,.92,43.5,carbonCapture);const captureFrontDrive=new THREE.BufferGeometry();captureFrontDrive.setAttribute('position',new THREE.Float32BufferAttribute([40.2,.17,43.8,43.8,.17,43.8,40.2,-.03,45.8,43.8,-.03,45.8],3));captureFrontDrive.setIndex([0,2,1,1,2,3]);captureFrontDrive.computeVertexNormals();part(captureFrontDrive,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.85,side:THREE.DoubleSide}),0,0,0,carbonCapture);
const captureEastRamp=new THREE.BufferGeometry();
captureEastRamp.setAttribute('position',new THREE.Float32BufferAttribute([
  57.15,.17,36.2, 57.15,.17,39.8, 59.42,-.028,36.2, 59.42,-.028,39.8
],3));
captureEastRamp.setIndex([0,1,2,2,1,3]);captureEastRamp.computeVertexNormals();
part(captureEastRamp,'#46545e',0,0,0,carbonCapture);box(1.1,.04,16,'#b4e884',30.7,-.02,35.5,carbonCapture);for(const z of[29,34,39,43])tree(30.7,z,.7);
await bootStep(57,'Connecting renewable energy and hydrogen');
// Western mountain valley: reservoir -> dam -> tailrace -> river.
const hydro=groups.hydro;hydro.position.x=-14;const rockMaterial=new THREE.MeshStandardMaterial({color:'#aabec8',roughness:1,metalness:0,flatShading:true});const snowMaterial=new THREE.MeshStandardMaterial({color:'#f3fbff',roughness:1});
// A single closed surface carries rock and snow materials, so no snow cone
// competes with an underlying rock cone at the mountain tip.
const mountainModels=[];
function mountain(x,z,r,h,turn=0){const positions=[],sides=7,seamY=h*.77,seamR=r*.23,point=(radius,y,i)=>[Math.sin((i%sides)*Math.PI*2/sides)*radius,y,Math.cos((i%sides)*Math.PI*2/sides)*radius],tri=(a,b,c)=>positions.push(...a,...b,...c);for(let i=0;i<sides;i++){const a=point(r,0,i),b=point(r,0,i+1),c=point(seamR,seamY,i),d=point(seamR,seamY,i+1);tri(a,b,c);tri(b,d,c);}const snowStart=positions.length/3;for(let i=0;i<sides;i++)tri(point(seamR,seamY,i),point(seamR,seamY,i+1),[0,h+.025,0]);const baseStart=positions.length/3;for(let i=0;i<sides;i++)tri([0,0,0],point(r,0,i+1),point(r,0,i));const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.addGroup(0,snowStart,0);geometry.addGroup(snowStart,baseStart-snowStart,1);geometry.addGroup(baseStart,positions.length/3-baseStart,0);geometry.computeVertexNormals();const peak=part(geometry,[rockMaterial,snowMaterial],x,-.05,z,hydro);peak.rotation.y=turn;peak.name='Seamless rock and snow mountain';peak.userData.mountain=true;mountainModels.push(peak);const foothill=part(new THREE.ConeGeometry(r*1.12,h*.25,8),new THREE.MeshStandardMaterial({color:'#a6c7a1',roughness:1,flatShading:true}),x,h*.125-.12,z,hydro);foothill.rotation.y=turn;}
mountain(-54,-10,10.5,18,.2);mountain(-61,6,7,12,.6);mountain(-50,22,8,13,.1);mountain(-45,-16,6.2,10,.4);
// A full mountain shoulder merges with the reservoir and dam beside the taller range.
const ridge=new THREE.Group();const ridgeStart=hydro.children.length;mountain(0,0,6.8,10.5,.5);for(const child of hydro.children.slice(ridgeStart))ridge.add(child);ridge.position.set(-46,0,-4.2);hydro.add(ridge);
// Smaller shoulder at the user's yellow-marked gap beside the road bend.
const markedMountain=new THREE.Group();const markedMountainStart=hydro.children.length;mountain(0,0,2.1,5.8,.35);for(const child of hydro.children.slice(markedMountainStart))markedMountain.add(child);markedMountain.position.set(-46.5,0,.1);hydro.add(markedMountain);
const waterMaterial=new THREE.MeshPhysicalMaterial({color:'#53c9e5',roughness:.19,metalness:.1,transparent:true,opacity:.86,clearcoat:1,depthWrite:false});
function watercourse(points,width){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const vertices=[],uvs=[],indices=[];const up=new THREE.Vector3(0,1,0);for(let i=0;i<=100;i++){const t=i/100,p=curve.getPoint(t),tangent=curve.getTangent(t),side=new THREE.Vector3().crossVectors(tangent,up).normalize().multiplyScalar((typeof width==='function'?width(t,p):width)/2);for(const sign of[-1,1]){vertices.push(p.x+side.x*sign,p.y+.02,p.z+side.z*sign);uvs.push(sign<0?0:1,t);}if(i<100){const j=i*2;indices.push(j,j+2,j+1,j+1,j+2,j+3);}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();const water=part(geometry,waterMaterial,0,0,0,hydro);water.material.side=THREE.DoubleSide;water.castShadow=false;water.renderOrder=-10;curve.waterSurface=water;return curve;}
// East-facing dam: mountain water is retained to the West and released toward the East.
box(15,3.5,11,'#b9c9c5',-43,1.6,-9,hydro);box(12.6,.12,9.2,'#55bfdc',-42.3,3.45,-9,hydro);for(const z of[-14.1,-3.9])box(15,1,.55,'#c9d8d6',-43,3.5,z,hydro);
box(1.15,4.9,12.4,'#e2eced',-35,2.3,-9,hydro);box(1.5,.25,12.8,'#faffff',-35,4.9,-9,hydro);for(const z of[-15,-12.3,-10.1,-7.9,-5.7,-3])box(1.8,4.6,.24,'#cadade',-34.5,2.15,z,hydro);
for(const z of[-11.2,-9,-6.8]){box(.06,3.7,1.1,'#92b4c2',-34.39,2.15,z,hydro);box(.9,.45,1.5,'#b7cdd7',-35,4.3,z,hydro);}
// Recessed outlet throats and three water curtains, staggered in depth across each opening.
const spillways=[];
for(const z of[-11.2,-9,-6.8]){
  box(.10,.83,1.42,'#487582',-34.31,3.44,z,hydro);
  for(const side of[-1,1])box(.94,.95,.14,'#c1d3d8',-33.94,3.46,z+side*.76,hydro);
  box(.99,.16,1.68,'#d9e6e9',-33.92,3.96,z,hydro);
  box(.99,.13,1.66,'#b3cbd2',-33.92,3.01,z,hydro);
  for(const lane of[-1,0,1]){
    const reach=lane===0?.34:lane<0?.08:0;
    const side=z+lane*.44;
    const sheet=watercourse([[-34.24,3.28,side],[-33.48,3.26,side],
      [-33.06+reach,3.04,side],[-32.64+reach,2.28,side],
      [-32.33+reach,1.22,side],[-32.08+reach,.34,side],
      [-31.53+reach,.09,z+lane*.49]],t=>.45+.05*t);
    sheet.waterSurface.name='Layered spillway curtain';
    spillways.push(sheet);
  }
}
const spillway=spillways[4];
const river=watercourse([[-34.35,.06,-9],[-31.5,.06,-9],[-28.5,.06,-8.85],[-25.1,.06,-8.25],[-21.8,.06,-6.1],[-19.7,.06,-2.9],[-19,.06,1],[-20,.06,6],[-22,.06,11],[-20.5,.06,17],[-20,.06,23],[-18,.06,27],[-15,.06,33],[-10,.06,39],[-7,.06,47.5],[-5,.06,54],[-2,.06,60],[-2,.06,62],[-2,.06,64]],(t,p)=>2*riverHalfWidth(p));
// Round bubbles travel over the water sheets and continue along the lower river.
const waterBubbleCurve=river,waterBubbles=[],waterBubbleGeometry=new THREE.SphereGeometry(1,10,8),waterBubbleMaterial=new THREE.MeshPhysicalMaterial({color:'#e0faff',transparent:true,opacity:.62,roughness:.2,metalness:0,clearcoat:.4,depthWrite:false});
for(const track of[...spillways.map(curve=>({curve,count:3,speed:.20,falling:true})),{curve:river,count:38,speed:.028,falling:false}])for(let i=0;i<track.count;i++){const radius=(track.falling?.0275:.075)+(i%4)*(track.falling?.009:.022),mesh=part(waterBubbleGeometry,waterBubbleMaterial,0,0,0,hydro);mesh.name=track.falling?'Spillway water bubble':'River water bubble';mesh.scale.set(radius,radius*(track.falling?1:.65),radius);mesh.castShadow=false;waterBubbles.push({mesh,curve:track.curve,t:i/track.count,speed:track.speed,falling:track.falling,radius,lateral:track.falling?(i%3-1)*.20:((i*7)%11-5)*.22});}
function updateWaterBubbles(dt){for(const bubble of waterBubbles){bubble.t=(bubble.t+dt*bubble.speed)%1;const p=bubble.curve.getPointAt(bubble.t),tangent=bubble.curve.getTangentAt(bubble.t);if(bubble.falling){const normal=new THREE.Vector3(-tangent.y,tangent.x,0).normalize();bubble.mesh.position.copy(p).addScaledVector(normal,.026+bubble.radius*.3);bubble.mesh.position.z+=bubble.lateral;}else{const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();bubble.mesh.position.copy(p).addScaledVector(side,bubble.lateral);bubble.mesh.position.y+=.055+Math.sin(bubble.t*70)*.012;}}}
box(5.5,.22,4.5,'#f4fcff',-33,.11,-18,hydro);box(5,2.7,4,'#fafdff',-33,1.55,-18,hydro);box(5.3,.2,4.3,'#c4e9f4',-33,3,-18,hydro);const hydroWindowMaterial=new THREE.MeshStandardMaterial({color:'#87bfd1',roughness:.45,metalness:.05});for(let z=-19.2;z<-16.5;z+=1.1){const pane=part(new THREE.PlaneGeometry(.7,1.25),hydroWindowMaterial,-30.455,1.7,z,hydro);pane.rotation.y=Math.PI/2;pane.name='Separated powerhouse window pane';pane.userData.hydroPowerhouseWindow=true;pane.castShadow=false;pane.receiveShadow=false;}
const hydroPenstocks=[];
for(const dx of[-.5,.5]){const points=[[-35+dx,3.3,-13],[-33+dx,3.3,-13],[-33+dx,3.3,-16.5],[-33+dx,1.45,-16.5]].map(p=>new THREE.Vector3(...p)),path=roundedPipeCentreline(points.map(p=>p.toArray()),.65);const pipe=part(smoothPipeGeometry(path,.24),'#79b6ce',0,0,0,hydro);pipe.name='Continuous hydro penstock with rounded elbows';pipe.userData.continuousHydroPipe=true;hydroPenstocks.push({pipe,path,points});}
// No line or dash meshes are used on the dam or river.
const waterStreaks=[];function updateWater(){}
for(const [x,z] of[[-42,20],[-43,23],[-30,17],[-30,21],[-29,-20],[-58,17]])tree(x,z,.9);
// The dam powerhouse exports electricity through a dedicated, east-facing transmission tower.
const hydroTower=eastFacingTower(-44,-23);connectionBox(-44.2,-18);
const hydroFeed=[[-44.2,.32,-18],[-42,.32,-18],[-42,.12,-18],[-42,.12,-23],[-44,.12,-23],[-44,8.7,-23]];conduit(hydroFeed);flowingRoute(hydroFeed);
// Balanced solar collection: nine panels on each side feed one dedicated collector tower.
const middleCollector=eastFacingTower(-22.5,-23);const stationApproachTower=eastFacingTower(-4.5,-23);powerStation(3.5,-23,1);
for(const side of[-1]){const towerX=-22.5,towerZ=-23;
 const collectorMin=Math.min(roadCenter+side*9.65,roadCenter+side*21.65,towerZ),collectorMax=Math.max(roadCenter+side*9.65,roadCenter+side*21.65,towerZ);conduit([[-2,.12,collectorMin],[-2,.12,collectorMax]]);conduit([[-2,.12,towerZ],[towerX,.12,towerZ],[towerX,8.7,towerZ]]);
 for(let row=0;row<3;row++){const rz=roadCenter+side*(9+row*6),nz=rz+side*.65;conduit([[-19.5,.12,nz],[-2,.12,nz]]);for(const x of[-21,-13,-5]){const nx=x+1.5;flowingRoute([[nx,.32,nz],[nx,.12,nz],[-2,.12,nz],[-2,.12,towerZ],[towerX,.12,towerZ],[towerX,8.7,towerZ]]);}}
 // Three tower wires enter the matching North or South terminal row of the new station.
 for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=40;i++){const t=i/40,stationZ=-23+offset*.53/1.45;points.push(new THREE.Vector3(THREE.MathUtils.lerp(-4.5,2.85,t),THREE.MathUtils.lerp(8.7,2.22,t)-Math.sin(Math.PI*t)*.5,THREE.MathUtils.lerp(towerZ+offset,stationZ,t)));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),40,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
}
// The two North-side stations are joined East-bank to West-bank.
for(const dz of[-.53,0,.53]){const points=[];for(let i=0;i<=24;i++){const t=i/24;points.push(new THREE.Vector3(3.5+dz*.65/.53,2.22,THREE.MathUtils.lerp(-23+.53,-12-.53,t)));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.023,5,false),'#648394',0,0,0,grid);if(dz===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
// Dam-side tower and solar collector meet at the aligned midpoint station.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=40;i++){const t=i/40;points.push(new THREE.Vector3(THREE.MathUtils.lerp(-44,-22.5,t),8.7-Math.sin(Math.PI*t)*.7,-23+offset));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),40,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}


// A third aligned tower shortens the final span into the new North station.
for(const offset of[-1.45,0,1.45]){const points=[];for(let i=0;i<=40;i++){const t=i/40;points.push(new THREE.Vector3(THREE.MathUtils.lerp(-22.5,-4.5,t),8.7-Math.sin(Math.PI*t)*.65,-23+offset));}part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),40,.023,5,false),'#648394',0,0,0,grid);if(offset===0)flowingRoute(points.map(p=>[p.x,p.y,p.z]));}
// High bridge with a smooth crest, continuous approach grades, and visible piers.
function roadShift(x){if(x<=-65||x>=-46)return 0;return 2.1*Math.sin(Math.PI*(x+65)/19)**2;}
function roadShiftSlope(x){return x<=-65||x>=-46?0:2.1*Math.PI/19*Math.sin(2*Math.PI*(x+65)/19);}
// A modest curve follows the exposed mountain toe, returning smoothly to the bridge.
const approachVertices=[],approachIndices=[];for(let i=0;i<=70;i++){const x=-54+i*4/70,z=3+roadShift(x);const blend=(x+54)/4,normal=new THREE.Vector3(-roadShiftSlope(x),0,1).normalize().lerp(new THREE.Vector3(0,0,1),blend).normalize().multiplyScalar(1.7+.2*blend);approachVertices.push(x-normal.x,roadSurfaceHeight(x),z-normal.z,x+normal.x,roadSurfaceHeight(x),z+normal.z);if(i<70){const n=i*2;approachIndices.push(n,n+2,n+1,n+1,n+2,n+3);}}const approachGeometry=new THREE.BufferGeometry();approachGeometry.setAttribute('position',new THREE.Float32BufferAttribute(approachVertices,3));approachGeometry.setIndex(approachIndices);approachGeometry.computeVertexNormals();part(approachGeometry,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.9,side:THREE.DoubleSide}),0,0,0);
for(let x=-53.5;x<-50;x+=2.1){const dash=box(.85,.02,.07,'#ffffff',x,-.005,3+roadShift(x));dash.rotation.y=-Math.atan(roadShiftSlope(x));}
function bridgeHeight(x){if(x<=-50)return 0;if(x>=-20)return -.065;return 2.4*Math.sin(Math.PI*(x+50)/30)**2-.065*THREE.MathUtils.smoothstep(x,-22,-20);}
function bridgeSlope(x){const t=(x+50)/30;return x<=-50||x>=-20?0:2.4*Math.PI/30*Math.sin(2*Math.PI*t);}
const bridgeVertices=[],bridgeIndices=[];
for(let i=0;i<=100;i++){const x=-50+i*.3,h=bridgeHeight(x)+.035;bridgeVertices.push(x,h,1.1+roadShift(x),x,h,4.9+roadShift(x),x,h-.3,1.1+roadShift(x),x,h-.3,4.9+roadShift(x));if(i<100){const a=i*4,b=a+4;bridgeIndices.push(a,b,a+1,a+1,b,b+1,a+2,a+3,b+2,a+3,b+3,b+2,a,a+2,b,a+2,b+2,b,a+1,b+1,a+3,a+3,b+1,b+3);}}
const bridgeGeometry=new THREE.BufferGeometry();bridgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(bridgeVertices,3));bridgeGeometry.setIndex(bridgeIndices);bridgeGeometry.computeVertexNormals();const bridgeDeck=part(bridgeGeometry,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.75,side:THREE.DoubleSide}),0,0,0);
for(let x=-49;x<-20;x+=2.1){const dash=box(.8,.025,.075,'#ffffff',x,bridgeHeight(x)+.06,3+roadShift(x));dash.rotation.y=-Math.atan(roadShiftSlope(x));dash.rotation.z=Math.atan(bridgeSlope(x));}
for(const z of[1.05,4.95]){for(let i=0;i<40;i++){const x=-50+i*.75,x2=x+.75;beam([x,bridgeHeight(x)+.78,z+roadShift(x)],[x2,bridgeHeight(x2)+.78,z+roadShift(x2)],.045,'#e9f7fb');beam([x,bridgeHeight(x)+.15,z+roadShift(x)],[x2,bridgeHeight(x2)+.15,z+roadShift(x2)],.065,'#d5e7ef');}for(let x=-49;x<-20;x+=1.6)box(.075,.7,.075,'#d9ebf3',x,bridgeHeight(x)+.43,z+roadShift(x));}
for(const x of[-43,-38,-29,-24]){
  const underside=Math.min(bridgeHeight(x-.5),bridgeHeight(x+.5))+.035-.3;
  const capBottom=underside-.18,base=-.45;
  for(const z of[1.65,4.35]){
    box(.65,capBottom-base,.65,'#c4d7df',x,(base+capBottom)/2,z+roadShift(x));
    box(1,.14,1,'#b6cdd7',x,Math.min(.04,capBottom-.07),z+roadShift(x));
  }
  box(1,.18,3.4,'#dceaf0',x,underside-.09,3+roadShift(x));
}
// Main-avenue traffic turns on the visible paved approach, never inside a mountain.
const carRoute=new THREE.CurvePath();carRoute.add(new THREE.LineCurve3(new THREE.Vector3(-54,0,2.1),new THREE.Vector3(61,0,2.1)));
const eastTurnPoints=[];for(let i=0;i<=24;i++){const angle=-Math.PI/2+i/24*Math.PI;eastTurnPoints.push(new THREE.Vector3(61+.9*Math.cos(angle),0,3+.9*Math.sin(angle)));}carRoute.add(new THREE.CatmullRomCurve3(eastTurnPoints));carRoute.add(new THREE.LineCurve3(new THREE.Vector3(61,0,3.9),new THREE.Vector3(-54,0,3.9)));
const visibleWestTurn=[];for(let i=0;i<=32;i++){const angle=Math.PI/2+i/32*Math.PI;visibleWestTurn.push(new THREE.Vector3(-54+.9*Math.cos(angle),0,3+.9*Math.sin(angle)));}carRoute.add(new THREE.CatmullRomCurve3(visibleWestTurn));
const verticalCarRoute=new THREE.CurvePath();verticalCarRoute.add(new THREE.LineCurve3(new THREE.Vector3(60.2,0,-53.5),new THREE.Vector3(60.2,0,46)));
const southRoadTurn=[];for(let i=0;i<=24;i++){const a=Math.PI-i/24*Math.PI;southRoadTurn.push(new THREE.Vector3(61+.8*Math.cos(a),0,46+.8*Math.sin(a)));}verticalCarRoute.add(new THREE.CatmullRomCurve3(southRoadTurn));verticalCarRoute.add(new THREE.LineCurve3(new THREE.Vector3(61.8,0,46),new THREE.Vector3(61.8,0,-53.5)));
const northRoadTurn=[];for(let i=0;i<=24;i++){const a=-i/24*Math.PI;northRoadTurn.push(new THREE.Vector3(61+.8*Math.cos(a),0,-53.5+.8*Math.sin(a)));}verticalCarRoute.add(new THREE.CatmullRomCurve3(northRoadTurn));
cars.forEach((c,i)=>{c.route=i<3?carRoute:verticalCarRoute;c.distance=c.route.getLength()*(i<3?[.08,.35,.7][i]:i===3?.09:.61);});
await bootStep(63,'Shaping the mountain valley and river');
// North-road hydrogen refuelling station, separate from the production compounds.
const refuel=groups.refuel;function fuelPoint(x,y,z){return new THREE.Vector3(-23-z,y,x-11.5);}box(25,.2,19,'#f6fcff',46,.03,-39,refuel);box(24.5,.025,18.5,'#dceaf0',46,.145,-39,refuel);
// Driveway openings are added in world space after orienting the station East.
// Shared canopy with higher clearance above the dedicated truck lane.
box(19,.3,9,'#f8fdff',46,4.8,-38.5,refuel);box(19.1,.17,9.1,cyan,46,4.59,-38.5,refuel);for(const x of[37.4,54.6])for(const z of[-42,-35])box(.2,4.4,.2,'#e4f2f8',x,2.35,z,refuel);
function dispenser(x,z,tall=false){
  const unit=new THREE.Group();unit.name=tall?'Truck hydrogen dispenser':'Car hydrogen dispenser';
  unit.position.set(x,0,z);refuel.add(unit);
  const h=tall?2.18:1.89;
  box(1.45,.12,1.15,'#edf5f7',0,.25,0,unit);
  box(.71,.98,.55,'#bbced4',-.08,.8,0,unit);
  box(.78,h-1.04,.57,'#f5fafb',-.08,(h+1.04)/2,0,unit);
  box(.84,.10,.64,'#3e9fb0',-.08,h+.04,0,unit);
  box(.58,.42,.045,'#30495b',-.08,h-.27,.295,unit);
  const display=industrialSign('0.00 kg',.54,{maxHeight:.18,background:'#244955',ink:'#abebde'});
  part(display.geometry,display.material,-.08,h-.24,.322,unit);
  for(let j=0;j<3;j++)box(.075,.045,.025,'#a4c7cc',-.22+j*.14,h-.41,.325,unit);
  const id=industrialSign(tall?'H₂  TRUCK':'H₂  CAR',.64,{maxHeight:.18});
  part(id.geometry,id.material,-.08,h-.64,.296,unit);
  for(const [cx,finish] of [[-.24,'#da735e'],[.05,'#62b58f']]){
    const button=cyl(.046,.034,finish,cx,h-.80,.302,unit);button.rotation.x=Math.PI/2;
  }
  for(let i=0;i<4;i++)box(.39,.023,.02,'#75919d',-.08,.48+i*.067,.282,unit);
  box(.14,.34,.20,'#375667',.30,h-.47,.065,unit);
  const hose=new THREE.CatmullRomCurve3([[.25,h-.13,-.04],[.56,h-.26,-.04],[.64,.73,-.02],[.57,.48,.06],[.43,.49,.14],[.39,h-.61,.16]].map(v=>new THREE.Vector3(...v)));
  part(new THREE.TubeGeometry(hose,60,.037,10,false),'#405968',0,0,0,unit);
  beam([.39,h-.61,.16],[.36,h-.39,.16],.066,'#227c89',unit);
  beam([.36,h-.39,.16],[.27,h-.34,.06],.043,'#b3c3cc',unit);
}
dispenser(40,-39);dispenser(46,-39);dispenser(52.2,-39,true);
for(const x of[40,46,52.2]){box(.06,.015,5.7,'#f9fdff',x-1.5,.17,-38.5,refuel);box(.06,.015,5.7,'#f9fdff',x+1.5,.17,-38.5,refuel);}
// Customer cars occupy separate bays, clear of the truck dispenser and circulation aisle.
const parkedFuelCars=[];
// Match the original road-car dimensions; this model's forward axis is Z.
function parkedFuelCar(x,z,color){const g=new THREE.Group();g.position.set(x,.0975,z);refuel.add(g);parkedFuelCars.push(g);box(.77,.42,1.6,color,0,.38,0,g);box(.67,.38,.82,glass,0,.75,-.08,g);box(.7,.055,.84,color,0,.97,-.08,g);for(const dx of[-.39,.39])for(const dz of[-.5,.5]){const wheel=cyl(.19,.1,'#4c6576',dx,.25,dz,g);wheel.rotation.z=Math.PI/2;}for(const dx of[-.23,.23]){box(.14,.12,.045,'#faffdd',dx,.44,.81,g);box(.14,.1,.045,'#e59389',dx,.44,-.81,g);}}parkedFuelCar(41.1,-38.2,'#f9fdff');parkedFuelCar(47.1,-38.2,'#8bd3df');parkedFuelCar(42,-37,'#a4cbbb');parkedFuelCar(45,-37,'#9eb8d0');parkedFuelCar(48,-37,'#d7e9f0');
const fuellingTruck=new THREE.Group();fuellingTruck.position.set(53.35,.132,-37.6);fuellingTruck.scale.setScalar(.85);refuel.add(fuellingTruck);box(1.45,.22,4.5,'#718e9d',0,.5,0,fuellingTruck);box(1.5,1.25,1.1,'#f8fdff',0,1.05,1.5,fuellingTruck);box(1.1,.48,.02,glass,0,1.3,2.1,fuellingTruck);addHydrogenTank(fuellingTruck,2.65,-1.98);
for(const dx of[-.76,.76])for(const dz of[-1.45,-.4,1.45]){const wheel=cyl(.27,.16,'#496372',dx,.3,dz,fuellingTruck);wheel.rotation.z=Math.PI/2;}
box(6,2.3,3.4,'#f9fdff',38.5,1.35,-46,refuel);box(6.25,.16,3.65,'#cce9f4',38.5,2.6,-46,refuel);for(const x of[36.7,38.4,40.1])box(1.1,1.25,.025,glass,x,1.5,-44.265,refuel);
for(const x of[49,52,55]){const storage=cyl(.65,3.4,'#f0fbff',x,1.05,-45.8,refuel);storage.rotation.x=Math.PI/2;box(1.6,.15,4,'#ffffff',x,.24,-45.8,refuel);}
// Native canvas sign identifies the station without adding an image download.
const fuelSign=industrialSign('HYDROGEN REFUELING STATION\nCARS  /  TRUCKS',9,{maxHeight:1.22});part(fuelSign.geometry,fuelSign.material,46,4.7,-33.93,refuel);
for(const x of[2.8,29.2])for(const z of[24.5,44.3])tree(x,z,.8);
// Rotate the complete forecourt around its center so the pumps, vehicles and canopy face East.
for(const child of refuel.children){child.position.x-=46;child.position.z+=39;}refuel.position.set(16,0,34.5);refuel.rotation.y=0;
// Separate entrance and exit connect the East-facing forecourt directly to the North road.
for(const x of[9,23]){box(3.4,.04,1.8,'#46545e',x,-.01,45.3);for(const dx of[-1.8,1.8])box(.12,.1,1.8,'#edf8fc',x+dx,.04,45.3);}
// Large H2 emblems identify each visible dispenser from the road.
// Five customer cars and the tanker remain visible on continuous station-and-road circuits.
const refuellingVisits=[];const refuellingService={fuelSeconds:8};const fuelWorldPoint=new THREE.Vector3();refuel.updateWorldMatrix(true,true);
function refuelSurfaceHeight(z){return THREE.MathUtils.lerp(.1575,-.03,THREE.MathUtils.smoothstep(z,44,45.8));}
// Approach wedges make the road-to-forecourt height changes continuous.
for(const x of[9,23]){const verts=[],indices=[];for(let i=0;i<=16;i++){const z=44+i*1.8/16;verts.push(x-1.7,refuelSurfaceHeight(z)+.001,z,x+1.7,refuelSurfaceHeight(z)+.001,z);if(i<16){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geometry.setIndex(indices);geometry.computeVertexNormals();part(geometry,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.9,side:THREE.DoubleSide}),0,0,0);}
// Each dispenser has an independent pull-through lane. A shared approach aisle
// lets waiting customers reach any available pump without passing a stopped car.
const stationBayRoutes=new Map();
function stationVehicleRoute(bayZ,isTruck){const bayX=-23-bayZ,key=bayX+':'+isTruck;if(stationBayRoutes.has(key))return stationBayRoutes.get(key);const route=new THREE.CurvePath(),V=(x,z)=>new THREE.Vector3(x,0,z),K=.5522847498307936;let current=V(bayX,37);
function line(x,z){const next=V(x,z);if(current.distanceTo(next)>.00001)route.add(new THREE.LineCurve3(current,next));current=next;}
function bend(cx,cz,ex,ez,inX,inZ,outX,outZ,r){const next=V(ex,ez);route.add(new THREE.CubicBezierCurve3(current,current.clone().add(V(inX,inZ).multiplyScalar(K*r)),next.clone().sub(V(outX,outZ).multiplyScalar(K*r)),next));current=next;}
function shift(x,z,c1x,c1z,c2x,c2z){const next=V(x,z);route.add(new THREE.CubicBezierCurve3(current,V(c1x,c1z),V(c2x,c2z),next));current=next;}
// Pull forward from the pump, then converge smoothly on the exit driveway.
if(bayX<21){const r=2.5;line(bayX,38.3);bend(0,0,bayX+r,40.8,0,1,1,0,r);line(23-r,40.8);bend(0,0,23,43.3,1,0,0,1,r);}else shift(23,43.3,bayX,39.5,23,41);
line(23,45.8);bend(0,0,20.7,48.1,0,1,-1,0,2.3);line(11.3,48.1);bend(0,0,9,45.8,-1,0,0,-1,2.3);
// All customers share a long, gradual entry before choosing a free dispenser.
line(9,43.3);shift(4.8,37.5,9,40.5,4.8,40.3);const radius=isTruck?3.4:2.6;line(4.8,30.5+radius);bend(0,0,4.8+radius,30.5,0,-1,1,0,radius);line(bayX-radius,30.5);bend(0,0,bayX,30.5+radius,1,0,0,1,radius);line(bayX,37);
route.arcLengthDivisions=2400;route.updateArcLengths();route.userData={stationFlow:true,turnRadius:radius,pullThrough:true};stationBayRoutes.set(key,route);return route;}
function refuelingCornerSpeed(route,distance,isTruck){const length=route.getLength(),ahead=route.getTangentAt(((distance+1)%length)/length),later=route.getTangentAt(((distance+3)%length)/length),curvature=ahead.angleTo(later)/2;return Math.sqrt((isTruck?.6:.85)/Math.max(.015,curvature));}

const customers=[...parkedFuelCars,fuellingTruck];
// Keep vehicle materials compatible with the existing world clipping boundary.
const northVehicleBoundary=new THREE.Plane(new THREE.Vector3(0,0,1),-northDistrictEdge),stationVehicleMaterials=new Map();for(const vehicle of customers)vehicle.traverse(object=>{if(!object.isMesh)return;const base=object.material;if(!stationVehicleMaterials.has(base.uuid)){const material=base.clone();material.clippingPlanes=[northVehicleBoundary];material.clipShadows=true;stationVehicleMaterials.set(base.uuid,material);}object.material=stationVehicleMaterials.get(base.uuid);});for(let i=0;i<customers.length;i++){const isTruck=i===parkedFuelCars.length,bay=isTruck?2:i===4?1:i%2,bayZ=isTruck?-46.35:bay===0?-34.1:-40.1,route=stationVehicleRoute(bayZ,isTruck),fraction=[0,.15,.3,.45,.55,.8][i];refuellingVisits.push({car:customers[i],route,length:route.getLength(),distance:route.getLength()*fraction,bay,bayZ,isTruck,fuelLeft:i===0?8:0,reservedBay:i===0||i===4||isTruck?bay:null,waitingForPump:false,speed:isTruck?1.35:1.8,index:i});}
// Seed the relocated station circuit with safe spacing for its five cars and tanker.
for(let i=0;i<refuellingVisits.length;i++){const visit=refuellingVisits[i];for(let attempt=0;attempt<100;attempt++){const p=visit.route.getPointAt(visit.distance/visit.length);if(refuellingVisits.slice(0,i).every(other=>p.distanceTo(other.route.getPointAt(other.distance/other.length))>(visit.isTruck||other.isTruck?6.5:3.8)))break;visit.distance=(visit.distance+3.7)%visit.length;}}
// Keep the existing vertical traffic on the outer road; the station fleet uses this road loop.
for(const car of cars)if(car.route===verticalCarRoute){car.route=carRoute;car.distance=carRoute.getLength()*.4;}
let refuellingClock=0;
// Reservations cover the approach, fuel stop and departure clearance, so no
// two customers can be sent to the same dispenser in the same frame.
function closestStationDistance(route,p){let distance=0,best=Infinity;const length=route.getLength();for(let i=0;i<=1600;i++){const score=route.getPointAt(i/1600).distanceToSquared(p);if(score<best){best=score;distance=length*i/1600;}}return distance;}
function dispatchRefuellingBays(){const occupied=new Map();for(const v of refuellingVisits){const p=v.route.getPointAt(v.distance/v.length);if(v.reservedBay!==null&&v.fuelLeft<=0&&v.distance>(v.isTruck?4.6:2.8)&&v.distance<v.length*.5&&p.z>39.1)v.reservedBay=null;if(v.fuelLeft>0)v.reservedBay=v.bay;if(v.reservedBay!==null)occupied.set(v.reservedBay,v);}const queue=[...refuellingVisits].sort((a,b)=>{const q=new THREE.Vector3(7,0,41.2);return a.route.getPointAt(a.distance/a.length).distanceToSquared(q)-b.route.getPointAt(b.distance/b.length).distanceToSquared(q);});for(const v of queue){if(v.fuelLeft>0||v.reservedBay!==null)continue;const p=v.route.getPointAt(v.distance/v.length),incoming=v.distance>v.length*.55&&(p.x<10&&p.z>40.5&&p.z<44.5||v.distance>v.length*.88);if(!incoming&&!v.waitingForPump)continue;const sharedApproach=p.z>37.5&&p.x<10;const compatible=v.isTruck?[2]:sharedApproach?[v.bay,...[0,1,2].filter(b=>b!==v.bay)]:[v.bay],bay=compatible.find(b=>!occupied.has(b));if(bay===undefined){v.waitingForPump=true;continue;}v.waitingForPump=false;v.reservedBay=bay;occupied.set(bay,v);if(v.bay!==bay){v.bay=bay;v.bayZ=bay===2?-46.35:bay===0?-34.1:-40.1;v.route=smoothCachedRoute(stationVehicleRoute(v.bayZ,v.isTruck));v.length=v.route.getLength();v.distance=closestStationDistance(v.route,p);}v.car.userData.assignedPump=bay+1;}}

function updateRefuelling(dt){trafficSnapshot=null;refuellingClock+=dt;dispatchRefuellingBays();const snapshots=refuellingVisits.map(v=>({visit:v,p:v.route.getPointAt(v.distance/v.length),t:v.route.getTangentAt(v.distance/v.length)}));for(const state of snapshots){const v=state.visit;let phase;if(v.fuelLeft>0){v.fuelLeft=Math.max(0,v.fuelLeft-dt);v.motionSpeed=0;phase='refuelling';}else{let step=Math.min(v.speed,refuelingCornerSpeed(v.route,v.distance,v.isTruck),Math.sqrt(1.4*Math.max(0,v.length-v.distance)))*dt;for(const other of snapshots){if(other.visit===v)continue;const delta=other.p.clone().sub(state.p),forward=delta.dot(state.t),lateral=Math.abs(delta.x*state.t.z-delta.z*state.t.x),gap=v.isTruck||other.visit.isTruck?6:3.5;if(forward>0&&forward<gap&&lateral<1.1&&state.t.dot(other.t)>-.3)step=0;if(v.bay!==2&&v.distance<v.length*.3&&state.p.z>38.3&&state.p.x<22&&other.p.x>22&&other.p.z>38.8&&other.p.z<45.5&&other.visit.distance<other.visit.length*.4)step=Math.min(step,Math.max(0,20.1-state.p.x));}const busy=refuellingVisits.some(other=>other!==v&&other.reservedBay===v.bay);if(v.waitingForPump)step=0;if(busy&&v.distance+step>v.length-4)step=Math.max(0,v.length-4-v.distance);v.motionSpeed=THREE.MathUtils.damp(v.motionSpeed??v.speed,dt>0?step/dt:0,2,dt);step=Math.min(step,v.motionSpeed*dt);if(v.length-v.distance<.015&&!busy)step=v.length-v.distance;step=safeRoadStep(v,step);if(dt>0)v.motionSpeed=step/dt;v.distance+=step;if(v.distance>=v.length){v.distance%=v.length;v.fuelLeft=refuellingService.fuelSeconds;v.reservedBay=v.bay;v.distance=0;v.car.userData.completedFuelVisits=(v.car.userData.completedFuelVisits??0)+1;phase='refuelling';}else phase=v.distance<v.length*.16?'leaving':v.distance>v.length*.78?'arriving':'road loop';}
const p=v.route.getPointAt(v.distance/v.length),t=drivingDirection(v.route,v.distance,v.isTruck?1:.65);p.y=refuelSurfaceHeight(p.z)-(v.isTruck?.0255:.06);fuelWorldPoint.copy(p);refuel.worldToLocal(fuelWorldPoint);v.car.position.copy(fuelWorldPoint);smoothVehicleYaw(v.car,Math.atan2(t.x,t.z)-refuel.rotation.y,dt);v.car.visible=true;v.car.userData.roadWorldZ=p.z;v.car.userData.phase=phase;v.car.userData.groundHeight=p.y+(v.isTruck?.0255:.06);if(v.waitingForPump)v.car.userData.phase='waiting for pump';}}
// Refuelling boundary encloses the forecourt while keeping both East driveways open.
const refuellingBoundary=new THREE.Group();scene.add(refuellingBoundary);
function refuellingWall(w,d,x,z){box(w,.9,d,'#eff8fb',x,.65,z,refuellingBoundary);box(w+.04,.08,d+.04,'#c8e2ed',x,1.14,z,refuellingBoundary);}
refuellingWall(.18,25,36.5,-39);refuellingWall(19,.18,46,-51.5);refuellingWall(19,.18,46,-26.5);
refuellingWall(.18,3.4,55.5,-49.8);refuellingWall(.18,9.8,55.5,-39);refuellingWall(.18,3.4,55.5,-28.2);
for(const z of[-48.1,-43.9,-34.1,-29.9]){box(.35,1.3,.35,'#f8fdff',55.5,.85,z,refuellingBoundary);box(.4,.1,.4,'#acd5e5',55.5,1.55,z,refuellingBoundary);}
for(const child of refuellingBoundary.children){child.position.copy(fuelPoint(child.position.x,child.position.y,child.position.z));child.rotation.y-=Math.PI/2;}refuel.attach(refuellingBoundary);
const stationWallLines={west:62.85,east:97.65};
// East perimeter wall behind the continuous tree verge; the rail district can extend beyond it.
const eastBoundary=new THREE.Group();eastBoundary.position.x=2.55;scene.add(eastBoundary);for(const [lo,hi]of[[northDistrictEdge,-5.7],[-5.7,-4.75],[-.25,.7],[.7,28.5],[33.5,45.4]]){const x=stationWallLines.west;box(.24,1.65,hi-lo,'#eef7fa',x,.72,(lo+hi)/2,eastBoundary);box(.3,.12,hi-lo,'#c4dfe9',x,1.605,(lo+hi)/2,eastBoundary);}for(const z of[-5.7,.7]){box(.6,1.65,.24,'#eef7fa',stationWallLines.west,.72,z,eastBoundary);box(.65,.12,.3,'#c4dfe9',stationWallLines.west,1.605,z,eastBoundary);}
for(let z=northDistrictEdge+.25;z<=45.4;z+=5){if(z>-5.9&&z<.9||z>27&&z<35)continue;box(.42,1.9,.42,'#f7fcff',stationWallLines.west,.84,z,eastBoundary);box(.48,.1,.48,'#bbd9e7',stationWallLines.west,1.84,z,eastBoundary);}
await bootStep(68,'Building transport and refueling');
// Grand South-facing terminal: the hall closes the South end and tracks begin behind it.
const rail=groups.rail;rail.position.x=2.55;box(34.8,.2,43,'#f5fbfe',80.25,.03,23.5,rail);box(34.2,.025,42.4,'#dfedf3',80.25,.145,23.5,rail);
for(const z of[28.5,33.5]){box(.55,2.05,.55,'#f8fdff',stationWallLines.west,.94,z,rail);box(.62,.12,.62,'#bddde9',stationWallLines.west,2.03,z,rail);}
const stationArchitecture=new THREE.Group();stationArchitecture.position.z=-7;rail.add(stationArchitecture);
// Broad terminal wings and a tall glass central concourse face the coastal avenue.
const stationSideWalls=[];for(const x of[67.1,89.9]){for(const [lo,hi]of[[33,36.85],[39.15,43]]){const wall=box(.2,4.8,hi-lo,'#f8fdff',x,3.18,(lo+hi)/2,stationArchitecture);stationSideWalls.push(wall);}stationSideWalls.push(box(.2,1.78,2.3,'#f8fdff',x,4.69,38,stationArchitecture));}for(const x of[69.6,87.4])box(5.2,4.8,.22,'#f8fdff',x,3.18,43,stationArchitecture);box(23.5,.28,10.7,'#d3ebf6',78.5,5.72,38,stationArchitecture);
// Solid full-height concourse facades meet both wings and the roof without gaps.
const stationOpaqueGlass=new THREE.MeshPhysicalMaterial({color:'#7fb7cf',roughness:.32,metalness:.08,transparent:false,opacity:1,depthWrite:true,emissive:'#76cfff',emissiveIntensity:0});
const stationPassengerDoors=[];
function stationConcourseFacade(z,front){const low=72.2,high=84.8,base=.78,top=5.58,doorTop=3.58,doorWidth=1.8,centres=[73.4,78.5,83.6],face=z+(front?.125:-.125);let left=low;for(const x of centres){const edge=x-doorWidth/2;if(edge>left)box(edge-left,top-base,.22,'#f8fdff',(left+edge)/2,(base+top)/2,z,stationArchitecture);box(doorWidth,top-doorTop,.22,'#f8fdff',x,(doorTop+top)/2,z,stationArchitecture);for(const side of[-1,1]){box(.075,doorTop-base,.1,'#c1dbe7',x+side*(doorWidth/2+.015),(base+doorTop)/2,face,stationArchitecture);box(doorWidth/2-.075,doorTop-base-.14,.045,stationOpaqueGlass,x+side*doorWidth/4,(base+doorTop)/2,face,stationArchitecture);box(.025,.48,.065,'#e9f5fb',x+side*.11,1.9,face+(front?.045:-.045),stationArchitecture);}box(.06,doorTop-base,.1,'#bdd6e4',x,(base+doorTop)/2,face,stationArchitecture);box(doorWidth+.15,.08,.12,'#c1dbe7',x,doorTop,face,stationArchitecture);stationPassengerDoors.push({x,z,front});left=x+doorWidth/2;}if(left<high)box(high-left,top-base,.22,'#f8fdff',(left+high)/2,(base+top)/2,z,stationArchitecture);box(12.6,.14,.24,'#d5e8f0',78.5,5.51,z,stationArchitecture);}
stationConcourseFacade(43,true);
// A single rear wall with three genuine open archways, aligned with the platform centres.
const stationPlatformEntrances=[72.2,78.5,84.8],stationRearShape=new THREE.Shape();stationRearShape.moveTo(67,.6);stationRearShape.lineTo(90,.6);stationRearShape.lineTo(90,5.58);stationRearShape.lineTo(67,5.58);stationRearShape.closePath();
for(const x of stationPlatformEntrances){const opening=new THREE.Path();opening.moveTo(x-1.05,.76);opening.lineTo(x+1.05,.76);opening.lineTo(x+1.05,2.65);opening.absarc(x,2.65,1.05,0,Math.PI,false);opening.lineTo(x-1.05,.76);opening.closePath();stationRearShape.holes.push(opening);stationPassengerDoors.push({x,z:33,front:false,open:true});const outline=[];outline.push(new THREE.Vector3(x-1.12,.79,32.855),new THREE.Vector3(x-1.12,2.65,32.855));for(let i=1;i<=32;i++){const a=Math.PI-Math.PI*i/32;outline.push(new THREE.Vector3(x+Math.cos(a)*1.12,2.65+Math.sin(a)*1.12,32.855));}outline.push(new THREE.Vector3(x+1.12,.79,32.855));const curve=new THREE.CurvePath();for(let i=1;i<outline.length;i++)curve.add(new THREE.LineCurve3(outline[i-1],outline[i]));part(new THREE.TubeGeometry(curve,64,.055,6,false),'#bdd9e8',0,0,0,stationArchitecture);}
const stationRearWall=part(new THREE.ExtrudeGeometry(stationRearShape,{depth:.22,bevelEnabled:false,curveSegments:24}),'#f8fdff',0,0,32.89,stationArchitecture);stationRearWall.name='Three open platform arches';
for(const x of[68.2,69.6,71,86,87.4,88.8])box(.82,2.7,.025,stationOpaqueGlass,x,2.6,43.145,stationArchitecture);for(const x of[68,69.35,70.5,86.5,87.85,89.2]){const pane=box(.82,2.7,.025,stationOpaqueGlass,x,2.6,32.86,stationArchitecture);pane.name='Rear window clear of platform arch';}
// Raised central crown, clock and entrance portico give the terminus a civic scale.
box(14.2,.24,7.7,'#faffff',78.5,6.05,39.5,stationArchitecture);
// Four-sided rooftop clock tower, driven by each visitor's local device clock.
const stationClockTower=new THREE.Group();stationClockTower.position.set(78.5,0,41.35);stationArchitecture.add(stationClockTower);box(4,.22,4,'#c9e2ed',0,6.28,0,stationClockTower);
const clockHousing=box(3.4,5.45,3.4,'#f5fcff',0,9.1,0,stationClockTower);
// Split out the sign-facing wall so its lighting stays even around the front dial.
const housingGeometry=clockHousing.geometry.clone(),frontIndices=[],otherIndices=[];
for(const index of housingGeometry.index.array){
 const front=housingGeometry.attributes.normal.getZ(index)>.99;
 (front?frontIndices:otherIndices).push(index);
}
const frontGeometry=housingGeometry.clone();
frontGeometry.clearGroups();frontGeometry.setIndex(frontIndices);
housingGeometry.clearGroups();housingGeometry.setIndex(otherIndices);
clockHousing.geometry=housingGeometry;
const clockFront=part(frontGeometry,clockHousing.material,0,9.1,0,stationClockTower);
clockFront.receiveShadow=false;
for(const x of[-1.55,1.55])for(const z of[-1.55,1.55])box(.18,5.5,.18,'#c9e3ee',x,9.1,z,stationClockTower);box(3.9,.16,3.9,'#d4eaf3',0,8.55,0,stationClockTower);
// Stack the cornice courses edge to edge beneath the four planar roof faces.
for(const [width,height,y,finish] of [[3.9,.16,11.905,'#d4eaf3'],[3.7,.14,12.055,'#f5fcff'],[3.9,.16,12.205,'#d4eaf3']]){
 const course=box(width,height,width,finish,0,y,0,stationClockTower);
 course.receiveShadow=false;
}
const clockRoofGeometry=new THREE.ConeGeometry(2.8,1.25,4,1,true).toNonIndexed();
clockRoofGeometry.computeVertexNormals();
const clockRoof=part(clockRoofGeometry,'#7faec2',0,12.91,0,stationClockTower);
clockRoof.rotation.y=Math.PI/4;
clockRoof.receiveShadow=false;
beam([0,13.4,0],[0,14.8,0],.045,'#c4e3f0',stationClockTower);part(new THREE.SphereGeometry(.11,12,8),'#b1dce9',0,14.83,0,stationClockTower);
const clockDialCanvas=document.createElement('canvas');clockDialCanvas.width=512;clockDialCanvas.height=512;const clockCtx=clockDialCanvas.getContext('2d');clockCtx.fillStyle='#f7fcff';clockCtx.fillRect(0,0,512,512);clockCtx.fillStyle='#182c3c';clockCtx.font='bold 44px sans-serif';clockCtx.textAlign='center';clockCtx.textBaseline='middle';for(let hour=1;hour<=12;hour++){const a=hour*Math.PI/6;clockCtx.fillText(String(hour),256+Math.sin(a)*177,256-Math.cos(a)*177);}const clockNumberCanvas=document.createElement('canvas');clockNumberCanvas.width=512;clockNumberCanvas.height=512;const numberCtx=clockNumberCanvas.getContext('2d');numberCtx.fillStyle='#000000';numberCtx.fillRect(0,0,512,512);numberCtx.fillStyle='#1fb8ed';numberCtx.font='bold 44px sans-serif';numberCtx.textAlign='center';numberCtx.textBaseline='middle';for(let hour=1;hour<=12;hour++){const a=hour*Math.PI/6;numberCtx.fillText(String(hour),256+Math.sin(a)*177,256-Math.cos(a)*177);}const clockDialMaterial=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(clockDialCanvas),color:'#ffffff'}),clockTickMaterial=new THREE.MeshStandardMaterial({color:'#182c3c',roughness:.65,emissive:'#000000',emissiveIntensity:0}),clockHandMaterials={hour:new THREE.MeshStandardMaterial({color:'#182c3c',emissive:'#000000',emissiveIntensity:0}),minute:new THREE.MeshStandardMaterial({color:'#182c3c',emissive:'#000000',emissiveIntensity:0}),second:new THREE.MeshStandardMaterial({color:'#182c3c',emissive:'#000000',emissiveIntensity:0})},stationClockFaces=[];
for(const angle of[0,Math.PI/2,Math.PI,-Math.PI/2]){const face=new THREE.Group();face.position.set(Math.sin(angle)*1.74,10.35,Math.cos(angle)*1.74);face.rotation.y=angle;stationClockTower.add(face);part(new THREE.CircleGeometry(1.17,48),clockDialMaterial,0,0,.015,face);part(new THREE.TorusGeometry(1.2,.065,8,48),'#7eafc4',0,0,.035,face);for(let i=0;i<60;i++){const a=i*Math.PI/30,tick=box(i%5===0?.035:.015,i%5===0?.1:.045,.015,clockTickMaterial,Math.sin(a)*1.08,Math.cos(a)*1.08,.035,face);tick.rotation.z=-a;}for(const [length,width,color,name,z] of[[.57,.085,'#315c75','hour',.075],[.86,.055,'#315c75','minute',.11],[.99,.018,'#16a8c7','second',.145]]){const pivot=new THREE.Group();pivot.position.z=z;const shape=new THREE.Shape(),half=width/2;
if(name==='second'){
 // Disc counterpoise and a needle with parallel edges for most of its length.
 shape.moveTo(-half,-.18);
 shape.bezierCurveTo(-.074,-.21,-.063,-.30,0,-.30);
 shape.bezierCurveTo(.063,-.30,.074,-.21,half,-.18);
 shape.lineTo(half,.16);shape.lineTo(.009,length-.10);
 shape.lineTo(0,length);shape.lineTo(-.009,length-.10);shape.lineTo(-half,.16);
}else{
 shape.moveTo(-half,-.08);shape.quadraticCurveTo(0,-.105,half,-.08);
 shape.lineTo(half,.055);shape.lineTo(half*1.3,.14);shape.lineTo(half*.68,.21);
 if(name==='hour'){
  shape.lineTo(.025,.29);
  shape.bezierCurveTo(.045,.307,.116,.325,.101,.389);
  shape.bezierCurveTo(.09,.447,.034,.465,0,length);
  shape.bezierCurveTo(-.034,.465,-.09,.447,-.101,.389);
  shape.bezierCurveTo(-.116,.325,-.045,.307,-.025,.29);
 }else{
  shape.lineTo(.023,.43);shape.lineTo(.071,.57);shape.lineTo(0,length);
  shape.lineTo(-.071,.57);shape.lineTo(-.023,.43);
  const opening=new THREE.Path();opening.moveTo(0,.49);
  opening.lineTo(-.036,.574);opening.lineTo(0,.729);opening.lineTo(.036,.574);opening.closePath();
  shape.holes.push(opening);
 }
 shape.lineTo(-half*.68,.21);shape.lineTo(-half*1.3,.14);shape.lineTo(-half,.055);
}
shape.closePath();
const handGeometry=new THREE.ExtrudeGeometry(shape,{depth:.019,bevelEnabled:true,bevelSize:Math.min(.006,width*.12),bevelThickness:.003,bevelSegments:2,steps:1});
// Press a shallow offset into the neck while keeping the pivot seated and the blade level.
const positions=handGeometry.attributes.position;
for(let i=0;i<positions.count;i++){
 const lift=.028*THREE.MathUtils.smoothstep(positions.getY(i),.055,.21);
 positions.setZ(i,positions.getZ(i)+lift);
}
handGeometry.computeVertexNormals();
const hand=part(handGeometry,clockHandMaterials[name],0,0,0,pivot);hand.name='Tapered beveled '+name+' hand';face.add(pivot);face.userData[name]=pivot;}part(new THREE.SphereGeometry(.075,12,8),'#3c7b98',0,0,.18,face);if(angle===0)face.traverse(mesh=>{if(mesh.isMesh)mesh.receiveShadow=false;});stationClockFaces.push(face);const slot=box(.55,1.05,.025,stationOpaqueGlass,Math.sin(angle)*1.715,7.5,Math.cos(angle)*1.715,stationClockTower);slot.rotation.y=angle;}
const stationFlagPositions=[],stationFlagIndices=[];for(let row=0;row<=3;row++)for(let col=0;col<=14;col++){const u=col/14,v=row/3;stationFlagPositions.push(u*1.4,14.65-v*.6,0);if(row<3&&col<14){const n=row*15+col;stationFlagIndices.push(n,n+15,n+1,n+1,n+15,n+16);}}const stationFlagGeometry=new THREE.BufferGeometry();stationFlagGeometry.setAttribute('position',new THREE.Float32BufferAttribute(stationFlagPositions,3));stationFlagGeometry.setIndex(stationFlagIndices);stationFlagGeometry.computeVertexNormals();const stationFlag=part(stationFlagGeometry,new THREE.MeshStandardMaterial({color:'#20a7c8',roughness:.85,metalness:0,side:THREE.DoubleSide}),0,0,0,stationClockTower);
function updateStationFlag(now){const t=now*.001,vertices=stationFlagGeometry.attributes.position;for(let i=0;i<vertices.count;i++){const u=(i%15)/14,v=Math.floor(i/15)/3;vertices.setXYZ(i,u*1.4,14.65-v*.6-u*.08+Math.sin(u*7-t*2)*u*.025,Math.sin(u*8-t*2.5)*u*.13);}vertices.needsUpdate=true;stationFlagGeometry.computeVertexNormals();}updateStationFlag(0);
function updateStationClock(date=new Date()){const second=date.getSeconds()+date.getMilliseconds()/1000,minute=date.getMinutes()+second/60,hour=date.getHours()%12+minute/60;for(const face of stationClockFaces){face.userData.hour.rotation.z=-hour*Math.PI/6;face.userData.minute.rotation.z=-minute*Math.PI/30;face.userData.second.rotation.z=-second*Math.PI/30;}if(stationClockTower.userData.clockSecond!==date.getSeconds()){stationClockTower.userData.localTime=date.toLocaleTimeString();stationClockTower.userData.clockSecond=date.getSeconds();}}updateStationClock();
box(14,.2,2.5,'#d7eef8',78.5,3.6,44,stationArchitecture);for(const x of[72.2,84.8])box(.18,3.2,.18,'#f8fdff',x,1.95,44.75,stationArchitecture);box(13,.04,2.1,'#c6dfe9',78.5,.19,44.65,stationArchitecture);
// Tracks terminate at the back of the hall and extend only North from the terminal.
const stationTrackBeds=[];for(const x of[75.5,81.5]){const bed=box(3.4,.16,25-northDistrictEdge,'#aebfc6',x,-.01,(25+northDistrictEdge)/2,rail);bed.name='Train track ballast bed';stationTrackBeds.push(bed);for(let z=northDistrictEdge+.12;z<24.5;z+=.85)box(2.7,.12,.16,'#829eac',x,.13,z,rail);for(const dx of[-.82,.82])box(.09,.1,25-northDistrictEdge,'#e7f1f5',x+dx,.24,(25+northDistrictEdge)/2,rail);box(2.2,.22,.25,'#88a8b9',x,.53,24.5,rail);for(const dx of[-.75,.75])box(.18,.55,.24,'#547f94',x+dx,.48,24.5,rail);}
const platformAccentMaterial=new THREE.MeshStandardMaterial({color:'#a5d9eb',roughness:.45,emissive:'#42cbe8',emissiveIntensity:.06});
const stationPlatformBenches=[],stationCanopyPosts=[];
function platformBench(x,z){const bench=new THREE.Group();bench.name='Supported platform passenger bench';bench.position.set(x,.56,z);rail.add(bench);for(const dx of[-.2,.2])for(const dz of[-.67,.67]){const foot=box(.13,.035,.16,'#9fbfce',dx,.0175,dz,bench);foot.userData.benchFoot=true;box(.065,.355,.065,'#9fbfce',dx,.2125,dz,bench);}for(const dz of[-.67,.67])box(.5,.055,.07,'#9fbfce',0,.385,dz,bench);for(const dx of[-.195,-.065,.065,.195])box(.12,.08,1.8,'#86b3c6',dx,.43,0,bench);for(const dz of[-.67,.67])box(.065,.52,.065,'#9fbfce',-.25,.65,dz,bench);for(const y of[.59,.72,.85])box(.07,.095,1.8,'#86b3c6',-.25,y,0,bench);for(const dz of[-.78,.78]){box(.065,.19,.065,'#9fbfce',.2,.565,dz,bench);box(.55,.065,.07,'#9fbfce',-.025,.66,dz,bench);}stationPlatformBenches.push(bench);return bench;}
const stationPlatforms=[],platformRoofSections=[];for(const [x,width]of[[72.2,3],[78.5,2.4],[84.8,3]]){const platform=box(width,.48,55,'#e5f1f6',x,.32,-2.5,rail);platform.name='Aligned passenger platform';platform.userData.width=width;platform.userData.centre=x;stationPlatforms.push(platform);for(const dx of[-width/2+.14,width/2-.14])box(.1,.025,54.6,'#e3c761',x+dx,.575,-2.5,rail);for(const [lo,hi]of[[-29.5,-13],[8,24.5]]){const roof=box(width,.18,hi-lo,'#f9fdff',x,4.02,(lo+hi)/2,rail);roof.name='Platform canopy section';roof.userData.platformX=x;roof.userData.range=[lo,hi];platformRoofSections.push(roof);box(width,.055,hi-lo,platformAccentMaterial,x,3.9025,(lo+hi)/2,rail);for(const z of[lo+.6,hi-.6])for(const side of[-1,1])stationCanopyPosts.push(box(.1,3.37,.1,'#d6e9f1',x+side*(width/2-.18),2.245,z,rail));}for(const z of[-25,-17,12,20.5])for(const side of[-1,1]){const bench=platformBench(x+side*.3,z);bench.rotation.y=side<0?Math.PI:0;Object.assign(bench.userData,{platformCentre:x,pairZ:z,facing:side,backToBack:true});}}
// Compact up/down escalator pairs leave continuous walking space on both platform sides.
await bootStep(70,'Building station access');
const stationFootbridge=new THREE.Group();stationFootbridge.name='Internal station circulation bridge';stationFootbridge.position.z=-10.5;rail.add(stationFootbridge);const footbridgeDeckHeight=3.39,stationBridgeWidth=2.8*1.8,footbridgeStairs=[],stationAccessBays=[68.5,72.2,78.5,84.8,88.5],stationEscalators=[],escalatorMatrix=new THREE.Matrix4(),escalatorMaterial=new THREE.MeshStandardMaterial({color:'#8ba7b8',roughness:.6});let escalatorClock=0;
const eastEscalatorArrivalX=93.4-((footbridgeDeckHeight-.575)/Math.tan(Math.PI/6)+1.8);const bridgeDeckOutline=new THREE.Shape();[[70.35,5.48],[88.8,5.48],[88.8,7.27],[eastEscalatorArrivalX,7.27],[eastEscalatorArrivalX,8.73],[88.8,8.73],[88.8,10.52],[70.35,10.52]].forEach(([x,z],i)=>i?bridgeDeckOutline.lineTo(x,-z):bridgeDeckOutline.moveTo(x,-z));bridgeDeckOutline.closePath();const bridgeDeckGeometry=new THREE.ExtrudeGeometry(bridgeDeckOutline,{depth:.18,bevelEnabled:false,steps:1});bridgeDeckGeometry.rotateX(-Math.PI/2);const stationBridgeDeck=part(bridgeDeckGeometry,material('#e5f1f7'),0,footbridgeDeckHeight-.18,0,stationFootbridge);stationBridgeDeck.name='Widened station pedestrian bridge deck';stationBridgeDeck.userData.walkwayWidth=stationBridgeWidth;for(const z of[8-stationBridgeWidth/2+.06,8+stationBridgeWidth/2-.06])box(18.45,.04,.055,platformAccentMaterial,79.575,footbridgeDeckHeight-.195,z,stationFootbridge);for(const [lo,hi]of[[63.25,70.65],[86.3,96.85]])box(hi-lo,.48,4.2,'#e5f1f6',(lo+hi)/2,.32,-2.5,rail);for(const x of[70.85,88.3])box(.2,footbridgeDeckHeight-.18,.25,'#c7dfe9',x,(footbridgeDeckHeight-.18)/2,8,stationFootbridge);
function footbridgeRail(a,b){beam(a,b,.028,'#8eb9cd',stationFootbridge);}for(const z of[8-stationBridgeWidth/2,8+stationBridgeWidth/2]){let left=70.35;const gaps=stationPlatformEntrances.map(x=>[x-.73,x+.73]);for(const [lo,hi]of[...gaps,[88.8,88.8]]){if(lo>left){footbridgeRail([left,footbridgeDeckHeight+1,z],[lo,footbridgeDeckHeight+1,z]);const n=Math.max(1,Math.ceil((lo-left)/1.4));for(let i=0;i<=n;i++)box(.045,1,.045,'#b9d6e5',left+(lo-left)*i/n,footbridgeDeckHeight+.5,z,stationFootbridge);}left=Math.max(left,hi);}}
// Guard the widened end edges, leaving the paired escalator entrances open.
for(const x of[70.35,88.8])for(const [lo,hi]of[[8-stationBridgeWidth/2,7.27],[8.73,8+stationBridgeWidth/2]]){footbridgeRail([x,footbridgeDeckHeight+1,lo],[x,footbridgeDeckHeight+1,hi]);for(const z of[lo,(lo+hi)/2,hi])box(.045,1,.045,'#b9d6e5',x,footbridgeDeckHeight+.5,z,stationFootbridge);}
// Guard the east arrival slot while leaving its landing entrance open.
for(const z of[7.27,8.73]){footbridgeRail([eastEscalatorArrivalX,footbridgeDeckHeight+1,z],[88.8,footbridgeDeckHeight+1,z]);for(const x of[eastEscalatorArrivalX,87.83])box(.045,1,.045,'#b9d6e5',x,footbridgeDeckHeight+.5,z,stationFootbridge);}
// Fresh, full-size escalator module. All geometry is built in physical dimensions, never squeezed.
const stationEscalatorCanopies=[],stationOuterAccessGroups=[],stationEscalatorLanding=.9;
const escalatorRise=footbridgeDeckHeight-.575,stationEscalatorRun=escalatorRise/Math.tan(Math.PI/6)+stationEscalatorLanding*2;
const escalatorGlassMaterial=new THREE.MeshPhysicalMaterial({color:'#addbff',transmission:.86,thickness:.12,ior:1.48,roughness:.105,metalness:0,clearcoat:1,clearcoatRoughness:.075,side:THREE.DoubleSide,depthWrite:true});
const escalatorHandrailMaterial=new THREE.MeshStandardMaterial({color:'#202c33',roughness:.63,metalness:.02}),escalatorTrimMaterial=new THREE.MeshStandardMaterial({color:'#b7cbd5',roughness:.3,metalness:.65});
function escalatorElevation(u,base){return base+escalatorRise*THREE.MathUtils.clamp((u-stationEscalatorLanding)/(stationEscalatorRun-2*stationEscalatorLanding),0,1);}
function freshEscalator(assembly,base){
 const R=stationEscalatorRun,L=stationEscalatorLanding,top=footbridgeDeckHeight,r=.38,k=.5522847498,noseLo=-.18,noseHi=R+.18;
 const outline=new THREE.Shape();outline.moveTo(0,base-.32);outline.lineTo(R,base-.32);outline.lineTo(R,top-.17);outline.lineTo(R-L,top-.17);outline.lineTo(L,base-.17);outline.lineTo(0,base-.17);outline.closePath();
 const solidGeometry=new THREE.ExtrudeGeometry(outline,{depth:.52,bevelEnabled:false,steps:1});solidGeometry.translate(0,0,-.26);solidGeometry.rotateY(-Math.PI/2);const solid=new THREE.Mesh(solidGeometry,material('#b7cedc'));solid.name='Solid fresh escalator enclosure';solid.userData.closedEscalatorBody=true;solid.castShadow=solid.receiveShadow=true;assembly.add(solid);
 // Exact line segments with circular-style fillets at the two changes of gradient.
 const topPath=new THREE.CurvePath(),v=(u,y,x=0)=>new THREE.Vector3(x,y,u);
 function line(path,a,b){path.add(new THREE.LineCurve3(a,b));}function cubic(path,a,b,c,d){path.add(new THREE.CubicBezierCurve3(a,b,c,d));}
 const level=1,blendRadius=.55,angle=Math.PI/6,tangent=blendRadius*Math.tan(angle/2),h=4/3*blendRadius*Math.tan(angle/4),dy=Math.sin(angle),dz=Math.cos(angle);
 const lowerBefore=v(L-tangent,base+level),lowerAfter=v(L+tangent*dz,base+level+tangent*dy),upperBefore=v(R-L-tangent*dz,top+level-tangent*dy),upperAfter=v(R-L+tangent,top+level);
 line(topPath,v(noseLo,base+level),lowerBefore);cubic(topPath,lowerBefore,v(L-tangent+h,base+level),v(L+(tangent-h)*dz,base+level+(tangent-h)*dy),lowerAfter);line(topPath,lowerAfter,upperBefore);cubic(topPath,upperBefore,v(R-L-(tangent-h)*dz,top+level-(tangent-h)*dy),v(R-L+tangent-h,top+level),upperAfter);line(topPath,upperAfter,v(noseHi,top+level));
 function sweep(path,width,thickness,closed){const segments=closed?224:128,sides=16,positions=[],uvs=[],indices=[];for(let i=0;i<=segments;i++){const t=i/segments,p=path.getPointAt(t),tangent=path.getTangentAt(t).normalize(),lateral=new THREE.Vector3(1,0,0).addScaledVector(tangent,-tangent.x).normalize(),normal=new THREE.Vector3().crossVectors(tangent,lateral).normalize();for(let j=0;j<=sides;j++){const angle=j/sides*Math.PI*2,c=Math.cos(angle),sn=Math.sin(angle),x=Math.sign(c)*Math.pow(Math.abs(c),.6)*width/2,y=Math.sign(sn)*Math.pow(Math.abs(sn),.6)*thickness/2,q=p.clone().addScaledVector(lateral,x).addScaledVector(normal,y);positions.push(q.x,q.y,q.z);uvs.push(t,j/sides);if(i<segments&&j<sides){const a=i*(sides+1)+j,b=a+1,c=a+sides+1,d=c+1;indices.push(a,b,c,b,d,c);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;}
 for(const side of[-1,1]){
  const rx=side*.275,belt=new THREE.CurvePath();for(const curve of topPath.curves)belt.add(curve);
  const highY=top+level-r,lowY=base+level-r;
  cubic(belt,v(noseHi,top+level),v(noseHi+k*r,highY+r),v(noseHi+r,highY+k*r),v(noseHi+r,highY));cubic(belt,v(noseHi+r,highY),v(noseHi+r,highY-k*r),v(noseHi+k*r,highY-r),v(noseHi,highY-r));
  cubic(belt,v(noseHi,highY-r),v(R+.15,top+.02,-side*.04),v(R-.1,top-.24,-side*.09),v(R-L,top-.27,-side*.09));line(belt,v(R-L,top-.27,-side*.09),v(L,base-.27,-side*.09));cubic(belt,v(L,base-.27,-side*.09),v(.1,base-.24,-side*.09),v(noseLo,base+.02,-side*.04),v(noseLo,lowY-r));
  cubic(belt,v(noseLo,lowY-r),v(noseLo-k*r,lowY-r),v(noseLo-r,lowY-k*r),v(noseLo-r,lowY));cubic(belt,v(noseLo-r,lowY),v(noseLo-r,lowY+k*r),v(noseLo-k*r,lowY+r),v(noseLo,base+level));
  const rubber=new THREE.Mesh(sweep(belt,.056,.026,true),escalatorHandrailMaterial);rubber.position.x=rx;rubber.name='Fresh reference-profile escalator handrest';Object.assign(rubber.userData,{escalatorHandrail:true,closedReturn:true,returnInsideSkirt:true,freshPhysicalModel:true,inclineDegrees:30,landingLength:L});assembly.add(rubber);
  const trim=new THREE.Mesh(sweep(topPath,.06,.012,false),escalatorTrimMaterial);trim.position.set(rx,-.025,0);trim.name='Handrest underside support trim';assembly.add(trim);
  // Explicit watertight strips avoid long polygon diagonals and follow both
  // landing levels, the incline and the rounded handrail noses exactly.
  const glassRadius=r-.026,sections=[],bottomOffset=level-r-glassRadius;
  for(let i=0;i<16;i++){const a=i/16*Math.PI/2;sections.push({z:noseLo-glassRadius*Math.cos(a),upper:lowY+glassRadius*Math.sin(a),lower:lowY-glassRadius*Math.sin(a)});}
  for(let i=0;i<=128;i++){const p=topPath.getPointAt(i/128);sections.push({z:p.z,upper:p.y-.026,lower:escalatorElevation(p.z,base)+bottomOffset});}
  for(let i=1;i<=16;i++){const a=i/16*Math.PI/2;sections.push({z:noseHi+glassRadius*Math.sin(a),upper:highY+glassRadius*Math.cos(a),lower:highY-glassRadius*Math.cos(a)});}
  const positions=[],indices=[];
  for(const section of sections)for(const x of[-.009,.009]){positions.push(x,section.lower,section.z,x,section.upper,section.z);}
  for(let i=0;i<sections.length-1;i++){const a=i*4,b=a+4;
   // Two broad glass faces and the top/bottom thickness faces.
   indices.push(a,a+1,b,a+1,b+1,b,a+2,b+2,a+3,a+3,b+2,b+3,a+1,a+3,b+1,a+3,b+3,b+1,a,b,a+2,a+2,b,b+2);
  }
  // At the two round tips the upper and lower edge meet, closing the pane.
  const glassGeometry=new THREE.BufferGeometry();glassGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));glassGeometry.setIndex(indices);glassGeometry.computeVertexNormals();glassGeometry.computeBoundingSphere();
  const glass=new THREE.Mesh(glassGeometry,escalatorGlassMaterial);glass.position.x=rx;glass.name='Continuous fitted escalator glass';Object.assign(glass.userData,{escalatorGlass:true,continuousGlassStrip:true,glassSections:sections});assembly.add(glass);
  const skirtShape=new THREE.Shape();skirtShape.moveTo(noseLo-.40,base-.34);skirtShape.lineTo(L,base-.34);skirtShape.lineTo(R-L,top-.34);skirtShape.lineTo(noseHi+.40,top-.34);skirtShape.lineTo(noseHi+.40,top+.30);skirtShape.lineTo(R-L,top+.30);skirtShape.lineTo(L,base+.30);skirtShape.lineTo(noseLo-.40,base+.30);skirtShape.closePath();const skirtGeometry=new THREE.ExtrudeGeometry(skirtShape,{depth:.095,bevelEnabled:false,steps:1});skirtGeometry.translate(0,0,-.0475);skirtGeometry.rotateY(-Math.PI/2);const skirt=new THREE.Mesh(skirtGeometry,material('#a8c0cf'));skirt.position.x=rx+side*.015;skirt.name='Fresh concealed belt-return casing';skirt.userData.escalatorSkirt=true;assembly.add(skirt);for(const [u,y]of[[noseLo-.12,base-.02],[noseHi+.12,top-.02]]){const cover=box(.18,.64,.56,'#a8c0cf',side*.25,y,u,assembly);cover.name='Escalator landing belt-return end housing';cover.userData.beltReturnEndHousing=true;}
 }
 for(const [u,height,upper]of[[.15,base,false],[R-.15,top+.006,true]]){const landing=new THREE.Mesh(new THREE.BoxGeometry(.48,.035,.9),escalatorTrimMaterial);landing.position.set(0,height-.0175,u);landing.name='Flush escalator comb landing';landing.userData.walkwayJoint=true;landing.userData.upperLanding=upper;assembly.add(landing);const support=box(.52,.18,.4,'#e5f1f7',0,height-.125,upper?R+.1:-.1,assembly);support.name='Closed escalator landing floor joint';support.userData.upperLanding=upper;}
 const treads=new THREE.InstancedMesh(new THREE.BoxGeometry(.48,.15,.21),escalatorMaterial,28);treads.name='Fresh escalator moving steps';treads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);treads.frustumCulled=false;assembly.add(treads);return treads;
}
for(const centre of stationAccessBays){const outer=centre===68.5||centre===88.5;
 if(outer){const group=new THREE.Group();group.name=centre===68.5?'Bay one wall access':'Bay five wall access';group.position.set(centre===68.5?70.35-stationEscalatorRun:93.4,0,8);group.rotation.y=centre===68.5?Math.PI/2:-Math.PI/2;group.userData.bay=centre;stationFootbridge.add(group);stationOuterAccessGroups.push(group);for(const side of[-1,1]){const assembly=new THREE.Group();assembly.name='Fresh full-size escalator assembly';assembly.position.x=side*.31;group.add(assembly);const base=.575,treads=freshEscalator(assembly,base);stationEscalators.push({treads,base,direction:side<0?1:-1,bay:centre,approach:1,run:stationEscalatorRun,upperEdge:6.64,assembly});}}
 else for(const approach of[1,-1])for(const side of[-1,1]){const upperEdge=8-approach*stationBridgeWidth/2,bottom=upperEdge-approach*stationEscalatorRun,assembly=new THREE.Group();assembly.name='Fresh full-size escalator assembly';assembly.position.set(centre+side*.31,0,bottom);assembly.rotation.y=approach===1?0:Math.PI;stationFootbridge.add(assembly);const base=.575,treads=freshEscalator(assembly,base);stationEscalators.push({treads,base,direction:side<0?1:-1,bay:centre,approach,run:stationEscalatorRun,upperEdge,assembly});}
}
// Extended entrance pads give the natural-sized end returns space beside the station walls.
for(const [lo,hi]of[[63.25,65.4],[92.8,96.85]]){const pad=box(hi-lo,.56,2.5,'#e5f1f6',(lo+hi)/2,.28,8,stationFootbridge);pad.name='Extended escalator entrance landing';}
// One light tensile canopy over the bridge deck only; escalator runs remain uncovered.
const stationBridgeCanopy=new THREE.Group();stationBridgeCanopy.name='Modern bridge-only tensile canopy';stationFootbridge.add(stationBridgeCanopy);
const canopyX0=70.35,canopyX1=88.8,canopyZ0=8-stationBridgeWidth/2,canopyZ1=8+stationBridgeWidth/2,canopyEave=footbridgeDeckHeight+2.35;
function bridgeCanopyPoint(u,v){return new THREE.Vector3(THREE.MathUtils.lerp(canopyX0,canopyX1,u),canopyEave+.72*Math.sin(Math.PI*v)-.12*Math.sin(Math.PI*u),THREE.MathUtils.lerp(canopyZ0,canopyZ1,v));}
const canopyVertices=[],canopyIndices=[],canopyU=48,canopyV=20;for(let i=0;i<=canopyU;i++)for(let j=0;j<=canopyV;j++){const p=bridgeCanopyPoint(i/canopyU,j/canopyV);canopyVertices.push(p.x,p.y,p.z);if(i<canopyU&&j<canopyV){const n=i*(canopyV+1)+j;canopyIndices.push(n,n+1,n+canopyV+1,n+1,n+canopyV+2,n+canopyV+1);}}
const canopyGeometry=new THREE.BufferGeometry();canopyGeometry.setAttribute('position',new THREE.Float32BufferAttribute(canopyVertices,3));canopyGeometry.setIndex(canopyIndices);canopyGeometry.computeVertexNormals();const membrane=part(canopyGeometry,new THREE.MeshPhysicalMaterial({color:'#f4fbff',roughness:.65,metalness:0,clearcoat:.12,side:THREE.DoubleSide}),0,0,0,stationBridgeCanopy);membrane.name='Curved white tensile bridge roof';membrane.userData.bridgeOnly=true;
for(const x of[70.65,76.5,82.5,88.5]){const u=(x-canopyX0)/(canopyX1-canopyX0);for(const v of[0,1]){const roof=bridgeCanopyPoint(u,v);beam([roof.x,footbridgeDeckHeight,roof.z],roof.toArray(),.04,'#b6cfdd',stationBridgeCanopy);}const points=Array.from({length:33},(_,i)=>bridgeCanopyPoint(u,i/32));part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,.028,8,false),material('#a5c1d1'),0,0,0,stationBridgeCanopy);}
for(const v of[0,1]){const points=Array.from({length:49},(_,i)=>bridgeCanopyPoint(i/48,v));part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),64,.024,8,false),material('#b4cddd'),0,0,0,stationBridgeCanopy);}
function updateStationEscalators(dt){escalatorClock+=Math.max(0,dt)*.5;for(const lift of stationEscalators){const count=lift.treads.count;for(let i=0;i<count;i++){const phase=((i+escalatorClock)%count)/count,t=lift.direction>0?phase:1-phase,u=lift.run*t;// Treads pass below stationary comb plates instead of sharing their surface.
const combOverlap=u<.705||u>lift.run-.705;escalatorMatrix.makeTranslation(0,escalatorElevation(u,lift.base)-.075-(combOverlap?.025:0),u);lift.treads.setMatrixAt(i,escalatorMatrix);}lift.treads.instanceMatrix.needsUpdate=true;}}updateStationEscalators(0);
// Open entry/exit portals at the two compound edges, aligned with the turned approaches.
const stationAccessGates=[],stationEntranceSigns=[];for(const x of[stationWallLines.west,stationWallLines.east]){const gate=new THREE.Group();gate.name=x<70?'West arched station entrance':'East arched station entrance';gate.position.set(x,0,-2.5);rail.add(gate);// Two freestanding pillars support the semicircular arch at their cap level.
for(const z of[-2.125,2.125]){const pillar=new THREE.Group();pillar.name='Station entrance arch pillar';pillar.userData.archPillar=true;gate.add(pillar);box(.7,.16,.7,'#d2e5ed',0,-.025,z,pillar);box(.5,1.865,.46,'#f2f9fc',0,.9875,z,pillar);box(.65,.13,.65,'#bcd8e4',0,1.985,z,pillar);}
const shape=new THREE.Shape();shape.moveTo(-2.25,2.05);shape.absarc(0,2.05,2.25,Math.PI,0,true);shape.lineTo(2,2.05);shape.absarc(0,2.05,2,0,Math.PI,false);shape.closePath();const geometry=new THREE.ExtrudeGeometry(shape,{depth:.3,bevelEnabled:false,curveSegments:32});geometry.rotateY(Math.PI/2);const arch=part(geometry,'#edf7fc',-.15,0,0,gate);arch.name='Open arched pedestrian portal';const points=[];for(let i=0;i<=40;i++){const a=i*Math.PI/40;points.push(new THREE.Vector3(x<70?-.17:.17,2.05+Math.sin(a)*2.1,Math.cos(a)*2.1));}const curve=new THREE.CatmullRomCurve3(points);part(new THREE.TubeGeometry(curve,48,.025,6,false),platformAccentMaterial,0,0,0,gate);// Both edge hangers attach directly to the inner/lower arc, inside its thickness.
const entranceText=x<70?'WEST ENTRANCE':'EAST ENTRANCE',side=x<70?-1:1,entranceAsset=industrialSign(entranceText,3),signY=2.98,signTop=signY+entranceAsset.geometry.parameters.height/2,hangZ=entranceAsset.geometry.parameters.width*.40,anchorY=2.05+Math.sqrt(4-hangZ*hangZ)+.02;
const suspendedSign=new THREE.Group();suspendedSign.position.set(0,anchorY,0);suspendedSign.name='Wind-sway '+entranceText;suspendedSign.userData.hangingEntranceSign=true;suspendedSign.userData.windSway=true;gate.add(suspendedSign);box(.10,entranceAsset.geometry.parameters.height,entranceAsset.geometry.parameters.width,'#237e9e',0,signY-anchorY,0,suspendedSign);
const entranceLabel=part(entranceAsset.geometry,entranceAsset.material,side*.061,signY-anchorY,0,suspendedSign);entranceLabel.rotation.y=side*Math.PI/2;entranceLabel.name=entranceText;entranceLabel.userData.archEntranceLabel=true;gate.userData.entranceLabel=entranceText;
// Each face is readable only from its own direction of travel.
entranceLabel.material.side=THREE.FrontSide;
const exitText=x<70?'WEST EXIT':'EAST EXIT',exitAsset=industrialSign(exitText,3);
exitAsset.material.side=THREE.FrontSide;
const exitLabel=part(exitAsset.geometry,exitAsset.material,-side*.061,signY-anchorY,0,suspendedSign);
exitLabel.rotation.y=-side*Math.PI/2;exitLabel.name=exitText;exitLabel.userData.archExitLabel=true;gate.userData.exitLabel=exitText;

for(const z of[-hangZ,hangZ]){const anchor=new THREE.Group();anchor.name='Inner arch sign attachment';anchor.userData.signSuspension=true;anchor.userData.anchor=[0,anchorY,z];gate.add(anchor);const upperRing=part(new THREE.TorusGeometry(.046,.011,6,16),material('#7ba6b9'),0,anchorY-.015,z,anchor);upperRing.rotation.y=Math.PI/2;beam([0,signTop+.035-anchorY,z],[0,-.035,z],.017,'#6f99ac',suspendedSign);const lowerRing=part(new THREE.TorusGeometry(.046,.011,6,16),material('#7ba6b9'),0,signTop+.025-anchorY,z,suspendedSign);lowerRing.rotation.y=Math.PI/2;}
stationEntranceSigns.push({pivot:suspendedSign,anchorY,hangZ,phase:stationEntranceSigns.length*1.1});
gate.userData.entryExit=true;gate.userData.arched=true;stationAccessGates.push(gate);for(let i=0;i<4;i++){const height=.14*(i+1),stepX=x+(x<70?1:-1)*((i+.5)*.2);box(.2,height,3.7,'#e7f2f8',stepX,height/2,-2.5,rail);}}
// The horizontal hinge through both anchor points keeps the hangers attached while swaying.
function updateStationEntranceSigns(now){const t=now*.001;for(const sign of stationEntranceSigns){const angle=.023*Math.sin(t*.52+sign.phase)+.008*Math.sin(t*.29+sign.phase*.7);sign.pivot.rotation.z=angle;sign.pivot.userData.windAngle=angle;}}updateStationEntranceSigns(0);
// Rear passenger arches meet the covered platform concourse with a clear access ramp.
const stationAccessRamps=[];for(const x of stationPlatformEntrances){const vertices=[x-1.05,.575,23.8,x+1.05,.575,23.8,x+1.05,.78,25.75,x-1.05,.78,25.75],geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex([0,2,1,0,3,2]);geometry.computeVertexNormals();const ramp=part(geometry,new THREE.MeshStandardMaterial({color:'#edf8fc',roughness:.85,side:THREE.DoubleSide}),0,0,0,rail);ramp.name='Clear aligned platform access';stationAccessRamps.push(ramp);}
// A roofed link from the back concourse reaches both platforms.
box(18,.25,3.1,'#edf8fc',78.5,.45,26.4,rail);const stationRearCanopy=box(18,.16,3.1,'#d6eff8',78.5,4.02,26.4,rail);stationRearCanopy.name='Raised canopy clear above all three arches';for(const x of[70,75.5,81.5,87])stationCanopyPosts.push(box(.13,3.365,.13,'#f7fdff',x,2.2575,26.4,rail));
// Hydrogen freight consist: one locomotive followed by exactly five insulated tank wagons.
const stationTrain=new THREE.Group();stationTrain.position.set(75.5,.21,-7);rail.add(stationTrain);
function freightWheels(z){for(const dx of[-1.02,1.02])for(const dz of[-2.05,2.05]){const wheel=cyl(.28,.14,'#506b79',dx,.36,z+dz,stationTrain);wheel.rotation.z=Math.PI/2;const hub=cyl(.13,.15,'#bdd4e1',dx,.36,z+dz,stationTrain);hub.rotation.z=Math.PI/2;}}
const engineCabWindowMaterial=new THREE.MeshStandardMaterial({color:'#344f60',roughness:.38,emissive:'#ffda8a',emissiveIntensity:.04,toneMapped:false});engineCabWindowMaterial.userData.engineCabWindow=true;
const locomotiveStart=stationTrain.children.length,engineZ=24;
function engineSection(profile,width,finish){
  const shape=new THREE.Shape();
  profile.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();
  const geom=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2});
  geom.rotateY(-Math.PI/2);geom.translate(width/2,0,engineZ);
  return part(geom,finish,0,0,0,stationTrain);
}
box(1.98,.23,5.98,'#596f7a',0,.51,engineZ,stationTrain);
engineSection([[-2.88,.64],[-2.88,1.62],[-2.60,1.92],[.72,1.92],[.72,.64]],1.36,'#459ab2');
engineSection([[.56,.64],[.56,2.35],[.78,2.53],[1.72,2.53],[2.07,2.13],[2.10,.64]],1.80,'#e6f1f0');
engineSection([[2.06,.64],[2.06,1.70],[2.75,1.70],[2.86,1.59],[2.86,.64]],1.43,'#50a2b5');
const windscreen=box(1.58,.44,.045,'#43545b',0,2.32,engineZ+1.985,stationTrain);
windscreen.rotation.x=-.71;
for(const side of[-1,1]){
  box(.036,.48,.96,engineCabWindowMaterial,side*.943,2.13,engineZ+1.23,stationTrain);
  for(const height of [.93,1.18]){
    box(.025,.063,.75,'#e3f3ef',side*.753,height,engineZ+2.48,stationTrain);
    const stripe=box(.73,.063,.026,'#e3f3ef',side*.357,height-.055,engineZ+2.904,stationTrain);
    stripe.rotation.z=side*.15;
  }
  box(.70,.34,.032,engineCabWindowMaterial,side*.38,2.336,engineZ+2.014,stationTrain).rotation.x=-.71;
  for(let j=0;j<9;j++)box(.035,.50,.09,'#345d6a',side*.72,1.51,engineZ-2.41+j*.24,stationTrain);
  for(const z of[-2.67,-1.15,.40])cyl(.023,.52,'#d3e3e6',side*.91,.94,engineZ+z,stationTrain);
  beam([side*.91,1.2,engineZ-2.67],[side*.91,1.2,engineZ+.4],.026,'#c3d4dc',stationTrain);
  box(.22,.15,.04,'#fff1bc',side*.51,1.13,engineZ+2.91,stationTrain);
}
for(const z of[-2.17,-1.36,-.55,.26]){cyl(.34,.09,'#7f9ba7',0,2,engineZ+z,stationTrain);cyl(.27,.035,'#466875',0,2.06,engineZ+z,stationTrain);}
box(1.6,.17,.30,'#9db7c1',0,.73,engineZ+2.98,stationTrain);freightWheels(engineZ);
const frontLocomotive=new THREE.Group();frontLocomotive.userData.isLocomotive=true;for(const child of stationTrain.children.slice(locomotiveStart))frontLocomotive.add(child);stationTrain.add(frontLocomotive);
const rearLocomotive=frontLocomotive.clone(true);rearLocomotive.rotation.y=Math.PI;rearLocomotive.position.z=6;stationTrain.add(rearLocomotive);box(.18,.12,1.6,'#5f7f90',0,.55,-14.3,stationTrain);stationTrain.userData.locomotiveCount=2;
const hydrogenRailTanks=[];
for(let i=0;i<5;i++){const z=17-i*7;box(1.9,.2,5.8,'#7899a8',0,.5,z,stationTrain);const tank=cyl(.78,4.6,'#f4fbff',0,1.42,z,stationTrain);tank.rotation.x=Math.PI/2;for(const dz of[-2.3,2.3]){const end=part(new THREE.SphereGeometry(.78,20,12),'#f4fbff',0,1.42,z+dz,stationTrain);end.scale.z=.28;}for(const dz of[-1.8,1.8]){const band=cyl(.795,.12,'#88c9dd',0,1.42,z+dz,stationTrain);band.rotation.x=Math.PI/2;tankLightRing(stationTrain,.805,1.42,z+dz);}cyl(.16,.2,'#8ebacb',0,2.26,z,stationTrain);cyl(.34,.085,'#9db9c6',0,2.39,z,stationTrain);
cyl(.045,.13,'#527987',0,2.49,z,stationTrain);
const handwheel=part(new THREE.TorusGeometry(.24,.03,8,32),'#368395',0,2.56,z,stationTrain);
handwheel.name='Tanker hatch handwheel';handwheel.rotation.x=Math.PI/2;
for(let k=0;k<3;k++){const angle=k*Math.PI/3,dx=.23*Math.cos(angle),dz=.23*Math.sin(angle);beam([-dx,2.56,z-dz],[dx,2.56,z+dz],.021,'#368395',stationTrain);}
for(const side of[-1,1]){const label=part(tankerMarking.geometry,tankerMarking.material,side*.8,1.44,z,stationTrain);label.rotation.y=side*Math.PI/2;}
box(.18,.12,1.2,'#5f7f90',0,.55,z+3.2,stationTrain);freightWheels(z);hydrogenRailTanks.push(tank);}
// Repeating terminal service: arrive Southbound, dwell, reverse Northbound, then wait off scene.
renderer.localClippingEnabled=true;const northTrainBoundary=new THREE.Plane(new THREE.Vector3(0,0,1),-northDistrictEdge);const trainMaterials=new Map();stationTrain.traverse(object=>{if(!object.isMesh)return;const base=object.material;if(!trainMaterials.has(base.uuid)){const material=base.clone();material.clippingPlanes=[northTrainBoundary];material.clipShadows=true;trainMaterials.set(base.uuid,material);}object.material=trainMaterials.get(base.uuid);});
// Two shared-geometry freight trains alternate visits on separate tracks.
stationTrain.userData.tankerCount=5;const secondStationTrain=stationTrain.clone(true);secondStationTrain.position.set(81.5,.21,-115);secondStationTrain.visible=false;rail.add(secondStationTrain);const freightTrains=[stationTrain,secondStationTrain];
let trainLoopTime=0;const trainService={arrivalSeconds:22,dwellSeconds:7,departureSeconds:22,awaySeconds:7};
function updateTrain(dt){const {arrivalSeconds:a,dwellSeconds:d,departureSeconds:r,awaySeconds:w}=trainService,period=a+d+r+w,offset=a+d;trainLoopTime=(trainLoopTime+dt)%period;for(let i=0;i<freightTrains.length;i++){const train=freightTrains[i],local=(trainLoopTime+i*offset)%period;let z=-82,phase='away';if(local<a){const t=local/a;z=THREE.MathUtils.lerp(-82,-7,1-(1-t)**3);phase='arriving';}else if(local<a+d){z=-7;phase='stopped';}else if(local<a+d+r){const t=(local-a-d)/r;z=THREE.MathUtils.lerp(-7,-82,t*t);phase='departing';}train.position.z=z;train.visible=phase!=='away';train.userData.phase=phase;}}// Secondary East entrance and approach remain available beside the terminal wing.
// The east side opening uses the compound-wall posts; no recessed duplicate portal.
// East side entry remains genuinely open through the terminal wall.

const stationSign=industrialSign('RAILWAY TERMINAL',12.8,{maxHeight:1.23});part(stationSign.geometry,stationSign.material,78.5,4.7,43.2,stationArchitecture);
// Rooftop viewing-terrace guardrails, returning neatly into the clock tower on the front edge.
function stationRoofRail(a,b){beam([a[0],7.2,a[1]],[b[0],7.2,b[1]],.045,'#a8cbdc',stationArchitecture);beam([a[0],6.72,a[1]],[b[0],6.72,b[1]],.026,'#c3dfe9',stationArchitecture);const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.35);for(let i=0;i<=count;i++){const t=i/count,x=THREE.MathUtils.lerp(a[0],b[0],t),z=THREE.MathUtils.lerp(a[1],b[1],t);box(.075,1.03,.075,'#bbd8e5',x,6.685,z,stationArchitecture);}}
stationRoofRail([71.58,35.83],[85.42,35.83]);stationRoofRail([71.58,35.9],[71.58,43.17]);stationRoofRail([85.42,35.9],[85.42,43.17]);stationRoofRail([71.65,43.17],[76.45,43.17]);stationRoofRail([80.55,43.17],[85.35,43.17]);
// Broad main staircase rises from the South plaza to the terminal concourse.
box(23,.6,10.5,'#e8f4f9',78.5,.48,38,stationArchitecture);
// One contiguous entrance staircase: no overlapping treads or extra intermediate strips.
const stationStairVertices=[],stationStairIndices=[];function stationStairQuad(a,b,c,d){const n=stationStairVertices.length/3;stationStairVertices.push(...a,...b,...c,...d);stationStairIndices.push(n,n+1,n+2,n,n+2,n+3);}for(let i=0;i<6;i++){const front=45.56-i*(2.06/6),back=45.56-(i+1)*(2.06/6),top=.28+i*.1,bottom=.18+i*.1,left=72.2,right=84.8;stationStairQuad([left,top,front],[right,top,front],[right,top,back],[left,top,back]);stationStairQuad([left,bottom,front],[right,bottom,front],[right,top,front],[left,top,front]);stationStairQuad([left,.18,front],[left,top,front],[left,top,back],[left,.18,back]);stationStairQuad([right,.18,back],[right,top,back],[right,top,front],[right,.18,front]);}const stationStairGeometry=new THREE.BufferGeometry();stationStairGeometry.setAttribute('position',new THREE.Float32BufferAttribute(stationStairVertices,3));stationStairGeometry.setIndex(stationStairIndices);stationStairGeometry.computeVertexNormals();part(stationStairGeometry,new THREE.MeshStandardMaterial({color:'#f2f9fc',roughness:.85,side:THREE.DoubleSide}),0,0,0,stationArchitecture);
for(const x of[72.2,84.8]){beam([x,1.15,45.56],[x,1.65,43.5],.04,'#b6d4e3',stationArchitecture);beam([x,1.65,43.5],[x,1.65,42.8],.04,'#b6d4e3',stationArchitecture);for(let i=0;i<4;i++){const z=45.56-i*(2.06/3),top=1.15+i*.5/3,base=.18+Math.min(6,Math.floor(i*2)+1)*.1;beam([x,base,z],[x,top,z],.025,'#b6d4e3',stationArchitecture);}for(const z of[41,42.8]){cyl(.15,3.2,'#f8fdff',x,1.95,z,stationArchitecture);box(.42,.18,.42,'#d1e6f0',x,.42,z,stationArchitecture);box(.4,.1,.4,'#e8f5fb',x,3.6,z,stationArchitecture);}}
// West-side door and steps connect to the original compound-wall entrance.
const stationWestSideDoor=new THREE.Group();stationWestSideDoor.position.set(66.95,2.25,38);stationArchitecture.add(stationWestSideDoor);stationWestSideDoor.name='Station west building side door';stationWestSideDoor.userData.open=true;
const stationSideDoorLeaves=[],stationSideWindows=[],stationSideCanopies=[];
for(const [x,side]of[[67.1,-1],[89.9,1]]){const face=x+side*.15;for(const offset of[-.55,.55]){const leaf=box(.045,2.84,1.02,stationOpaqueGlass,face,2.29,38+offset,stationArchitecture);leaf.name=side<0?'West entrance glass door leaf':'East entrance glass door leaf';stationSideDoorLeaves.push(leaf);box(.065,.48,.025,'#e9f5fb',face+side*.045,1.9,38+Math.sign(offset)*.11,stationArchitecture);}for(const offset of[-1.115,0,1.115])box(.1,3.02,.065,'#c1dbe7',face,2.29,38+offset,stationArchitecture);for(const y of[.78,3.8])box(.1,.08,2.3,'#c1dbe7',face,y,38,stationArchitecture);for(const z of[34.5,35.75,40.25,41.5]){const pane=box(.025,2.7,.82,stationOpaqueGlass,face,2.6,z,stationArchitecture);pane.name='Matching station side window';stationSideWindows.push(pane);}}

for(let i=0;i<4;i++){const h=.15*(i+1);box(.25,h,2.6,'#f2f9fc',65.9+i*.25,.18+h/2,38,stationArchitecture);}const westDoorCanopy=box(1.2,.15,3,'#d8edf6',66.3,4.1,38,stationArchitecture);westDoorCanopy.name='Raised west entrance canopy';stationSideCanopies.push(westDoorCanopy);
// The larger South forecourt provides a one-way entry, drop-off curb and exit.
// Straight open side approaches share the building door centreline z=31.
const stationSideEntranceZ=31,stationSideApproaches=[];
function stationSideWalk(points,name){const vertices=[],indices=[],half=1.5;for(let i=0;i<points.length;i++){const [x,y]=points[i];vertices.push(x,y,stationSideEntranceZ-half,x,y,stationSideEntranceZ+half);if(i<points.length-1){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const walk=part(g,new THREE.MeshStandardMaterial({color:'#c7dfe9',roughness:.85,side:THREE.DoubleSide}),0,0,0,rail);walk.name=name;stationSideApproaches.push(walk);return walk;}
stationSideWalk([[60.05,-.03],[stationWallLines.west,.18],[65.775,.18]],'Straight west entrance aligned with building door');
stationSideWalk([[91.125,.18],[stationWallLines.east,.18],[100.25,-.03]],'Straight east entrance aligned with building door');
for(let i=0;i<4;i++){const h=.15*(i+1);box(.25,h,2.6,'#f2f9fc',91-i*.25,.18+h/2,stationSideEntranceZ,rail);}const eastDoorCanopy=box(1.2,.15,3,'#d8edf6',90.7,4.1,stationSideEntranceZ,rail);eastDoorCanopy.name='Raised east entrance canopy';stationSideCanopies.push(eastDoorCanopy);

// Straight drop-off lane with square entry and exit connections; no curved asphalt edges.
const stationDropoffPoints=[[69.5,45.8],[69.5,40.6],[89,40.6],[89,45.8]],stationDropoff=new THREE.CurvePath();for(let i=1;i<stationDropoffPoints.length;i++){const a=stationDropoffPoints[i-1],b=stationDropoffPoints[i];stationDropoff.add(new THREE.LineCurve3(new THREE.Vector3(a[0],.205,a[1]),new THREE.Vector3(b[0],.205,b[1])));}stationDropoff.updateArcLengths();
const dropOutline=new THREE.Shape();[[68.1,45.8],[70.9,45.8],[70.9,42],[87.6,42],[87.6,45.8],[90.4,45.8],[90.4,39.2],[68.1,39.2]].forEach(([x,z],i)=>i?dropOutline.lineTo(x,-z):dropOutline.moveTo(x,-z));dropOutline.closePath();const dropGeometry=new THREE.ShapeGeometry(dropOutline);dropGeometry.rotateX(-Math.PI/2);const stationDropoffSurface=part(dropGeometry,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.9,side:THREE.DoubleSide}),0,.205,0,rail);stationDropoffSurface.name='Straight station drop-off road';

box(12,.12,.18,'#f6fcff',78.5,.24,38.98,rail);
box(2.8,.035,7.5,'#d5e8f1',78.5,.18,42.05,rail);
// Seating pockets beside the main staircase, clear of the stair and drop-off lanes.
const stationSideBenches=[];for(const x of[69.5,87.8]){const bench=new THREE.Group();bench.position.set(x,.18,37.2);rail.add(bench);box(2.2,.12,.7,'#dcecf4',0,.5,0,bench);box(2.2,.65,.12,'#c5e0ec',0,.85,-.3,bench);for(const dx of[-.8,.8]){box(.12,.45,.5,'#9fbfce',dx,.225,0,bench);beam([dx,.56,-.25],[dx,.82,-.25],.04,'#9fbfce',bench);beam([dx,.56,.25],[dx,.82,.25],.04,'#9fbfce',bench);beam([dx,.82,-.25],[dx,.82,.25],.055,'#9fbfce',bench);for(const end of[-.25,.25])part(new THREE.SphereGeometry(.055,12,8),'#9fbfce',dx,.82,end,bench);}stationSideBenches.push(bench);}
// The former station tree planters are omitted; planting belongs to the fresh road verges.
// Outer closure for the rail district, with a secondary East gateway.
const railBoundary=new THREE.Group();rail.add(railBoundary);
for(const [lo,hi] of[[northDistrictEdge,-4.75],[-.25,28.5],[33.5,45.4]]){box(.22,1.65,hi-lo,'#eef7fa',stationWallLines.east,.72,(lo+hi)/2,railBoundary);box(.28,.12,hi-lo,'#c4dfe9',stationWallLines.east,1.605,(lo+hi)/2,railBoundary);}
for(const [lo,hi] of[[stationWallLines.west,67.7],[71.3,76.5],[80.5,87.2],[90.8,stationWallLines.east]]){box(hi-lo,1.65,.22,'#eef7fa',(lo+hi)/2,.72,45.4,railBoundary);box(hi-lo,.12,.28,'#c4dfe9',(lo+hi)/2,1.605,45.4,railBoundary);}for(const x of[67.7,71.3,76.5,80.5,87.2,90.8])box(.5,2,.5,'#f8fdff',x,.9,45.4,railBoundary);for(let z=northDistrictEdge+.25;z<=45;z+=5){if(z>-5&&z<0||z>27&&z<35)continue;box(.4,1.9,.4,'#f7fcff',stationWallLines.east,.84,z,railBoundary);}for(const z of[28.5,33.5])box(.5,2,.5,'#f8fdff',stationWallLines.east,.9,z,railBoundary);
// A tree-lined road runs beyond the new East compound wall.
box(3.4,.08,49-northDistrictEdge,'#46545e',104.5,-.07,(49+northDistrictEdge)/2);for(let z=northDistrictEdge+.6;z<48;z+=2.1)if(Math.abs(z-47.5)>3)box(.07,.02,.85,'#ffffff',104.5,-.005,z);
for(const x of[102.4,106.6])for(const [lo,hi] of(x<104.5?[[northDistrictEdge,28.5],[33.5,45.4]]:[[northDistrictEdge,-39],[-31,-9],[-1,21],[29,45.4]])){box(.2,.18,hi-lo,'#ffffff',x,.01,(lo+hi)/2);box(1.7,.04,hi-lo,'#b4e884',x+(x<104.5?-.95:.95),-.02,(lo+hi)/2);}
for(let z=-52;z<=43;z+=4.6){if(z>33&&z<43)continue;tree(101.75,z,.78);if([-35,-5,25].every(gate=>Math.abs(z-gate)>4))tree(107.25,z,.8);}
const outerEastRoute=new THREE.CurvePath();outerEastRoute.add(new THREE.LineCurve3(new THREE.Vector3(103.7,0,-53),new THREE.Vector3(103.7,0,46)));const outerSouthTurn=[];for(let i=0;i<=24;i++){const a=Math.PI-i/24*Math.PI;outerSouthTurn.push(new THREE.Vector3(104.5+.8*Math.cos(a),0,46+.8*Math.sin(a)));}outerEastRoute.add(new THREE.CatmullRomCurve3(outerSouthTurn));outerEastRoute.add(new THREE.LineCurve3(new THREE.Vector3(105.3,0,46),new THREE.Vector3(105.3,0,-53)));const outerNorthTurn=[];for(let i=0;i<=24;i++){const a=-i/24*Math.PI;outerNorthTurn.push(new THREE.Vector3(104.5+.8*Math.cos(a),0,-53+.8*Math.sin(a)));}outerEastRoute.add(new THREE.CatmullRomCurve3(outerNorthTurn));
cars.forEach((c,i)=>{c.route=i<2?carRoute:i===2?verticalCarRoute:outerEastRoute;c.distance=c.route.getLength()*[.12,.65,.2,.15,.67][i];});

// South road ties into the North-South road and serves the main station entrance.
const coastalRoadSegments=[];for(const [lo,hi]of[[-42,-34],[-9,164]]){const road=box(hi-lo,.08,3.4,'#46545e',(lo+hi)/2,-.07,47.5);road.name='Coastal road outside raised bridge';coastalRoadSegments.push(road);}for(let x=-41;x<163;x+=2.1)if(Math.abs(x-61)>3&&Math.abs(x-104.5)>3){const marking=box(.85,.02,.07,'#ffffff',x,southBridgeSurface(x)+.025,47.5);marking.rotation.z=Math.atan(southBridgeSlope(x));}
for(const z of[45.4,49.6])for(const [lo,hi] of(z<47.5?[[-42,-34],[-9,58.9],[63.1,70.25],[73.85,79.05],[83.05,89.75],[93.35,102.4],[106.6,164]]:[[-42,-34],[-9,58.9],[63.1,67.7],[71.3,76.5],[80.5,87.2],[90.8,102.4],[106.6,164]])){let ranges=[[lo,hi]];const openings=z<47.5?[[7.2,10.8],[21.2,24.8],[40.2,43.8]]:[[47.9,55.1],[111.9,119.1]];for(const [cutLo,cutHi]of openings)ranges=ranges.flatMap(([a,b])=>b<=cutLo||a>=cutHi?[[a,b]]:[[a,Math.min(b,cutLo)],[Math.max(a,cutHi),b]].filter(([x,y])=>y>x));for(const [a,b]of ranges)box(b-a,.18,.22,'#f8fdff',(a+b)/2,.01,z);}
box(2.8,.06,2,'#c7dfe9',78.5,.02,44.8,rail);
// Continuous coastal planting reaches the riverbanks; only water and access lanes interrupt it.
const coastalPlanting=[];
function plantedStrip(lo,hi,z){if(z===44.8){for(const [a,b]of[[7.2,10.8],[21.2,24.8]])if(lo<b&&hi>a){if(lo<a)plantedStrip(lo,a,z);if(hi>b)plantedStrip(b,hi,z);return;}}const strip=box(hi-lo,.04,1.8,'#b4e884',(lo+hi)/2,-.02,z+(z<47.5?-.45:.45));coastalPlanting.push(strip);for(let x=lo+1.4;x<hi-1;x+=4.5){if(Math.abs(x-58)<2||Math.abs(x-63.8)<2||Math.abs(x-101.75)<2||Math.abs(x-107.25)<2)continue;tree(x,z,.7);}}
for(const [lo,hi] of[[-42,-24.4],[-20,40.2],[43.8,58.9],[63.1,67.7],[71.3,76.5],[80.5,87.2],[90.8,102.4],[106.6,164]])plantedStrip(lo,hi,44.8);
for(const [lo,hi] of[[-42,-22.8],[-18.4,34.9],[42.1,58.9],[63.1,102.4],[106.6,164]]){if(lo>=29.5&&hi<=127.5)continue;const end=Math.min(hi,29.5);if(end>lo)plantedStrip(lo,end,50.2);if(hi>127.5)plantedStrip(Math.max(lo,127.5),hi,50.2);}
// The river passes visibly under the South coastal bridge before joining the sea.
function southBridgeSurface(x){if(x<=-34||x>=-9)return -.03;return -.03+2*Math.sin(Math.PI*(x+34)/25)**2;}
function southBridgeSlope(x){return x<=-34||x>=-9?0:2*Math.PI/25*Math.sin(2*Math.PI*(x+34)/25);}
const southBridgeVertices=[],southBridgeIndices=[];function coastalDeckQuad(a,b,c,d){const n=southBridgeVertices.length/3;southBridgeVertices.push(...a,...b,...c,...d);southBridgeIndices.push(n,n+1,n+2,n,n+2,n+3);}
for(let i=0;i<100;i++){const x=-34+i*.25,next=x+.25,y=southBridgeSurface(x),yn=southBridgeSurface(next);coastalDeckQuad([x,y,45.8],[x,y,49.2],[next,yn,49.2],[next,yn,45.8]);coastalDeckQuad([x,y-.24,45.8],[next,yn-.24,45.8],[next,yn-.24,49.2],[x,y-.24,49.2]);coastalDeckQuad([x,y,45.8],[next,yn,45.8],[next,yn-.24,45.8],[x,y-.24,45.8]);coastalDeckQuad([x,y,49.2],[x,y-.24,49.2],[next,yn-.24,49.2],[next,yn,49.2]);}
coastalDeckQuad([-34,-.03,45.8],[-34,-.27,45.8],[-34,-.27,49.2],[-34,-.03,49.2]);coastalDeckQuad([-9,-.03,45.8],[-9,-.03,49.2],[-9,-.27,49.2],[-9,-.27,45.8]);
const southBridgeGeometry=new THREE.BufferGeometry();southBridgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(southBridgeVertices,3));southBridgeGeometry.setIndex(southBridgeIndices);southBridgeGeometry.computeVertexNormals();const coastalBridgeDeck=part(southBridgeGeometry,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.8,side:THREE.FrontSide}),0,0,0);coastalBridgeDeck.name='Coastal bridge solid deck';coastalBridgeDeck.castShadow=true;coastalBridgeDeck.receiveShadow=true;
for(const z of[45.65,49.35]){for(let i=0;i<40;i++){const x=-34+i*.625,x2=x+.625;beam([x,southBridgeSurface(x)+.78,z],[x2,southBridgeSurface(x2)+.78,z],.045,'#edf8fc');}for(let x=-33;x<-9;x+=1.7)box(.075,.7,.075,'#d6e9f2',x,southBridgeSurface(x)+.42,z);}
for(const x of[-30,-27,-15,-12]){
  const underside=Math.min(southBridgeSurface(x-.4),southBridgeSurface(x+.4))-.24;
  const capBottom=underside-.16,base=-.45;
  for(const z of[46.2,48.8])box(.55,capBottom-base,.55,'#bed5df',x,(base+capBottom)/2,z);
  box(.8,.16,3.2,'#dbeaf1',x,underside-.08,47.5);
}
// Sand and sea appear beyond the southern coastal road.
const coastWidth=floor.geometry.parameters.width,coastCenterX=floor.position.x;const coastalSand=box(coastWidth,.18,13,'#eadab7',coastCenterX,-.12,57.5);coastalSand.name='Full-width coastal sand';const seaMaterial=waterMaterial.clone();seaMaterial.side=THREE.FrontSide;seaMaterial.forceSinglePass=true;const sea=part(new THREE.PlaneGeometry(coastWidth,42.24),seaMaterial,coastCenterX,.08,85.12);sea.rotation.x=-Math.PI/2;sea.castShadow=false;sea.renderOrder=-10;
// Three small working fishing boats gather offshore from the river mouth.
const marineCabWindowMaterial=new THREE.MeshStandardMaterial({color:'#487b93',roughness:.35,emissive:'#ffe3a6',emissiveIntensity:.02});const fishingBoats=[];groups.fishing=new THREE.Group();scene.add(groups.fishing);
for(const [i,x,z,heading]of[[0,-18,68,.3],[1,-9,72,-.8],[2,-27,74,.9]]){const boat=new THREE.Group();boat.position.set(x,0,z);boat.rotation.y=heading;groups.fishing.add(boat);const shape=new THREE.Shape();shape.moveTo(-1.65,-.65);shape.lineTo(1.1,-.65);shape.quadraticCurveTo(2,0,1.1,.65);shape.lineTo(-1.65,.65);shape.quadraticCurveTo(-1.95,0,-1.65,-.65);const hull=part(new THREE.ExtrudeGeometry(shape,{depth:.4,bevelEnabled:true,bevelSize:.06,bevelThickness:.045,bevelSegments:1,steps:1}),i===1?'#65a8b6':'#5795ad',0,0,0,boat);hull.rotation.x=-Math.PI/2;box(2.8,.08,1.1,'#eaf6f7',-.15,.45,0,boat);box(.9,.8,.85,'#f3fbff',-.85,.89,0,boat);box(1.04,.08,.98,'#88c3d1',-.85,1.33,0,boat);box(.035,.32,.57,marineCabWindowMaterial,-.38,1.02,0,boat);box(.45,.28,.4,'#c3d7c1',.7,.64,-.2,boat);const net=part(new THREE.TorusGeometry(.3,.055,5,12),'#a4b9ad',.45,.56,.18,boat);net.rotation.x=Math.PI/2;
fishingBoats.push({group:boat,x,z,heading,phase:i*2.1});}
function updateFishingBoats(now){const t=now*.001;for(const boat of fishingBoats){const a=t*.035+boat.phase;boat.group.position.set(boat.x+.65*(Math.cos(a)-Math.cos(boat.phase)),Math.sin(t*.75+boat.phase)*.055,boat.z+.45*(Math.sin(a)-Math.sin(boat.phase)));boat.group.rotation.set(Math.sin(t*.6+boat.phase)*.03,boat.heading+t*.035+Math.sin(t*.11+boat.phase)*.04,Math.sin(t*.65+boat.phase)*.02);}}

const shoreWaves=[]; // Decorative shoreline strokes removed.
function updateSea(now){updateFishingBoats(now);if(seaMaterial.bumpMap)seaMaterial.bumpMap.offset.set(now*.000003,now*.0000015);}
for(const [x,z] of[[73,57],[85,60],[102,56],[-10,59],[27,62]]){const rock=part(new THREE.IcosahedronGeometry(.55,0),'#c6c6b1',x,.1,z);rock.scale.set(1.5,.6,1);}
// Smooth every active driving circuit once; keep each vehicle at its existing relative position.
const drivingRouteCache=new Map();function smoothCachedRoute(route){if(route.userData?.stationFlow)return route;if(!drivingRouteCache.has(route))drivingRouteCache.set(route,smoothDrivingRoute(route));return drivingRouteCache.get(route);}
for(const vehicle of cars){const fraction=vehicle.distance/vehicle.route.getLength();vehicle.route=smoothCachedRoute(vehicle.route);vehicle.distance=vehicle.route.getLength()*fraction;}
for(const visit of refuellingVisits){const fraction=visit.distance/visit.length;visit.route=smoothCachedRoute(visit.route);visit.length=visit.route.getLength();visit.distance=visit.length*fraction;}
// East industrial avenue: three aligned sites, each facing West onto the road.
function industrialSign(text,maxWidth=8,{maxHeight=maxWidth*.12,background='#237e9e',ink='#ffffff'}={}){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const lines=text.split('\n').map((value,i)=>{
    const font='700 '+(i===0?96:64)+'px Arial, sans-serif';
    ctx.font=font;
    const metrics=ctx.measureText(value);
    return {value,font,left:metrics.actualBoundingBoxLeft,right:metrics.actualBoundingBoxRight,
      ascent:metrics.actualBoundingBoxAscent,descent:metrics.actualBoundingBoxDescent};
  });
  const gap=16,inkWidth=Math.max(...lines.map(l=>l.left+l.right));
  const inkHeight=lines.reduce((h,l)=>h+l.ascent+l.descent,0)+gap*(lines.length-1);
  // Retain the original lettering scale while increasing vertical breathing room.
  canvas.width=Math.ceil(inkWidth*1.2);canvas.height=Math.ceil(inkHeight*1.65);
  if(background){
    const w=canvas.width,h=canvas.height,c=Math.min(w,h)*.085;
    ctx.fillStyle=background;ctx.beginPath();ctx.moveTo(c,0);
    for(const [x,y] of [[w-c,0],[w,c],[w,h-c],[w-c,h],[c,h],[0,h-c],[0,c]])ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  }
  ctx.fillStyle=ink;
  let top=(canvas.height-inkHeight)/2;
  for(const l of lines){
    ctx.font=l.font;
    ctx.fillText(l.value,(canvas.width-l.left-l.right)/2+l.left,top+l.ascent);
    top+=l.ascent+l.descent+gap;
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=renderer.capabilities.getMaxAnisotropy();
  map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;
  const scale=Math.min(maxWidth*.85/canvas.width,maxHeight/Math.ceil(inkHeight*1.2));
  const geometry=new THREE.PlaneGeometry(canvas.width*scale,canvas.height*scale);
  const material=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false,
    alphaTest:background?.4:0,transparent:!background,depthWrite:!!background,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  return {geometry,material};
}
function westSign(parent,text,x,y,z,width=8){const sign=industrialSign(text,width),panel=part(sign.geometry,sign.material,x,y,z,parent);panel.rotation.y=-Math.PI/2;return panel;}
// Match existing compounds: complete walls, capped posts, green verge and evenly spaced trees.
function factoryCompound(parent,z,west=102.85){const north=z-12.5,south=parent.userData.compoundSouth??z+12.5,depth=south-north,centre=(north+south)/2;function wall(w,d,x,pz){box(w,1.35,d,'#eff8fb',x,.8,pz,parent);const cap=box(w+.04,.1,d+.04,'#c8e2ed',x,1.525,pz,parent);if(parent===groups.welding&&pz===south){cap.name='Welding south wall cap at coastal grass';cap.userData.southCompoundCap=true;}}wall(.2,depth,156,centre);for(const pz of[north,south])wall(+(156-west).toFixed(4),.2,(156+west)/2,pz);for(const [lo,hi]of[[north,z-4],[z+4,south]]){wall(.2,hi-lo,west,(lo+hi)/2);box(1.8,.04,hi-lo,'#b4e884',104.9,-.02,(lo+hi)/2,parent);}box(1.8,.04,depth+2,'#b4e884',157,-.02,centre,parent);for(const pz of[north-1,south+1])box(52,.04,1.8,'#b4e884',131,-.02,pz,parent);for(const pz of[north,south])for(const x of[west,118.5,131,143.5,156])box(.35,1.65,.35,'#f8fdff',x,.92,pz,parent);for(let x=108.5;x<156;x+=5){tree(x,north-.65,.72);tree(x,south+.65,.72);}for(let pz=north+2.5;pz<=south-2.5;pz+=5){tree(157,pz,.7);if(Math.abs(pz-z)>5)tree(104.9,pz,.7);}}

await bootStep(73,'Building the station and industrial districts');
const chimneySources=[],factorySmoke=[];
const hollowChimneys=[];
function hollowChimney(r,height,color,x,y,z,parent){const inner=r*.77,top=y+height/2,depth=Math.min(height*.72,.85);const shell=part(new THREE.CylinderGeometry(r,r,height,24,1,true),color,x,y,z,parent);part(new THREE.CylinderGeometry(inner,inner,depth,24,1,true),new THREE.MeshStandardMaterial({color:'#365260',roughness:1,side:THREE.BackSide}),x,top-depth/2,z,parent);const lip=part(new THREE.RingGeometry(inner,r,24),new THREE.MeshStandardMaterial({color:'#b0cbd7',roughness:.9,side:THREE.DoubleSide}),x,top,z,parent);lip.rotation.x=-Math.PI/2;cyl(inner,.025,'#1d3541',x,top-depth,z,parent);hollowChimneys.push({shell,top,depth});return shell;}
function roofChimney(parent,x,z,height,roofY){hollowChimney(.5,height,'#edf7fb',x,height/2+.15,z,parent);cyl(.66,.2,'#b5d5e3',x,roofY+.18,z,parent);part(new THREE.CylinderGeometry(.53,.53,.35,24,1,true),'#96bfd1',x,height-.55,z,parent);chimneySources.push({parent,x,z,y:height+.15});}
const factoryBuildings=[];
function factoryRoofHeight(z,center,d,h){return h+.15+1.4*(1-Math.min(1,Math.abs(z-center)/(d/2)));}
const shutterCanvas=document.createElement('canvas');shutterCanvas.width=128;shutterCanvas.height=256;const shutterCtx=shutterCanvas.getContext('2d');shutterCtx.fillStyle='#91acbd';shutterCtx.fillRect(0,0,128,256);for(let y=8;y<256;y+=24){shutterCtx.fillStyle='#b5cbd7';shutterCtx.fillRect(0,y,128,2);}const shutterMaterial=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(shutterCanvas),color:'#ffffff',roughness:.7,side:THREE.FrontSide});
function westFactory(parent,z,w,d,h,title){const buildingX=116+w/2,west=102.85,south=parent===groups.welding?43.43:z+12.5,north=z-12.5,compoundDepth=south-north,compoundZ=(north+south)/2,compoundWidth=+(156-west).toFixed(4),compoundCentre=(156+west)/2;Object.assign(parent.userData,{compoundWest:west,compoundSouth:south});box(compoundWidth,.2,compoundDepth,'#f5fbfe',compoundCentre,.02,compoundZ,parent);box(compoundWidth-.6,.025,compoundDepth-.6,'#dfedf3',compoundCentre,.135,compoundZ,parent);box(w,h,d,'#f8fdff',buildingX,h/2+.15,z,parent);
// Low-pitch gable roof with solid ends and fine standing seams.
const roofShape=new THREE.Shape();roofShape.moveTo(-d/2-.2,h+.15);roofShape.lineTo(0,h+1.55);roofShape.lineTo(d/2+.2,h+.15);roofShape.closePath();const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:w+.4,bevelEnabled:false,steps:1});roofGeo.rotateY(-Math.PI/2);roofGeo.translate(116+w+.2,0,z);const roof=part(roofGeo,'#d6e8ef',0,0,0,parent);roof.userData.factoryRoof=true;factoryBuildings.push({parent,center:buildingX,z,w,d,h,roof});
for(let x=116;x<=116+w;x+=3.5){beam([x,h+.2,z-d/2-.2],[x,h+1.6,z],.025,'#eff8fb',parent);beam([x,h+1.6,z],[x,h+.2,z+d/2+.2],.025,'#eff8fb',parent);}
beam([115.8,h+1.59,z],[116+w+.2,h+1.59,z],.045,'#f0f9fc',parent);
for(const side of[-1,1]){box(w,.15,.13,'#b9d0dc',buildingX,h+.14,z+side*(d/2+.05),parent);for(let x=118;x<116+w;x+=3.5)box(.1,h,.07,'#cbdce5',x,h/2+.15,z+side*(d/2+.045),parent);const skylight=box(w*.34,.045,1.05,'#badde9',buildingX+.5,factoryRoofHeight(z+side*d*.25,z,d,h)+.065,z+side*d*.25,parent);skylight.rotation.x=side*Math.atan(1.4/(d/2+.2));}
// Three framed loading shutters face the West road.
for(const pz of[z-d*.32,z,z+d*.32]){box(.09,3.45,3.3,'#c2d5df',115.92,1.875,pz,parent);const shutter=part(new THREE.PlaneGeometry(2.95,3.1),shutterMaterial,115.8,1.7,pz,parent);shutter.rotation.y=-Math.PI/2;shutter.name='Single surface loading shutter';for(const side of[-1,1])box(.16,3.55,.13,'#eef8fb',115.8,1.9,pz+side*1.66,parent);box(.22,.16,3.5,'#eaf5fa',115.75,3.67,pz,parent);box(1.6,.25,3.5,'#c8dce6',115.15,.275,pz,parent);for(const side of[-1,1])cyl(.06,.65,'#d0ba69',114.2,.5,pz+side*1.7,parent);}
const facadeSign=westSign(parent,title,115.72,h-1.05,z,9);facadeSign.name='Uniform steel district facade sign';Object.assign(facadeSign.userData,{uniformIndustrialSign:true,width:9,height:1.5,naturalTextAspect:true});factoryCompound(parent,z,west);box(5.8,.06,6.8,'#46545e',109.1,.01,z);for(const q of[z-4,z+4])box(.4,1.6,.4,'#f7fcff',west,.85,q,parent);
// Loading apron: painted bay guides and compact palletised steel stock.
for(const side of[-1,1]){const pz=z+side*d*.32;for(const edge of[-1,1])box(5.9,.015,.045,'#d3be72',111.1,.16,pz+edge*1.7,parent);const stackZ=z+side*(d/2+.9);box(2.5,.18,1.2,'#b9a07d',110.5,.25,stackZ,parent);for(let row=0;row<3;row++)for(let col=0;col<3;col++)box(.75,.4,1.1,'#d9c5a5',109.65+col*.82,.54+row*.42,stackZ,parent);for(const x of[109.5,111.4])box(.045,1.28,1.13,'#a9b9c0',x,.96,stackZ,parent);}}
const steel=groups.steel;steel.position.x=6;westFactory(steel,-35,22,15,7.2,'STEEL WORKS');
for(const z of[-41,-35,-29]){cyl(1.2,9,'#e3edf3',146,4.7,z,steel);for(const dx of[-1.5,1.5])box(.14,9.5,.14,'#87a9b9',146+dx,4.9,z,steel);cyl(1.24,.4,cyan,146,7,z,steel);}for(const z of[-39,-31])roofChimney(steel,135,z,15,factoryRoofHeight(z,-35,15,7.2));for(let i=0;i<4;i++){box(2.4,.8,3.6,'#c2d9e5',122+i*3.5,9.15,-35,steel);cyl(.85,.13,'#789dab',122+i*3.5,9.62,-35,steel);}for(const z of[-40,-30]){bentProcessPipe([[138,4,z],[146,4,z],[146,7,z]],.2,'#73bdcf',steel);}
const warehouse=groups.warehouse;warehouse.position.x=6;warehouse.name='Steel processing';westFactory(warehouse,-5,28,20,6.2,'STEEL PROCESSING');
roofChimney(warehouse,132,-9,13,factoryRoofHeight(-9,-5,20,6.2));
for(const x of[146,151])for(const z of[-12,-6,1]){box(3.2,.15,3,'#f3faff',x,.3,z,warehouse);const coilGroup=new THREE.Group();coilGroup.name='Rolled steel sheet coil';coilGroup.position.set(x,1.53,z);coilGroup.userData.rolledSteelSheet=true;warehouse.add(coilGroup);
const coilSection=new THREE.Shape();coilSection.absarc(0,0,1.05,0,Math.PI*2,false);const bore=new THREE.Path();bore.absarc(0,0,.32,0,Math.PI*2,true);coilSection.holes.push(bore);const coilGeometry=new THREE.ExtrudeGeometry(coilSection,{depth:1.7,steps:1,bevelEnabled:false,curveSegments:48});coilGeometry.rotateY(Math.PI/2);coilGeometry.translate(-.85,0,0);const coil=part(coilGeometry,new THREE.MeshStandardMaterial({color:'#9dbbc9',metalness:.48,roughness:.48}),0,0,0,coilGroup);coil.name='Wide steel roll with hollow core';
for(const side of[-1,1]){const points=[];for(let j=0;j<=960;j++){const t=j/960,angle=t*Math.PI*2*9,r=.325+t*.716;points.push(new THREE.Vector3(side*.853,Math.cos(angle)*r,Math.sin(angle)*r));}const winding=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#63899d'}));winding.name='Spiral sheet winding';coilGroup.add(winding);}
for(const side of[-1,1]){const support=box(2,.5,.32,'#789bad',x,.625,z+side*.81,warehouse);support.name='Steel coil cradle support';}for(let j=0;j<3;j++)box(4,.22,.3,'#7fa6ba',x,.5+j*.24,z+1.7,warehouse);}
const steelVehicleWindowMaterial=new THREE.MeshStandardMaterial({toneMapped:false,color:'#293f4e',roughness:.35,emissive:'#ffe3a6',emissiveIntensity:.02});
const industrialDeliveryTrucks=[];
function steelTruck(x,z,parent){const g=new THREE.Group();g.name='Steel district delivery truck';g.userData.industrialDeliveryTruck=true;g.scale.x=.9;g.position.set(x,.1475,z);g.rotation.y=-Math.PI/2;parent.add(g);const chassis=box(1.1,.18,4.6,'#7594a3',0,.48,0,g);chassis.name='Inset non-overlapping truck chassis';chassis.userData.truckChassis=true;box(1.25,.95,1.1,'#f8fdff',0,.98,1.65,g);const windshield=part(new THREE.PlaneGeometry(.98,.4),steelVehicleWindowMaterial,0,1.16,2.28,g);windshield.name='Separated truck windshield';windshield.castShadow=false;for(const side of[-1,1]){const window=part(new THREE.PlaneGeometry(.65,.36),steelVehicleWindowMaterial,side*.695,1.16,1.65,g);window.rotation.y=side*Math.PI/2;window.name='Separated truck side window';window.castShadow=false;}box(.6,.22,.025,'#3a5363',0,.75,2.26,g);for(const side of[-1,1])box(.2,.1,.035,'#fff2c3',side*.43,.75,2.30,g);box(1.25,1.55,2.8,'#edf6fa',0,1.26,-.55,g);box(1.28,.09,2.85,'#c8dde7',0,2.07,-.55,g);for(const dx of[-.64,.64])for(const dz of[-1.55,-.2,1.55]){const wheel=cyl(.25,.14,'#4f6c7b',dx,.25,dz,g);wheel.rotation.z=Math.PI/2;}for(const side of[-1,1])box(.025,.08,2.7,'#b5cdd9',side*.70,.7,-.55,g);g.traverse(m=>{if(m.isMesh)m.receiveShadow=false;});industrialDeliveryTrucks.push(g);return g;}
steelTruck(111,-11.4,warehouse);steelTruck(111,1.4,warehouse);steelTruck(111,-39.8,steel);
// Checkpoint six: a compact oil refinery, contained by the original compound.
const welding=groups.welding;welding.name='Oil refinery';welding.position.x=6;
Object.assign(welding.userData,{industrialRole:'oilRefinery',compoundWest:102.85,compoundSouth:43.43});
const refineryGroundDepth=43.43-12.5,refineryGroundZ=(43.43+12.5)/2;
box(53.15,.2,refineryGroundDepth,'#f5fbfe',129.425,.02,refineryGroundZ,welding);box(52.55,.025,refineryGroundDepth-.6,'#dfedf3',129.425,.135,refineryGroundZ,welding);factoryCompound(welding,25,102.85);
const refineryEquipment=new THREE.Group();refineryEquipment.name='Oil refinery process equipment';welding.add(refineryEquipment);
const refineryUnits={tanks:[],columns:[],pipes:[],racks:[],loading:[],ports:[]};
const refineryPipeMaterial=new THREE.MeshStandardMaterial({color:'#68bccd',roughness:.38,metalness:.3});
function refineryPipe(points,radius=.11){
 const vectors=[];for(const point of points){const next=new THREE.Vector3(...point);if(!vectors.length){vectors.push(next);continue;}let cursor=vectors.at(-1);for(const axis of['x','z','y'])if(Math.abs(next[axis]-cursor[axis])>1e-8){cursor=cursor.clone();cursor[axis]=next[axis];vectors.push(cursor);}}
 const route=roundedPipeCentreline(vectors.map(p=>p.toArray()),Math.max(.42,radius*3));const pipe=part(smoothPipeGeometry(route,radius),refineryPipeMaterial,0,0,0,refineryEquipment);pipe.name='Refinery rounded process pipe';pipe.userData.orthogonalRoute=true;pipe.userData.routePoints=vectors.map(p=>p.toArray());refineryUnits.pipes.push(pipe);return pipe;}
function refineryRing(x,y,z,radius,height=.45){for(const rise of[.08,height]){const rim=part(new THREE.TorusGeometry(radius,.024,6,32),'#8dafbf',x,y+rise,z,refineryEquipment);rim.rotation.x=Math.PI/2;}for(let i=0;i<12;i++){const a=i*Math.PI/6;box(.035,height,.035,'#a7c6d4',x+Math.cos(a)*radius,y+height/2,z+Math.sin(a)*radius,refineryEquipment);}}
function refineryTank(x,z,radius,height){const tank=new THREE.Group();tank.name='Refinery bunded storage tank';tank.position.set(x,.16,z);refineryEquipment.add(tank);cyl(radius+.18,.14,'#d0e2ea',0,.07,0,tank);cyl(radius,height,'#f5fbfe',0,.14+height/2,0,tank);cyl(radius+.012,.25,'#8ad2de',0,.92,0,tank);const roof=part(new THREE.SphereGeometry(radius,32,12,0,Math.PI*2,0,Math.PI/2),'#f9fdff',0,height+.14,0,tank);roof.scale.y=.12;const rim=part(new THREE.TorusGeometry(radius,.035,6,32),'#abc9d5',0,height+.16,0,tank);rim.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(.045,.16,'#9bbdcd',Math.cos(a)*radius*.84,height+.32,Math.sin(a)*radius*.84,tank);}refineryRing(x,height+.34,z,radius*.96,.36);refineryUnits.tanks.push(tank);}
for(const [x,z,r,h]of[[120.3,18.6,3.15,3.6],[127.2,18.6,3.15,4.2],[141.8,34.8,1.8,3.0],[146.1,34.8,1.8,3.7],[141.8,39.1,1.8,3.6],[146.1,39.1,1.8,3.0]])refineryTank(x,z,r,h);
function refineryColumn(x,z,radius,height,platforms=[]){const column=new THREE.Group();column.name='Refinery distillation and process column';column.position.set(x,.16,z);refineryEquipment.add(column);cyl(radius+.18,.2,'#bad2df',0,.1,0,column);cyl(radius,height,'#f0f8fc',0,.2+height/2,0,column);for(const y of[height*.28,height*.58,height*.85])cyl(radius+.018,.09,'#b5d7e4',0,.2+y,0,column);const cap=part(new THREE.SphereGeometry(radius,24,12,0,Math.PI*2,0,Math.PI/2),'#f8fdff',0,height+.2,0,column);cap.scale.y=.6;for(const y of platforms){const walkway=part(new THREE.RingGeometry(radius+.02,radius+.5,32),material('#c8dde6'),x,y,z,refineryEquipment);walkway.rotation.x=-Math.PI/2;refineryRing(x,y,z,radius+.47,.6);}for(const dz of[-.19,.19])box(.045,height+.3,.045,'#93b9ca',x+radius+.36,(height+.3)/2+.16,z+dz,refineryEquipment);for(let y=.5;y<height+.25;y+=.38)box(.05,.045,.42,'#a5c6d5',x+radius+.36,y,z,refineryEquipment);const inlet=box(.42,.5,.48,'#d3e7ef',x-radius-.16,.45,z,refineryEquipment);inlet.name='Refinery column inlet manifold';refineryUnits.ports.push(inlet);box(.54,.08,.6,'#a8c8d8',x-radius-.16,.1875,z,refineryEquipment);refineryPipe([[x-radius-.16,.5,z],[x-radius-.16,height*.8,z],[x,height*.8,z]],.075);refineryUnits.columns.push(column);}
refineryColumn(128.5,27.6,1.15,8.6,[3.3,6.8]);refineryColumn(134.6,19.2,1.5,9.2,[7.5]);
for(const [x,h]of[[140.4,6.4],[143,8.0],[145.6,6.4]])refineryColumn(x,21.1,.72,h,[h*.67]);
// Open structural tower, with a service platform and braced steelwork.
const refineryRack=new THREE.Group();refineryRack.name='Refinery braced process tower';refineryEquipment.add(refineryRack);for(const x of[131.7,137.5])for(const z of[16.3,22.1]){box(.16,8.2,.16,'#8eafbf',x,4.26,z,refineryRack);for(const y of[.16,4.16]){beam([x,y,z],[x===131.7?137.5:131.7,y+4,z],.045,'#a2bdcb',refineryRack);beam([x,y,z],[x,y+4,z===16.3?22.1:16.3],.045,'#a2bdcb',refineryRack);}}box(6.3,.14,6.3,'#dcebf2',134.6,7.42,19.2,refineryRack);for(const z of[16.1,22.3]){beam([131.5,8.2,z],[137.7,8.2,z],.035,'#a2c3d3',refineryRack);for(const x of[131.5,134.6,137.7])box(.04,.7,.04,'#b4d1df',x,7.85,z,refineryRack);}refineryUnits.racks.push(refineryRack);
// Furnace, twin process stacks and horizontal heat-exchanger skids.
const refineryProcessHall=box(7.8,4.2,6,'#edf7fb',136.4,2.26,28.3,refineryEquipment);refineryProcessHall.name='Expanded refinery process building';refineryProcessHall.userData.refineryProcessHall=true;box(8.1,.2,6.3,'#bfd9e5',136.4,4.46,28.3,refineryEquipment);for(const x of[135,138]){box(.9,1.6,.06,'#8bb8cb',x,1.8,31.33,refineryEquipment);roofChimney(refineryEquipment,x,28.2,x===135?8.5:10.0,4.56);}
for(const z of[25.8,27.4]){const exchanger=cyl(.48,5.5,'#eaf5fb',143.9,1.55,z,refineryEquipment);exchanger.rotation.z=Math.PI/2;for(const x of[141.9,145.9])box(.28,.95,1.05,'#a7c4d4',x,.635,z,refineryEquipment);for(const x of[141.15,146.65]){const end=part(new THREE.SphereGeometry(.48,16,10),'#f7fcff',x,1.55,z,refineryEquipment);end.scale.x=.22;}}
for(const x of[128.6,131.4,134.2]){box(2.3,.16,2.6,'#bed5e0',x,.24,33.8,refineryEquipment);box(1.8,1.3,2.1,'#f6fbfe',x,.97,33.8,refineryEquipment);for(let i=0;i<5;i++)box(.04,1,.9,'#99c4d4',x-.6+i*.3,1.05,34.87,refineryEquipment);}
// A narrow flare stack and inspection frame use the city's existing accent colours.
const flare=new THREE.Group();flare.name='Refinery flare stack';refineryEquipment.add(flare);cyl(.3,12.6,'#c2dbe7',148.3,6.46,16.2,flare);cyl(.34,.35,'#759caf',148.3,12.79,16.2,flare);const flame=part(new THREE.ConeGeometry(.23,.75,7),new THREE.MeshStandardMaterial({color:'#f2d96b',emissive:'#eed466',emissiveIntensity:.3,roughness:1}),148.3,13.34,16.2,flare);flame.rotation.z=-.18;
// Supported access platform at the high-level crossover on the tall stack.
const refineryStackPlatform=new THREE.Group();refineryStackPlatform.name='Refinery stack service platform';refineryStackPlatform.position.set(148.3,11.4,16.2);refineryEquipment.add(refineryStackPlatform);
const stackDeckShape=new THREE.Shape();stackDeckShape.moveTo(-1.5,-1.5);stackDeckShape.lineTo(1.5,-1.5);stackDeckShape.lineTo(1.5,1.5);stackDeckShape.lineTo(-1.5,1.5);stackDeckShape.closePath();for(const [x,r]of[[0,.43],[.95,.17]]){const opening=new THREE.Path();opening.absarc(x,0,r,0,Math.PI*2,true);stackDeckShape.holes.push(opening);}const stackDeckGeometry=new THREE.ExtrudeGeometry(stackDeckShape,{depth:.12,steps:1,bevelEnabled:false});stackDeckGeometry.rotateX(-Math.PI/2);const stackDeck=part(stackDeckGeometry,'#d6e8f0',0,0,0,refineryStackPlatform);stackDeck.name='Stack crossover access deck';stackDeck.userData.stackAccessDeck=true;
for(const x of[-1.5,1.5])for(const [a,b]of(x<0?[[-1.5,-.3],[.3,1.5]]:[[-1.5,1.5]])){beam([x,.82,a],[x,.82,b],.025,'#96bacb',refineryStackPlatform);beam([x,.47,a],[x,.47,b],.022,'#b4d0dd',refineryStackPlatform);for(const z of[a,b])box(.04,.7,.04,'#a5c5d4',x,.47,z,refineryStackPlatform);}for(const z of[-1.5,1.5]){beam([-1.5,.82,z],[1.5,.82,z],.025,'#96bacb',refineryStackPlatform);beam([-1.5,.47,z],[1.5,.47,z],.022,'#b4d0dd',refineryStackPlatform);for(const x of[-1.5,0,1.5])box(.04,.7,.04,'#a5c5d4',x,.47,z,refineryStackPlatform);}for(const x of[-1.18,1.18])for(const z of[-1.18,1.18])beam([x,0,z],[0,-.9,0],.045,'#92b5c7',refineryStackPlatform);
for(const z of[16.0,16.4])box(.045,12.06,.045,'#91b4c6',146.73,6.19,z,refineryEquipment);for(let y=.35;y<11.8;y+=.34)box(.055,.045,.44,'#a6c9d8',146.73,y,16.2,refineryEquipment);
const refineryStackCrossover=refineryPipe([[148.5,3.45,23.5],[149.25,3.45,23.5],[149.25,3.45,16.2],[149.25,11.95,16.2],[148.02,11.95,16.2]],.1);refineryStackCrossover.name='Connected high-level stack crossover';refineryStackCrossover.userData.stackConnection=true;
for(const y of[3.9,5.9,7.9,9.9,11.1])beam([148.3,y,16.2],[149.25,y,16.2],.035,'#a5c4d3',refineryEquipment);const stackFlange=cyl(.19,.09,'#b4d4e1',148.75,11.95,16.2,refineryEquipment);stackFlange.rotation.z=Math.PI/2;for(let i=0;i<6;i++){const a=i*Math.PI/3;part(new THREE.SphereGeometry(.025,6,4),'#779eaf',148.8,11.95+Math.cos(a)*.145,16.2+Math.sin(a)*.145,refineryEquipment);}refineryUnits.platforms=[refineryStackPlatform];
// Overhead pipe rack and connected low-level process lines.
for(const x of[115.4,149]){const terminal=box(.7,1.1,1.25,'#d5e9f1',x,.8,23.75,refineryEquipment);terminal.name='Refinery header terminal manifold';refineryUnits.ports.push(terminal);box(.9,.12,1.45,'#abcbd9',x,.2075,23.75,refineryEquipment);}

for(const x of[115.4,124,132.5,141,149]){for(const z of[23.3,24.3])box(.1,3.2,.1,'#a9c7d6',x,1.76,z,refineryEquipment);box(.12,.1,1.3,'#bcd5e1',x,3.38,23.8,refineryEquipment);}for(const z of[23.5,24.0])refineryPipe([[115.4,1.0,z],[115.4,3.45,z],[149,3.45,z],[149,1.0,z]],.095);
refineryPipe([[120.3,.75,21.7],[120.3,.75,23.5],[128.5,.75,23.5],[128.5,2,23.5],[128.5,2,26.5]],.12);refineryPipe([[127.2,.75,21.7],[127.2,.75,23.5]],.12);
refineryPipe([[129.6,3.3,27.6],[131,3.3,27.6],[131,1.2,27.6],[131,1.2,32],[138.8,1.2,32],[138.8,1.2,39.1],[140.05,1.2,39.1]],.13);refineryPipe([[141.8,1,34.8],[139.5,1,34.8],[139.5,1,41.5],[148.2,1,41.5],[148.2,1,39.1],[146.1,1,39.1]],.1);refineryPipe([[141.8,1,39.1],[139.5,1,39.1]],.1);refineryPipe([[146.1,1,34.8],[149,1,34.8],[149,1,41.5],[147.6,1,41.5]],.1);
refineryPipe([[134.6,8.5,20.65],[138.8,8.5,20.65],[138.8,6,20.65],[138.8,6,21.1],[139.73,6,21.1]],.1);refineryPipe([[131.4,1,37.3],[131.4,1,32],[136.4,1,32],[136.4,2.6,32],[136.4,2.6,31.25]],.12);
// Control room, matching industrial sign, and a tanker loading canopy.
const refineryOperationsBuilding=box(11.6,4.2,14.2,'#f8fdff',120,2.26,34,refineryEquipment);refineryOperationsBuilding.name='Expanded refinery operations building';refineryOperationsBuilding.userData.refineryOperationsBuilding=true;const refineryControlRoof=box(12,.18,14.6,'#cee3ed',120,4.45,34,refineryEquipment);refineryControlRoof.userData.factoryRoof=true;box(.08,.15,14.2,'#8acbdc',114.15,4.25,34,refineryEquipment);for(const x of[117,120,123])for(const z of[30.5,37.5]){box(1.6,.35,1.6,'#d8e9ef',x,4.715,z,refineryEquipment);cyl(.47,.09,'#93b9cb',x,4.935,z,refineryEquipment);}
for(const z of[28.5,30.8,33.1,35.4,37.7,40])box(.035,1.5,1.15,'#9acbdc',114.18,1.7,z,refineryEquipment);const refinerySign=westSign(refineryEquipment,'OIL REFINERY',114.12,3.4,34,9);refinerySign.name='Uniform industrial oil refinery sign';Object.assign(refinerySign.userData,{uniformIndustrialSign:true,width:9,height:1.5,naturalTextAspect:true});
const loading=new THREE.Group();loading.name='Refinery tanker loading bay';refineryEquipment.add(loading);for(const x of[126.9,136.9])for(const z of[36.3,40.3])box(.14,3.1,.14,'#b0cedc',x,1.71,z,loading);box(10.7,.16,4.8,'#e9f5fa',131.9,3.34,38.3,loading);box(10.7,.18,.14,'#6bc2d2',131.9,3.27,40.67,loading);refineryUnits.loading.push(loading);
const loadingMeter=box(.6,1.65,.6,'#d2e7f0',131.4,.9975,37.3,refineryEquipment);loadingMeter.name='Refinery loading metering connection';refineryUnits.ports.push(loadingMeter);box(.8,.06,.8,'#a8c9d8',131.4,.1775,37.3,refineryEquipment);
function refineryTanker(x,z){const truck=new THREE.Group();truck.name='Refinery product tanker';truck.position.set(x,.16,z);truck.rotation.y=Math.PI/2;refineryEquipment.add(truck);box(1.1,.18,4.3,'#7e9eae',0,.45,0,truck);box(1.2,1.0,1.0,'#f7fcff',0,1.0,1.6,truck);box(.95,.4,.025,'#3b6b82',0,1.14,2.13,truck);const oilShell=new THREE.MeshPhysicalMaterial({color:'#b5c7cf',metalness:.32,roughness:.53,transmission:.035,thickness:.24,clearcoat:.75,clearcoatRoughness:.22});const tank=part(new THREE.CylinderGeometry(.56,.56,2.8,8),oilShell,0,1.2,-.55,truck);tank.rotation.x=Math.PI/2;for(const dz of[-1.95,.85]){const end=part(new THREE.SphereGeometry(.56,8,4),oilShell,0,1.2,dz,truck);end.scale.z=.2;}for(const dz of[-1.4,.3]){const band=cyl(.57,.1,'#8dcbdc',0,1.2,dz,truck);band.rotation.x=Math.PI/2;}for(const dx of[-.62,.62])for(const dz of[-1.4,0,1.5]){const wheel=cyl(.23,.13,'#496c7e',dx,.23,dz,truck);wheel.rotation.z=Math.PI/2;}return truck;}refineryTanker(131.4,38.3);
for(const x of[126.9,136.9])box(.055,.012,4.6,'#ddcc88',x,.19,38.3,welding);
// One continuous paved network: entrance, west access, south lane and loading apron.
const refineryRoadOutline=[[105.2,13.8],[113.5,13.8],[113.5,41.7],[126.4,41.7],[126.4,35.9],[137.4,35.9],[137.4,41.7],[154.8,41.7],[154.8,43.1],[105.2,43.1],[105.2,28.2],[102.95,28.2],[102.95,21.8],[105.2,21.8]],refineryRoadShape=new THREE.Shape();refineryRoadOutline.forEach(([x,z],i)=>i?refineryRoadShape.lineTo(x,-z):refineryRoadShape.moveTo(x,-z));refineryRoadShape.closePath();const refineryRoadGeometry=new THREE.ExtrudeGeometry(refineryRoadShape,{depth:.025,bevelEnabled:false,steps:1});refineryRoadGeometry.rotateX(-Math.PI/2);const refinerySouthRoad=part(refineryRoadGeometry,'#46545e',0,.1475,0,welding);refinerySouthRoad.name='Oil refinery south service road';Object.assign(refinerySouthRoad.userData,{connectedToWestAccess:true,southServiceRoad:true,continuousRoadNetwork:true,connectedLoadingApron:true});
// Sloped gate apron shares exact endpoint heights with the public and internal roads.
const refineryGateProfile=new THREE.Shape();refineryGateProfile.moveTo(100.17,-.11);refineryGateProfile.lineTo(102.95,.0925);refineryGateProfile.lineTo(102.95,.1725);refineryGateProfile.lineTo(100.17,-.03);refineryGateProfile.closePath();const refineryGateGeometry=new THREE.ExtrudeGeometry(refineryGateProfile,{depth:6.4,bevelEnabled:false,steps:1});refineryGateGeometry.translate(0,0,21.8);const refineryGateRoad=part(refineryGateGeometry,'#46545e',0,0,0,welding);refineryGateRoad.name='Continuous refinery public-road entrance ramp';
const refineryRoadGuide=new THREE.CurvePath();refineryRoadGuide.add(new THREE.LineCurve3(new THREE.Vector3(108.8,.1785,15.8),new THREE.Vector3(108.8,.1785,41.7)));refineryRoadGuide.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(108.8,.1785,41.7),new THREE.Vector3(108.8,.1785,42.4),new THREE.Vector3(109.5,.1785,42.4)));refineryRoadGuide.add(new THREE.LineCurve3(new THREE.Vector3(109.5,.1785,42.4),new THREE.Vector3(154.1,.1785,42.4)));const refineryGuideLength=refineryRoadGuide.getLength();for(let distance=0;distance<refineryGuideLength;distance+=2){const t=distance/refineryGuideLength,point=refineryRoadGuide.getPointAt(t);if(point.x<110&&point.z>20.8&&point.z<29.2||point.z>41&&point.x>125.4&&point.x<138.4)continue;const tangent=refineryRoadGuide.getTangentAt(t),stripe=box(.055,.008,.65,'#f5fbfe',point.x,point.y,point.z,welding);stripe.rotation.y=Math.atan2(tangent.x,tangent.z);}box(49.6,.12,.08,'#ecf7fb',130,.2075,43.15,welding);
Object.assign(welding.userData,{compactProcessLayout:true,operationsBuildingWidth:11.6,operationsBuildingLength:14.2,processBuildingWidth:7.8,processBuildingLength:6});
steelTruck(111,30.76,welding);for(const z of[-48,-21,10,40])for(const x of[108,153])tree(x,z,.9);
// South harbour occupies a quay projecting into the existing blue sea.
const harbour=groups.harbour;const harbourGround=box(76,.7,23.5,'#c3d8df',38,-.28,64.25,harbour);box(76,.12,23.5,'#e3eef2',38,.13,64.25,harbour);for(const [lo,hi]of[[0,4.4],[11.6,68.4],[75.6,76]]){box(hi-lo,.7,3.3,'#c3d8df',(lo+hi)/2,-.28,50.85,harbour);box(hi-lo,.12,3.3,'#e3eef2',(lo+hi)/2,.13,50.85,harbour);}
// The harbour boundary meets the coastal road, covering the former sand gap.
function harbourTree(x,z,size=.8){const first=scene.children.length;tree(x,z,size);for(const child of scene.children.slice(first)){child.position.y+=.23;harbour.add(child);}}
for(const [lo,hi] of[[0,4.4],[11.6,68.4],[75.6,76]]){box(hi-lo,1.35,.22,'#eef7fa',(lo+hi)/2,.86,51.1,harbour);box(hi-lo,.1,.3,'#c4dfe9',(lo+hi)/2,1.585,51.1,harbour);box(hi-lo,.04,1.15,'#b4e884',(lo+hi)/2,.2,50.2,harbour);for(let x=lo+1.3;x<hi-1;x+=4.5){harbourTree(x,50.2,.72);}}
for(const x of[0,76]){box(.22,1.35,24.9,'#eef7fa',x,.86,63.55,harbour);}
for(const x of[4.4,11.6,68.4,75.6])box(.45,1.8,.45,'#f8fdff',x,1.1,51.1,harbour);
// Illustrative ammonia-production hall, reactor skids and shore tank farm.
const ammoniaEquipmentStart=harbour.children.length;
box(16,5,10,'#f8fdff',23,2.7,76,harbour);box(16.4,.2,10.4,'#cce7f2',23,5.3,76,harbour);for(let x=16.5;x<31;x+=2.3)box(1.4,2,.025,glass,x,2.30,81.04,harbour);const ammoniaSign=industrialSign('AMMONIA · NH₃',10,{maxHeight:.88});part(ammoniaSign.geometry,ammoniaSign.material,23,4.33,81.1,harbour);
for(const x of[36,41]){cyl(1.25,7,'#eff8fc',x,3.7,74,harbour);cyl(1.27,.35,cyan,x,5.7,74,harbour);for(const dx of[-1.5,1.5])box(.15,7.8,.15,'#82a8ba',x+dx,4.1,74,harbour);}
for(const x of[53,65])for(const z of[74,84]){cyl(3.3,4.6,'#f4fbff',x,2.5,z,harbour);cyl(3.4,.18,'#ffffff',x,4.9,z,harbour);for(let i=0;i<5;i++)cyl(.06,.12,'#8cabb9',x+Math.cos(i*1.256)*2.3,5.04,z+Math.sin(i*1.256)*2.3,harbour);}
for(const x of[32,37,42]){const buffer=cyl(.7,5,'#f3fbff',x,1.1,84,harbour);buffer.rotation.x=Math.PI/2;for(const z of[82.4,85.6])box(.6,.5,.25,'#bed6e2',x,.45,z,harbour);}
const harbourPipeRuns=[];
// One tube follows each centreline: tangent elbows replace intersecting capped rods.
function roundedPipeCentreline(points, bendRadius=.48){
 const vertices=points.map(p=>new THREE.Vector3(...p)),curve=new THREE.CurvePath();let cursor=vertices[0].clone();
 for(let i=1;i<vertices.length-1;i++){
  const corner=vertices[i],incoming=corner.clone().sub(vertices[i-1]).normalize(),outgoing=vertices[i+1].clone().sub(corner).normalize();
  if(incoming.dot(outgoing)>.999999)continue;
  const trim=Math.min(bendRadius,corner.distanceTo(vertices[i-1])*(i===1?.98:.48),corner.distanceTo(vertices[i+1])*(i===vertices.length-2?.98:.48)),entry=corner.clone().addScaledVector(incoming,-trim),exit=corner.clone().addScaledVector(outgoing,trim);
  if(cursor.distanceTo(entry)>1e-6)curve.add(new THREE.LineCurve3(cursor.clone(),entry));
  const angle=incoming.angleTo(outgoing);
  const handle=trim*(4/3)*Math.tan(angle/4)/Math.tan(angle/2);
  curve.add(new THREE.CubicBezierCurve3(entry,entry.clone().addScaledVector(incoming,handle),exit.clone().addScaledVector(outgoing,-handle),exit));cursor=exit;
 }
 if(cursor.distanceTo(vertices.at(-1))>1e-6)curve.add(new THREE.LineCurve3(cursor,vertices.at(-1).clone()));
 return curve;
}
function harbourPipe(points,color='#68bccd',radius=.13,parent=harbour){
 const vertices=points.map(p=>new THREE.Vector3(...p)),curve=roundedPipeCentreline(points);
 const mesh=part(smoothPipeGeometry(curve,radius),color,0,0,0,parent);
 mesh.name='Continuous harbour pipeline with tangent elbows';mesh.userData.harbourPipe=true;
 harbourPipeRuns.push({mesh,curve,vertices,radius,parent});return mesh;
}
harbourPipe([[31,1.1,79],[46,1.1,79],[46,1.1,88],[66,1.1,88],[66,1.1,84]]);harbourPipe([[36,4.2,74],[41,4.2,74],[41,4.2,79],[53,4.2,79],[53,4.2,84]],'#82ced8');
// Place the process equipment over the former sand area, beside the coastal road.
const ammoniaProcess=new THREE.Group();for(const child of harbour.children.slice(ammoniaEquipmentStart))ammoniaProcess.add(child);ammoniaProcess.position.z=-18;harbour.add(ammoniaProcess);
// One internal access road enters at the West gate and exits through the opposite East gate.
function connectedPlantPath(points,closed=true,radius=1.2){const p=points.map(([x,z])=>new THREE.Vector3(x,0,z)),path=new THREE.CurvePath(),count=p.length,joins=[];for(let i=0;i<count;i++){if(!closed&&(i===0||i===count-1)){joins.push({before:p[i],after:p[i]});continue;}const previous=p[(i-1+count)%count],next=p[(i+1)%count],d=Math.min(radius,p[i].distanceTo(previous)*.3,p[i].distanceTo(next)*.3);joins.push({before:p[i].clone().addScaledVector(previous.clone().sub(p[i]).normalize(),d),after:p[i].clone().addScaledVector(next.clone().sub(p[i]).normalize(),d)});}if(closed){for(let i=0;i<count;i++){const next=(i+1)%count;path.add(new THREE.QuadraticBezierCurve3(joins[i].before,p[i],joins[i].after));path.add(new THREE.LineCurve3(joins[i].after,joins[next].before));}}else{for(let i=0;i<count-1;i++){path.add(new THREE.LineCurve3(joins[i].after,joins[i+1].before));if(i+1<count-1)path.add(new THREE.QuadraticBezierCurve3(joins[i+1].before,p[i+1],joins[i+1].after));}}path.arcLengthDivisions=1600;path.updateArcLengths();return path;}
const harbourTrafficRoute=connectedPlantPath([[8,52],[8,72.8],[72,72.8],[72,47.5],[8,47.5]],true,3.5);
// A single constant-width ribbon replaces the oversized square corner pads.
const ammoniaRoadCentre=connectedPlantPath([[8,49.2],[8,72.8],[72,72.8],[72,49.2]],false,3.5),harbourRoadVertices=[],harbourRoadIndices=[],plantRoadSteps=640;
for(let i=0;i<=plantRoadSteps;i++){const t=i/plantRoadSteps,p=ammoniaRoadCentre.getPointAt(t),direction=ammoniaRoadCentre.getTangentAt(t).normalize(),normal=new THREE.Vector3(-direction.z,0,direction.x);for(const side of[-1,1]){const edge=p.clone().addScaledVector(normal,side*1.5);harbourRoadVertices.push(edge.x,harbourDrivingSurface(edge),edge.z);}if(i<plantRoadSteps){const k=i*2;harbourRoadIndices.push(k,k+2,k+1,k+1,k+2,k+3);}}
const harbourRoadGeometry=new THREE.BufferGeometry();harbourRoadGeometry.setAttribute('position',new THREE.Float32BufferAttribute(harbourRoadVertices,3));harbourRoadGeometry.setIndex(harbourRoadIndices);harbourRoadGeometry.computeVertexNormals();const plantRoadSurface=part(harbourRoadGeometry,new THREE.MeshStandardMaterial({color:'#46545e',roughness:.9,side:THREE.DoubleSide}),0,0,0,harbour);plantRoadSurface.name='Smooth connected ammonia plant roads';plantRoadSurface.userData.continuousRoundedCorners=true;
for(let distance=4;distance<ammoniaRoadCentre.getLength()-3;distance+=2.1){const t=distance/ammoniaRoadCentre.getLength(),p=ammoniaRoadCentre.getPointAt(t),direction=ammoniaRoadCentre.getTangentAt(t),marking=box(.65,.015,.06,'#faffff',p.x,harbourDrivingSurface(p)+.02,p.z,harbour);marking.rotation.y=-Math.atan2(direction.z,direction.x);}
// Solid, graded shoulders close the exposed strips beside both gate ramps.
const ammoniaGateShoulders=[];
for(const centre of[8,72])for(const side of[-1,1]){const vertices=[],indices=[],steps=48;for(let i=0;i<=steps;i++){const z=49.2+3.3*i/steps,inner=centre+side*1.5,outer=centre+side*3.6,innerY=Math.min(.19,harbourDrivingSurface({z})+.025);vertices.push(inner,innerY,z,outer,.19,z,inner,-.63,z,outer,-.63,z);if(i<steps){const k=i*4;indices.push(k,k+4,k+1,k+1,k+4,k+5,k+2,k+6,k,k,k+6,k+4,k+1,k+5,k+3,k+3,k+5,k+7);}}for(const k of[0,steps*4])indices.push(k,k+1,k+2,k+2,k+1,k+3);const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const shoulder=part(geometry,new THREE.MeshStandardMaterial({color:'#e3eef2',roughness:.9,side:THREE.DoubleSide}),0,0,0,harbour);shoulder.name='Continuous ammonia gate concrete shoulder';shoulder.userData.gateShoulder={centre,side};ammoniaGateShoulders.push(shoulder);}
// Cars visit the existing station drop-off before returning to the ammonia entrance.
const stationVisitPoints=[[8,52],[8,72.8],[72,72.8],[72,47.5],[52.05,47.5],[48.05,46.3]].map(([x,z])=>new THREE.Vector3(x,0,z));for(let i=0;i<=30;i++){const p=stationDropoff.getPointAt(1-i/30);stationVisitPoints.push(new THREE.Vector3(p.x+rail.position.x-43.5,0,p.z));}for(const [x,z]of[[28.55,46.3],[25.05,47.5],[12,47.5],[8,49]])stationVisitPoints.push(new THREE.Vector3(x,0,z));const harbourCarRoute=connectedPlantPath(stationVisitPoints.map(p=>[p.x,p.z]),true,3.5);
// Gentle approach ramps meet the drop-off road without floating wheels.
for(const x of[72.05,91.55]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([x-1.4,.205,45.8,x+1.4,.205,45.8,x-1.4,-.025,46.4,x+1.4,-.025,46.4],3));geo.setIndex([0,2,1,1,2,3]);geo.computeVertexNormals();part(geo,new THREE.MeshStandardMaterial({color:'#b0c5d0',roughness:.9,side:THREE.DoubleSide}),0,0,0,scene);}
function harbourDrivingSurface(p){if(p.z>=49.2)return THREE.MathUtils.lerp(-.03,.25,THREE.MathUtils.smoothstep(p.z,49.2,52.5));if(p.z<=45.8)return .205;if(p.z<46.4)return THREE.MathUtils.lerp(.205,-.025,(p.z-45.8)/.6);return -.03;}
const harbourVehicles=[];for(let i=0;i<6;i++){const truck=i%3===2,g=truck?fuellingTruck.clone(true):cars[i%3].group.clone(true),route=truck?harbourTrafficRoute:harbourCarRoute;g.rotation.set(0,0,0);g.userData.steeringReady=false;harbour.add(g);let distance=route.getLength()*i/6;for(let attempt=0;attempt<60;attempt++){const p=route.getPointAt(distance/route.getLength());if(harbourVehicles.every(v=>{const q=v.route.getPointAt(v.distance/v.route.getLength());return p.distanceTo(q)>(truck||v.truck?6:3.5);}))break;distance=(distance+4)%route.getLength();}harbourVehicles.push({group:g,truck,route,distance,baseSpeed:1.15,motionSpeed:0,completedLaps:0});}
function updateHarbourTraffic(dt){trafficSnapshot=null;for(const vehicle of harbourVehicles){const length=vehicle.route.getLength();let step=safeRoadStep(vehicle,vehicle.baseSpeed*dt);vehicle.motionSpeed=THREE.MathUtils.damp(vehicle.motionSpeed,dt>0?step/dt:vehicle.baseSpeed,3,dt);step=Math.min(step,vehicle.motionSpeed*dt);vehicle.distance+=step;if(vehicle.distance>=length){vehicle.distance%=length;vehicle.completedLaps++;}const p=vehicle.route.getPointAt(vehicle.distance/length),v=drivingDirection(vehicle.route,vehicle.distance,vehicle.truck?1.6:1);vehicle.group.position.set(p.x,harbourDrivingSurface(p)-(vehicle.truck?.0255:.06),p.z);smoothVehicleYaw(vehicle.group,vehicle.truck?Math.atan2(v.x,v.z):Math.atan2(-v.z,v.x),dt);vehicle.group.visible=true;}}
updateHarbourTraffic(0);
// Two stationary tanker trucks at loading bays beside the ammonia hall.
const harbourParkedTrucks=[];for(const x of[20,26]){box(3.1,.025,5.1,'#cadce4',x,.205,66.5,harbour);for(const dx of[-1.45,1.45])box(.06,.012,5,'#faffff',x+dx,.225,66.5,harbour);const truck=fuellingTruck.clone(true);truck.position.set(x,.2175-.0255,66.5);truck.rotation.set(0,Math.PI,0);harbour.add(truck);harbourParkedTrucks.push(truck);}
// A loading jetty carries pipes out to the ship in the water.
box(4,.3,15,'#cfdee5',43,3.25,83,harbour);for(const z of[77.5,84,89])for(const x of[41.5,44.5])cyl(.22,4.05,'#9bb9c9',x,1.25,z,harbour);
// The shore line tees into the low process header, rises above the jetty and
// drops vertically into the carrier's swivel socket. No diagonal loose arm.
harbourPipe([[48,1.1,70],[43,1.1,70],[43,3.8,70],[43,3.8,87.5],[39,3.8,87.5],[39,2.6,87.5]],'#d3ba5a');
part(new THREE.SphereGeometry(.19,16,12),'#d3ba5a',48,1.1,70,harbour);
for(const z of[77.5,84,87.5]){box(.12,.35,.12,'#89afbf',43,3.575,z,harbour);box(.65,.08,.35,'#b6d2df',43,3.43,z,harbour);}
for(let x=2;x<75;x+=5){box(.8,.7,.35,'#58798b',x,-.1,76.1,harbour);cyl(.12,.3,'#668c9e',x,.4,75,harbour);}
// Tank-carrying ship: full hull, bridge, deck and large rounded ammonia cargo tanks.
const shipWindowMaterial=new THREE.MeshStandardMaterial({color:'#4d95ad',roughness:.35,emissive:'#8dd7ed',emissiveIntensity:0});const ammoniaShip=new THREE.Group();ammoniaShip.position.set(28,-.14,90);harbour.add(ammoniaShip);const hullShape=new THREE.Shape();hullShape.moveTo(-22,-4.3);hullShape.lineTo(17,-4.3);hullShape.quadraticCurveTo(23,-3.8,26,0);hullShape.quadraticCurveTo(23,3.8,17,4.3);hullShape.lineTo(-22,4.3);hullShape.quadraticCurveTo(-24,0,-22,-4.3);const hull=part(new THREE.ExtrudeGeometry(hullShape,{depth:1.8,bevelEnabled:true,bevelSize:.18,bevelThickness:.15,bevelSegments:2,steps:1}),'#5795ad',0,0,0,ammoniaShip);hull.rotation.x=-Math.PI/2;box(40,.16,7.8,'#cde7f1',-1,1.91,0,ammoniaShip);
box(6,4.3,6.2,'#f8fdff',-17,4.1,0,ammoniaShip);box(6.5,.2,6.6,'#d5edf5',-17,6.36,0,ammoniaShip);for(let x=-19.2;x<-14;x+=1.1)for(const z of[-3.16,3.16])box(.65,.65,.025,shipWindowMaterial,x,5.1,z,ammoniaShip);hollowChimney(.65,2.3,'#4b94ad',-19,7.2,0,ammoniaShip);beam([-16,6.5,0],[-16,9,0],.06,'#f5fcff',ammoniaShip);
for(const x of[-8,0,8,16]){cyl(2.5,1.1,'#e9f7fc',x,2.6,0,ammoniaShip);const dome=part(new THREE.SphereGeometry(2.5,24,16),'#eefaff',x,3.0,0,ammoniaShip);dome.scale.y=.72;box(5,.08,5.6,'#c8e2ec',x,2.03,0,ammoniaShip);}
for(const z of[-4.15,4.15]){beam([-21,2.7,z],[19,2.7,z],.045,'#f8fdff',ammoniaShip);for(let x=-20;x<20;x+=3.5)box(.06,.75,.06,'#f3fbff',x,2.34,z,ammoniaShip);}
const shipSign=industrialSign('AMMONIA CARRIER',11,{maxHeight:.98,background:null});part(shipSign.geometry,shipSign.material,-1,1.1,4.486,ammoniaShip);box(4,.2,2,'#c9e3ef',21,2.1,0,ammoniaShip);// A generous swivel socket retains overlap through the carrier's gentle roll/bob.
const shipLoadingSocket=part(new THREE.SphereGeometry(.55,20,16),'#d3ba5a',11,2.7,-2.5,ammoniaShip);
shipLoadingSocket.name='Marine loading swivel coupling';
harbourPipe([[11,2.7,-2.5],[8,2.7,-2.5],[8,2.7,0]],'#d3ba5a',.13,ammoniaShip);
box(.8,.6,.8,'#bdd6e0',11,2.2,-2.5,ammoniaShip);
// Quay lamps remain; the two mooring ropes have been removed.
for(const x of[2,13,68,74]){cyl(.065,4.4,'#a0bdcb',x,2.4,74.5,harbour);box(.5,.12,.3,'#f7fcff',x,4.65,74.5,harbour);}
// Four support tugs sit in the sea around the carrier, gently moving with it.
const harbourTugs=[];
function supportTug(x,z,angle){const tug=new THREE.Group();tug.position.set(x,.11,z);tug.rotation.y=angle;harbour.add(tug);const shape=new THREE.Shape();shape.moveTo(-2,-.9);shape.lineTo(1.4,-.9);shape.quadraticCurveTo(2.4,0,1.4,.9);shape.lineTo(-2,.9);shape.quadraticCurveTo(-2.3,0,-2,-.9);const hull=part(new THREE.ExtrudeGeometry(shape,{depth:.55,bevelEnabled:true,bevelSize:.07,bevelThickness:.05,bevelSegments:1}),'#4d91a9',0,0,0,tug);hull.rotation.x=-Math.PI/2;box(3.6,.09,1.5,'#cfe9f2',-.1,.64,0,tug);box(1.4,1.05,1.15,'#f8fdff',-.5,1.2,0,tug);box(1.55,.09,1.28,'#b9deed',-.5,1.78,0,tug);for(const side of[-1,1])box(.65,.34,.025,marineCabWindowMaterial,-.35,1.4,side*.59,tug);box(.025,.34,.85,marineCabWindowMaterial,.215,1.4,0,tug);hollowChimney(.13,.8,'#78bfd1',-.85,1.85,0,tug);for(const side of[-1,1])for(const dx of[-1.55,1.4]){const bumper=part(new THREE.TorusGeometry(.23,.08,8,20),'#46788f',dx,.39,side*1.06,tug);bumper.name='Upright external tug tyre fender';bumper.userData.tugTyreFender=true;bumper.rotation.set(0,0,0);const mount=box(.11,.05,.36,'#6f9fb2',dx,.68,side*.92,tug);mount.name='Tyre fender rim attachment';}harbourTugs.push({group:tug,x,z,angle,phase:harbourTugs.length*1.7});}
supportTug(7,84.8,.12);supportTug(16,99.8,-.08);supportTug(50,100.2,.15);supportTug(57,87,-.35);
harbour.position.x=43.5;
function updateHarbour(now){const t=now*.001;ammoniaShip.position.y=-.14+Math.sin(t*.65)*.12;ammoniaShip.rotation.x=Math.sin(t*.46)*.045;ammoniaShip.rotation.z=Math.sin(t*.53)*.009;for(let i=0;i<harbourTugs.length;i++){const tug=harbourTugs[i],angle=t*.075+i*Math.PI/2,rx=31+i*.2,rz=10.2+i*.1,x=28+Math.cos(angle)*rx,z=90+Math.sin(angle)*rz;const dx=-Math.sin(angle)*rx,dz=Math.cos(angle)*rz;tug.group.position.set(x,.11+Math.sin(t*.9+tug.phase)*.06,z);tug.group.rotation.set(Math.sin(t*.7+tug.phase)*.01,Math.atan2(-dz,dx),Math.sin(t*.8+tug.phase)*.009);}}// Chunky bubble smoke on every requested factory chimney and vessel funnel.
for(const boat of fishingBoats){const stack=hollowChimney(.1,.65,'#78bfd1',-.95,1.65,-.12,boat.group);stack.name='River motorboat exhaust stack';}
const smokeEmitters=[...chimneySources.map(source=>({...source,kind:'factory',count:12,size:1.6,rise:10,rate:.1})),{parent:ammoniaShip,x:-19,y:8.35,z:0,kind:'ship',count:10,size:1.15,rise:6,rate:.12},...harbourTugs.map(tug=>({parent:tug.group,x:-.85,y:2.25,z:0,kind:'tug',count:10,size:.38,rise:2.6,rate:.16})),...fishingBoats.map(boat=>({parent:boat.group,x:-.95,y:1.975,z:-.12,kind:'riverboat',count:10,size:.32,rise:2.2,rate:.16}))];const smokeBubbleGeometry=new THREE.SphereGeometry(1,12,10);
function smokeRandom(seed){const value=Math.sin(seed*127.1+311.7)*43758.5453;return value-Math.floor(value);}
for(const source of smokeEmitters){await bootStep(73+smokeEmitters.indexOf(source)/smokeEmitters.length*2,'Shaping vessel and factory effects');source.world=new THREE.Vector3();source.parent.updateWorldMatrix(true,false);source.world.set(source.x,source.y,source.z);source.parent.localToWorld(source.world);const emitterSeed=smokeEmitters.indexOf(source)*97;for(let i=0;i<source.count;i++){const seed=emitterSeed+i*13+1,color=new THREE.Color('#97acb8').lerp(new THREE.Color('#c0ced5'),smokeRandom(seed));const material=new THREE.MeshStandardMaterial({color,roughness:1,metalness:0,transparent:true,opacity:.7,depthWrite:false});const puff=new THREE.Group(),lobes=[],instances=new THREE.InstancedMesh(smokeBubbleGeometry,material,4+(i%3));instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);instances.boundingSphere=new THREE.Sphere(new THREE.Vector3(),4);instances.castShadow=false;instances.renderOrder=2;puff.add(instances);puff.userData.instancedSmoke=true;for(let j=0;j<4+(i%3);j++){const r=seed+j*19,base=new THREE.Vector3((smokeRandom(r+1)-.5)*1.5,(smokeRandom(r+2)-.5)*.9,(smokeRandom(r+3)-.5)*1.2),radius=.48+smokeRandom(r+4)*.6,shape=new THREE.Vector3(radius,radius,radius);const bubble=new THREE.Object3D();bubble.position.copy(base);bubble.scale.copy(shape);bubble.rotation.set(smokeRandom(r+7)*2,smokeRandom(r+8)*3,smokeRandom(r+9)*2);bubble.updateMatrix();instances.setMatrixAt(j,bubble.matrix);lobes.push({bubble,base,shape,seed:r});}puff.position.copy(source.world);puff.scale.setScalar(0);scene.add(puff);factorySmoke.push({source,puff,material,instances,lobes,seed,sizeVariation:.7+smokeRandom(seed+11)*.6,phase:i/source.count,lastAge:undefined,origin:source.world.clone()});}}
function updateFactorySmoke(now){const time=now*.001;for(const source of smokeEmitters){source.parent.updateWorldMatrix(true,false);source.world.set(source.x,source.y,source.z);source.parent.localToWorld(source.world);}for(const smoke of factorySmoke){const age=(time*smoke.source.rate+smoke.phase)%1;if(smoke.lastAge===undefined||age<smoke.lastAge)smoke.origin.copy(smoke.source.world);smoke.lastAge=age;const leafProfile=Math.sin(Math.PI*age)**1.8,leafWidth=age<.5?.1+.9*leafProfile:leafProfile,scale=.5*smoke.source.size*smoke.sizeVariation*leafWidth,turbulence=Math.sin(Math.PI*age)**2;if((smoke.source.kind==='tug'||smoke.source.kind==='riverboat')&&age<.1)smoke.origin.copy(smoke.source.world);const swirlX=Math.sin(time*.85+smoke.seed*.7+age*7)*turbulence*.3,swirlZ=Math.cos(time*.67+smoke.seed*.9+age*8)*turbulence*.25;const lift=age;smoke.puff.position.copy(smoke.origin).add(new THREE.Vector3(lift*(.45+smokeRandom(smoke.seed)*.3)+swirlX,lift*smoke.source.rise*.55+Math.sin(time+smoke.seed)*turbulence*.3,lift*.2+swirlZ));smoke.puff.scale.setScalar(scale);smoke.puff.rotation.y=Math.sin(time*.3+smoke.seed)*age*.45;for(const lobe of smoke.lobes){const phase=time*(.65+smokeRandom(lobe.seed)*.4)+lobe.seed;const spread=.08+Math.sin(Math.PI*age)*.12;lobe.bubble.position.set(lobe.base.x+Math.sin(phase+age*8)*spread,lobe.base.y+Math.cos(phase*.8+age*5)*spread*.45,lobe.base.z+Math.cos(phase*.7+age*7)*spread);lobe.bubble.scale.setScalar(lobe.shape.x);lobe.bubble.updateMatrix();smoke.instances.setMatrixAt(smoke.lobes.indexOf(lobe),lobe.bubble.matrix);}smoke.instances.instanceMatrix.needsUpdate=true;smoke.material.opacity=((smoke.source.kind==='tug'||smoke.source.kind==='riverboat')?.32:.62)*(1-THREE.MathUtils.smoothstep(age,.75,1));smoke.puff.visible=scale>.005;}}// South coast -> West boundary -> mountain pass -> existing middle road beside the dam.
const pass=groups.pass;const westernPassRoute=new THREE.CurvePath();westernPassRoute.add(new THREE.CatmullRomCurve3([[-42,47.5],[-70,47.5],[-82.5,47.5],[-89.57,44.57],[-92.5,37.5],[-92.5,28],[-88,21],[-80,18],[-73,16],[-69.5,14],[-67,11],[-64.5,7]].map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'));westernPassRoute.add(new THREE.CubicBezierCurve3(new THREE.Vector3(-64.5,0,7),new THREE.Vector3(-62,0,3),new THREE.Vector3(-56,0,3+roadShift(-54)-2*roadShiftSlope(-54)),new THREE.Vector3(-54,0,3+roadShift(-54))));westernPassRoute.updateArcLengths();
function westernPassSurface(point){const t=THREE.MathUtils.clamp((point.z-3.5)/22.5,0,1);const join=THREE.MathUtils.smoothstep(point.x,-64.5,-54);return -.03+.005*join+2.2*Math.sin(Math.PI*t)**2*(1-join);}
const passTop=[],passSides=[],passIndices=[],passSideIndices=[],passGreen=[];const passSamples=260;
for(let i=0;i<=passSamples;i++){const t=i/passSamples,p=westernPassRoute.getPointAt(t),v=westernPassRoute.getTangentAt(t),side=new THREE.Vector3(-v.z,0,v.x).normalize(),y=westernPassSurface(p);for(const sign of[-1,1]){passTop.push(p.x+side.x*sign*1.7,y,p.z+side.z*sign*1.7);passSides.push(p.x+side.x*sign*2.1,-.105,p.z+side.z*sign*2.1,p.x+side.x*sign*1.7,y-.08,p.z+side.z*sign*1.7);passGreen.push(p.x+side.x*sign*2.0,y-.035,p.z+side.z*sign*2.0,p.x+side.x*sign*4,y-.035,p.z+side.z*sign*2.8);}if(i<passSamples){const a=i*2;passIndices.push(a,a+2,a+1,a+1,a+2,a+3);for(let j=0;j<2;j++){const b=i*4+j*2,c=b+4;passSideIndices.push(b,c,b+1,b+1,c,c+1);}}}
function passMesh(vertices,indices,color){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return part(geometry,new THREE.MeshStandardMaterial({color,roughness:.9,side:THREE.DoubleSide}),0,0,0,pass);}
passMesh(passTop,passIndices,'#46545e');passMesh(passSides,passSideIndices,'#b8cbbf');passMesh(passGreen,passSideIndices,'#b4e884');
for(let i=0;i<passSamples;i+=5){const p=westernPassRoute.getPointAt(i/passSamples),v=westernPassRoute.getTangentAt(i/passSamples),dash=box(.7,.02,.07,'#f8fdff',p.x,westernPassSurface(p)+.025,p.z,pass);dash.rotation.y=Math.atan2(-v.z,v.x);}
for(const sign of[-1,1])for(let i=100;i<passSamples;i+=3){const t=i/passSamples,t2=Math.min(1,(i+3)/passSamples),p=westernPassRoute.getPointAt(t),q=westernPassRoute.getPointAt(t2),v=westernPassRoute.getTangentAt(t),w=westernPassRoute.getTangentAt(t2),s=new THREE.Vector3(-v.z,0,v.x).normalize(),r=new THREE.Vector3(-w.z,0,w.x).normalize();if(westernPassSurface(p)<.3)continue;beam([p.x+s.x*sign*1.85,westernPassSurface(p)+.65,p.z+s.z*sign*1.85],[q.x+r.x*sign*1.85,westernPassSurface(q)+.65,q.z+r.z*sign*1.85],.04,'#e9f6fb',pass);box(.07,.65,.07,'#d1e5ef',p.x+s.x*sign*1.85,westernPassSurface(p)+.32,p.z+s.z*sign*1.85,pass);}
for(let i=10;i<150;i+=14){const p=westernPassRoute.getPointAt(i/passSamples),v=westernPassRoute.getTangentAt(i/passSamples),s=new THREE.Vector3(-v.z,0,v.x).normalize();if(westernPassSurface(p)>.1)continue;for(const sign of[-1,1]){const x=p.x+s.x*sign*2.5,z=p.z+s.z*sign*2.5;if(x> -96&&Math.hypot(x+75,z-6)>9&&Math.hypot(x+64,z-22)>10)tree(x,z,.74);}}
// Rebuild the electrical network as directed source -> station -> grid -> hydrogen links.
// Existing station and tower positions are preserved; old bypass conduits and cables are replaced.
const electricalEdges=[],electricalSources=[];
function rebuildElectricalNetwork(){
 for(const route of flowRoutes)for(const pulse of route.pulses){grid.remove(pulse);pulse.userData.ring.material.dispose();}flowRoutes.length=0;conduitSegments.clear();mergedConduitCount=0;
 for(const child of [...grid.children])if(child.isMesh&&child.geometry.type==='TubeGeometry'&&child.material===material('#648394')){grid.remove(child);child.geometry.dispose();}
 rebuildingEnergy=true;
 function feed(id,from,to,points){conduit(points);flowingRoute(points);electricalEdges.push({id,from,to,kind:'conduit',route:flowRoutes.at(-1)});}
 function span(id,from,to,start,end,sag,phase){const points=[];for(let i=0;i<=64;i++){const t=i/64;points.push(new THREE.Vector3(THREE.MathUtils.lerp(start[0],end[0],t),THREE.MathUtils.lerp(start[1],end[1],t)-Math.sin(Math.PI*t)*sag,THREE.MathUtils.lerp(start[2],end[2],t)));}const curve=new THREE.CatmullRomCurve3(points);const cable=part(new THREE.TubeGeometry(curve,96,.023,5,false),'#648394',0,0,0,grid);cable.castShadow=false;flowingRoute(curve.getPoints(192).map(p=>p.toArray()));electricalEdges.push({id,from,to,kind:'conductor',phase,curve,cable,route:flowRoutes.at(-1)});}
 // Each solar array and turbine joins its local station through a junction box and row bus.
 for(const side of[-1,1]){const region=side<0?'north':'south',stationZ=side<0?-12:18;
  for(let row=0;row<3;row++){const rz=roadCenter+side*(9+row*6),tz=roadCenter+side*(11.5+row*6),bus=region+'-row-'+row;
   for(const [kind,x] of[['solar',-21],['solar',-13],['solar',-5],['wind',-17],['wind',-9]]){const nx=x+(kind==='solar'?1.5:1.2),nz=rz+side*.65,id=kind+'-'+region+'-'+row+'-'+x;electricalSources.push({id,kind,station:region+'-station'});feed(id,id,bus,[[x,.12,rz],[nx,.12,rz],[nx,.12,nz],[nx,.32,nz],[nx,.12,nz],[nx,.12,tz],[-.5,.12,tz]]);}
   feed(bus,bus,region+'-station',[[-.5,.12,tz],[-.5,.12,stationZ],[3.5,.12,stationZ],[3.5,2.22,stationZ]]);
  }
 }
 // The hydro powerhouse first feeds its dedicated dam tower.
 electricalSources.push({id:'dam-powerhouse',kind:'hydro',station:'dam-powerhouse'});
 feed('dam-export','dam-powerhouse','dam-tower',[[-47,1.3,-18],[-44.2,1.3,-18],[-44.2,.32,-18],[-42,.32,-18],[-42,.12,-18],[-42,.12,-23],[-44,.12,-23],[-44,8.7,-23]]);
 for(let phase=0;phase<3;phase++){const offset=[-1.45,0,1.45][phase],terminal=[-.65,0,.65][phase],rowOffset=[-.53,0,.53][phase];
  span('south-station-export-'+phase,'south-station','south-tower',[3.5+terminal,2.22,17.47],[3.5+offset,8.7,13],.25,phase);
  span('south-to-north-grid-'+phase,'south-tower','north-tower',[3.5+offset,8.7,13],[3.5+offset,8.7,-7],1.1,phase);
  span('north-grid-intake-'+phase,'north-tower','north-station',[3.5+offset,8.7,-7],[3.5+terminal,2.22,-11.47],.25,phase);
  span('dam-to-collector-'+phase,'dam-tower','hydro-collector',[-44,8.7,-23+offset],[-22.5,8.7,-23+offset],.7,phase);
  span('collector-to-approach-'+phase,'hydro-collector','station-approach',[-22.5,8.7,-23+offset],[-4.5,8.7,-23+offset],.65,phase);
  span('hydro-station-intake-'+phase,'station-approach','hydro-station',[-4.5,8.7,-23+offset],[2.85,2.22,-23+rowOffset],.5,phase);
  span('hydro-to-north-station-'+phase,'hydro-station','north-station',[3.5+terminal,2.22,-22.47],[3.5+terminal,2.22,-12.53],0,phase);
  span('north-station-export-'+phase,'north-station','east-tower',[4.15,2.22,-12+rowOffset],[10.5,8.7,-12+offset],.65,phase);
  span('east-grid-'+phase,'east-tower','hydrogen-tower',[10.5,8.7,-12+offset],[24,8.7,-12+offset],.75,phase);
  span('hydrogen-station-intake-'+phase,'hydrogen-tower','hydrogen-station',[24,8.7,-12+offset],[28.85,2.22,-12+rowOffset],.22,phase);
 }
 feed('hydrogen-plant-intake','hydrogen-station','hydrogen-plant',[[29.5,2.22,-12],[30.6,2.22,-12],[30.6,.18,-12],...hydrogenEntry]);
}
roadTrafficReady=true;
rebuildElectricalNetwork();
finalizeConduits();
await bootStep(76,'Connecting the complete energy network');
// Geographic reference: north is the far edge (-Z), east is the building side (+X).
// Soft environmental reflections on opaque architectural walls only.
// Regular road lighting and factory floodlights; light pools share one instanced draw call.
const streetLampMaterial=new THREE.MeshStandardMaterial({color:'#f2f5e9',emissive:'#ffefc5',emissiveIntensity:.05,roughness:.4}),floodLampMaterial=new THREE.MeshStandardMaterial({color:'#f3f8ef',emissive:'#fff0c9',emissiveIntensity:.05,roughness:.4});const streetLampPositions=[],factoryFloodlights=[],lightPoolPlacements=[];
function streetLamp(x,z,ground,dx,dz,profile=null,mask=null){const height=4.3;cyl(.065,height,'#8aabbc',x,ground+height/2,z);cyl(.14,.13,'#c6deea',x,ground+.065,z);beam([x,ground+height,z],[x+dx*.9,ground+height+.05,z+dz*.9],.05,'#adcbd9');box(.42,.1,.42,streetLampMaterial,x+dx*.9,ground+height-.02,z+dz*.9);streetLampPositions.push({x,z,ground});lightPoolPlacements.push({x:x+dx*1.3,y:ground+.018,z:z+dz*1.3,size:14.4,profile,mask});}
for(let x=-62;x<=58;x+=12){if(Math.abs(x-61)<4)continue;const z=3+roadShift(x),ground=roadSurfaceHeight(x);for(const sign of[-1,1])streetLamp(x,z+sign*1.95,ground,0,-sign,(px)=>px>=-50&&px<=-20?bridgeHeight(px)+.035:roadSurfaceHeight(px),(px,pz)=>1-THREE.MathUtils.smoothstep(Math.abs(pz-3-roadShift(px)),1.35,1.85));}
for(const roadX of[61,104.5])for(let z=-53;z<=43;z+=12){if(Math.abs(z-3)<4||roadX===61&&[-46,-32,31,38].some(gate=>Math.abs(z-gate)<3.2)||roadX===104.5&&[-35,-5,25,31].some(gate=>Math.abs(z-gate)<4))continue;for(const sign of[-1,1])streetLamp(roadX+sign*1.95,z,-.03,-sign,0,()=>-.03,(px)=>1-THREE.MathUtils.smoothstep(Math.abs(px-roadX),1.3,1.65));}
for(let x=-38;x<=164;x+=12){if([9,23,42,51.5,61,69.5,78.5,89,104.5,115.5].some(gate=>Math.abs(x-gate)<3.8))continue;const ground=southBridgeSurface(x),offset=x>-34&&x<-9?1.6:1.95;for(const sign of[-1,1])streetLamp(x,47.5+sign*offset,ground,0,-sign,(px)=>southBridgeSurface(px),(px,pz)=>1-THREE.MathUtils.smoothstep(Math.abs(pz-47.5),1.3,1.7));}
for(let distance=8;distance<westernPassRoute.getLength()-8;distance+=12){const t=distance/westernPassRoute.getLength(),p=westernPassRoute.getPointAt(t),v=westernPassRoute.getTangentAt(t),side=new THREE.Vector3(-v.z,0,v.x).normalize();for(const sign of[-1,1])streetLamp(p.x+side.x*sign*1.9,p.z+side.z*sign*1.9,westernPassSurface(p),-side.x*sign,-side.z*sign,(px,pz)=>westernPassSurface({z:p.z+v.z*((px-p.x)*v.x+(pz-p.z)*v.z)}),(px,pz)=>1-THREE.MathUtils.smoothstep(Math.abs((px-p.x)*side.x+(pz-p.z)*side.z),1.3,1.7));}
// Paired northwest peaks form a clear mountain pass around the airport connector.
const northwestPassPeaks=[{x:-94,z:-16,r:3.4,h:7.8,turn:.3},{x:-78,z:-11,r:4.5,h:10,turn:.65}];
for(const peak of northwestPassPeaks)mountain(peak.x-hydro.position.x,peak.z,peak.r,peak.h,peak.turn);
// Airport approach follows the north side of the mountains into the existing western bend.
const airportRoad=new THREE.Group();airportRoad.name='Airport to western mountain road';groups.airportRoad=airportRoad;scene.add(airportRoad);
const airportRoadRoute=new THREE.CatmullRomCurve3([[59.4,-29.5],[48,-29.5],[12,-29.5],[-34,-29.5],[-77,-29.5],[-83,-26],[-86.5,-18],[-86.8,-10],[-89,0],[-91.5,12],[-92.5,28]].map(([x,z])=>new THREE.Vector3(x,-.03,z)),false,'centripetal');airportRoadRoute.arcLengthDivisions=1000;airportRoadRoute.updateArcLengths();
function airportRoadRibbon(inner,outer,color){const positions=[],indices=[];for(let i=0;i<=320;i++){const p=airportRoadRoute.getPointAt(i/320),v=airportRoadRoute.getTangentAt(i/320),side=new THREE.Vector3(-v.z,0,v.x).normalize();for(const offset of[inner,outer])positions.push(p.x+side.x*offset,-.03,p.z+side.z*offset);if(i<320){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return part(g,new THREE.MeshStandardMaterial({color,roughness:.9,side:THREE.DoubleSide}),0,0,0,airportRoad);}
const westernJunction=part(new THREE.CircleGeometry(2.25,32),new THREE.MeshStandardMaterial({color:'#46545e',roughness:.9}),-92.5,-.012,28,airportRoad);westernJunction.rotation.x=-Math.PI/2;
airportRoadRibbon(-1.7,1.7,'#46545e');for(const sign of[-1,1])airportRoadRibbon(sign*1.75,sign*3.7,'#b4e884');
for(let d=4;d<airportRoadRoute.getLength()-5;d+=3){const t=d/airportRoadRoute.getLength(),p=airportRoadRoute.getPointAt(t),v=airportRoadRoute.getTangentAt(t),mark=box(1,.016,.07,'#ffffff',p.x,-.014,p.z,airportRoad);mark.rotation.y=Math.atan2(-v.z,v.x);}
for(const tree of treeModels){if(!tree.group.parent)continue;const p=tree.group.position;let close=false;for(let i=0;i<=180;i++){const q=airportRoadRoute.getPointAt(i/180);if(Math.hypot(q.x-p.x,q.z-p.z)<2.8){close=true;break;}}if(close)tree.group.removeFromParent();}

const northRoadVehicles=[];
for(let d=8;d<airportRoadRoute.getLength()-8;d+=12){const t=d/airportRoadRoute.getLength(),p=airportRoadRoute.getPointAt(t),v=airportRoadRoute.getTangentAt(t),side=new THREE.Vector3(-v.z,0,v.x).normalize(),sign=Math.floor(d/12)%2?1:-1;streetLamp(p.x+side.x*sign*2.05,p.z+side.z*sign*2.05,-.03,-side.x*sign,-side.z*sign,()=>-.03,(px,pz)=>1-THREE.MathUtils.smoothstep(Math.abs((px-p.x)*side.x+(pz-p.z)*side.z),1.35,1.75));}
for(let d=7;d<airportRoadRoute.getLength()-10;d+=10){const p=airportRoadRoute.getPointAt(d/airportRoadRoute.getLength()),v=airportRoadRoute.getTangentAt(d/airportRoadRoute.getLength()),side=new THREE.Vector3(-v.z,0,v.x).normalize();for(const sign of[-1,1]){const x=p.x+side.x*sign*3.2,z=p.z+side.z*sign*3.2;if(x< -97||x>57.5||northwestPassPeaks.some(peak=>Math.hypot(x-peak.x,z-peak.z)<peak.r*1.12+.8))continue;tree(x,z,.62);}}

const factoryLightSites=[{name:'Hydrogen plant',x1:33.5,z1:-21.75,x2:54.5,z2:-4.75,tx:44,tz:-13.25},{name:'Power plant',x1:33,z1:8,x2:51,z2:23,tx:42,tz:15.5},{name:'Carbon capture',x1:32.7,z1:28.6,x2:51.3,z2:42.3,tx:42,tz:35.5},{name:'Steel plant',x1:114,z1:-45.5,x2:160,z2:-24.5,tx:137,tz:-35},{name:'Steel processing',x1:114,z1:-15.5,x2:160,z2:5.5,tx:137,tz:-5},{name:'Oil refinery',x1:114,z1:14.5,x2:160,z2:35.5,tx:137,tz:25},{name:'Ammonia plant',x1:45.5,z1:53,x2:117.5,z2:74,tx:81.5,tz:62},{name:'Hydro powerhouse',x1:-51,z1:-20,x2:-43,z2:-16,tx:-47,tz:-18}];
factoryLightSites.push({name:'Hydrogen refuelling',tx:16,tz:34.5});const threeSidedLighting={'Hydrogen plant':[[33.5,-21.75],[54.5,-13.25],[53.2,-4.25]],'Power plant':[[33,8],[51,18.2],[42,23.5]],'Carbon capture':[[32.7,28.6],[51.3,35.2],[48.5,42.6]],'Hydrogen refuelling':[[27.2,34.5],[16,26],[2.5,34.5]]};
for(const site of factoryLightSites){const threeSides=threeSidedLighting[site.name],positions=threeSides??[[site.x1,site.z1],[site.x2,site.z2]],ground=site.name==='Ammonia plant'?.19:.16,height=site.name==='Hydro powerhouse'?5.5:7;for(let i=0;i<positions.length;i++){const [x,z]=positions[i];cyl(.085,height,'#8caebf',x,ground+height/2,z);box(1.3,.15,.45,'#b5d2df',x,ground+height,z);for(const dx of[-.43,.43])box(.44,.12,.36,floodLampMaterial,x+dx,ground+height-.1,z);const vx=site.tx-x,vz=site.tz-z,length=Math.hypot(vx,vz);lightPoolPlacements.push({x:x+vx/length*3,y:ground+.024,z:z+vz/length*3,size:12,strength:threeSides?.43:.65});if(threeSides||i===positions.length-1){const spot=new THREE.SpotLight('#fff0cd',0,60,Math.PI*.29,1,2);spot.position.set(x,ground+height-.2,z);spot.target.position.set(site.tx,.5,site.tz);spot.castShadow=false;spot.userData.site=site.name;spot.userData.intensityScale=threeSides?1/3:1;scene.add(spot,spot.target);factoryFloodlights.push(spot);}}}
// Two softly focused entrance lamps illuminate the facade from opposite corners.
const stationEntranceLights=[];for(const x of[70.55,91.55]){cyl(.065,4.5,'#8caebf',x,2.43,40);box(.65,.15,.4,'#b5d2df',x,4.7,40);box(.5,.09,.3,floodLampMaterial,x,4.61,40);const spot=new THREE.SpotLight('#e2f4ff',0,24,Math.PI*.28,1,2);spot.position.set(x,4.6,40);spot.target.position.set(81.05,2.9,35.9);spot.userData.site='Train station entrance';spot.userData.intensityScale=.45;spot.castShadow=false;scene.add(spot,spot.target);factoryFloodlights.push(spot);stationEntranceLights.push(spot);}
// Covered platform lighting: ceiling strips and softly lit waiting surfaces.
const platformLightFixtures=[];for(const [x,width]of[[72.2,3],[78.5,2.4],[84.8,3]]){for(const z of[-27,-21,-15,8.8,12,18,23]){platformLightFixtures.push(box(2.1,.065,.16,streetLampMaterial,x,3.8425,z,rail));lightPoolPlacements.push({x,y:.59,z,size:5,strength:.6,mask:(px)=>1-THREE.MathUtils.smoothstep(Math.abs(px-x),width/2-.5,width/2-.18)});}for(const sign of[-1,1])box(.05,.05,54.8,platformAccentMaterial,x+sign*(width/2+.005),.12,-2.5,rail);}
const engineCabMaterials=new Set();for(const train of freightTrains)train.traverse(mesh=>{if(mesh.isMesh&&mesh.material.userData.engineCabWindow)engineCabMaterials.add(mesh.material);});
// Soft radial light footprints are tessellated onto the actual road, including both bridge curves.
const lightPoolCanvas=document.createElement('canvas');lightPoolCanvas.width=128;lightPoolCanvas.height=128;const poolCtx=lightPoolCanvas.getContext('2d'),poolGradient=poolCtx.createRadialGradient(64,64,0,64,64,64);poolGradient.addColorStop(0,'rgba(255,238,185,.6)');poolGradient.addColorStop(.22,'rgba(255,237,183,.46)');poolGradient.addColorStop(.5,'rgba(255,235,180,.2)');poolGradient.addColorStop(.78,'rgba(255,235,180,.035)');poolGradient.addColorStop(1,'rgba(255,235,180,0)');poolCtx.fillStyle=poolGradient;poolCtx.fillRect(0,0,128,128);const lightPoolMaterial=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lightPoolCanvas),transparent:true,opacity:0,depthWrite:false,vertexColors:true,side:THREE.DoubleSide,toneMapped:false,blending:THREE.AdditiveBlending}),lightPoolVertices=[],lightPoolUvs=[],lightPoolColors=[],lightPoolIndices=[];const poolSegments=16;
for(const pool of lightPoolPlacements){pool.vertexStart=lightPoolVertices.length/3;for(let row=0;row<=poolSegments;row++)for(let col=0;col<=poolSegments;col++){const u=col/poolSegments,v=row/poolSegments,x=pool.x+(u-.5)*pool.size,z=pool.z+(v-.5)*pool.size,y=pool.profile?pool.profile(x,z)+.025:pool.y,mask=(pool.mask?pool.mask(x,z):1)*(pool.strength??1);lightPoolVertices.push(x,y,z);lightPoolUvs.push(u,v);lightPoolColors.push(mask,mask,mask);if(row<poolSegments&&col<poolSegments){const n=pool.vertexStart+row*(poolSegments+1)+col;lightPoolIndices.push(n,n+poolSegments+1,n+1,n+1,n+poolSegments+1,n+poolSegments+2);}}}const lightPoolGeometry=new THREE.BufferGeometry();lightPoolGeometry.setAttribute('position',new THREE.Float32BufferAttribute(lightPoolVertices,3));lightPoolGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(lightPoolUvs,2));lightPoolGeometry.setAttribute('color',new THREE.Float32BufferAttribute(lightPoolColors,3));lightPoolGeometry.setIndex(lightPoolIndices);lightPoolGeometry.computeVertexNormals();const lightPools=new THREE.Mesh(lightPoolGeometry,lightPoolMaterial);lightPools.castShadow=false;lightPools.renderOrder=1;scene.add(lightPools);
await bootStep(78,'Building the harbor, ships and energy effects');
// East-West airport on the original rectangular floor, terminal beside the hydrogen-plant road.
const airport=new THREE.Group();groups.airport=airport;airport.position.z=-1;scene.add(airport);
for(const entry of treeModels){const p=entry.group.position;if(p.x>=-97&&p.x<=59.6&&p.z<=-33.5&&p.z>=-57.5)entry.group.removeFromParent();}
// The airfield uses the existing city floor; redundant rectangular floor overlays removed.
const airportRunway={west:-96.5,east:32.25,takeoffZ:-48,landingZ:-37.5,offsetZ:-1,top:.19};
const airfieldGlow=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:.08,roughness:.5});
const runwayLength=airportRunway.east-airportRunway.west,runwayCentre=(airportRunway.east+airportRunway.west)/2;
const runwayLightBulbs=[],runwayCenterDashes=[];let runwayLightClock=0;
for(const z of[airportRunway.takeoffZ,airportRunway.landingZ]){box(runwayLength,.22,5.6,'#46545e',runwayCentre,.08,z,airport);for(const side of[-1,1]){const joining=z===airportRunway.takeoffZ?side===1:side===-1,length=joining?28.75-(airportRunway.west+.5):runwayLength-1;box(length,.018,.065,'#f3fbff',airportRunway.west+.5+length/2,.202,z+side*2.65,airport);}for(let x=airportRunway.west+4;x<airportRunway.east-3;x+=4){if(Math.abs(x-(airportRunway.west+3.5))<2.5||Math.abs(x-30.5)<2.5)continue;runwayCenterDashes.push(box(1.8,.018,.12,'#f8fdff',x,.203,z,airport));}for(const dz of[-1.8,-1.2,-.6,.6,1.2,1.8])box(2.3,.018,.25,'#f5fcff',airportRunway.west+3.5,.203,z+dz,airport);const count=Math.ceil((runwayLength-3)/5);for(let x=airportRunway.west+2;x<airportRunway.east-1;x+=5)for(const side of[-1,1]){cyl(.09,.18,'#a8bfcd',x,.25,z+side*3,airport);const bulb=part(new THREE.SphereGeometry(.09,8,6),airfieldGlow.clone(),x,.37,z+side*3,airport),index=Math.round((x-airportRunway.west-2)/5);runwayLightBulbs.push({mesh:bulb,order:z===airportRunway.takeoffZ?count-1-index:index,count});}}
function updateRunwayLights(dt){runwayLightClock+=Math.max(0,dt);for(const bulb of runwayLightBulbs){const distance=((runwayLightClock*3.5)%bulb.count-bulb.order+bulb.count)%bulb.count,pulse=Math.exp(-distance*distance/.65);bulb.mesh.material.emissiveIntensity=.08+(1.8+2.2*dayNightState.night)*pulse;}}
// Passenger terminal and apron sit at the road-facing East end of the airfield.
const airportTerminal=new THREE.Group();airportTerminal.name="West-shifted airport terminal";airportTerminal.position.x=-6.75;airport.add(airportTerminal);const terminalFirstChild=airport.children.length;
// North wing extends to the west-wall passenger bridge entrance.
for(const [z,depth]of[[-50.3,10.6],[-35.5,5]]){box(10,4.4,depth,'#f6fcff',49,2.4,z,airport);box(10.6,.23,depth+.6,'#c7e2ee',49,4.72,z,airport);}for(const z of[-51,-48.5])for(const x of[43.965,54.035])box(.035,2.5,1.7,'#76afc7',x,2.3,z,airport);for(const z of[-47,-35.5])for(const x of(z===-35.5?[43.965]:[43.965,54.035]))box(.035,2.5,2.6,'#76afc7',x,2.3,z,airport);
// Road-facing terminal sign above the public entrance.
const airportFrontSignAsset=industrialSign('AVIATION HUB',6.8,{maxHeight:.66});const airportFrontSign=part(airportFrontSignAsset.geometry,airportFrontSignAsset.material,53.525,4.18,-41.15,airport);airportFrontSign.rotation.y=Math.PI/2;airportFrontSign.name='East-facing airport entrance sign';airportFrontSign.userData.roadFacing=true;

// The control tower is seated on the North wing's roof, entirely inside the terminal footprint.
const airportControlTower=new THREE.Group();airportControlTower.name='Rooftop control tower';airportControlTower.position.set(49,0,-47);airport.add(airportControlTower);box(4,.16,4,'#c7deea',0,4.92,0,airportControlTower);box(3.1,3.2,3.1,'#edf8fc',0,6.6,0,airportControlTower);box(4.5,1.6,4.5,'#76b1cb',0,9,0,airportControlTower);box(4.9,.2,4.9,'#d4eaf3',0,9.9,0,airportControlTower);for(const z of[-2.28,2.28])for(const x of[-1.8,0,1.8])box(.075,1.6,.075,'#eaf6fb',x,9,z,airportControlTower);beam([0,10,0],[0,11.3,0],.045,'#bed9e5',airportControlTower);
// Raised departure hall with a shallow arched roof and full-height glazed frontage.
box(9,5.4,10,'#eaf5fa',49,2.9,-40,airport);for(const z of[-44,-42,-40,-38,-36]){box(.035,3.8,1.7,'#82b7ce',44.465,2.7,z,airport);box(.09,4.2,.08,'#f1f9fc',44.4,2.8,z-1,airport);}const hallRoofVertices=[],hallRoofIndices=[];for(let i=0;i<=40;i++){const z=-5+i*.25,y=5.6+.85*Math.sqrt(Math.max(0,1-z*z/25));hallRoofVertices.push(44.4,y,-40+z,53.6,y,-40+z);if(i<40){const n=i*2;hallRoofIndices.push(n,n+2,n+1,n+1,n+2,n+3);}}const hallRoofGeometry=new THREE.BufferGeometry();hallRoofGeometry.setAttribute('position',new THREE.Float32BufferAttribute(hallRoofVertices,3));hallRoofGeometry.setIndex(hallRoofIndices);hallRoofGeometry.computeVertexNormals();part(hallRoofGeometry,new THREE.MeshStandardMaterial({color:'#cae4ef',roughness:.5,side:THREE.DoubleSide}),0,0,0,airport);for(const x of[44.45,53.55]){const shape=new THREE.Shape();shape.moveTo(-5,5.6);for(let i=0;i<=40;i++){const z=-5+i*.25;shape.lineTo(z,5.6+.85*Math.sqrt(Math.max(0,1-z*z/25)));}shape.closePath();const g=new THREE.ShapeGeometry(shape);g.rotateY(-Math.PI/2);part(g,'#9bcadd',x,0,-40,airport);}for(const z of[-44,-42,-40,-38,-36]){const y=5.6+.85*Math.sqrt(Math.max(0,1-(z+40)**2/25));beam([44.4,y+.025,z],[53.6,y+.025,z],.025,'#edf8fc',airport);}
for(const child of airport.children.slice(terminalFirstChild))airportTerminal.add(child);
// Enclosed passenger boarding bridge, with a telescoping cabin that meets the parked jet's door.
const boardingBridges=new THREE.Group();boardingBridges.name='Northern passenger boarding bridge';boardingBridges.scale.y=.75;boardingBridges.position.y=.1;airport.add(boardingBridges);
// The complete bridge folds at the terminal doorway; its two-stage deployment is visible.
function boardingBridgeSection(name){const g=new THREE.Group();g.name=name;boardingBridges.add(g);box(1.12,.12,1,'#c4dfe9',0,1.02,0,g);box(1.22,.13,1,'#eef8fc',0,2.33,0,g);for(const side of[-1,1])box(.04,1.16,1,'#9fc9dd',side*.54,1.67,0,g);return g;}
const bridgeTerminalStub=boardingBridgeSection('Terminal doorway telescoping section'),bridgeTerminalArm=boardingBridgeSection('Terminal to runway telescoping section');
box(.06,1.6,1.5,'#78b4cb',37.215,1.8,-53.5,boardingBridges);
const bridgeJoints=[];for(const [x,z]of[[35.75,-53.5],[22.45,-53.5]]){const joint=boardingBridgeSection('Sealed bridge corner collar');joint.position.set(x,0,z);joint.scale.z=1.3;bridgeJoints.push(joint);}
const jetBridgeArm=new THREE.Group();boardingBridges.add(jetBridgeArm);box(1.12,.12,1,'#c4dfe9',0,1.02,0,jetBridgeArm);box(1.22,.13,1,'#eef8fc',0,2.33,0,jetBridgeArm);for(const side of[-1,1])box(.04,1.16,1,'#9fc9dd',side*.54,1.67,0,jetBridgeArm);const jetBridgeCab=new THREE.Group();boardingBridges.add(jetBridgeCab);box(1.25,.12,.55,'#c5e1ec',0,1.02,0,jetBridgeCab);box(1.32,.13,.65,'#edf8fc',0,2.33,0,jetBridgeCab);for(const side of[-1,1])box(.07,1.2,.58,'#b9d5e3',side*.6,1.67,0,jetBridgeCab);box(1.2,1.18,.075,'#577786',0,1.67,.29,jetBridgeCab);box(.9,.95,.09,'#b9d3df',0,1.65,.34,jetBridgeCab);cyl(.065,.85,'#9dbbca',0,.52,0,jetBridgeCab);for(const x of[-.3,.3]){const wheel=cyl(.12,.08,'#4e6878',x,.23,0,jetBridgeCab);wheel.rotation.z=Math.PI/2;}let boardingBridgeExtension=0;
function updateBoardingBridge(dt){const parked=airportService.planes.find(p=>p.phase==='parked'),time=parked?.time??-1;boardingBridgeExtension=time<0?0:THREE.MathUtils.smoothstep(time,.5,6.5)*(1-THREE.MathUtils.smoothstep(time,14,21.5));bridgeJoints[0].visible=boardingBridgeExtension>=.15;bridgeJoints[1].visible=boardingBridgeExtension>=.65;const extension=boardingBridgeExtension,stub=1.5*THREE.MathUtils.smoothstep(extension,0,.15),terminal=13.3*THREE.MathUtils.smoothstep(extension,.15,.65),dock=5*THREE.MathUtils.smoothstep(extension,.65,1);bridgeTerminalStub.visible=stub>.015;bridgeTerminalStub.scale.z=Math.max(.015,stub+.3);bridgeTerminalStub.rotation.y=-Math.PI/2;bridgeTerminalStub.position.set(37.25-stub/2,0,-53.5);bridgeTerminalArm.visible=terminal>.015;bridgeTerminalArm.scale.z=Math.max(.015,terminal+.3);bridgeTerminalArm.rotation.y=-Math.PI/2;bridgeTerminalArm.position.set(35.75-terminal/2,0,-53.5);jetBridgeArm.visible=dock>.015;jetBridgeArm.scale.z=Math.max(.015,dock+.3);jetBridgeArm.position.set(22.45,0,-53.5+dock/2);if(extension<.15){jetBridgeCab.position.set(37.25-stub,0,-53.5);jetBridgeCab.rotation.y=Math.PI;}else if(extension<.65){jetBridgeCab.position.set(35.75-terminal,0,-53.5);jetBridgeCab.rotation.y=-Math.PI/2;}else{jetBridgeCab.position.set(22.45,0,-53.5+dock);jetBridgeCab.rotation.y=0;}jetBridgeCab.rotation.y=-Math.PI/2+Math.PI/2*THREE.MathUtils.smoothstep(extension,.6,.7);jetBridgeCab.visible=extension>.005;jetBridgeCab.userData.extension=extension;jetBridgeCab.userData.terminalStage=terminal/13.3;jetBridgeCab.userData.dockingStage=dock/5;}

for(const z of[-56.45,-32.5])box(56.85-(airportRunway.west-.8),1.25,.18,'#e9f5fa',(56.85+airportRunway.west-.8)/2,.595,z,airport);box(.18,1.25,23.95,'#e9f5fa',airportRunway.west-.8,.595,-44.475,airport);for(const [lo,hi]of[[-56.45,-53],[-47,-39],[-33,-32.5]])box(.18,1.25,hi-lo,'#e9f5fa',56.85,.595,(lo+hi)/2,airport);for(const z of[-53,-47,-39,-33])box(.35,1.6,.35,'#eff9fc',56.85,.77,z,airport);
const entranceFirstChild=airport.children.length;
// Road-facing entrance and a slim canopy complete the passenger terminal.
box(3.4,.16,6,'#f4faff',55.6,2.8,-36,airport);box(3.45,.055,6.05,'#bde6e2',55.6,2.69,-36,airport);for(const z of[-39,-33])cyl(.07,2.65,'#d4deed',56.9,1.295,z,airport);box(.05,2.2,1.8,'#7caac1',54.06,1.3,-36,airport);for(const z of[-36.95,-36,-35.05])box(.08,2.25,.05,'#f6faff',54.13,1.3,z,airport);for(const z of[-36.12,-35.88])box(.10,.4,.03,'#e8edf8',54.19,1.25,z,airport);box(.65,.12,2.1,'#e2e6f3',54.45,.13,-36,airport);box(.6,.07,2.3,'#e9edf8',55.04,.025,-36,airport);
for(const child of airport.children.slice(entranceFirstChild))airportTerminal.add(child);
// Dedicated road-side car and bus drop-off, separated from the aircraft apron.
const airportDropoff=new THREE.Group();airportDropoff.name='East airport car and bus drop-off';airportDropoff.position.x=-2.75;airport.add(airportDropoff);
box(1,.16,22,'#e5eff3',52.9,.05,-43,airportDropoff);box(.6,.16,22,'#e5eff3',50.3,.05,-43,airportDropoff);box(1.8,.16,1,'#e5eff3',51.5,.05,-48.5,airportDropoff);box(1.8,.16,8.4,'#e5eff3',51.5,.05,-36.2,airportDropoff);
const airportDropoffRoad=box(5.4,.08,20,'#46545e',56.1,-.07,-43,airportDropoff);airportDropoffRoad.name='Car and bus drop-off lane';
for(const z of[-50,-36])box(4.95,.08,6,'#46545e',61.275,-.07,z,airportDropoff);
for(const z of[-51,-48,-45,-42,-39,-36])box(.08,.014,1.1,'#f8fdff',56.1,-.023,z,airportDropoff);
for(const z of[-47.4,-40.6,-38.2,-33.8])box(2.25,.015,.07,'#f2d472',54.7,-.022,z,airportDropoff);
const dropoffSign=industrialSign('DROP OFF',2.6);const dropoffPanel=part(dropoffSign.geometry,dropoffSign.material,53.3,2,-44,airportDropoff);dropoffPanel.rotation.y=Math.PI/2;cyl(.045,1.9,'#b6ced9',53.2,1,-44,airportDropoff);
const busGlazing=new THREE.MeshStandardMaterial({color:'#456b7c',emissive:'#ffe1ae',emissiveIntensity:0});
const airportBus=new THREE.Group();
airportBus.name='Hydrogen airport passenger bus';
airportBus.position.set(54.7,0,-44);
airportDropoff.add(airportBus);
// Side profile runs from the rear bumper to the forward-raked windshield.
const coachProfile=new THREE.Shape();
coachProfile.moveTo(-2.5,.34);
for(const axle of [-1.65,1.52]){
 coachProfile.lineTo(axle-.37,.34);
 coachProfile.absarc(axle,.34,.37,Math.PI,0,true);
}
coachProfile.lineTo(2.49,.34);
coachProfile.quadraticCurveTo(2.7,.36,2.7,.58);
coachProfile.lineTo(2.7,.91);
coachProfile.lineTo(2.46,1.62);
coachProfile.quadraticCurveTo(2.39,1.8,2.14,1.8);
coachProfile.lineTo(-2.32,1.8);
coachProfile.quadraticCurveTo(-2.6,1.8,-2.6,1.53);
coachProfile.lineTo(-2.6,.49);
coachProfile.quadraticCurveTo(-2.6,.34,-2.5,.34);
const coachBody=new THREE.ExtrudeGeometry(coachProfile,{depth:1.54,bevelEnabled:true,bevelThickness:.06,bevelSize:.045,bevelSegments:4,curveSegments:14});
coachBody.translate(0,0,-.77);coachBody.rotateY(-Math.PI/2);
part(coachBody,'#eef7fa',0,0,0,airportBus);
const windshield=box(1.51,.78,.042,busGlazing,0,1.27,2.633,airportBus);
windshield.rotation.x=-.326;
for(const side of [-1,1]){
 const x=side*.84;
 box(.026,.075,4.84,'#249ab0',x,.81,-.04,airportBus);
 for(const [z,width] of [[-1.91,.86],[-.94,.94],[.1,.97],[1.13,.94],[2.02,.61]]){
  box(.033,.66,width,busGlazing,x,1.27,z,airportBus);
 }
 if(side===1){
  for(const z of [-.21,.19]){
   box(.035,1.16,.38,'#294959',.867,.99,z,airportBus);
   box(.018,.68,.30,busGlazing,.893,1.22,z,airportBus);
  }
  box(.07,.055,.86,'#81b8c6',.86,.39,-.01,airportBus);
 }
 for(const axle of [-1.65,1.52]){
  const wheel=cyl(.313,.17,'#263a48',side*.765,.313,axle,airportBus);
  wheel.rotation.z=Math.PI/2;
  const hub=cyl(.175,.022,'#a8bec7',side*.858,.313,axle,airportBus);
  hub.rotation.z=Math.PI/2;
 }
 beam([x,1.51,2.08],[side*.99,1.48,2.22],.024,'#385567',airportBus);
 box(.095,.19,.09,'#355365',side*.99,1.41,2.22,airportBus);
 box(.28,.09,.04,'#fff5ce',side*.56,.74,2.748,airportBus);
 box(.14,.18,.04,'#be645b',side*.62,.7,-2.65,airportBus);
}
box(1.45,.66,.035,busGlazing,0,1.24,-2.657,airportBus);
box(1.38,.095,.08,'#405765',0,.51,2.73,airportBus);
box(1.08,.14,1.93,'#64b6c5',0,1.92,-.39,airportBus);
for(const z of [-.91,-.72,-.53,-.34,-.15,.04])box(.78,.012,.05,'#406777',0,1.998,z,airportBus);

const airportDropoffCar=cars[0].group.clone(true);airportDropoffCar.name='Airport passenger drop-off car';airportDropoffCar.position.set(54.7,-.09,-36);airportDropoffCar.rotation.set(0,Math.PI/2,0);airportDropoff.add(airportDropoffCar);
for(const [gateZ,label] of [[-50,'ENTRY'],[-36,'EXIT']]){
  box(.34,.22,6.5,'#5193a6',56.85,3.47,gateZ,airport);
  for(const offset of[-3,3])box(.30,3.4,.30,'#c0d4da',56.85,1.69,gateZ+offset,airport);
  const sign=industrialSign(label,2.3,{maxHeight:.40});
  for(const side of[-1,1])part(sign.geometry,sign.material,56.85+side*.18,3.48,gateZ,airport).rotation.y=side*Math.PI/2;
}
const airportGateRoute=roundedPipeCentreline([[63.4,0,-45],[63.4,0,-50],[55.9,0,-50],[55.9,0,-36],[63.4,0,-36],[63.4,0,-45]],2.2);
const airportLoopLength=airportGateRoute.getLength();
function updateAirportRoadTraffic(time){
  for(const [vehicle,offset] of [[airportDropoffCar,.04],[airportBus,.54]]){
    const phase=(time*1.12/airportLoopLength+offset)%1;
    const point=airportGateRoute.getPointAt(phase),direction=airportGateRoute.getTangentAt(phase);
    vehicle.position.set(point.x,vehicle===airportBus?0:-.09,point.z);
    vehicle.rotation.y=Math.atan2(direction.x,direction.z)-(vehicle===airportBus?0:Math.PI/2);
  }
}

// A small fabric flag hangs from the control tower's existing pole.
const airportFlagVertices=[],airportFlagIndices=[];for(let row=0;row<=3;row++)for(let col=0;col<=12;col++){const u=col/12,v=row/3;airportFlagVertices.push(u*1.35,11.17-v*.55,0);if(row<3&&col<12){const n=row*13+col;airportFlagIndices.push(n,n+13,n+1,n+1,n+13,n+14);}}const airportFlagGeometry=new THREE.BufferGeometry();airportFlagGeometry.setAttribute('position',new THREE.Float32BufferAttribute(airportFlagVertices,3));airportFlagGeometry.setIndex(airportFlagIndices);airportFlagGeometry.computeVertexNormals();const airportFlag=part(airportFlagGeometry,new THREE.MeshStandardMaterial({color:'#20a7c8',roughness:.9,metalness:0,side:THREE.DoubleSide}),0,0,0,airportControlTower);
function updateAirportFlag(now){const t=now*.001,vertices=airportFlagGeometry.attributes.position;for(let i=0;i<vertices.count;i++){const u=(i%13)/12,v=Math.floor(i/13)/3;vertices.setXYZ(i,u*1.35,11.17-v*.55-u*.06+Math.sin(u*7-t*1.7)*u*.02,Math.sin(u*8-t*2)*u*.1);}vertices.needsUpdate=true;airportFlagGeometry.computeVertexNormals();}updateAirportFlag(0);
// Ground the essential runway/apron pads on the city floor after removing the broad overlay slab.
for(const pad of [...airport.children]){if(!pad.isMesh||pad.geometry.type!=='BoxGeometry')continue;const d=pad.geometry.parameters;if(Math.abs(d.height-.22)<.00001&&d.width>=10)box(d.width,.08,d.depth,pad.material,pad.position.x,-.07,pad.position.z,airport);}
// A reusable jet model, facing +X, with swept wings, turbine nacelles and retractable wheels.
const airportPlane=new THREE.Group();scene.add(airportPlane);airportPlane.userData.aircraft=true;
const fuselageProfile=[[.03,-4.2],[.23,-3.65],[.42,-2.9],[.48,-2],[.48,2.8],[.37,3.6],[.16,4.15],[0,4.4]].map(([r,y])=>new THREE.Vector2(r,y));const fuselage=part(new THREE.LatheGeometry(fuselageProfile,20),'#f3fbff',0,1.05,0,airportPlane);fuselage.rotation.z=-Math.PI/2;
function aircraftWing(points,y,color){const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,z*.8):shape.moveTo(x,z*.8));shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.09,bevelEnabled:false,steps:1});geo.rotateX(Math.PI/2);return part(geo,color,0,y,0,airportPlane);}
aircraftWing([[1,.25],[-.8,4.8],[-2.1,4.8],[-1.2,.25]],1.02,'#bedeea');aircraftWing([[1,-.25],[-.8,-4.8],[-2.1,-4.8],[-1.2,-.25]],1.02,'#bedeea');aircraftWing([[-2.7,.2],[-3.35,2.1],[-4,2.1],[-3.7,.2]],1.15,'#70b7d2');aircraftWing([[-2.7,-.2],[-3.35,-2.1],[-4,-2.1],[-3.7,-.2]],1.15,'#70b7d2');
const finShape=new THREE.Shape();finShape.moveTo(-4.05,1.15);finShape.lineTo(-3.95,3.1);finShape.lineTo(-3.1,2.9);finShape.lineTo(-2.4,1.2);finShape.closePath();const finGeo=new THREE.ExtrudeGeometry(finShape,{depth:.1,bevelEnabled:false,steps:1});part(finGeo,'#378faf',0,0,-.05,airportPlane);
const aircraftWindows=new THREE.MeshStandardMaterial({color:'#294957',roughness:.38,metalness:.12,side:THREE.DoubleSide,emissive:'#ffe3a6',emissiveIntensity:.02});
function aircraftWindow(x,width,side,cockpit=false){const vertices=[],indices=[],rows=3,columns=5,lower=cockpit?.2:.27,upper=cockpit?.63:.53;function radiusAt(ax){for(let i=1;i<fuselageProfile.length;i++){const a=fuselageProfile[i-1],b=fuselageProfile[i];if(ax<=b.y)return THREE.MathUtils.lerp(a.x,b.x,THREE.MathUtils.clamp((ax-a.y)/(b.y-a.y),0,1));}return .01;}
for(let i=0;i<=columns;i++)for(let j=0;j<=rows;j++){const ax=x-width/2+width*i/columns,a=THREE.MathUtils.lerp(lower,upper,j/rows),r=radiusAt(ax)+.002;vertices.push(ax,1.05+r*Math.sin(a),side*r*Math.cos(a));if(i<columns&&j<rows){const n=i*(rows+1)+j;indices.push(n,n+rows+1,n+1,n+1,n+rows+1,n+rows+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const pane=part(g,aircraftWindows,0,0,0,airportPlane);pane.name='Fuselage-fitted window';}
for(const side of[-1,1]){for(let x=-2.4;x<2.6;x+=.43)aircraftWindow(x,.145,side);aircraftWindow(3.16,.53,side,true);const engine=cyl(.29,1.2,'#f3fbff',-.25,.65,side*2,airportPlane);engine.rotation.z=Math.PI/2;const intake=cyl(.23,.04,'#335365',.36,.65,side*2,airportPlane);intake.rotation.z=Math.PI/2;}
// One curved, opaque door mesh follows the fuselage with a flush frame and inset window.
const aircraftDoorVertices=[],aircraftDoorBuckets=[[],[],[]],doorColumns=8,doorRows=10;function doorRadius(ax){for(let i=1;i<fuselageProfile.length;i++){const a=fuselageProfile[i-1],b=fuselageProfile[i];if(ax<=b.y)return THREE.MathUtils.lerp(a.x,b.x,(ax-a.y)/(b.y-a.y));}return .01;}
for(let row=0;row<=doorRows;row++)for(let col=0;col<=doorColumns;col++){const v=row/doorRows,u=col/doorColumns,inset=.025*Math.max(0,1-Math.sin(Math.PI*v)*5),x=2.8+THREE.MathUtils.lerp(-.16+inset,.16-inset,u),angle=THREE.MathUtils.lerp(-.5,.72,v),r=doorRadius(x)+.004;aircraftDoorVertices.push(x,1.05+r*Math.sin(angle),r*Math.cos(angle));if(row<doorRows&&col<doorColumns){const n=row*(doorColumns+1)+col,edge=row===0||row===doorRows-1||col===0||col===doorColumns-1,window=row>=6&&row<=7&&col>=3&&col<=4,bucket=aircraftDoorBuckets[edge?0:window?2:1];bucket.push(n,n+1,n+doorColumns+1,n+1,n+doorColumns+2,n+doorColumns+1);}}
const aircraftDoorGeometry=new THREE.BufferGeometry();aircraftDoorGeometry.setAttribute('position',new THREE.Float32BufferAttribute(aircraftDoorVertices,3));aircraftDoorGeometry.setIndex(aircraftDoorBuckets.flat());let doorIndex=0;for(let i=0;i<3;i++){aircraftDoorGeometry.addGroup(doorIndex,aircraftDoorBuckets[i].length,i);doorIndex+=aircraftDoorBuckets[i].length;}aircraftDoorGeometry.computeVertexNormals();const aircraftDoor=part(aircraftDoorGeometry,['#8faebb','#e6f3f8','#294957'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.65,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false})),0,0,0,airportPlane);aircraftDoor.renderOrder=1;aircraftDoor.name='Flush curved aircraft entry door';
const aircraftGear=new THREE.Group();aircraftGear.name="aircraft-landing-gear";airportPlane.add(aircraftGear);for(const [x,z] of[[2.5,0],[-.65,-.5],[-.65,.5]]){beam([x,.25,z],[x,.75,z],.045,'#6c8b9c',aircraftGear);const wheel=cyl(.17,.14,'#304754',x,.21,z,aircraftGear);wheel.rotation.x=Math.PI/2;}

const airportPlanes=[airportPlane,airportPlane.clone(true)];airportPlanes[1].userData={aircraft:true};scene.add(airportPlanes[1]);
function airportPath(points){const c=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,.15,z)),false,'centripetal');c.arcLengthDivisions=600;c.updateArcLengths();return c;}
const airportTaxiOut=airportPath([[25.25,-48],[21,-48],[18,-48],[15,-48]]),airportTaxiIn=new THREE.CurvePath();
const taxiPoint=(x,z)=>new THREE.Vector3(x,.15,z);airportTaxiIn.add(new THREE.LineCurve3(taxiPoint(-15,-37.5),taxiPoint(25.25,-37.5)));airportTaxiIn.add(new THREE.QuadraticBezierCurve3(taxiPoint(25.25,-37.5),taxiPoint(30.5,-37.5),taxiPoint(30.5,-40.3)));airportTaxiIn.add(new THREE.LineCurve3(taxiPoint(30.5,-40.3),taxiPoint(30.5,-45.2)));airportTaxiIn.add(new THREE.QuadraticBezierCurve3(taxiPoint(30.5,-45.2),taxiPoint(30.5,-48),taxiPoint(25.25,-48)));airportTaxiIn.arcLengthDivisions=1000;airportTaxiIn.updateArcLengths();
// A compact north-side parking bay and a narrow cross-link connect both runways without broad floor slabs.
function airfieldSurface(points,name,color='#46545e'){const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const g=new THREE.ShapeGeometry(shape);g.rotateX(-Math.PI/2);const surface=part(g,color,0,.19,0,airport);surface.name=name;return surface;}
const airportTaxiway=airfieldSurface([[26.25,-45.2],[36.25,-45.2],[36.25,-40.3],[26.25,-40.3]],'Widened runway turning connection');
// Adjacent end pads widen the turn without layering a second surface over either runway.
const runwayTurnPads=[airfieldSurface([[32.25,-50.8],[36.25,-50.8],[36.25,-45.2],[32.25,-45.2]],'Departure runway widened turning pad'),airfieldSurface([[32.25,-40.3],[36.25,-40.3],[36.25,-34.7],[32.25,-34.7]],'Arrival runway widened turning pad')];

const runwayLinkStripes=[];for(let i=0;i<11;i++){const z=-49.75+i*1.4;const stripe=box(3.2,.012,.24,'#f8fdff',30.5,.214,z,airport);stripe.name='Even runway connector stripe';runwayLinkStripes.push(stripe);}
const passengerBay=airfieldSurface([[20.25,-56.3],[30.25,-56.3],[32.25,-54],[32.25,-50.8],[18.25,-50.8],[18.25,-54]],'Northern passenger aircraft bay','#9bb6c7');
for(const z of[-55.9,-51.1])box(10,.012,.07,'#f8fdff',26.25,.201,z,airport);box(.07,.012,3.8,'#f8fdff',21.25,.201,-53.5,airport);
// Runway extensions now meet the terminal apron without extra taxiway floor strips.
const flightRoute=new THREE.CatmullRomCurve3([[-18,.15,-48],[-32,1,-48],[-49,5,-48],[-72,14,-43],[-87,22,-36],[-89,22,10],[-86,22,62],[-65,22,93],[-20,22,95],[60,22,95],[120,22,93],[148,22,65],[148,22,5],[132,22,-35],[85,22,-49],[10,22,-49],[-60,22,-49],[-83,20,-47],[-90,14,-37.5],[-76,9,-37.5],[-60,4.1,-37.5],[-45,.15,-37.5]].map(p=>new THREE.Vector3(...p)),false,'centripetal');flightRoute.arcLengthDivisions=1800;flightRoute.updateArcLengths();
function sampleFlightPoint(q){const p=flightRoute.getPointAt(THREE.MathUtils.clamp(q,0,1));p.x=THREE.MathUtils.clamp(p.x,-91,151);p.z=THREE.MathUtils.clamp(p.z,-51,102.4);if(p.y>21.5)p.y=21.5+.8*(1-Math.exp(-(p.y-21.5)/.8));const lift=THREE.MathUtils.smoothstep(q,0,.06)*THREE.MathUtils.smoothstep(1-q,0,.06);p.y=.15+Math.max(0,p.y-.15)*lift;return p;}
const takeoffJoinSpeed=sampleFlightPoint(.0001).distanceTo(sampleFlightPoint(0))/.0001*.6/56,landingJoinSpeed=sampleFlightPoint(1).distanceTo(sampleFlightPoint(.9999))/.0001*.6/56;
const airportService={clock:0,cycle:128,phase:'parked',completedLoops:0,planes:[]};
function updateAircraftLandingGear(plane,phase,height,time,dt){const gear=plane.getObjectByName('aircraft-landing-gear'),target=phase==='city flight'?(time<68?1-THREE.MathUtils.smoothstep(height,.8,3.5):1-THREE.MathUtils.smoothstep(height,3,8)):1;let extension=gear.userData.extension??target;extension=THREE.MathUtils.damp(extension,target,3.2,Math.max(0,dt));if(extension<.001)extension=0;if(extension>.999)extension=1;gear.userData.extension=extension;gear.userData.target=target;gear.position.y=(1-extension)*.68;for(const child of gear.children){child.userData.gearRestZ??=child.position.z;child.position.z=child.userData.gearRestZ*(.5+.5*extension);}gear.visible=extension>.005;}
function updateAirport(dt){airportService.clock+=Math.max(0,dt);updateAirportRoadTraffic(airportService.clock);airportService.completedLoops=Math.floor(airportService.clock/airportService.cycle);airportService.planes=[];for(let index=0;index<2;index++){const plane=airportPlanes[index],t=(airportService.clock+index*64)%128;let p,heading,pitch=0,bank=0,phase,taxiProgress=0;function along(curve,u,airborne=false){const q=THREE.MathUtils.clamp(u,0,1);let v;if(airborne){p=sampleFlightPoint(q);v=sampleFlightPoint(Math.min(1,q+.001)).sub(sampleFlightPoint(Math.max(0,q-.001))).normalize();}else{p=curve.getPointAt(q);v=curve.getTangentAt(q).normalize();}heading=Math.atan2(-v.z,v.x);if(airborne){pitch=THREE.MathUtils.clamp(Math.atan2(v.y,Math.hypot(v.x,v.z)),-Math.PI/9,Math.PI/9);const next=sampleFlightPoint(Math.min(1,q+.006)).sub(p).normalize(),turn=Math.atan2(v.x*next.z-v.z*next.x,v.x*next.x+v.z*next.z);bank=THREE.MathUtils.clamp(turn*1.6,-.045,.045);}}
if(t<22){phase='parked';p=new THREE.Vector3(25.25,.15,-48);heading=Math.PI;}else if(t<32){phase='taxi out';along(airportTaxiOut,THREE.MathUtils.smoothstep(t,22,32));}else if(t<40){phase='takeoff';const u=(t-32)/8;p=new THREE.Vector3(15-33*((3-takeoffJoinSpeed*8/33)*u*u+(takeoffJoinSpeed*8/33-2)*u*u*u),.15,airportRunway.takeoffZ);heading=Math.PI;}else if(t<96){phase='city flight';const u=(t-40)/56;along(flightRoute,.6*u+1.2*u*u-.8*u*u*u,true);}else if(t<104){phase='landing';const u=(t-96)/8;p=new THREE.Vector3(-45+30*((-2*u*u*u+3*u*u)+(landingJoinSpeed*8/30)*(u*u*u-2*u*u+u)+(2*8/30)*(u*u*u-u*u)),.15,airportRunway.landingZ);heading=0;}else{phase='taxi in';const u=(t-104)/24;taxiProgress=(-2*u*u*u+3*u*u)+(2*24/airportTaxiIn.getLength())*(u*u*u-2*u*u+u);along(airportTaxiIn,taxiProgress);}
p.z+=airport.position.z;plane.position.copy(p);const pose=plane.userData.pose??{yaw:heading,pitch,bank};pose.yaw+=Math.atan2(Math.sin(heading-pose.yaw),Math.cos(heading-pose.yaw))*(1-Math.exp(-2.5*Math.max(0,dt)));pose.pitch=THREE.MathUtils.damp(pose.pitch,pitch,1.8,Math.max(0,dt));pose.bank=THREE.MathUtils.damp(pose.bank,bank,1.5,Math.max(0,dt));plane.userData.pose=pose;plane.rotation.set(0,pose.yaw,0);plane.rotateZ(pose.pitch);plane.rotateX(pose.bank);updateAircraftLandingGear(plane,phase,p.y,t,dt);plane.userData.flightPhase=phase;airportService.planes.push({phase,time:t,taxiProgress,runway:phase==='takeoff'?'takeoff':phase==='landing'?'landing':null});if(index===0)airportService.phase=phase;}updateBoardingBridge(dt);}
updateAirport(0);
const aircraftDoorLightMaterial=aircraftDoor.material[2];
// A cool studio environment gives the glass, lacquer and pipework broad reflections.
function makeGlacierStudio() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [offset, color] of [[0,'#5876b5'], [.35,'#d7edff'], [.51,'#839fda'], [.59,'#284b98'], [1,'#bdd9fe']]) {
    gradient.addColorStop(offset, color);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(38, 35, 112, 31);
  ctx.fillRect(335, 56, 12, 88);
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const nightPanels=[solarGlass,...['#6f9fb8','#517f97','#88c5db','#8bb8cb','#9acbdc','#88bed2','#76afc7'].map(material)];
for(const panel of nightPanels)panel.emissive.set('#79d6ff');
const dayNightState={daylight:1,night:0},nightSky=new THREE.Color('#102237'),daySky=new THREE.Color('#eaf2f5');let lastDayNightUpdate=-Infinity,lightingOverride='day',lightingBlend=null,sceneView='day',sceneViewSwitching=false,sceneSketchMix=0;
function updateDayNight(date=new Date()){const minutes=date.getHours()*60+date.getMinutes()+date.getSeconds()/60,daylight=lightingBlend??(lightingOverride===null?Math.min(THREE.MathUtils.smoothstep(minutes,330,420),1-THREE.MathUtils.smoothstep(minutes,1020,1110)):lightingOverride==='day'?1:0),night=1-daylight;dayNightState.daylight=daylight;dayNightState.night=night;document.body?.style?.setProperty('--glass-night',String(night));scene.background.copy(nightSky).lerp(daySky,daylight);scene.background.lerp(new THREE.Color('#f3f1e9'),sceneSketchMix);skyLight.intensity=.38+2.62*daylight;sun.intensity=THREE.MathUtils.lerp(.08+3.22*daylight,.7,sceneSketchMix);renderer.toneMappingExposure=1.05+.2*daylight;streetLampMaterial.emissiveIntensity=.05+3*night;stationOpaqueGlass.emissiveIntensity=1.8*night;airfieldGlow.emissiveIntensity=.3+2*night;clockDialMaterial.emissiveIntensity=0;clockTickMaterial.emissiveIntensity=0;for(const material of Object.values(clockHandMaterials))material.emissiveIntensity=0;platformAccentMaterial.emissiveIntensity=.06+1.1*night;shipWindowMaterial.emissiveIntensity=1.2*night;for(const material of[aircraftWindows,vehicleWindows,steelVehicleWindowMaterial,marineCabWindowMaterial])material.emissiveIntensity=.02+2.2*night;aircraftDoorLightMaterial.emissive.set('#ffe3a6');aircraftDoorLightMaterial.emissiveIntensity=1.35*night;floodLampMaterial.emissiveIntensity=.04+1.1*night;lightPoolMaterial.opacity=.12*night;lightPools.visible=night>.01;for(const light of factoryFloodlights)light.intensity=220*(light.userData.intensityScale??1)*night;busGlazing.emissiveIntensity=.98*night;tankerLamp.emissiveIntensity=.94*night;trainMaterials.get(tankerLamp.uuid).emissiveIntensity=.94*night;for(const material of engineCabMaterials)material.emissiveIntensity=.035+1.15*night;for(const finish of reflectiveWallMaterials)finish.envMapIntensity=.08+(finish.userData.factoryReflection?.42:.24)*daylight;glass.emissive.set('#72d9ff');glass.emissiveIntensity=.85*night;cyan.emissiveIntensity=.4+1.55*night;
for(const panel of nightPanels)panel.emissiveIntensity=1.05*night;document.body?.classList.toggle('night-mode',night>.5);const button=document.querySelector('#day-night');button?.setAttribute('aria-pressed',String(night>.5));button?.setAttribute('aria-label',night>.5?'Switch to day mode':'Switch to night mode');button?.setAttribute('title',night>.5?'Switch to day mode':'Switch to night mode');if(globalThis.atlas?.setView)updateSceneViewButton();}
function toggleDayNight(){lightingOverride=dayNightState.night>=.5?'day':'night';updateDayNight();}
// Reference-inspired low-poly vehicles; preserve the established wheel contacts and traffic envelopes.
const vehicleWindows=new THREE.MeshStandardMaterial({toneMapped:false,color:'#243746',roughness:.32,metalness:.12,emissive:'#ffe3a6',emissiveIntensity:.02});
const vehicleTyres=new THREE.MeshStandardMaterial({color:'#25313b',roughness:.95});
const vehicleHubs=new THREE.MeshStandardMaterial({color:'#b7c8d4',roughness:.4,metalness:.45});
const vehicleRoundedGeometry=new Map();
function vehicleBlock(w,h,d,color,x,y,z,parent,r=.035){const key=[w,h,d,r].join(':');if(!vehicleRoundedGeometry.has(key)){const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(w-2*r,0);shape.lineTo(w-2*r,h-2*r);shape.lineTo(0,h-2*r);shape.closePath();const geometry=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geometry.translate(-w/2+r,-h/2+r,-d/2+r);vehicleRoundedGeometry.set(key,geometry);}return part(vehicleRoundedGeometry.get(key),color,x,y,z,parent);}
function referenceCar(group,index,zForward=false){group.clear();const model=new THREE.Group();model.scale.set(.92,1,.9);if(zForward)model.rotation.y=-Math.PI/2;group.add(model);
const styles=['short pickup','police SUV','taxi','compact','striped hatch','long pickup','sedan'];
const style=styles[index%styles.length],color=['#45cdaa','#304c60','#f0bd51','#75c7ae','#65bce5','#527fa3','#49aa93'][index%styles.length];
const pickup=style.endsWith('pickup'),van=style==='police SUV',sedan=style==='sedan',top=style==='compact'?1.19:van?1.08:.98;
vehicleBlock(1.6,.37,.77,color,0,.415,0,model);vehicleBlock(1.49,.075,.74,'#344650',0,.24,0,model,.02);
// A sloped glass cabin, coloured roof, and body pillars define the silhouette.
const rear=pickup?(style==='long pickup'?-.04:-.19):van?-.70:sedan?-.48:-.59;
const roofRear=rear+(pickup||van?.04:.13),roofFront=van||pickup?.36:.19;
const profile=new THREE.Shape();profile.moveTo(rear,.59);profile.lineTo(.48,.59);profile.lineTo(roofFront,top-.055);profile.lineTo(roofRear,top-.055);profile.closePath();const cabinGeometry=new THREE.ExtrudeGeometry(profile,{depth:.63,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});cabinGeometry.translate(0,0,-.315);part(cabinGeometry,vehicleWindows,0,0,0,model);
vehicleBlock(roofFront-roofRear+.04,.065,.68,van?'#eff8fa':color,(roofRear+roofFront)/2,top-.025,0,model,.02);
if(pickup){
  box(rear+.73,.018,.62,'#36555c',(rear-.77)/2,.609,0,model);
  for(const side of[-1,1])box(rear+.79,.17,.05,color,(rear-.79)/2,.675,side*.35,model);
  for(const x of[-.766,rear])box(.05,.17,.73,color,x,.675,0,model);
}
if(van)for(const side of[-1,1]){
  box(.68,.23,.016,'#edf6f8',.04,.465,side*.389,model);
  box(.13,.08,.23,side<0?'#5bbad9':'#eea34e',-.08,top+.05,side*.12,model);
}
if(style==='taxi')vehicleBlock(.24,.12,.27,'#ffe59c',-.04,top+.065,0,model,.015);
if(style==='striped hatch')for(const z of[-.075,.075]){
  box(roofFront-roofRear,.008,.065,'#f2fbfa',(roofFront+roofRear)/2,top+.01,z,model);
  box(.24,.008,.065,'#f2fbfa',.64,.605,z,model);
}
group.name=style;
for(const side of[-1,1]){box(.046,top-.61,.025,color,-.12,(top+.59)/2,side*.333,model);box(.78,.035,.027,color,-.1,.605,side*.338,model);box(.13,.022,.022,'#d7e5ec',-.27,.56,side*.392,model);box(.035,.035,.025,'#d0dde4',.29,.66,side*.414,model);}
for(const dx of[-.5,.5])for(const dz of[-.39,.39]){const wheel=cyl(.19,.1,vehicleTyres,dx,.25,dz,model);wheel.rotation.x=Math.PI/2;const hub=cyl(.108,.105,vehicleHubs,dx,.25,dz,model);hub.rotation.x=Math.PI/2;}
vehicleBlock(.035,.075,.4,'#263c48',.804,.39,0,model,.018);for(const side of[-1,1]){vehicleBlock(.035,.105,.14,'#fff1be',.803,.47,side*.245,model,.012);vehicleBlock(.035,.09,.15,'#d96e6b',-.803,.47,side*.245,model,.012);}box(.02,.065,.2,'#e6eef1',.82,.32,0,model);box(.02,.06,.2,'#e6eef1',-.82,.32,0,model);group.userData.referenceVehicleStyle=style;}
cars.forEach((c,i)=>referenceCar(c.group,i));parkedFuelCars.forEach((g,i)=>referenceCar(g,i+5,true));harbourVehicles.filter(v=>!v.truck).forEach((v,i)=>referenceCar(v.group,i+5));
// Three additional cars follow the northern connector, mountain pass and existing middle avenue in one continuous circuit.
const northLanePoints=[];for(let i=0;i<=300;i++){const p=airportRoadRoute.getPointAt(i/300),v=airportRoadRoute.getTangentAt(i/300),side=new THREE.Vector3(-v.z,0,v.x).normalize();northLanePoints.push(p.clone().addScaledVector(side,.75));}
let passJoin=0,passJoinDistance=Infinity;for(let i=0;i<=1000;i++){const p=westernPassRoute.getPointAt(i/1000),d=Math.hypot(p.x+92.5,p.z-28);if(d<passJoinDistance){passJoinDistance=d;passJoin=i/1000;}}
for(let i=1;i<=120;i++){const t=passJoin+(1-passJoin)*i/120,p=westernPassRoute.getPointAt(t),v=westernPassRoute.getTangentAt(t),side=new THREE.Vector3(-v.z,0,v.x).normalize();p.addScaledVector(side,-.75);p.y=westernPassSurface(p);northLanePoints.push(p);}
for(let x=-52;x<=56;x+=2)northLanePoints.push(new THREE.Vector3(x,roadSurfaceHeight(x),2.1+roadShift(x)));
for(const [x,z]of[[58,2.1],[60.1,1.8],[61.5,.6],[61.8,-1],[61.8,-8],[61.8,-18],[61.8,-26.5],[61.5,-28.6],[60,-30.2]])northLanePoints.push(new THREE.Vector3(x,-.03,z));
const northTrafficRoute=new THREE.CatmullRomCurve3(northLanePoints,true,'centripetal');northTrafficRoute.arcLengthDivisions=3000;northTrafficRoute.updateArcLengths();
for(let i=0;i<3;i++){const group=cars[i].group.clone(true);group.userData={steeringReady:false};group.rotation.set(0,0,0);scene.add(group);northRoadVehicles.push({group,route:northTrafficRoute,distance:22+i*65,baseSpeed:1.55+i*.08,motionSpeed:1.55+i*.08,completedLaps:0});}
function updateNorthernTraffic(dt){trafficSnapshot=null;for(const vehicle of northRoadVehicles){const length=vehicle.route.getLength();let step=safeRoadStep(vehicle,vehicle.baseSpeed*dt);vehicle.motionSpeed=THREE.MathUtils.damp(vehicle.motionSpeed,dt>0?step/dt:vehicle.baseSpeed,3,dt);step=Math.min(step,vehicle.motionSpeed*dt);vehicle.distance+=step;if(vehicle.distance>=length){vehicle.distance%=length;vehicle.completedLaps++;}const p=vehicle.route.getPointAt(vehicle.distance/length),v=drivingDirection(vehicle.route,vehicle.distance,1);vehicle.group.position.set(p.x,0,p.z);smoothVehicleYaw(vehicle.group,Math.atan2(-v.z,v.x),dt);const pitch=Math.atan2(v.y,Math.hypot(v.x,v.z));vehicle.group.rotation.z=THREE.MathUtils.damp(vehicle.group.rotation.z,pitch,8,dt);let y=-Infinity;for(const point of carWheelContacts){wheelContact.set(...point).applyEuler(vehicle.group.rotation);y=Math.max(y,p.y+v.y/Math.max(.001,Math.hypot(v.x,v.z))*(wheelContact.x*v.x+wheelContact.z*v.z)/Math.max(.001,Math.hypot(v.x,v.z))-wheelContact.y);}vehicle.group.position.y=y;}}
updateNorthernTraffic(0);
const referenceTankers=[...hydrogenTrucks,fuellingTruck,...harbourVehicles.filter(v=>v.truck).map(v=>v.group),...harbourParkedTrucks];
for(const truck of[...harbourVehicles.map(v=>v.group),...harbourParkedTrucks])truck.traverse(mesh=>{if(mesh.isMesh&&mesh.material===glass)mesh.material=vehicleWindows;});
referenceTankers.forEach((truck,i)=>{truck.scale.x*=.9;truck.userData.laneFitted=true;truck.traverse(mesh=>{if(mesh.isMesh&&mesh.material===glass)mesh.material=vehicleWindows;});const front=hydrogenTrucks.includes(truck)?2.35:2.1,cabZ=hydrogenTrucks.includes(truck)?1.72:1.5;for(const side of[-1,1]){vehicleBlock(.032,.76,.87,'#536f80',side*.754,1.08,cabZ,truck,.012);vehicleBlock(.032,.72,.83,'#b7d4dd',side*.77,1.08,cabZ,truck,.012);box(.025,.04,.16,'#314958',side*.799,1.04,cabZ-.23,truck);vehicleBlock(.025,.36,.63,vehicleWindows,side*.796,1.31,cabZ,truck,.008);box(.025,.035,.19,'#859eac',side*.75,1.04,cabZ-.15,truck);vehicleBlock(.025,.13,.17,'#ecf4f7',side*.79,1.18,cabZ+.41,truck,.012);}vehicleBlock(1.38,.13,.08,'#3c5360',0,.66,front+.015,truck,.02);box(.56,.15,.027,'#344b58',0,.89,front+.025,truck);for(const side of[-1,1])box(.22,.12,.03,'#fff0be',side*.48,.9,front+.03,truck);truck.userData.referenceVehicleStyle='hydrogen tanker';});
const reflectiveWallMaterials=[];function applySoftWallReflections(){const finishes=new Map();scene.traverse(mesh=>{if(!mesh.isMesh)return;for(let p=mesh;p;p=p.parent)if(p.userData.industrialDeliveryTruck)return;let factoryFinish=false;for(let p=mesh.parent;p;p=p.parent)if(p===steel||p===warehouse||p===welding){factoryFinish=true;break;}const roof=factoryFinish&&mesh.userData.factoryRoof;if((!roof&&(mesh.geometry.type!=='BoxGeometry'||mesh.geometry.parameters.height<.65))||mesh.material.transparent||!mesh.material.color)return;const color=mesh.material.color;if(color.r<.62||color.g<.68||color.b<.7)return;const original=mesh.material,finishKey=original.uuid+(factoryFinish?':factory':':standard');if(!finishes.has(finishKey)){const finish=new THREE.MeshPhysicalMaterial({color:original.color.clone(),roughness:factoryFinish?.52:.44,metalness:factoryFinish?.12:.035,clearcoat:factoryFinish?.22:.16,clearcoatRoughness:.55,envMapIntensity:factoryFinish?.5:.32});finish.userData.factoryReflection=factoryFinish;finish.clippingPlanes=original.clippingPlanes;finish.clipIntersection=original.clipIntersection;finish.clipShadows=original.clipShadows;finish.side=original.side;finishes.set(finishKey,finish);reflectiveWallMaterials.push(finish);}mesh.material=finishes.get(finishKey);});if(!renderer.isWebGLRenderer)return;const studio=new THREE.Scene();studio.background=new THREE.Color('#d9e8ee');function reflectionBox(w,h,d,color,x,y,z){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}));mesh.position.set(x,y,z);studio.add(mesh);}reflectionBox(180,.4,180,'#b4c8d1',0,-8,0);reflectionBox(65,.3,65,'#f9feff',0,28,0);reflectionBox(5,20,35,'#eefaff',-22,9,3);reflectionBox(30,16,4,'#c1dde8',8,5,-24);for(let i=0;i<6;i++)reflectionBox(4+i%2,5+(i%3)*4,5,i%2?'#9cbfce':'#d0e4ed',-18+i*7,-3+(i%3)*2,18);const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,.08,.1,120);for(const finish of reflectiveWallMaterials){finish.envMap=environment.texture;finish.needsUpdate=true;}pmrem.dispose();studio.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.dispose();mesh.material.dispose();}});}applySoftWallReflections();
updateDayNight();
// Trim mountain-side planting against the actual road footprints and finish it with clear curb dividers.
scene.updateMatrixWorld(true);const mountainRoadObstacles=[];
function roadObstacle(route,width,height,shift=false){const points=[];for(let i=0;i<=500;i++){const p=route.getPointAt(i/500);if(shift)p.z+=roadShift(p.x);p.y=height(p);points.push(p);}const obstacle={points,width};mountainRoadObstacles.push(obstacle);return obstacle;}
roadObstacle(airportRoadRoute,1.75,()=>-.03);roadObstacle(westernPassRoute,1.75,westernPassSurface);
const mountainMiddleRoute=new THREE.CatmullRomCurve3(Array.from({length:70},(_,i)=>{const x=-54+i*4/69;return new THREE.Vector3(x,0,3+roadShift(x));}));roadObstacle(mountainMiddleRoute,1.75,p=>p.x>=-50?bridgeHeight(p.x)+.035:-.025);
function obstacleClearance(p,obstacle){let best=Infinity;const points=obstacle.points;for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],dx=b.x-a.x,dz=b.z-a.z,t=THREE.MathUtils.clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.000001,dx*dx+dz*dz),0,1),y=THREE.MathUtils.lerp(a.y,b.y,t);if(Math.abs(p.y-y)>.3)continue;best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)-obstacle.width);}return best;}
function mountainRoadClearance(p){return Math.min(...mountainRoadObstacles.map(obstacle=>obstacleClearance(p,obstacle)));}
// The legacy verges are discarded below; do not clip geometry that will never be shown.
const grassRoadTrimStats={meshes:0,removedTriangles:0},trimmedGrassMeshes=[];
const mountainCurbs=new THREE.Group();mountainCurbs.name='Mountain road curb dividers';scene.add(mountainCurbs);
// Road and garden boundaries are built once by the joined-landscape pass below.

// Rebuild landscaping from the road network only; discard every legacy grass patch and tree.
for(const entry of treeModels)entry.group.removeFromParent();treeModels.length=0;treeIndex=0;
const oldGrass=[];scene.traverse(mesh=>{if(mesh.isMesh&&mesh.material?.color&&['b4e884','a2cc79'].includes(mesh.material.color.getHexString()))oldGrass.push(mesh);});for(const mesh of oldGrass)mesh.removeFromParent();
const freshRoadsideLandscaping=new THREE.Group();freshRoadsideLandscaping.name='Fresh road verges and evenly spaced trees';scene.add(freshRoadsideLandscaping);const roadsideRoads=[],freshRoadsideMeshes=[],roadsideTreeCandidates=[];
function roadsideLine(points){const curve=new THREE.CurvePath();for(let i=1;i<points.length;i++)curve.add(new THREE.LineCurve3(new THREE.Vector3(...points[i-1]),new THREE.Vector3(...points[i])));curve.updateArcLengths();return curve;}
function roadsideRoad(name,route,halfWidth,height,gap=.2,allow=()=>true){const road={name,route,halfWidth,height,gap,allow,index:roadsideRoads.length,length:route.getLength()};roadsideRoads.push(road);return road;}
const mainRoad=roadsideLine(Array.from({length:130},(_,i)=>{const x=-54+i*115/129;return [x,0,3+roadShift(x)];}));
roadsideRoad('Central avenue',mainRoad,1.9,p=>roadSurfaceHeight(p.x),.15,p=>!(p.x>-50&&p.x<-20));
roadsideRoad('North south avenue',roadsideLine([[61,0,northDistrictEdge],[61,0,47.5]]),1.6,()=>-.03,.55);
roadsideRoad('East avenue',roadsideLine([[104.5,0,northDistrictEdge],[104.5,0,47.5]]),1.7,()=>-.03,.5);
roadsideRoad('Coastal avenue',roadsideLine([[-42,0,47.5],[164,0,47.5]]),1.7,p=>southBridgeSurface(p.x),.45,p=>!(p.x>-34&&p.x<-9));
roadsideRoad('Western mountain road',westernPassRoute,1.7,westernPassSurface,.3);
roadsideRoad('Northwest airport road',airportRoadRoute,1.7,()=>-.03,.15);
const stationDropoffWorld=stationDropoff.clone();stationDropoffWorld.curves.forEach(c=>{c.v1.x+=rail.position.x;c.v2.x+=rail.position.x;});stationDropoffWorld.updateArcLengths();roadsideRoad('Station drop off',stationDropoffWorld,1.4,()=>.205,.2);
const harbourWorldRoad=connectedPlantPath([[51.5,52],[51.5,72.8],[115.5,72.8],[115.5,47.5],[51.5,47.5]]);roadsideRoad('Ammonia service road',harbourWorldRoad,1.5,p=>harbourDrivingSurface(p),.1,p=>p.z>=52.8&&p.z<=69.5);
// Access drives cut breaks in the verges at their actual road openings.
const roadsideCutouts=[{x1:38,x2:42,z1:4.5,z2:9.5},{x1:16.55,x2:18.85,z1:4.5,z2:7},{x1:-34,x2:-9,z1:43,z2:52},{x1:37,x2:42,z1:-2.9,z2:1.15},{x1:-97.3,x2:56.98,z1:-57.6,z2:-33.3},{x1:56,x2:62,z1:-54.2,z2:-47.8},{x1:56,x2:62,z1:-40.2,z2:-33.8},{x1:62.5,x2:68.6,z1:-5,z2:0},{x1:92.8,x2:102.8,z1:-5,z2:0},{x1:62.5,x2:71.3,z1:28.3,z2:33.7},{x1:93.3,x2:103,z1:28.3,z2:33.7},{x1:6.6,x2:11.4,z1:43.2,z2:50},{x1:20.6,x2:25.4,z1:43.2,z2:50},{x1:39.7,x2:44.3,z1:42.8,z2:47},{x1:55.8,x2:60,z1:36,z2:40},{x1:47.5,x2:55,z1:48,z2:54},{x1:111.4,x2:119.5,z1:48,z2:54},{x1:53.7,x2:62,z1:-38.5,z2:-33.5}];for(const z of[-35,-5,25])roadsideCutouts.push({x1:105.9,x2:113,z1:z-4,z2:z+4});
const roadsideGrid=new Map(),gridSize=8;for(const road of roadsideRoads){road.points=[];const n=Math.ceil(road.length/.7);for(let i=0;i<=n;i++){const p=road.route.getPointAt(i/n);p.y=road.height(p);road.points.push(p);}for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],margin=road.halfWidth+3;for(let gx=Math.floor((Math.min(a.x,b.x)-margin)/gridSize);gx<=Math.floor((Math.max(a.x,b.x)+margin)/gridSize);gx++)for(let gz=Math.floor((Math.min(a.z,b.z)-margin)/gridSize);gz<=Math.floor((Math.max(a.z,b.z)+margin)/gridSize);gz++){const key=gx+':'+gz;if(!roadsideGrid.has(key))roadsideGrid.set(key,[]);roadsideGrid.get(key).push({a,b,road});}}}
const roadsideIgnore=new Set([...cars.map(c=>c.group),...northRoadVehicles.map(v=>v.group),...hydrogenTrucks,...refuellingVisits.map(v=>v.car),...freightTrains,...harbourVehicles.map(v=>v.group),...harbourParkedTrucks,...airportPlanes,ammoniaShip,...harbourTugs.map(t=>t.group),...fishingBoats.map(t=>t.group),...factorySmoke.map(t=>t.puff),...rotors,...captureFans]);scene.updateMatrixWorld(true);const roadsideObstacles=[];
scene.traverse(mesh=>{if(!mesh.isMesh||mesh.material?.transparent||(!['BoxGeometry','CylinderGeometry','ConeGeometry','ExtrudeGeometry'].includes(mesh.geometry.type)&&!mesh.userData.mountain))return;for(let p=mesh;p;p=p.parent)if(roadsideIgnore.has(p))return;const b=new THREE.Box3().setFromObject(mesh);if(b.max.y-b.min.y<.22||b.max.y<.35||b.min.y>4||b.max.x-b.min.x<.12||b.max.z-b.min.z<.12)return;const round=mesh.userData.mountain||['ConeGeometry','CylinderGeometry'].includes(mesh.geometry.type);roadsideObstacles.push({b,round,cx:(b.min.x+b.max.x)/2,cz:(b.min.z+b.max.z)/2,rx:(b.max.x-b.min.x)/2,rz:(b.max.z-b.min.z)/2});});
function roadsideEdges(p){const edges=new Map();for(const {a,b,road}of roadsideGrid.get(Math.floor(p.x/gridSize)+':'+Math.floor(p.z/gridSize))??[]){const dx=b.x-a.x,dz=b.z-a.z,t=THREE.MathUtils.clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.000001,dx*dx+dz*dz),0,1),y=THREE.MathUtils.lerp(a.y,b.y,t);if(Math.abs(p.y-y)>.45)continue;const distance=Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)-road.halfWidth;if(distance<(edges.get(road.index)??Infinity))edges.set(road.index,distance);}return edges;}
function roadsideClear(p,road){if(p.x<-97.8||p.x>163.8||p.z<northDistrictEdge+.1||(p.z>63.8&&!(p.x>43.6&&p.x<119.4&&p.z<75.9))||!road.allow(p))return false;if(roadsideCutouts.some(b=>p.x>b.x1&&p.x<b.x2&&p.z>b.z1&&p.z<b.z2))return false;const edges=roadsideEdges(p),own=edges.get(road.index)??Infinity;for(const [i,d]of edges){if(d<.06)return false;if(i!==road.index&&d<2.2&&(d<own-.06||Math.abs(d-own)<=.06&&i<road.index))return false;}for(const o of roadsideObstacles){const b=o.b;if(b.min.y>p.y+2.2||b.max.y<p.y+.4||p.x<b.min.x-.08||p.x>b.max.x+.08||p.z<b.min.z-.08||p.z>b.max.z+.08)continue;if(!o.round||((p.x-o.cx)/(o.rx+.08))**2+((p.z-o.cz)/(o.rz+.08))**2<1)return false;}return true;}
// Cut planting polygons at exact road and driveway edges instead of dropping whole samples.
function landscapeArea(poly){let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a.x*b.z-b.x*a.z;}return area/2;}
function landscapeRect(x1,x2,z1,z2,y=0){return [[x1,z1],[x2,z1],[x2,z2],[x1,z2]].map(([x,z])=>new THREE.Vector3(x,y,z));}
function landscapeHalf(poly,a,b,inside=true){const out=[],cross=p=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x),ok=d=>inside?d>=-1e-8:d<=1e-8;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],d=cross(p),e=cross(q),pIn=ok(d),qIn=ok(e);if(pIn)out.push(p);if(pIn!==qIn)out.push(p.clone().lerp(q,d/(d-e)));}return out;}
function landscapeSubtract(poly,mask){let rest=poly;const out=[];for(let i=0;i<mask.length&&rest.length>=3;i++){const a=mask[i],b=mask[(i+1)%mask.length],piece=landscapeHalf(rest,a,b,false);if(piece.length>=3&&Math.abs(landscapeArea(piece))>1e-7)out.push(piece);rest=landscapeHalf(rest,a,b,true);}return out;}
function landscapeBounds(poly){return {minX:Math.min(...poly.map(p=>p.x)),maxX:Math.max(...poly.map(p=>p.x)),minZ:Math.min(...poly.map(p=>p.z)),maxZ:Math.max(...poly.map(p=>p.z))};}
function landscapeKeys(b){const keys=[];for(let x=Math.floor(b.minX/6);x<=Math.floor(b.maxX/6);x++)for(let z=Math.floor(b.minZ/6);z<=Math.floor(b.maxZ/6);z++)keys.push(x+':'+z);return keys;}
const landscapeMasks=[],landscapeMaskGrid=new Map();
function addLandscapeMask(poly,road=null,height=0){const item={poly,road,height,bounds:landscapeBounds(poly)};landscapeMasks.push(item);for(const key of landscapeKeys(item.bounds)){if(!landscapeMaskGrid.has(key))landscapeMaskGrid.set(key,[]);landscapeMaskGrid.get(key).push(item);}}
for(const road of roadsideRoads){const points=road.route.curves?.every(c=>c.type==='LineCurve3')?road.route.curves.flatMap((c,i)=>i?[c.v2]:[c.v1,c.v2]):road.points;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);if(length<1e-6)continue;const nx=-dz/length,nz=dx/length,w=road.halfWidth+road.gap,ex=dx/length*.015,ez=dz/length*.015;const poly=[[a.x-ex+nx*w,a.z-ez+nz*w],[a.x-ex-nx*w,a.z-ez-nz*w],[b.x+ex-nx*w,b.z+ez-nz*w],[b.x+ex+nx*w,b.z+ez+nz*w]].map(([x,z])=>new THREE.Vector3(x,0,z));if(landscapeArea(poly)<0)poly.reverse();addLandscapeMask(poly,road,(road.height(a)+road.height(b))/2);}}
for(const b of roadsideCutouts)addLandscapeMask(landscapeRect(b.x1,b.x2,b.z1,b.z2));
function clipLandscapeCell(poly,road){const bounds=landscapeBounds(poly),masks=new Set(landscapeKeys(bounds).flatMap(key=>landscapeMaskGrid.get(key)??[]));let pieces=[poly];for(const mask of masks){if(mask.road===road&&["Western mountain road","Northwest airport road"].includes(road.name))continue;if(mask.road&&Math.abs(poly[0].y-mask.height)>.45)continue;const b=mask.bounds;if(b.maxX<=bounds.minX||b.minX>=bounds.maxX||b.maxZ<=bounds.minZ||b.minZ>=bounds.maxZ)continue;pieces=pieces.flatMap(p=>landscapeSubtract(p,mask.poly));if(!pieces.length)break;}for(const o of roadsideObstacles){const b=o.b;if(o.round&&o.cx< -50&&['Western mountain road','Northwest airport road'].includes(road.name))continue;if(b.max.x<=bounds.minX||b.min.x>=bounds.maxX||b.max.z<=bounds.minZ||b.min.z>=bounds.maxZ||b.min.y>poly[0].y+2.2||b.max.y<poly[0].y+.4||b.max.x-b.min.x<.65&&b.max.z-b.min.z<.65)continue;pieces=pieces.flatMap(p=>landscapeSubtract(p,landscapeRect(b.min.x-.04,b.max.x+.04,b.min.z-.04,b.max.z+.04)));}return pieces;}
const vergeWidth=1.8,roadsideMaterial=new THREE.MeshStandardMaterial({color:'#b4e884',roughness:1,side:THREE.DoubleSide});trimmedGrassMeshes.length=0;grassRoadTrimStats.meshes=0;grassRoadTrimStats.removedTriangles=0;
for(const road of roadsideRoads)for(const sign of[-1,1]){await bootStep(78,'Joining roadside green areas');const vertices=[],indices=[],n=Math.ceil(road.length/.65),inner=road.halfWidth+road.gap,outer=inner+vergeWidth;function edge(t,offset){const p=road.route.getPointAt(t),v=road.route.getTangentAt(t),normal=new THREE.Vector3(-v.z,0,v.x).normalize();const centreHeight=road.height(p);p.addScaledVector(normal,sign*offset);p.y=(road.name==='Western mountain road'?centreHeight:road.height(p))+.018;return p;}const cells=road.route.curves?.every(c=>c.type==='LineCurve3')?road.route.curves.map(c=>{const v=c.v2.clone().sub(c.v1).normalize(),normal=new THREE.Vector3(-v.z,0,v.x);return [[c.v1,inner],[c.v1,outer],[c.v2,outer],[c.v2,inner]].map(([p,d])=>{const q=p.clone().addScaledVector(normal,sign*d);q.y=road.height(q)+.018;return q;});}):Array.from({length:n},(_,i)=>[edge(i/n,inner),edge(i/n,outer),edge((i+1)/n,outer),edge((i+1)/n,inner)]);for(let poly of cells){const center=poly.reduce((p,q)=>p.add(q),new THREE.Vector3()).multiplyScalar(.25);if(!road.allow(center)||center.x<-97.8||center.x>163.8||center.z<northDistrictEdge+.1||center.z>63.8&&!(center.x>43.6&&center.x<119.4&&center.z<75.9))continue;if(landscapeArea(poly)<0)poly.reverse();const pieces=clipLandscapeCell(poly,road);if(pieces.length!==1||pieces[0].length!==4)grassRoadTrimStats.removedTriangles+=2;for(const piece of pieces){const k=vertices.length/3;for(const p of piece)vertices.push(p.x,p.y,p.z);for(let j=1;j<piece.length-1;j++)indices.push(k,k+j+1,k+j);}}if(!indices.length)continue;const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const mesh=part(geometry,roadsideMaterial,0,0,0,freshRoadsideLandscaping);mesh.castShadow=false;mesh.name=road.name+(sign===1?' left green verge':' right green verge');Object.assign(mesh.userData,{freshRoadside:true,roadName:road.name,side:sign});freshRoadsideMeshes.push(mesh);trimmedGrassMeshes.push(mesh);grassRoadTrimStats.meshes++;const count=Math.round(road.length/4.8);for(let i=0;i<count;i++){const p=edge((i+.5)/count,inner+vergeWidth/2);if(roadsideClear(p,road))roadsideTreeCandidates.push({x:p.x,z:p.z,road:road.name});}}
scene.updateMatrixWorld(true);const plantingSurfaces=freshRoadsideMeshes.map(mesh=>({mesh,bounds:new THREE.Box3().setFromObject(mesh)}));const plantingRay=new THREE.Raycaster(),plantingDown=new THREE.Vector3(0,-1,0);function plantingHeight(x,z){let top=-Infinity;for(const surface of plantingSurfaces){if(x<surface.bounds.min.x-.001||x>surface.bounds.max.x+.001||z<surface.bounds.min.z-.001||z>surface.bounds.max.z+.001)continue;plantingRay.set(new THREE.Vector3(x,20,z),plantingDown);let hit=plantingRay.intersectObject(surface.mesh,false)[0];if(!hit){plantingRay.set(new THREE.Vector3(x+.000001,20,z+.000001),plantingDown);hit=plantingRay.intersectObject(surface.mesh,false)[0];}if(hit)top=Math.max(top,hit.point.y);}return Number.isFinite(top)?top:null;}
const treeSpacing=4.8,treePlacementStats={kept:0,repositioned:0,removed:0,grounded:0,spacing:treeSpacing,height:2.1},acceptedPlantings=[];let plantingProcessed=0;
for(const candidate of roadsideTreeCandidates){const {x,z}=candidate;if(x>=31.5&&x<=56.85&&z>4.7&&z<7.3)continue;if(++plantingProcessed%24===0){await bootStep(79+3*plantingProcessed/roadsideTreeCandidates.length,'Planting evenly along the fresh roadside verges');}if(acceptedPlantings.some(p=>Math.hypot(p.x-x,p.z-z)<3.8)||streetLampPositions.some(p=>Math.hypot(p.x-x,p.z-z)<.9)||factoryFloodlights.some(p=>Math.hypot(p.position.x-x,p.position.z-z)<.9))continue;const ground=plantingHeight(x,z);if(ground===null)continue;const g=tree(x,z,1);g.updateWorldMatrix(true,true);let bounds=new THREE.Box3().setFromObject(g),size=bounds.getSize(new THREE.Vector3());g.scale.setScalar(2.1/size.y);g.updateWorldMatrix(true,true);bounds=new THREE.Box3().setFromObject(g);let supported=true;for(const u of[0,.5,1])for(const v of[0,.5,1]){const h=plantingHeight(THREE.MathUtils.lerp(bounds.min.x,bounds.max.x,u),THREE.MathUtils.lerp(bounds.min.z,bounds.max.z,v));if(h===null||Math.abs(h-ground)>.4)supported=false;}if(!supported){g.removeFromParent();treeModels.pop();treePlacementStats.removed++;continue;}g.position.y+=ground-bounds.min.y-.006;g.userData.greenFootprint=true;g.userData.plantingGround=ground;g.userData.roadsideRoad=candidate.road;g.updateWorldMatrix(true,true);acceptedPlantings.push({x,z});treePlacementStats.kept++;treePlacementStats.grounded++;}
for(const [left,right] of [[31.58,37.78],[42.22,56.77]]){
 const verge=box(right-left,.22,1.12,'#b4d69a',(left+right)/2,.095,5.73,power);
 verge.name='Power plant roadside planting bed';
}
for(const x of [32.8,35.9,43.45,46.55,49.65,52.75]){
 const planted=tree(x,5.73,.68);
 planted.position.y=.205;
}
// Continuous grass between the north-side road and the airport compound wall.
const airportWallVerge=part(new THREE.BoxGeometry(154.4,.04,2.05),roadsideMaterial,-19.2,-.002,-32.275);airportWallVerge.name='Airport compound wall green verge';airportWallVerge.castShadow=false;airportWallVerge.receiveShadow=true;airportWallVerge.updateWorldMatrix(true,true);plantingSurfaces.push({mesh:airportWallVerge,bounds:new THREE.Box3().setFromObject(airportWallVerge)});
const airportWallTrees=[];for(const entry of treeModels){const g=entry.group,p=g.position;if(p.x>=-102.4&&p.x<=58&&p.z>=-33.3&&p.z<=-31.25){g.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(g);g.position.y+=.018-bounds.min.y;g.userData.plantingGround=.018;g.userData.airportWall=true;airportWallTrees.push(g);}}
for(let x=-94.8;x<=55.6;x+=4.8){const z=-32.275;if(acceptedPlantings.some(p=>Math.hypot(p.x-x,p.z-z)<4.0)||streetLampPositions.some(p=>Math.hypot(p.x-x,p.z-z)<.95))continue;const g=tree(x,z,1);g.updateWorldMatrix(true,true);let bounds=new THREE.Box3().setFromObject(g),size=bounds.getSize(new THREE.Vector3());g.scale.setScalar(2.1/size.y);g.updateWorldMatrix(true,true);bounds=new THREE.Box3().setFromObject(g);let supported=true;for(const u of[0,.5,1])for(const v of[0,.5,1])if(plantingHeight(THREE.MathUtils.lerp(bounds.min.x,bounds.max.x,u),THREE.MathUtils.lerp(bounds.min.z,bounds.max.z,v))===null)supported=false;if(!supported){g.removeFromParent();treeModels.pop();continue;}g.position.y+=.018-bounds.min.y;Object.assign(g.userData,{greenFootprint:true,plantingGround:.018,roadsideRoad:'Airport wall verge',airportWall:true});g.updateWorldMatrix(true,true);acceptedPlantings.push({x,z});airportWallTrees.push(g);}
// Complete the hydrogen compound south verge, with a clear entry/exit corridor.
const hydrogenSouthGrass=[],hydrogenSouthTrees=[];
for(const [lo,hi]of[[31.7,37],[42,56.65]]){const patch=part(new THREE.BoxGeometry(hi-lo,.04,3.25),roadsideMaterial,(lo+hi)/2,-.002,-.825);patch.name='Hydrogen south wall continuous green verge';patch.castShadow=false;patch.receiveShadow=true;patch.updateWorldMatrix(true,true);plantingSurfaces.push({mesh:patch,bounds:new THREE.Box3().setFromObject(patch)});hydrogenSouthGrass.push(patch);}
for(const entry of treeModels){const g=entry.group,p=g.position;if(p.z< -2.45||p.z>.8||!((p.x>=32.2&&p.x<=37)||(p.x>=42&&p.x<=55.8)))continue;g.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(g);g.position.y+=.018-b.min.y;g.userData.plantingGround=.018;g.userData.hydrogenSouth=true;hydrogenSouthTrees.push(g);}
for(const x of[34.6,44.2,49,53.8]){const z=-.825;if(acceptedPlantings.some(p=>Math.hypot(p.x-x,p.z-z)<3.9)||streetLampPositions.some(p=>Math.hypot(p.x-x,p.z-z)<.95))continue;const g=tree(x,z,1);g.updateWorldMatrix(true,true);let b=new THREE.Box3().setFromObject(g);g.scale.setScalar(2.1/b.getSize(new THREE.Vector3()).y);g.updateWorldMatrix(true,true);b=new THREE.Box3().setFromObject(g);let supported=true;for(const u of[0,.5,1])for(const v of[0,.5,1])if(plantingHeight(THREE.MathUtils.lerp(b.min.x,b.max.x,u),THREE.MathUtils.lerp(b.min.z,b.max.z,v))===null)supported=false;if(!supported){g.removeFromParent();treeModels.pop();continue;}g.position.y+=.018-b.min.y;Object.assign(g.userData,{greenFootprint:true,plantingGround:.018,hydrogenSouth:true,roadsideRoad:'Hydrogen south wall'});g.updateWorldMatrix(true,true);hydrogenSouthTrees.push(g);acceptedPlantings.push({x,z});}
// Ammonia frontage meets the main coastal road; both gate approaches remain open.
const ammoniaFrontGrass=[];for(const [lo,hi]of[[0,4.4],[11.6,68.4],[75.6,76]]){const x0=lo+harbour.position.x,x1=hi+harbour.position.x,patch=part(new THREE.BoxGeometry(x1-x0,.025,1.79),roadsideMaterial,(x0+x1)/2,.2025-.0125,50.095);patch.name='Ammonia main-road frontage green floor';patch.castShadow=false;patch.receiveShadow=true;patch.updateWorldMatrix(true,true);plantingSurfaces.push({mesh:patch,bounds:new THREE.Box3().setFromObject(patch)});ammoniaFrontGrass.push(patch);}
for(const entry of treeModels){const g=entry.group;g.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(g);if(!ammoniaFrontGrass.some(p=>{const bounds=new THREE.Box3().setFromObject(p);return b.min.x>=bounds.min.x&&b.max.x<=bounds.max.x&&b.min.z>=bounds.min.z&&b.max.z<=bounds.max.z;}))continue;g.position.y+=.2025-b.min.y;g.userData.plantingGround=.2025;g.userData.ammoniaFront=true;}
// Landscaped airport east frontage, clear of the drop-off road, bus bay and entrance canopy.
const airportEastGrass=[],airportEastTrees=[];
for(const [lo,hi]of[[-54,-49],[-48,-40.4]]){const patch=part(new THREE.BoxGeometry(1.8,.04,hi-lo),roadsideMaterial,48.75,.11,(lo+hi)/2-1);patch.name='Airport east-side green floor';patch.castShadow=false;patch.receiveShadow=true;patch.updateWorldMatrix(true,true);plantingSurfaces.push({mesh:patch,bounds:new THREE.Box3().setFromObject(patch)});airportEastGrass.push(patch);}
for(const z of[-53,-47.5,-43]){const g=tree(48.75,z,1);g.updateWorldMatrix(true,true);let b=new THREE.Box3().setFromObject(g);g.scale.setScalar(2.1/b.getSize(new THREE.Vector3()).y);g.updateWorldMatrix(true,true);b=new THREE.Box3().setFromObject(g);const fits=airportEastGrass.some(p=>{const area=new THREE.Box3().setFromObject(p);return b.min.x>=area.min.x&&b.max.x<=area.max.x&&b.min.z>=area.min.z&&b.max.z<=area.max.z;});if(!fits||acceptedPlantings.some(p=>Math.hypot(p.x-48.75,p.z-z)<3.8)){g.removeFromParent();treeModels.pop();continue;}g.position.y+=.13-b.min.y;Object.assign(g.userData,{greenFootprint:true,plantingGround:.13,airportEast:true,roadsideRoad:'Airport east gardens'});g.updateWorldMatrix(true,true);acceptedPlantings.push({x:48.75,z});airportEastTrees.push(g);}
// Merge overlapping planting into a single surface and derive the divider from its boundary.
const landscapeJointStats={legacyCurbsRemoved:0,overlapCuts:0,boundarySegments:0,curbLoops:0,openBoundaryEnds:0},joinedLandscape=new THREE.Group();joinedLandscape.name='Joined green areas and continuous road dividers';scene.add(joinedLandscape);
for(const mesh of [...scene.children]){const p=mesh.geometry?.parameters;if(mesh.isMesh&&mesh.geometry.type==='BoxGeometry'&&Math.abs(p.height-.18)<1e-6&&Math.min(p.width,p.depth)<=.3&&Math.max(p.width,p.depth)>1&&['ffffff','fcffff','f8fdff'].includes(mesh.material?.color?.getHexString())){mesh.removeFromParent();landscapeJointStats.legacyCurbsRemoved++;}}
const jointSources=[...airportEastGrass,...hydrogenSouthGrass,airportWallVerge,...ammoniaFrontGrass,...freshRoadsideMeshes],joinedPolygons=[],jointGrid=new Map();scene.updateMatrixWorld(true);
for(const mesh of jointSources){const geometry=mesh.geometry,positions=geometry.attributes.position,index=geometry.index,polys=[];if(geometry.type==='BoxGeometry'){const b=new THREE.Box3().setFromObject(mesh);polys.push(landscapeRect(b.min.x,b.max.x,b.min.z,b.max.z,b.max.y));}else for(let i=0;i<(index?.count??positions.count);i+=3){const poly=[];for(let j=0;j<3;j++)poly.push(new THREE.Vector3().fromBufferAttribute(positions,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));if(landscapeArea(poly)<0)poly.reverse();polys.push(poly);}mesh.visible=false;mesh.userData.replacedByJoinedLandscape=true;for(const poly of polys){const bounds=landscapeBounds(poly),neighbors=new Set(landscapeKeys(bounds).flatMap(key=>jointGrid.get(key)??[]));let pieces=[poly];for(const other of neighbors){if(other.source===mesh&&polys.length>100)continue;const b=other.bounds;if(b.maxX<=bounds.minX+1e-7||b.minX>=bounds.maxX-1e-7||b.maxZ<=bounds.minZ+1e-7||b.minZ>=bounds.maxZ-1e-7)continue;const before=pieces.reduce((a,p)=>a+Math.abs(landscapeArea(p)),0);pieces=pieces.flatMap(p=>landscapeSubtract(p,other.poly));if(before-pieces.reduce((a,p)=>a+Math.abs(landscapeArea(p)),0)>1e-6)landscapeJointStats.overlapCuts++;if(!pieces.length)break;}for(const piece of pieces){if(Math.abs(landscapeArea(piece))<1e-6)continue;const item={poly:piece,bounds:landscapeBounds(piece),source:mesh};joinedPolygons.push(item);for(const key of landscapeKeys(item.bounds)){if(!jointGrid.has(key))jointGrid.set(key,[]);jointGrid.get(key).push(item);}}}}
const joinedVertices=[],joinedIndices=[],boundaryLines=new Map();
for(const {poly} of joinedPolygons){const start=joinedVertices.length/3;for(const p of poly)joinedVertices.push(p.x,p.y,p.z);for(let j=1;j<poly.length-1;j++)joinedIndices.push(start,start+j+1,start+j);for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<1e-5)continue;let ux=dx/len,uz=dz/len;if(ux< -1e-6||Math.abs(ux)<1e-6&&uz<0){ux=-ux;uz=-uz;}const nx=-uz,nz=ux,offset=nx*a.x+nz*a.z,key=[ux,uz,offset].map(v=>Math.round(v*1000000)).join(':');if(!boundaryLines.has(key))boundaryLines.set(key,{ux,uz,nx,nz,offset,events:[]});const line=boundaryLines.get(key),ta=line.ux*a.x+line.uz*a.z,tb=line.ux*b.x+line.uz*b.z,sign=tb>ta?1:-1;line.events.push({t:Math.min(ta,tb),delta:sign,y:(a.y+b.y)/2},{t:Math.max(ta,tb),delta:-sign,y:(a.y+b.y)/2});}}
const joinedGeometry=new THREE.BufferGeometry();joinedGeometry.setAttribute('position',new THREE.Float32BufferAttribute(joinedVertices,3));joinedGeometry.setIndex(joinedIndices);joinedGeometry.computeVertexNormals();const joinedGreen=part(joinedGeometry,roadsideMaterial,0,0,0,joinedLandscape);joinedGreen.name='Seamless joined roadside planting';joinedGreen.castShadow=false;
const jointEdges=[];for(const line of boundaryLines.values()){line.events.sort((a,b)=>a.t-b.t);let winding=0,last=null,height=0;for(let i=0;i<line.events.length;){const t=line.events[i].t;if(last!==null&&t-last>1e-4&&winding!==0){const make=(d)=>new THREE.Vector3(line.ux*d+line.nx*line.offset,height,line.uz*d+line.nz*line.offset),a=make(last),b=make(t);jointEdges.push(winding>0?[a,b]:[b,a]);}let delta=0,y=0,count=0;while(i<line.events.length&&Math.abs(line.events[i].t-t)<1e-5){delta+=line.events[i].delta;y+=line.events[i].y;count++;i++;}winding+=delta;last=t;height=y/count;}}
// Reject internal triangulation and clipping seams, keeping only the outside grass border.
function joinedGrassContains(x,z,y){const neighbors=jointGrid.get(Math.floor(x/6)+':'+Math.floor(z/6))??[];return neighbors.some(({poly,bounds})=>{if(x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ||Math.abs(poly.reduce((sum,p)=>sum+p.y,0)/poly.length-y)>.45)return false;let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;}return inside;});}
let boundaryWrite=0,internalGrassSeamsRemoved=0;for(const edge of jointEdges){const [a,b]=edge,dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)/2,nx=-dz/length*.03,nz=dx/length*.03;if(joinedGrassContains(x+nx,z+nz,y)&&joinedGrassContains(x-nx,z-nz,y)){internalGrassSeamsRemoved++;continue;}jointEdges[boundaryWrite++]=edge;}jointEdges.length=boundaryWrite;landscapeJointStats.internalGrassSeamsRemoved=internalGrassSeamsRemoved;
// Boundary edges share endpoints even where one strip meets several smaller polygons.
const jointPointKey=p=>Math.round(p.x*1000)+':'+Math.round(p.z*1000),outgoing=new Map();for(const edge of jointEdges){const key=jointPointKey(edge[0]);if(!outgoing.has(key))outgoing.set(key,[]);outgoing.get(key).push(edge);}const visited=new Set(),curbVertices=[],curbIndices=[];
function curbQuad(a,b,c,d){const x=(a.x+b.x+c.x+d.x)/4,z=(a.z+b.z+c.z+d.z)/4;if(x< -50&&z> -33&&z<50||x< -30&&z>6&&z<46)return;const n=curbVertices.length/3;for(const p of[a,b,c,d])curbVertices.push(p.x,p.y,p.z);curbIndices.push(n,n+1,n+2,n,n+2,n+3);}
for(const first of jointEdges){if(visited.has(first))continue;const loop=[];let edge=first,end=null;while(edge&&!visited.has(edge)){visited.add(edge);loop.push(edge[0]);end=edge[1];if(jointPointKey(end)===jointPointKey(loop[0]))break;edge=(outgoing.get(jointPointKey(end))??[]).find(e=>!visited.has(e));}if(loop.length<3)continue;const closed=!!end&&jointPointKey(end)===jointPointKey(loop[0]);if(!closed){landscapeJointStats.openBoundaryEnds++;if(end)loop.push(end);}let changed=true;while(closed&&changed&&loop.length>3){changed=false;for(let i=0;i<loop.length;i++){const a=loop[(i+loop.length-1)%loop.length],b=loop[i],c=loop[(i+1)%loop.length];if(Math.abs((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x))<1e-5&&Math.abs(a.y-c.y)<.01){loop.splice(i,1);changed=true;break;}}}const inside=loop.map((p,i)=>{const a=!closed&&i===0?p.clone().multiplyScalar(2).sub(loop[1]):loop[(i+loop.length-1)%loop.length],b=!closed&&i===loop.length-1?p.clone().multiplyScalar(2).sub(loop[i-1]):loop[(i+1)%loop.length],u=new THREE.Vector3(p.x-a.x,0,p.z-a.z).normalize(),v=new THREE.Vector3(b.x-p.x,0,b.z-p.z).normalize(),normal=new THREE.Vector3(-u.z-v.z,0,u.x+v.x),den=1+u.dot(v);normal.multiplyScalar(.10/Math.max(.15,den));normal.clampLength(0,.24);return p.clone().add(normal);});for(let i=0;i<loop.length-(closed?0:1);i++){const j=(i+1)%loop.length,a=loop[i].clone(),b=loop[j].clone(),c=inside[j].clone(),d=inside[i].clone();a.y+=.09;b.y+=.09;c.y=b.y;d.y=a.y;curbQuad(a,b,c,d);const lowerA=a.clone(),lowerB=b.clone();lowerA.y-=.13;lowerB.y-=.13;curbQuad(lowerA,lowerB,b,a);landscapeJointStats.boundarySegments++;}landscapeJointStats.curbLoops++;}
const dividerGeometry=new THREE.BufferGeometry();dividerGeometry.setAttribute('position',new THREE.Float32BufferAttribute(curbVertices,3));dividerGeometry.setIndex(curbIndices);dividerGeometry.computeVertexNormals();const joinedDividers=part(dividerGeometry,new THREE.MeshStandardMaterial({color:'#f4fafc',roughness:.85,side:THREE.DoubleSide}),0,0,0,joinedLandscape);joinedDividers.name='Continuous mitred road and garden dividers';joinedDividers.castShadow=false;
// Smooth, longitudinal-only borders replace per-cell curb pieces along the western curves.
const smoothWestBorders=[];
function smoothRoadGrassBorder(road,offset){const vertices=[],indices=[],count=Math.ceil(road.length/.35);for(let i=0;i<=count;i++){const p=road.route.getPointAt(i/count),t=road.route.getTangentAt(i/count),normal=new THREE.Vector3(-t.z,0,t.x).normalize(),q=p.clone().addScaledVector(normal,offset),height=(road.name==='Western mountain road'?road.height(p):road.height(q))+.018;for(const [w,y]of[[-.05,height+.09],[.05,height+.09],[.05,height-.04]]){const v=q.clone().addScaledVector(normal,w);vertices.push(v.x,y,v.z);}if(i<count){const next=road.route.getPointAt((i+.5)/count).addScaledVector(normal,offset),edges=roadsideEdges(next),blocked=[...edges].some(([index,d])=>index!==road.index&&d<.16);if(p.x>=-50||blocked)continue;const n=i*3;indices.push(n,n+3,n+1,n+1,n+3,n+4,n+1,n+4,n+2,n+2,n+4,n+5);}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const border=part(geometry,new THREE.MeshStandardMaterial({color:'#f4fafc',roughness:.85,side:THREE.DoubleSide}),0,0,0,joinedLandscape);border.castShadow=false;border.name='Smooth continuous western grass border';smoothWestBorders.push(border);}
for(const road of roadsideRoads){if(road.name==='Western mountain road'){for(const offset of[-3.8,-2,2,3.8])smoothRoadGrassBorder(road,offset);}if(road.name==='Central avenue')for(const offset of[-3.85,-2.05,2.05,3.85])smoothRoadGrassBorder(road,offset);if(road.name==='Northwest airport road')for(const offset of[-3.65,-1.85,1.85,3.65])smoothRoadGrassBorder(road,offset);}
// Riverbank planting is added after the roadside rebuild so it is retained.
const riverbankTrees=[],riverbankRocks=new THREE.Group();riverbankRocks.name='Natural riverbank rocks';hydro.add(riverbankRocks);
function riverHalfWidth(p){
  const mouth=THREE.MathUtils.clamp((p.z-54)/10,0,1);
  const pool=Math.exp(-(((p.x+29.4)/5.1)**2)-(((p.z+9)/5.4)**2));
  return 1.9+3.55*pool+4*(1-Math.sqrt(1-mouth*mouth));
}
function riverbankPosition(t,side,extra){const p=river.getPointAt(t),v=river.getTangentAt(t),normal=new THREE.Vector3(-v.z,0,v.x).normalize();return p.clone().addScaledVector(normal,side*(riverHalfWidth(p)+extra));}
function riverbankCrossing(z){return z>-.8&&z<7.5||z>43&&z<52;}
function riverbankTreeClear(p){if(p.z>59||riverbankCrossing(p.z))return false;const world=new THREE.Vector3(p.x+hydro.position.x,.105,p.z);if(acceptedPlantings.some(q=>Math.hypot(q.x-world.x,q.z-world.z)<4.1))return false;for(const d of roadsideEdges(world).values())if(d<2.3)return false;for(const {b}of roadsideObstacles){if(b.min.y>2.35||b.max.y<.35)continue;if(world.x>b.min.x-1.15&&world.x<b.max.x+1.15&&world.z>b.min.z-1.15&&world.z<b.max.z+1.15)return false;}return true;}
for(let i=0;i<22;i++){if(i%8===0){await bootStep(82,'Planting the riverbanks');}const t=.04+i*.039;for(const side of[-1,1]){const p=riverbankPosition(t,side,2.25+(i%3)*.12);if(!riverbankTreeClear(p))continue;const wx=p.x+hydro.position.x,g=tree(wx,p.z,1);g.updateWorldMatrix(true,true);let bounds=new THREE.Box3().setFromObject(g),size=bounds.getSize(new THREE.Vector3());g.scale.setScalar(2.1/size.y);g.updateWorldMatrix(true,true);bounds=new THREE.Box3().setFromObject(g);size=bounds.getSize(new THREE.Vector3());const ground=.105,patch=new THREE.Mesh(new THREE.CircleGeometry(1,20),roadsideMaterial);patch.name='Riverbank grass planting bed';patch.rotation.x=-Math.PI/2;patch.scale.set(Math.max(1.18,size.x*.62+.35),Math.max(1.18,size.z*.62+.35),1);patch.position.set(wx,ground,p.z);patch.receiveShadow=true;scene.add(patch);patch.updateWorldMatrix(true,true);plantingSurfaces.push({mesh:patch,bounds:new THREE.Box3().setFromObject(patch)});g.position.y+=ground-bounds.min.y;Object.assign(g.userData,{greenFootprint:true,plantingGround:ground,riverbank:true});g.updateWorldMatrix(true,true);riverbankTrees.push(g);acceptedPlantings.push({x:wx,z:p.z});}}
const riverStoneMaterials=['#acbec5','#bdc9cc','#c8c8bf'].map(color=>new THREE.MeshStandardMaterial({color,roughness:1,metalness:0,flatShading:true}));
for(let i=0;i<34;i++){const t=.035+i*.025,side=i%2?1:-1,p=riverbankPosition(t,side,.28+(i%3)*.20);if(p.z>59||riverbankCrossing(p.z))continue;const world=new THREE.Vector3(p.x+hydro.position.x,.1,p.z);if([...roadsideEdges(world).values()].some(d=>d<.5))continue;const count=i%4===0?2:1;for(let j=0;j<count;j++){const radius=.22+(i%4)*.07-j*.06,rock=part(new THREE.IcosahedronGeometry(radius,1),riverStoneMaterials[i%3],p.x+j*.36,.1-j*.035,p.z+j*.24,riverbankRocks);rock.scale.set(1.35,.65,.9);rock.rotation.set((i%3)*.11,i*.71,j*.18);rock.name='Riverbank stone';}}
// Batch static opaque geometry by district and material, retaining hidden originals for bounds.
// Animated groups and transparent surfaces keep their independent transforms and draw order.
const staticBatchStats={sourceMeshes:0,renderBatches:0,drawCallsSaved:0};
function batchStaticArchitecture(){scene.updateMatrixWorld(true);const dynamic=new Set([airportBus,airportDropoffCar,...stationEntranceSigns.map(s=>s.pivot),...stationEscalators.map(e=>e.treads),...rotors,...captureFans,...cars.map(c=>c.group),...northRoadVehicles.map(v=>v.group),...fishingBoats.map(b=>b.group),...hydrogenTrucks,...refuellingVisits.map(v=>v.car),...freightTrains,...harbourVehicles.map(v=>v.group),...harbourParkedTrucks,...airportPlanes,...bridgeJoints,...runwayLightBulbs.map(b=>b.mesh),bridgeTerminalStub,bridgeTerminalArm,jetBridgeArm,jetBridgeCab,ammoniaShip,...harbourTugs.map(t=>t.group),...factorySmoke.map(s=>s.puff),...flowRoutes.flatMap(r=>r.pulses),...waterBubbles.map(b=>b.mesh),...waterStreaks.map(s=>s.mesh),...shoreWaves.map(w=>w.mesh),airportFlag,stationFlag,...stationClockFaces.flatMap(f=>[f.userData.hour,f.userData.minute,f.userData.second])]);const roots=new Set(Object.values(groups)),buckets=new Map();scene.traverse(mesh=>{if(!mesh.isMesh||!mesh.visible)return;let animated=false;for(let p=mesh;p;p=p.parent)if(dynamic.has(p)){animated=true;break;}if(animated){mesh.castShadow=false;return;}if(Array.isArray(mesh.material)||mesh.material.transparent||mesh.geometry.morphAttributes.position)return;const names=Object.keys(mesh.geometry.attributes).sort();if(names.some(name=>mesh.geometry.attributes[name].isInterleavedBufferAttribute))return;let owner=mesh.parent;while(owner!==scene&&!roots.has(owner))owner=owner.parent;const signature=names.map(name=>name+':'+mesh.geometry.attributes[name].itemSize+':'+mesh.geometry.attributes[name].normalized).join('|'),key=owner.uuid+':'+mesh.material.uuid+':'+mesh.castShadow+':'+mesh.receiveShadow+':'+mesh.renderOrder+':'+signature;if(!buckets.has(key))buckets.set(key,{owner,names,meshes:[]});buckets.get(key).meshes.push(mesh);});for(const {owner,names,meshes}of buckets.values()){if(meshes.length<3)continue;const inverse=owner.matrixWorld.clone().invert(),geometries=meshes.map(mesh=>mesh.geometry.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld))),vertexCount=geometries.reduce((n,g)=>n+g.attributes.position.count,0),indexCount=geometries.reduce((n,g)=>n+(g.index?g.index.count:g.attributes.position.count),0),geometry=new THREE.BufferGeometry();for(const name of names){const first=geometries[0].attributes[name],array=new Float32Array(vertexCount*first.itemSize);let offset=0;for(const g of geometries){array.set(g.attributes[name].array,offset);offset+=g.attributes[name].array.length;}geometry.setAttribute(name,new THREE.BufferAttribute(array,first.itemSize,first.normalized));}const index=new Uint32Array(indexCount);let indexOffset=0,vertexOffset=0;for(const g of geometries){const count=g.index?g.index.count:g.attributes.position.count;for(let i=0;i<count;i++)index[indexOffset++]=vertexOffset+(g.index?g.index.getX(i):i);vertexOffset+=g.attributes.position.count;}geometry.setIndex(new THREE.BufferAttribute(index,1));geometry.computeBoundingBox();geometry.computeBoundingSphere();const batch=new THREE.Mesh(geometry,meshes[0].material);batch.castShadow=meshes[0].castShadow;batch.receiveShadow=meshes[0].receiveShadow;batch.renderOrder=meshes[0].renderOrder;batch.name='Static architecture batch';owner.add(batch);for(const mesh of meshes){mesh.visible=false;mesh.userData.staticBatchSource=true;}for(const g of geometries)g.dispose();staticBatchStats.sourceMeshes+=meshes.length;staticBatchStats.renderBatches++;}staticBatchStats.drawCallsSaved=staticBatchStats.sourceMeshes-staticBatchStats.renderBatches;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
await bootStep(84,'Optimizing the complete city');
batchStaticArchitecture();
// Hydrogen export header and distribution mains. Each branch inherits the
// distance at its tee so the same moving front continues into both pipes.
const hydrogenDistribution = new THREE.Group();
hydrogenDistribution.name = 'Hydrogen distribution pipelines';
scene.add(hydrogenDistribution);
const hydrogenTravel = {value: 0};
const hydrogenSpeed = 1.404; // Scene units per second along every branch.
const pipeShell = escalatorGlassMaterial.clone();
// Let the animated gas and bubbles inside the jacket pass the depth test.
pipeShell.transmission = 0;
pipeShell.transparent = true;
pipeShell.opacity = .32;
pipeShell.roughness = .24;
pipeShell.clearcoat = .35;
pipeShell.depthWrite = false;
pipeShell.side = THREE.FrontSide;
const flowingHydrogen = new THREE.MeshStandardMaterial({
  color: '#388cc5', emissive: '#237cae', emissiveIntensity: .32,
  transparent: true, opacity: .51, depthWrite: false,
  roughness: .41, metalness: .1
});
pipeShell.userData.distributionFinish = flowingHydrogen.userData.distributionFinish = true;
function softenPipeSilhouette(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
    diffuseColor.a *= smoothstep(.04, .79, facing);
    #include <opaque_fragment>`);
}
const jointPoses = [];
const bubbleRoutes = [];
const pipeAxis = new THREE.Vector3(0,0,1);
const distributionScale = detailedPlant ? .6 : 1;
function distributionRun(name, source, waypoints, nominalRadius) {
  const radius = nominalRadius * distributionScale;
  const coords = source ? [source.end,...waypoints] : waypoints;
  const curve = roundedPipeCentreline(coords, 1.35);
  const length = curve.getLength(), offset = source?.distance || 0;
  const end = coords.at(-1);
  // Buried mains only carry distance and connectivity for the downstream animation.
  if(coords.every(point=>point[1]<-1)) return {end,distance:offset+length};
  const segments = Math.max(60,Math.ceil(length*12));
  bubbleRoutes.push({samples:curve.getSpacedPoints(segments),length,offset,radius});
  const shell = new THREE.Mesh(smoothPipeGeometry(curve,radius*1.09),pipeShell);
  shell.name = name + ' · clear jacket';
  shell.renderOrder = 3;
  shell.userData.outlineExcluded = true;
  const geometry = smoothPipeGeometry(curve,radius*.79);
  const uv = geometry.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setX(i,offset+length*uv.getX(i));
  const flow = new THREE.Mesh(geometry,flowingHydrogen);
  flow.renderOrder = 1;
  flow.name = name + ' · hydrogen flow';
  flow.userData.outlineExcluded = true;
  hydrogenDistribution.add(shell,flow);
  const count = Math.max(1,Math.ceil(length/24));
  for(let i=0;i<=count;i++){
    const t = i/count;
    const orientation = new THREE.Quaternion().setFromUnitVectors(pipeAxis,curve.getTangentAt(t));
    jointPoses.push(new THREE.Matrix4().compose(curve.getPointAt(t),orientation,
      new THREE.Vector3(radius,radius,radius)));
  }
  return {end:coords.at(-1),distance:offset+length};
}

const buriedY=-2.4;
function hydrogenStation(name,x,z,controlSide=1,inletSide=-1){
  const unit=new THREE.Group();
  unit.name=name+' hydrogen connection point';
  unit.position.set(x,.18,z);
  if(inletSide===1)unit.rotation.y=Math.PI;
  hydrogenDistribution.add(unit);
  box(2.7,.13,2.18,'#a9bec7',-.43,.065,.33*controlSide,unit);
  // Motor, shaft coupling and compressor share a shaft aligned with the tank inlet.
  for(const [cx,r,length,color] of [[-1.19,.25,.57,'#337e91'],[-.79,.13,.26,'#9eb8c3'],[-.55,.30,.32,'#77abb8']]){
    const body=cyl(r,length,color,cx,.87,0,unit);
    body.rotation.z=Math.PI/2;
    box(length*.74,.48,r*.98,'#91a9af',cx,.39,0,unit);
  }
  for(let i=0;i<5;i++)cyl(.27,.029,'#457785',-1.41+i*.10,.87,0,unit).rotation.z=Math.PI/2;
  const vessel=cyl(.45,.94,'#9fc1cd',0,1.02,0,unit);
  vessel.name='Hydrogen buffer vessel';
  for(const y of[.55,1.49]){
    const head=part(new THREE.SphereGeometry(.45,32,16),'#abcbd4',0,y,0,unit);
    head.scale.y=.44;
  }
  for(const x of[-.25,.25])box(.12,.42,.18,'#7695a1',x,.34,0,unit);
  cyl(.457,.085,'#47aebe',0,1.16,0,unit);
  cyl(.22,.18,'#8baab6',0,1.65,0,unit);
  box(1.22,1.21,.67,'#dae8e9',-.48,.75,1.02*controlSide,unit);
  box(1.32,.08,.76,'#487f91',-.48,1.39,1.02*controlSide,unit);
  const faceZ=1.365*controlSide;
  box(.51,.34,.036,'#346477',-.66,.85,faceZ,unit);
  box(.36,.17,.043,'#84cfce',-.66,.875,faceZ+.018*controlSide,unit);
  for(const [i,color] of ['#61ac81','#eac26a'].entries())
    box(.075,.075,.045,color,-.21+i*.13,.83,faceZ+.019*controlSide,unit);
  const sign=industrialSign('H₂ CONTROL',1.18,{maxHeight:.24});
  const plate=part(sign.geometry,sign.material,-.48,1.19,faceZ+.03*controlSide,unit);
  plate.rotation.y=controlSide<0?Math.PI:0;
  { // Open-sided rain shelter over each hydrogen connection point.
    const roofZ=.22*controlSide;
    for(const px of [-2.08,.83])for(const pz of [-1.19,1.19])
      box(.11,2.76,.11,'#658b98',px,1.38,roofZ+pz,unit);
    box(3.04,.76,.1,'#d7e6e8',-.625,.38,roofZ+1.19,unit);
    for(const side of [-1,1]){
      const panel=box(3.29,.09,1.46,'#62a7b6',-.625,2.93,roofZ+side*.67,unit);
      panel.rotation.x=side*.24;
    }
    for(const zEdge of [roofZ-1.19,roofZ+1.19]){
      beam([-2.10,2.74,zEdge],[.85,2.74,zEdge],.055,'#587682',unit);
      for(const [px,inward] of [[-2.08,1],[.83,-1]])
        beam([px,2.32,zEdge],[px+.42*inward,2.74,zEdge],.038,'#658591',unit);
    }
    for(const px of [-2.08,.83]){
      for(const side of [-1,1])beam([px,2.76,roofZ+side*1.19],[px,3.05,roofZ],.045,'#587682',unit);
    }
    const fascia=industrialSign('HYDROGEN SUPPLY STATION',3.16,{maxHeight:.42});
    part(fascia.geometry,fascia.material,-.625,2.65,roofZ+1.4,unit);
    part(fascia.geometry,fascia.material,-.625,2.65,roofZ-1.4,unit).rotation.y=Math.PI;
  }
  return [x,1.92,z];
}
const sourceTop=hydrogenStation('Electrolyser outlet',51.5,-14.25);
const sourceInlet=distributionRun('Electrolyser supply',null,[[44.24,1.55,-14.25],[48.3,1.55,-14.25],[49.1,1.05,-14.25],[50.06,1.05,-14.25]],.42);
const outlet=distributionRun('Electrolyser outlet',{end:sourceTop,distance:sourceInlet.distance+1.65},[
  [51.5,2.12,-14.25],[53.6,2.12,-14.25],[53.6,buriedY,-14.25]
],.42);
cyl(.58,.16,'#8da7af',53.6,.23,-14.25,hydrogenDistribution);
function buriedMain(name,source,x,z,radius){
  return distributionRun(name,source,[[x,buriedY,z]],radius);
}
function entranceConnector(name,source,x,z,wallPath){
  const centre=x+2.03;
  const inletSide=centre<44.24&&name!=='Aviation hub'?1:-1;
  const feedX=centre+2.03*inletSide;
  const inlet=buriedMain(name+' underground branch',source,feedX,z,.38);
  const riser=distributionRun(name+' entrance riser',inlet,[[feedX,1.05,z],[centre+1.41*inletSide,1.05,z]],.38);
  const top=hydrogenStation(name,x+2.03,z,(name==='Hydrogen fuel station'?-1:1)*-inletSide,inletSide);
  distributionRun(name+' side-wall feed',{end:top,distance:riser.distance+1.65},wallPath,.30);
  const [ex,ey,ez]=wallPath.at(-1);
  const previous=wallPath.at(-2);
  const direction=new THREE.Vector3(ex-previous[0],0,ez-previous[2]).normalize();
  const flange=cyl(.39,.12,'#92afbf',ex-direction.x*.08,ey,ez-direction.z*.08,hydrogenDistribution);
  flange.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);

}
const storage=buriedMain('Storage manifold',outlet,57.35,-17.75,.48);
distributionRun('Storage connection',storage,[[55.94,buriedY,-17.75],[55.94,1.55,-17.75]],.42);
entranceConnector('Aviation hub',storage,33.70,-35.1,[[35.73,2.12,-35.1],[37.27,2.12,-35.1]]);
const header=buriedMain('Main distribution header',outlet,57.35,25,.55);
const west=buriedMain('West distribution header',header,48,25,.42);
entranceConnector('Carbon capture plant',header,52.17,29.6,[[54.2,2.12,29.6],[54.2,2.12,35.6],[45.5,2.12,35.6]]);
entranceConnector('Power station',header,52.17,8.3,[[54.2,2.12,8.3],[54.2,2.12,15.35],[45.5,2.12,15.35]]);
entranceConnector('Hydrogen fuel station',west,22.87,27.3,[[24.9,2.12,27.3],[11.5,2.12,27.3]]);
const coast=buriedMain('Coastal distribution main',header,57.35,50.95,.5);
entranceConnector('Ammonia plant',coast,54.67,54.4,[[56.70,2.12,54.4],[58.52,2.12,54.4]]);
const east=buriedMain('Eastern distribution main',coast,106.9,29.1,.46);
entranceConnector('Oil refinery',east,110.1,41.8,[[112.13,2.12,41.8],[124.4,2.12,41.8],[124.4,2.12,41.1]]);
const works=buriedMain('Steel district main',east,106.9,.9,.41);
entranceConnector('Steel processing plant',works,110.1,5.73,[[112.13,2.12,5.73],[125.4,2.12,5.73],[125.4,2.12,5]]);
entranceConnector('Steel plant',works,110.1,-24.55,[[112.13,2.12,-24.55],[125.4,2.12,-24.55],[125.4,2.12,-27.5]]);
const pipeCollars = new THREE.InstancedMesh(new THREE.TorusGeometry(1.015,.14,8,20),
  new THREE.MeshStandardMaterial({color:'#eff6ff',roughness:.31,metalness:.12}),jointPoses.length);
jointPoses.forEach((matrix,i)=>pipeCollars.setMatrixAt(i,matrix));
pipeCollars.name = 'Distribution pipe couplings';
hydrogenDistribution.add(pipeCollars);
// Pale ceramic sleeves frame the uninterrupted blue run coming out of the hall.
for(const x of [44.40]){
  const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.63,.63,.24,40,1,true),pipeCollars.material);
  cuff.rotation.z=Math.PI/2;
  cuff.scale.set(distributionScale,1,distributionScale);
  cuff.position.set(x,1.55,-14.25);
  hydrogenDistribution.add(cuff);
}
// A soft contact shadow anchors the low outlet run to the plant slab.
const outletShadow = new THREE.Mesh(new THREE.PlaneGeometry(12.9,2.5*distributionScale),
  new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 vUv;
      void main(){
        float across=(vUv.y-.5)*2.;
        float ends=smoothstep(0.,.09,vUv.x)*(1.-smoothstep(.91,1.,vUv.x));
        gl_FragColor=vec4(.08,.19,.38,.25*exp(-3.8*across*across)*ends);
        #include <colorspace_fragment>
      }`}));
outletShadow.rotation.x=-Math.PI/2;
outletShadow.position.set(50.3,.174,-14.57);
outletShadow.userData.outlineExcluded=true;
hydrogenDistribution.add(outletShadow);
// The bubble stream uses distance from the plant so branches inherit the
// timing of their parent pipe. Sample the elbows once, then interpolate.
function createHydrogenBubbles(routes) {
  const spacing = 5.2;
  const beads = [{offset: 0, size: .76}, {offset: 1.08, size: .49}, {offset: 3.12, size: .64}];
  const capacity = routes.reduce((n,r) => n + (Math.ceil(r.length/spacing)+1)*beads.length, 0);
  const positions = new THREE.BufferAttribute(new Float32Array(capacity*3),3).setUsage(THREE.DynamicDrawUsage);
  const diameters = new THREE.BufferAttribute(new Float32Array(capacity),1).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',positions);
  geometry.setAttribute('bubbleDiameter',diameters);
  const material = new THREE.PointsMaterial({
    color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false
  });
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float bubbleDiameter;\n' + shader.vertexShader.replace(
      'gl_PointSize = size;', 'gl_PointSize = size * bubbleDiameter * projectionMatrix[1][1];');
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_particle_fragment>', `
      vec2 p = gl_PointCoord*2.-1.;
      float r = length(p);
      if (r >= 1.) discard;
      float glow = exp(-3.8*r*r) * (1.-smoothstep(.78,1.,r));
      diffuseColor.rgb = mix(vec3(.70,.88,.96),vec3(.97,.99,1.),glow);
      diffuseColor.a *= .62*glow;`);
  };
  const particles = new THREE.Points(geometry,material);
  particles.name = 'White hydrogen bubbles';
  particles.frustumCulled = false;
  particles.renderOrder = 2;
  particles.userData.outlineExcluded = true;
  hydrogenDistribution.add(particles);
  return function update(travel) {
    let count = 0;
    for (const {samples,length,offset,radius} of routes) {
      for (const bead of beads) {
        const start = THREE.MathUtils.euclideanModulo(travel + bead.offset - offset, spacing);
        for (let distance=start; distance<length; distance+=spacing) {
          const u = distance/length*(samples.length-1);
          const index = Math.min(Math.floor(u),samples.length-2);
          const a = samples[index], b = samples[index+1], t = u-index;
          positions.setXYZ(count,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
          diameters.setX(count++,2.32*radius*bead.size);
        }
      }
    }
    geometry.setDrawRange(0,count);
    positions.needsUpdate = diameters.needsUpdate = true;
  };
}
const updateHydrogenBubbles = createHydrogenBubbles(bubbleRoutes);
updateHydrogenBubbles(0);


await bootStep(87,'Preparing the interactive world');
// Cardinal markers sit at the midpoints of the actual expanded map perimeter.
const mapEdges={west:floor.position.x-floor.geometry.parameters.width/2,east:floor.position.x+floor.geometry.parameters.width/2,north:floor.position.z-floor.geometry.parameters.depth/2,south:floor.position.z+floor.geometry.parameters.depth/2};
const compassPoints=[{label:'North',x:floor.position.x,z:mapEdges.north},{label:'South',x:floor.position.x,z:mapEdges.south},{label:'East',x:mapEdges.east,z:floor.position.z},{label:'West',x:mapEdges.west,z:floor.position.z}];
for(const point of compassPoints){const el=document.createElement('div');el.className=point.y?'direction-marker building-target':'direction-marker';el.textContent=point.label;el.setAttribute('aria-label',point.label+' map edge');document.querySelector('#labels').appendChild(el);point.el=el;}
function placeScreenLabel(el,x,y,centered=false,dt=1/60){if(el._screenX===undefined||Math.hypot(x-el._screenX,y-el._screenY)>100){el._screenX=x;el._screenY=y;}else{const alpha=1-Math.exp(-24*Math.max(0,dt));el._screenX+=(x-el._screenX)*alpha;el._screenY+=(y-el._screenY)*alpha;}const sx=Math.round(el._screenX*100)/100,sy=Math.round(el._screenY*100)/100;if(el._drawX===sx&&el._drawY===sy)return;el._drawX=sx;el._drawY=sy;el.style.left='0px';el.style.top='0px';el.style.transform=`translate3d(${sx}px,${sy}px,0) translate(${el.dataset?.inlineLabel?'-31px':'-50%'},${centered?'-50%':'-100%'})`;}
function updateDirections(dt=1/60){for(const p of compassPoints){const pos=new THREE.Vector3(p.x,p.y??.15,p.z).project(camera);placeScreenLabel(p.el,(pos.x*.5+.5)*innerWidth,(-pos.y*.5+.5)*innerHeight,true,dt);p.el.style.display=pos.z>1||pos.z< -1?'none':'';}}
// Outline view shares the scene and follows existing moving objects.
const outlineMovingRoots=new Set([...stationEntranceSigns.map(s=>s.pivot),...stationEscalators.map(e=>e.treads),...rotors,...captureFans,...cars.map(c=>c.group),...northRoadVehicles.map(v=>v.group),...fishingBoats.map(b=>b.group),...hydrogenTrucks,...refuellingVisits.map(v=>v.car),...freightTrains,...harbourVehicles.map(v=>v.group),...harbourParkedTrucks,...airportPlanes,...bridgeJoints,...runwayLightBulbs.map(b=>b.mesh),bridgeTerminalStub,bridgeTerminalArm,jetBridgeArm,jetBridgeCab,ammoniaShip,...harbourTugs.map(t=>t.group),...factorySmoke.map(s=>s.puff),...flowRoutes.flatMap(r=>r.pulses),...waterBubbles.map(b=>b.mesh),...waterStreaks.map(s=>s.mesh),...shoreWaves.map(w=>w.mesh),airportFlag,stationFlag,...stationClockFaces.flatMap(f=>[f.userData.hour,f.userData.minute,f.userData.second])]);
for(const source of factorySmoke)source.puff.userData.outlineExcluded=true;
for(const node of[...flowRoutes.flatMap(r=>r.pulses),...waterBubbles.map(b=>b.mesh),...waterStreaks.map(s=>s.mesh),airportFlag,stationFlag,lightPools])node.userData.outlineExcluded=true;
const wireframeView=globalThis.createAtlasWireframe?.(THREE,scene,outlineMovingRoots,camera);
function updateSceneViewButton(){const button=document.querySelector('#day-night'),labels={day:'Day view',night:'Night view',wireframe:'Wireframe view'},next={day:'night',night:'wireframe',wireframe:'day'}[sceneView];button.dataset.view=sceneView;button.dataset.nextView=next;const activeIcon={day:'sun-icon',night:'moon-icon',wireframe:'wireframe-icon'}[next];for(const icon of button.querySelectorAll?.('svg')??[]){if(icon.classList.contains(activeIcon))icon.removeAttribute('hidden');else icon.setAttribute('hidden','');}button.setAttribute('aria-label','Switch to '+labels[next]);button.title='Switch to '+labels[next];button.disabled=sceneViewSwitching;button.setAttribute('aria-busy',String(sceneViewSwitching));if(button.nextElementSibling)button.nextElementSibling.textContent=sceneViewSwitching&&wireframeView?.state.preparing?'Preparing…':labels[next];}
async function setSceneView(mode){if(!['day','night','wireframe'].includes(mode)||sceneViewSwitching)return;sceneViewSwitching=true;sceneView=mode;updateSceneViewButton();const target=mode==='night'?0:1,from=dayNightState.daylight,fromSketch=sceneSketchMix,targetSketch=mode==='wireframe'?1:0,start=performance.now(),duration=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:1350;lightingOverride=mode==='night'?'night':'day';const lighting=new Promise(resolve=>{function step(now){const t=duration?Math.min(1,(now-start)/duration):1,k=t*t*t*(10+t*(-15+6*t));sceneSketchMix=THREE.MathUtils.lerp(fromSketch,targetSketch,k);lightingBlend=THREE.MathUtils.lerp(from,target,k);updateDayNight();updateSceneViewButton();if(t<1)requestAnimationFrame(step);else{lightingBlend=null;resolve();}}requestAnimationFrame(step);});try{await Promise.all([lighting,wireframeView?.setEnabled(mode==='wireframe',{start,duration})]);}finally{sceneViewSwitching=false;updateSceneViewButton();}}
function cycleSceneView(){return setSceneView({day:'night',night:'wireframe',wireframe:'day'}[sceneView]);}
updateSceneViewButton();

const airportMarkerAnchor=airportControlTower.localToWorld(new THREE.Vector3(0,12,0));
const railwayPanelAnchor=stationClockTower.localToWorld(new THREE.Vector3(6,11.8,0));
const zones=[
{name:'Hydroelectric valley',key:'hydro',viewPosition:[-18.04389,20.76762,-39.53015],viewTarget:[-56.33912,6.43861,-10.53771],x:hydro.position.x-35,z:-9,y:6.3,color:'#50b8d6',copy:'Mountain reservoir, dam and powerhouse, with a river flowing into the sea.'},
{name:'Solar and wind fields',labelOffsetY:-30,key:'solar',viewPosition:[12.99687,18.04425,47.56584],viewTarget:[-15.95865,2,10.58392],keys:['solar','wind'],x:-13,z:3,y:8,color:'#339fe0',copy:'East-facing solar arrays and wind turbines on both sides of the road supply renewable electricity.'},
{name:'Hydrogen plant',labelOffsetY:36,key:'hydrogen',viewPosition:[-3.06872,24.88992,-50.96976],viewTarget:[44.92889,3.28738,-13.70006],x:44,z:-14.75,y:7,color:'#2bb9cb',copy:'An electrolyser hall, process equipment, hydrogen storage and transport compound.'},
{name:'Steel plant',key:'steel',viewPosition:[82.36125,27.42711,21.35569],viewTarget:[137.03475,2.12673,-35.02317],x:137,z:-35,y:12,color:'#639eb9',copy:'A West-facing steelworks with production equipment and roof-mounted chimneys.'},
{name:'Steel processing',key:'warehouse',viewPosition:[75.47438,26.10822,46.44646],viewTarget:[137.9684,1.62037,-4.85729],x:138,z:-5,y:8,color:'#679eb5',copy:'Steel processing turns steel into finished sheets and components, using hydrogen for process heat to help lower carbon dioxide emissions.'},
{name:'Oil refinery',key:'welding',viewPosition:[94,24,65],viewTarget:[137,3,27],x:140.6,z:19.2,y:11.5,color:'#5ca6bc',copy:'Distillation towers, storage tanks and connected process equipment. Hydrogen supports desulphurisation and hydrocracking.'},
{name:'Ammonia plant',key:'harbour',viewPosition:[147.25437,23.66199,96.45632],viewTarget:[84.36398,2.03724,55.57451],x:81.5,z:60,y:8,color:'#419eb6',copy:'Ammonia production and storage beside a compact service road, truck loading bays and a marine loading jetty.'},
{name:'Shipping terminal',viewPosition:[121.30687,16.64011,112.13209],viewTarget:[73.93004,1.25021,86.03123],key:'harbour',objects:[ammoniaShip],x:71.5,z:90,y:5,color:'#5795ad',copy:'An ammonia carrier at the loading berth, supported by four small boats.'},
{name:'Carbon capture plant',key:'capture',viewPosition:[78.55152,10.6073,52.64157],viewTarget:[42.25706,2.33739,34.81994],x:42,z:35.5,y:8,color:'#55a9bd',copy:'A central CO2 capture building with processing towers, storage tanks and two raised 5 by 3 fan banks. Base-level piping connects the equipment.'},
{name:'Hydrogen refueling station',key:'refuel',viewPosition:[47.88392,15.19553,71.53269],viewTarget:[16.33474,1.95106,34.23424],x:16,z:34.5,y:7,color:'#179dc0',copy:'A South-facing hydrogen forecourt beside carbon capture, with car and tanker bays connected to the coastal road.'},
{name:'Railway terminal',key:'rail',viewPosition:[103.07921,21.6627,60.68453],viewTarget:[80.85109,4.40191,30],x:railwayPanelAnchor.x,z:railwayPanelAnchor.z,y:railwayPanelAnchor.y,color:'#398eac',copy:'Two freight tracks and three platforms serve trains carrying hydrogen tank wagons.'},
{name:'Aviation hub',viewPosition:[96.27361,18.00394,-80.04187],viewTarget:[38.50569,8.7579,-47.76566],key:'airport',x:airportMarkerAnchor.x,z:airportMarkerAnchor.z,y:airportMarkerAnchor.y,color:'#3d9ec4',copy:'A glazed departure hall with a rooftop control tower and retracting boarding bridge. Two planes alternate East-to-West departures and West-to-East arrivals, circling within the city at low altitude.'}
];
let selected=-1,tween=null,explicitFocus=false,cameraPanStart=null,cameraInputActive=false;const home={position:new THREE.Vector3(),target:new THREE.Vector3()};const pickable=[];
// Fit the complete city on every load and overview reset, reserving room for the interface.
// Fit occupied districts rather than empty floor corners, sky or distant sea.
const overviewPoints=[];scene.updateMatrixWorld(true);const overviewExcluded=new Set([...freightTrains,...cars.map(car=>car.group),...waterBubbles.map(b=>b.mesh),...waterStreaks.map(s=>s.mesh)]);
for(const district of Object.values(groups))district.traverse(object=>{if(!object.isMesh)return;for(let ancestor=object;ancestor;ancestor=ancestor.parent)if(overviewExcluded.has(ancestor)||ancestor.userData.ring)return;if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();const bounds=object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld);if(!bounds.isEmpty())for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z])overviewPoints.push(new THREE.Vector3(x,y,z));});for(const point of[[-86,0,6],[-74,0,7],[61,0,-56],[102,0,-56],[103,0,49],[106,0,53],[-33,0,29]])overviewPoints.push(new THREE.Vector3(...point));let overviewViewport;
// Opening composition calibrated from the user's preferred browser screenshot.
const openingView={position:new THREE.Vector3(226.836036,93.004020,113.011446),target:new THREE.Vector3(87.398419,2,38.493654),aspect:1790/1272};
function fitHome(){const width=innerWidth,height=innerHeight;overviewViewport={left:-1,right:1,top:1,bottom:-1};const scale=Math.max(1,openingView.aspect/camera.aspect);home.target.copy(openingView.target);home.position.copy(openingView.position).sub(openingView.target).multiplyScalar(scale).add(openingView.target);controls.maxDistance=Math.max(1200,home.position.distanceTo(home.target)*1.8);}
for(let i=0;i<zones.length;i++){const z=zones[i];const b=document.createElement('div');b.className='pin';b.setAttribute('role','button');b.setAttribute('tabindex','0');b.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&!b.classList.contains('detail-surface')){event.preventDefault();select(i);}});b.dataset.inlineLabel='true';b.style.setProperty('--c',z.color);b.setAttribute('aria-label',String(i+1).padStart(2,'0')+' '+z.name);b.innerHTML='<span class="pin-orb" aria-hidden="true"></span><span class="pin-number">'+String(i+1).padStart(2,'0')+'</span><span class="pin-name">'+z.name+'</span>';b.onclick=()=>{if(!b.classList.contains('detail-surface'))select(i);};document.querySelector('#labels').appendChild(b);z.el=b;const n=document.createElement('button');n.className='zone';n.style.setProperty('--c',z.color);n.innerHTML=`<span class="dot" aria-hidden="true"></span><small>${String(i+1).padStart(2,'0')}</small>${z.name}`;n.onclick=()=>select(i);document.querySelector('#sections').appendChild(n);z.nav=n;for(const target of(z.objects??(z.keys??[z.key]).map(key=>groups[key])))target.traverse(m=>{if(!m.isMesh||!m.visible)return;if(!z.objects&&z.key==='harbour'){for(let ancestor=m;ancestor;ancestor=ancestor.parent)if(ancestor===ammoniaShip)return;}m.userData.zone=i;pickable.push(m);});}
// One active district: explicit selection, or the nearest orbit target when zoomed in.
function closestFocusedZone(target,distance,selection=-1){if(selection>=0&&selection<zones.length)return selection;if(distance>=home.position.distanceTo(home.target)*.78)return -1;let closest=-1,best=Infinity;for(let i=0;i<zones.length;i++){const z=zones[i],score=(z.x-target.x)**2+(z.z-target.z)**2;if(score<best){best=score;closest=i;}}return closest;}
let lastFocusedZone=-2;function updateZoneFocus(){const active=closestFocusedZone(controls.target,camera.position.distanceTo(controls.target),explicitFocus?selected:-1);if(active===lastFocusedZone)return;lastFocusedZone=active;zones.forEach((z,i)=>{const focused=i===active;z.nav.classList.toggle('active',focused);z.el.classList.toggle('active',focused);z.nav.setAttribute('aria-current',focused?'location':'false');z.el.setAttribute('aria-pressed',String(focused));});}
// One smooth transition for camera position and view centre, without an aiming stage.
const cameraMotionVelocity=new THREE.Vector3(),cameraTargetVelocity=new THREE.Vector3(),previousCameraPose=camera.position.clone(),previousCameraTarget=controls.target.clone();
function clearCameraInertia(){controls._sphericalDelta?.set(0,0,0);controls._panOffset?.set(0,0,0);if('_scale' in controls)controls._scale=1;}
function createCameraFlight(from,to,fromTarget,target,fromVelocity=new THREE.Vector3(),fromTargetVelocity=new THREE.Vector3()){
const a=new THREE.Spherical().setFromVector3(from.clone().sub(fromTarget)),b=new THREE.Spherical().setFromVector3(to.clone().sub(target)),angle=THREE.MathUtils.euclideanModulo(b.theta-a.theta+Math.PI,Math.PI*2)-Math.PI,targetDistance=fromTarget.distanceTo(target),distance=from.distanceTo(to),duration=THREE.MathUtils.clamp(Math.max(1.6,1.875*targetDistance/38,1.875*distance/45,1.875*Math.abs(angle)/.55,1.875*Math.abs(b.radius-a.radius)/38),1.6,6);
return{from:from.clone(),to:to.clone(),fromTarget:fromTarget.clone(),target:target.clone(),a,b,angle,duration,elapsed:0,fromVelocity:fromVelocity.clone(),fromTargetVelocity:fromTargetVelocity.clone(),lift:Math.min(5,targetDistance*.035)*THREE.MathUtils.smoothstep(targetDistance,8,65)};}
function sampleCameraFlight(flight,t){t=THREE.MathUtils.clamp(t,0,1);if(t===0)return{position:flight.from.clone(),target:flight.fromTarget.clone()};if(t===1)return{position:flight.to.clone(),target:flight.target.clone()};const k=t*t*t*(10+t*(-15+6*t)),bump=64*Math.pow(t*(1-t),3),carry=(t-6*t*t*t+8*Math.pow(t,4)-3*Math.pow(t,5))*flight.duration,position=new THREE.Vector3().lerpVectors(flight.from,flight.to,k).addScaledVector(flight.fromVelocity,carry),target=new THREE.Vector3().lerpVectors(flight.fromTarget,flight.target,k).addScaledVector(flight.fromTargetVelocity,carry);position.y+=flight.lift*bump;return{position,target};}

function applyCameraFlight(flight,t){const pose=sampleCameraFlight(flight,t);camera.position.copy(pose.position);controls.target.copy(pose.target);clearCameraInertia();}
function fly(to,target){controls.autoRotate=false;controls.autoRotateSpeed=.15;cameraPanStart=null;navigationVelocity.set(0,0,0);clearCameraInertia();tween=createCameraFlight(camera.position,to,controls.target,target,cameraMotionVelocity,cameraTargetVelocity);}
function reset(afterClose=false){if(!afterClose&&queueDetailNavigation(()=>reset(true)))return;stopCityTour();prepareDetailBadge();controls.autoRotate=true;selected=-1;explicitFocus=false;document.querySelector('#detail').hidden=true;zones.forEach(z=>z.nav.classList.remove('active'));fitHome();fly(home.position.clone(),home.target.clone());}
let detailEntranceAnimation=null,detailExitAnimation=null,pendingDetailNavigation=null,pendingDetailPose=null,pendingDetailPan=null,activeLocationBadge=null;
const detailPanelTemplate=document.querySelector('#detail .detail-surface'),detailPanelMotion={duration:1050,horizontalEnd:.4,verticalEnd:.82,closeParagraphEnd:.18,closeVerticalEnd:.6};
function preserveOrbPhase(orb,time){if(time===undefined||!orb?.getAnimations)return;for(const animation of orb.getAnimations())if(animation.animationName==='orb-gradient-drift')animation.currentTime=time;}
function adoptLocationBadge(index){const detail=document.querySelector('#detail'),node=zones[index]?.el;if(!detail.replaceChildren||!node?.querySelector||activeLocationBadge?.node===node)return;const orb=node.querySelector('.pin-orb'),number=node.querySelector('.pin-number'),name=node.querySelector('.pin-name');if(!orb||!number)return;const phase=orb.getAnimations?.()[0]?.currentTime,style=node.style.cssText;activeLocationBadge={node,orb,number,name,style};node.replaceChildren(...detailPanelTemplate.childNodes);const kicker=node.querySelector('#detail-kicker'),topic=kicker.querySelector('.detail-topic');orb.classList.add('detail-orb');number.classList.add('detail-number');kicker.replaceChildren(orb,number,topic);node.classList.add('detail-surface');node.setAttribute('role','group');node.removeAttribute('tabindex');node.style.cssText='';detail.replaceChildren(node);getComputedStyle(orb,'::before').animationName;preserveOrbPhase(orb,phase);}
function releaseLocationBadge(){if(!activeLocationBadge)return;const {node,orb,number,name,style}=activeLocationBadge,phase=orb.getAnimations?.()[0]?.currentTime,bounds=node.getBoundingClientRect();detailPanelTemplate.replaceChildren(...node.childNodes);node.replaceChildren(orb,number,name);orb.classList.remove('detail-orb');number.classList.remove('detail-number');node.classList.remove('detail-surface');node.setAttribute('role','button');node.setAttribute('tabindex','0');node.style.cssText=style;document.querySelector('#detail').replaceChildren(detailPanelTemplate);document.querySelector('#labels').appendChild(node);activeLocationBadge=null;node._screenX=bounds.left+31;node._screenY=bounds.bottom;node._drawX=node._drawY=undefined;placeScreenLabel(node,node._screenX,node._screenY,false,0);getComputedStyle(orb,'::before').animationName;preserveOrbPhase(orb,phase);}

function detailContentMotion(visible,duration){const surface=document.querySelector('#detail .detail-surface');if(!surface?.querySelectorAll)return;const titleSize=surface.dataset.titleSize??20;for(const element of surface.querySelectorAll('h2,p,.detail-topic,.pin-number,.pin-orb,#close')){for(const animation of element.getAnimations?.()??[])animation.cancel();if(!element.animate)continue;let frames;if(element.matches('.pin-orb,.pin-number')){const orb=element.matches('.pin-orb'),small=orb?'18px':'12px',large=orb?'30px':'20px',props=size=>orb?{width:size,height:size,flexBasis:size}:{fontSize:size,lineHeight:size==='12px'?'18px':'30px'};frames=visible?[{...props(small),offset:0},{...props(small),offset:.4},{...props(large),offset:.82},{...props(large),offset:1}]:[{...props(large),offset:0},{...props(large),offset:.18},{...props(small),offset:.6},{...props(small),offset:1}];}else if(element.matches('.detail-topic'))frames=visible?[{opacity:0,fontSize:'13px',lineHeight:'18px',offset:0},{opacity:1,fontSize:'13px',lineHeight:'18px',offset:.4},{opacity:1,fontSize:titleSize+'px',lineHeight:'30px',offset:.82},{opacity:1,fontSize:titleSize+'px',lineHeight:'30px',offset:1}]:[{opacity:1,fontSize:titleSize+'px',lineHeight:'30px',offset:0},{opacity:1,fontSize:titleSize+'px',lineHeight:'30px',offset:.18},{opacity:1,fontSize:'13px',lineHeight:'18px',offset:.6},{opacity:0,fontSize:'13px',lineHeight:'18px',offset:1}];else if(visible){const start=.82;frames=[{opacity:0,offset:0},{opacity:0,offset:start},{opacity:1,offset:1}];}else frames=[{opacity:1,offset:0},{opacity:0,offset:.18},{opacity:0,offset:1}];element.animate(frames,{duration,easing:'linear',fill:visible?'none':'forwards'});}}

function prepareDetailBadge(){window.atlasNarration?.stop();if(detailEntranceAnimation)detailEntranceAnimation.cancel();if(detailExitAnimation)detailExitAnimation.cancel();detailEntranceAnimation=detailExitAnimation=null;pendingDetailNavigation=null;pendingDetailPose=null;pendingDetailPan=null;releaseLocationBadge();document.querySelector('#detail').dataset.mode='badge';}
function fitDetailPanelWidth(detail,surface){const topic=surface.querySelector('.detail-topic'),number=surface.querySelector('.pin-number');if(!topic||!number||!globalThis.getComputedStyle)return;const context=document.createElement('canvas').getContext('2d'),textWidth=(element,size)=>{const style=getComputedStyle(element);context.font=style.fontWeight+' '+(size??style.fontSize)+' '+style.fontFamily;return context.measureText(element.textContent).width;},available=Math.max(260,innerWidth-32),natural=textWidth(topic,'20px'),numberWidth=textWidth(number,'20px'),titleSize=Math.max(12,Math.min(20,Math.floor((available-104-numberWidth)/Math.max(1,natural)*200)/10));surface.style.setProperty('--detail-title-size',titleSize+'px');surface.dataset.titleSize=String(titleSize);detail.style.width=Math.min(available,Math.max(280,Math.ceil(textWidth(topic,titleSize+'px')+numberWidth+104)))+'px';}

function animateDetailEntrance(){const detail=document.querySelector('#detail');if(detail.dataset.enterPending!=='true')return;adoptLocationBadge(selected);detail.dataset.enterPending='false';if(detailExitAnimation)detailExitAnimation.cancel();if(detailEntranceAnimation)detailEntranceAnimation.cancel();detailExitAnimation=null;detail.dataset.mode='open';const narrationIndex=selected;window.atlasNarration?.play(narrationIndex,()=>{if(selected===narrationIndex&&!cityTour.playing&&detail.dataset.mode==='open')animateDetailExit();});const surface=document.querySelector('#detail .detail-surface');if(!surface?.animate)return;for(const element of surface.querySelectorAll('h2,p,.detail-topic,.pin-number,.pin-orb,#close'))for(const animation of element.getAnimations())animation.cancel();fitDetailPanelWidth(detail,surface);const width=detail.clientWidth||280,height=surface.offsetHeight,reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,duration=reduced?0:detailPanelMotion.duration,easing='cubic-bezier(.22,1,.36,1)';detailEntranceAnimation=surface.animate([{width:'62px',height:'34px',padding:'7px 9px',offset:0,easing},{width:width+'px',height:'34px',padding:'7px 22px',offset:.4,easing},{width:width+'px',height:height+'px',padding:'22px',offset:.82},{width:width+'px',height:height+'px',padding:'22px',offset:1}],{duration,easing:'linear'});detailContentMotion(true,duration);}

function finishDetailCollapse(){const detail=document.querySelector('#detail');detail.dataset.mode='badge';detail.dataset.enterPending='false';if(detailExitAnimation)detailExitAnimation.cancel();detailExitAnimation=null;}
function animateDetailExit(onClosed=null){window.atlasNarration?.stop();const detail=document.querySelector('#detail'),surface=document.querySelector('#detail .detail-surface');detail.dataset.enterPending='false';if(!surface?.animate){finishDetailCollapse();if(onClosed)onClosed();return;}const bounds=surface.getBoundingClientRect(),style=getComputedStyle(surface),padding=style.padding;if(detailEntranceAnimation)detailEntranceAnimation.cancel();if(detailExitAnimation)detailExitAnimation.cancel();detail.dataset.mode='closing';const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,duration=reduced?0:detailPanelMotion.duration,easing='cubic-bezier(.4,0,.2,1)',animation=surface.animate([{width:bounds.width+'px',height:bounds.height+'px',padding,offset:0},{width:bounds.width+'px',height:bounds.height+'px',padding,offset:.18,easing},{width:bounds.width+'px',height:'34px',padding:'7px 22px',offset:.6,easing},{width:'62px',height:'34px',padding:'7px 9px',offset:1}],{duration,easing:'linear',fill:'forwards'});detailExitAnimation=animation;detailContentMotion(false,duration);animation.finished.then(()=>{if(detailExitAnimation!==animation)return;finishDetailCollapse();if(onClosed)onClosed();}).catch(()=>{});}

function queueDetailNavigation(action){const detail=document.querySelector('#detail'),surface=document.querySelector('#detail .detail-surface');if(detail.hidden||detail.style.visibility!=='visible'||detail.dataset.mode!=='open'||!surface?.animate)return false;const tourPan=cityTour.playing&&(cityTour.phase==='panning'||cityTour.phase==='closing'),panElapsed=cityTour.phase==='closing'?(cityTour.closePanElapsed??cityTour.panSeconds)+cityTour.elapsed:cityTour.elapsed,continueOrbit=!tourPan&&controls.autoRotate;stopCityTour();tween=null;cameraPanStart=null;controls.autoRotate=continueOrbit;pendingDetailPan=tourPan?{elapsed:panElapsed}:null;pendingDetailPose=continueOrbit||tourPan?null:{position:camera.position.clone(),target:controls.target.clone()};pendingDetailNavigation=action;animateDetailExit(()=>{const next=pendingDetailNavigation;if(pendingDetailPose){camera.position.copy(pendingDetailPose.position);controls.target.copy(pendingDetailPose.target);}pendingDetailNavigation=null;pendingDetailPose=null;pendingDetailPan=null;if(next)next();});return true;}

function checkpointPosition(zone){const target=zone.viewTarget?new THREE.Vector3(...zone.viewTarget):new THREE.Vector3(zone.x,2,zone.z),position=zone.viewPosition?new THREE.Vector3(...zone.viewPosition):new THREE.Vector3(zone.x+24,25,zone.z+30),scale=Math.max(1,Math.min(2.6,1.4/camera.aspect));return position.sub(target).multiplyScalar(scale).add(target);}
function select(i,fromTour=false,afterClose=false){if(!fromTour){if(!afterClose&&i!==selected&&queueDetailNavigation(()=>select(i,false,true)))return;stopCityTour();}prepareDetailBadge();controls.autoRotate=false;selected=i;explicitFocus=true;const z=zones[i];zones.forEach((v,j)=>v.nav.classList.toggle('active',i===j));document.querySelector('#detail').hidden=false;document.querySelector('#detail').dataset.enterPending='true';document.querySelector('#detail').style.visibility='hidden';document.querySelector('#detail-kicker').innerHTML='<span class="detail-orb" aria-hidden="true"></span><span class="detail-number">'+String(i+1).padStart(2,'0')+'</span><span class="detail-topic">'+z.name+'</span>';document.querySelector('#detail-title').textContent=z.name;document.querySelector('#detail-copy').textContent=z.copy.trim().replace(/\s+(\S+)$/,'\u00a0$1');fly(checkpointPosition(z),z.viewTarget?new THREE.Vector3(...z.viewTarget):new THREE.Vector3(z.x,2,z.z));}
function zoom(f){stopCityTour();const offset=camera.position.clone().sub(controls.target).multiplyScalar(f).clampLength(controls.minDistance,controls.maxDistance);fly(controls.target.clone().add(offset),controls.target.clone());}
// City view plays a continuous drone tour in the same order as the sidebar.
const cityTour={playing:false,index:-1,phase:'idle',elapsed:0,overviewTravelSeconds:2.8,overviewHoldSeconds:0,travelSeconds:3.5,panSeconds:5,closeSeconds:1.05,completed:false,previousDamping:true};
function updateCityTourButton(){const button=document.querySelector('#reset');button.setAttribute('aria-pressed',String(cityTour.playing));button.setAttribute('aria-label','Start the twelve-checkpoint tour from the current view');button.setAttribute('title',cityTour.playing?'Restart at checkpoint one from the current view':'Fly directly to checkpoint one and play the city tour');const caption=button.nextElementSibling;if(caption)caption.textContent='City tour';}
function stopCityTour(completed=false){if(!cityTour.playing)return;cityTour.playing=false;cityTour.completed=completed;cityTour.phase=completed?'complete':'idle';controls.enableDamping=cityTour.previousDamping;controls.autoRotate=completed;controls.autoRotateSpeed=completed?0:.15;cameraPanStart=completed?performance.now():null;if(completed){tween=null;pendingDetailPan=pendingDetailPose=null;}updateCityTourButton();}
function cityTourTravelTime(from,to,fromTarget,target){return createCameraFlight(from,to,fromTarget,target).duration;}
function beginCityTourCheckpoint(index){cityTour.index=index;cityTour.phase='flying';cityTour.elapsed=0;cityTour.from=camera.position.clone();cityTour.fromTarget=controls.target.clone();cityTour.fromVelocity=cityTour.cameraVelocity?.clone()??new THREE.Vector3();select(index,true);tween=null;cameraPanStart=null;cityTour.to=checkpointPosition(zones[index]);cityTour.target=new THREE.Vector3(...zones[index].viewTarget);cityTour.flight=createCameraFlight(cityTour.from,cityTour.to,cityTour.fromTarget,cityTour.target,cityTour.fromVelocity);cityTour.travelSeconds=cityTour.flight.duration;updateCityTourButton();}
function startCityTour(afterClose=false){if(!afterClose&&queueDetailNavigation(()=>startCityTour(true)))return;prepareDetailBadge();stopCityTour();cityTour.previousDamping=controls.enableDamping;controls.autoRotate=false;controls.enableDamping=false;const currentPosition=camera.position.clone(),currentTarget=controls.target.clone(),currentQuaternion=camera.quaternion.clone();controls.update();camera.position.copy(currentPosition);controls.target.copy(currentTarget);camera.quaternion.copy(currentQuaternion);camera.updateMatrixWorld(true);clearNavigationKeys();navigationVelocity.set(0,0,0);cityTour.playing=true;cityTour.completed=false;cityTour.cameraVelocity=new THREE.Vector3();tween=null;cameraPanStart=null;beginCityTourCheckpoint(0);}

function returnCityTourToOverview(){releaseLocationBadge();cityTour.phase='returning';cityTour.elapsed=0;cityTour.from=camera.position.clone();cityTour.fromTarget=controls.target.clone();cityTour.fromVelocity=cityTour.cameraVelocity?.clone()??new THREE.Vector3();fitHome();cityTour.to=home.position.clone();cityTour.target=home.target.clone();cityTour.flight=createCameraFlight(cityTour.from,cityTour.to,cityTour.fromTarget,cityTour.target,cityTour.fromVelocity);cityTour.travelSeconds=cityTour.flight.duration;selected=-1;explicitFocus=true;document.querySelector('#detail').hidden=true;zones.forEach(z=>z.nav.classList.remove('active'));}
function panCityTourCheckpoint(elapsed){const rampSeconds=Math.min(1.2,cityTour.panSeconds*.24),u=THREE.MathUtils.clamp(elapsed/rampSeconds,0,1),ramp=u*u*u*(10+u*(-15+6*u)),integral=elapsed<rampSeconds?rampSeconds*(2.5*Math.pow(u,4)-3*Math.pow(u,5)+Math.pow(u,6)):elapsed-rampSeconds*.5,angularSpeed=-.08/(cityTour.panSeconds-rampSeconds*.5),angle=angularSpeed*integral,speed=angularSpeed*ramp,offset=cityTour.to.clone().sub(cityTour.target).applyAxisAngle(new THREE.Vector3(0,1,0),angle);camera.position.copy(cityTour.target).add(offset);controls.target.copy(cityTour.target);cityTour.cameraVelocity=new THREE.Vector3(offset.z*speed,0,-offset.x*speed);}
function updateIdleCameraPan(dt){if(dt<=0||document.hidden||cameraInputActive||tween||cityTour.playing||pendingDetailPan||pendingDetailPose||(!controls.autoRotate&&!cityTour.completed))return;const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),-Math.PI*2/60*(controls.autoRotateSpeed??.15)*dt);camera.position.copy(controls.target).add(offset);camera.lookAt(controls.target);}
function updateCityTour(dt){if(!cityTour.playing||document.hidden||dt<=0)return;cityTour.elapsed+=dt;controls.autoRotate=false;if(cityTour.phase==='flying'||cityTour.phase==='overview-flying'||cityTour.phase==='returning'){const returning=cityTour.phase==='returning',overview=cityTour.phase==='overview-flying',t=Math.min(1,cityTour.elapsed/(overview?cityTour.overviewTravelSeconds:cityTour.travelSeconds));applyCameraFlight(cityTour.flight,t);if(t>=1){camera.position.copy(cityTour.to);controls.target.copy(cityTour.target);cityTour.phase='panning';cityTour.elapsed=0;if(returning)stopCityTour(true);else if(overview)beginCityTourCheckpoint(0);}}else if(cityTour.phase==='panning'){panCityTourCheckpoint(cityTour.elapsed);if(cityTour.elapsed>=cityTour.panSeconds&&!window.atlasNarration?.state.busy){cityTour.closePanElapsed=cityTour.elapsed;cityTour.phase='closing';cityTour.elapsed=0;animateDetailExit();}}else if(cityTour.phase==='closing'){panCityTourCheckpoint((cityTour.closePanElapsed??cityTour.panSeconds)+cityTour.elapsed);if(cityTour.elapsed>=cityTour.closeSeconds){finishDetailCollapse();if(cityTour.index+1<zones.length)beginCityTourCheckpoint(cityTour.index+1);else returnCityTourToOverview();}}}
updateCityTourButton();
const fullscreenButton=document.querySelector('#fullscreen');fullscreenButton.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{fullscreenButton.setAttribute('title','Full screen is unavailable in this browser');}};document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;fullscreenButton.setAttribute('aria-pressed',String(active));fullscreenButton.setAttribute('aria-label',active?'Exit full screen':'Enter full screen');fullscreenButton.setAttribute('title',active?'Exit full screen':'Full screen');});
document.querySelector('#reset').onclick=()=>startCityTour();document.querySelector('#close').onclick=()=>reset();document.querySelector('#back').onclick=()=>reset();document.querySelector('#day-night').onclick=cycleSceneView;controls.addEventListener('start',()=>{cameraInputActive=true;stopCityTour();tween=null;explicitFocus=false;navigationVelocity.set(0,0,0);});controls.addEventListener('end',()=>{cameraInputActive=false;if(!tween&&!cityTour.playing){controls.autoRotate=true;controls.autoRotateSpeed=0;cameraPanStart=performance.now();}});window.addEventListener('keydown',e=>{if(e.key==='Escape')reset();if(e.key==='+'||e.key==='=')zoom(.8);if(e.key==='-')zoom(1.25);});
// Arrow-key navigation pans camera and orbit target together in the horizontal ground plane.
const navigationKeys=new Set(),navigationForward=new THREE.Vector3(),navigationRight=new THREE.Vector3(),navigationMove=new THREE.Vector3(),navigationVelocity=new THREE.Vector3();
const navigationIndicators=[...document.querySelectorAll('[data-navigation-key]')];
function showNavigationKeys(){for(const button of navigationIndicators){const pressed=navigationKeys.has(button.dataset.navigationKey);button.classList.toggle('pressed',pressed);button.setAttribute('aria-pressed',String(pressed));}}
function clearNavigationKeys(){navigationKeys.clear();showNavigationKeys();}
for(const button of navigationIndicators){button.addEventListener('pointerdown',event=>{event.preventDefault();button.setPointerCapture(event.pointerId);stopCityTour();navigationKeys.add(button.dataset.navigationKey);tween=null;showNavigationKeys();});const release=()=>{navigationKeys.delete(button.dataset.navigationKey);showNavigationKeys();};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);}
// Mouse hints mirror actual canvas interaction without intercepting drag or wheel input.
const mouseIndicator=document.querySelector('#mouse-indicator');let scrollIndicatorTimer;
renderer.domElement.addEventListener('pointerdown',event=>{if(event.button===0)mouseIndicator.classList.add('drag-active');if(event.button===2)mouseIndicator.classList.add('pan-active');});const releaseDragIndicator=()=>mouseIndicator.classList.remove('drag-active','pan-active');window.addEventListener('pointerup',releaseDragIndicator);renderer.domElement.addEventListener('pointercancel',releaseDragIndicator);window.addEventListener('blur',()=>{releaseDragIndicator();mouseIndicator.classList.remove('scroll-active');});renderer.domElement.addEventListener('wheel',()=>{mouseIndicator.classList.add('scroll-active');clearTimeout(scrollIndicatorTimer);scrollIndicatorTimer=setTimeout(()=>mouseIndicator.classList.remove('scroll-active'),220);},{passive:true});
function editingField(target){return target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(target?.tagName);}
window.addEventListener('keydown',event=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)||editingField(event.target)||event.altKey||event.ctrlKey||event.metaKey)return;event.preventDefault();stopCityTour();navigationKeys.add(event.key);showNavigationKeys();tween=null;});
window.addEventListener('keyup',event=>{navigationKeys.delete(event.key);showNavigationKeys();});window.addEventListener('blur',clearNavigationKeys);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearNavigationKeys();});
function updateKeyboardNavigation(dt){if(dt<=0)return;if(navigationKeys.size===0&&navigationVelocity.lengthSq()<.0001){navigationVelocity.set(0,0,0);return;}explicitFocus=false;navigationForward.subVectors(controls.target,camera.position);navigationForward.y=0;navigationForward.normalize();navigationRight.crossVectors(navigationForward,camera.up).normalize();navigationMove.set(0,0,0);if(navigationKeys.has('ArrowUp'))navigationMove.add(navigationForward);if(navigationKeys.has('ArrowDown'))navigationMove.sub(navigationForward);if(navigationKeys.has('ArrowRight'))navigationMove.add(navigationRight);if(navigationKeys.has('ArrowLeft'))navigationMove.sub(navigationRight);const moving=navigationMove.lengthSq()>0,speed=THREE.MathUtils.clamp(camera.position.distanceTo(controls.target)*.48,9,54);if(moving)navigationMove.normalize().multiplyScalar(speed);const braking=80;for(const [axis,lo,hi]of[['x',-103,168],['z',-62,122]]){const remaining=navigationMove[axis]>=0?hi-controls.target[axis]:controls.target[axis]-lo;navigationMove[axis]=Math.sign(navigationMove[axis])*Math.min(Math.abs(navigationMove[axis]),Math.sqrt(2*braking*Math.max(0,remaining)));}const oldVelocity=navigationVelocity.clone(),alpha=1-Math.exp(-(moving?4.5:4)*dt);navigationVelocity.lerp(navigationMove,alpha);navigationMove.copy(oldVelocity).add(navigationVelocity).multiplyScalar(dt*.5);const nextX=THREE.MathUtils.clamp(controls.target.x+navigationMove.x,-103,168),nextZ=THREE.MathUtils.clamp(controls.target.z+navigationMove.z,-62,122);if(nextX===-103||nextX===168)navigationVelocity.x=0;if(nextZ===-62||nextZ===122)navigationVelocity.z=0;navigationMove.set(nextX-controls.target.x,0,nextZ-controls.target.z);controls.target.add(navigationMove);camera.position.add(navigationMove);}
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down,multiTouchGesture=false;const touchPointers=new Set();renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touchPointers.add(e.pointerId);if(touchPointers.size>1)multiTouchGesture=true;}down=e.button===0&&!multiTouchGesture?[e.clientX,e.clientY]:null;});renderer.domElement.addEventListener('pointercancel',e=>{touchPointers.delete(e.pointerId);if(!touchPointers.size)multiTouchGesture=false;down=null;});renderer.domElement.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){touchPointers.delete(e.pointerId);if(multiTouchGesture){if(!touchPointers.size)multiTouchGesture=false;down=null;return;}}if(e.button!==0||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(pickable,false)[0];if(hit)select(hit.object.userData.zone);});
const pipeCloseup = new URLSearchParams(location.search).get('focus')==='pipeline';
const sceneHost=document.querySelector("#scene");function resize(){if(renderer.xr.isPresenting)return;const width=sceneHost.clientWidth,height=sceneHost.clientHeight;if(!width||!height)return;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);fitHome();if(selected===-1){tween=null;camera.position.copy(home.position);controls.target.copy(home.target);camera.lookAt(home.target);controls.update();}}new ResizeObserver(resize).observe(sceneHost);renderer.xr.addEventListener('sessionend',()=>requestAnimationFrame(resize));document.querySelector('#detail').hidden=true;zones.forEach(zone=>zone.nav.classList.remove('active'));resize();
if(pipeCloseup){
  controls.target.set(50,1.8,-13.65);
  camera.position.set(66.4,13.3,-1.8);
  camera.lookAt(controls.target);
  controls.update();
}
// Prepare the complete world behind the loading screen; reveal only at 100%.
const cityAssembly={done:!globalThis.atlasBoot,progress:globalThis.atlasBoot?0:1};
let last=null;const v=new THREE.Vector3();let worldAnimationStarted=false;
const overheadClouds=Array.from({length:12},(_,i)=>{
  const lobes=[[-.37,0,0,.17],[-.2,.06,.04,.22],[0,.1,0,.24],[.2,.04,-.05,.20],[.37,0,.02,.14]];
  const material=new THREE.MeshStandardMaterial({color:'#edf4f6',roughness:1,transparent:true,depthWrite:false});
  const cloud=new THREE.InstancedMesh(smokeBubbleGeometry,material,lobes.length);
  const puff=new THREE.Object3D();
  lobes.forEach(([x,y,z,r],j)=>{
    puff.position.set(x,y,z);
    puff.scale.set(r*1.14,r*.86,r);
    puff.updateMatrix();
    cloud.setMatrixAt(j,puff.matrix);
  });
  cloud.scale.setScalar(19+(i*7)%18);
  cloud.rotation.y=i*.74;
  cloud.position.set(0,42+(i*11)%20,-48+(i*37)%145);
  cloud.userData.outlineExcluded=true;
  scene.add(cloud);
  return cloud;
});
function updateClouds(seconds){
  overheadClouds.forEach((cloud,i)=>{
    const phase=(i/overheadClouds.length+seconds*.004)%1;
    cloud.position.x=-96+phase*260;
    cloud.material.opacity=(.22+.60*dayNightState.daylight)*THREE.MathUtils.smoothstep(phase,0,.09)*(1-THREE.MathUtils.smoothstep(phase,.91,1));
    cloud.visible=sceneView!=='wireframe';
  });
}
let immersiveCity=null;
function advanceImmersiveWorld(now,dt){
 hydrogenTravel.value+=dt*hydrogenSpeed;updateHydrogenBubbles(hydrogenTravel.value);
 updateClouds(now*.001);for(const rotor of rotors)if(rotor.userData.active)rotor.rotation.z-=dt*rotor.userData.rotationSpeed;
 updateTraffic(dt);updateNorthernTraffic(dt);updateRefuelling(dt);updateHarbourTraffic(dt);
 updateTrain(dt);updateAirport(dt);updateHarbour(now);updateSea(now);updateFactorySmoke(now);
 updateStationEscalators(dt);updateStationFlag(now);updateAirportFlag(now);updateStationClock();
 updateWaterBubbles(dt);updateCurrent(dt);updateCaptureFans(dt);updateRunwayLights(dt);
}
function startWorldAnimation(){if(worldAnimationStarted)return;worldAnimationStarted=true;controls.autoRotate=false;controls.autoRotateSpeed=0;clearCameraInertia();renderer.setAnimationLoop(animate);}
async function finishBoot(){
 if(!globalThis.atlasBoot){document.querySelector('#loading').hidden=true;return;}
 await bootStep(86,'Preparing the sketch view');await wireframeView?.prepare();
await setSceneView(new URLSearchParams(location.search).get('view') || 'day');
 const now=performance.now();updateTraffic(0);updateNorthernTraffic(0);updateRefuelling(0);updateTrain(0);updateAirport(0);updateHarbour(now);updateHarbourTraffic(0);updateSea(now);updateFactorySmoke(now);updateWater(0);updateWaterBubbles(0);updateCurrent(0);
 await bootStep(88,'Preparing lighting and materials');
 if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);


 // Warm visible draw resources on the real framebuffer, preserving shader variants.
 const warmMeshes=[];scene.traverseVisible(object=>{if(object.isMesh)warmMeshes.push(object);});
 const shadowPending=renderer.shadowMap.needsUpdate,oldScissor=renderer.getScissor(new THREE.Vector4()),oldScissorTest=renderer.getScissorTest();
 cityAssembly.warmup={meshes:warmMeshes.length,batches:0,maxBatchMs:0};
 try{for(const mesh of warmMeshes)mesh.visible=false;renderer.shadowMap.needsUpdate=false;renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
  for(let offset=0;offset<warmMeshes.length;offset+=48){const batch=warmMeshes.slice(offset,offset+48);for(const mesh of batch)mesh.visible=true;const started=performance.now();renderer.render(scene,camera);cityAssembly.warmup.maxBatchMs=Math.max(cityAssembly.warmup.maxBatchMs,performance.now()-started);for(const mesh of batch)mesh.visible=false;cityAssembly.warmup.batches++;await bootStep(88+5*Math.min(1,(offset+48)/warmMeshes.length),'Preparing city graphics');}
 }finally{for(const mesh of warmMeshes)mesh.visible=true;renderer.shadowMap.needsUpdate=shadowPending;renderer.setScissor(oldScissor);renderer.setScissorTest(oldScissorTest);}
 await wireframeView?.warmup(renderer,camera);
 await bootStep(94,'Drawing the complete city');
 camera.updateMatrixWorld(true);for(const zone of zones){const projected=new THREE.Vector3(zone.x,zone.y,zone.z).project(camera);placeScreenLabel(zone.el,(projected.x*.5+.5)*innerWidth,(-projected.y*.5+.5)*innerHeight+(zone.labelOffsetY??0),false,0);zone.el.style.display=projected.z>1?'none':'';}updateDirections(0);updateZoneFocus();updateStationClock();
 renderer.render(scene,camera);
 await bootStep(96,'Finishing the first city frame');
 const gl=renderer.getContext();if(gl.fenceSync){const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();if(fence)await new Promise(resolve=>{const poll=()=>{const state=gl.clientWaitSync(fence,0,0);if(state===gl.TIMEOUT_EXPIRED)requestAnimationFrame(poll);else{gl.deleteSync(fence);resolve();}};requestAnimationFrame(poll);});}

 await bootStep(99,'Your city is ready');
 cityAssembly.done=true;cityAssembly.progress=1;
 startWorldAnimation();await globalThis.atlasBoot.finish();cameraPanStart=performance.now();
}
await finishBoot();
function animate(now,frame){const dt=last===null?0:Math.max(0,Math.min((now-last)/1000,.05));last=now;if(immersiveCity?.render(now,dt,frame))return;hydrogenTravel.value += dt*hydrogenSpeed;updateHydrogenBubbles(hydrogenTravel.value);const motionNow=now;updateClouds(now*.001);if(tween){tween.elapsed+=dt;const t=Math.min(tween.elapsed/tween.duration,1);applyCameraFlight(tween,t);if(t===1){tween=null;cameraPanStart=now;}}updateTraffic(dt);updateNorthernTraffic(dt);rotors.forEach(r=>{if(r.userData.active)r.rotation.z-=dt*r.userData.rotationSpeed;});updateCityTour(dt);updateKeyboardNavigation(dt);if(!tween&&cameraPanStart!==null&&now>=cameraPanStart){controls.autoRotate=true;controls.autoRotateSpeed=.15*THREE.MathUtils.smoothstep(now-cameraPanStart,0,1800);if(now-cameraPanStart>=1800)cameraPanStart=null;}if(pendingDetailNavigation&&pendingDetailPan){pendingDetailPan.elapsed+=dt;panCityTourCheckpoint(pendingDetailPan.elapsed);}else if(pendingDetailNavigation&&pendingDetailPose){camera.position.copy(pendingDetailPose.position);controls.target.copy(pendingDetailPose.target);}if(tween||cityTour.playing||pendingDetailPan||pendingDetailPose){clearCameraInertia();camera.lookAt(controls.target);}else{const autoRotate=controls.autoRotate;controls.autoRotate=false;controls.update(dt);controls.autoRotate=autoRotate;updateIdleCameraPan(dt);}camera.updateMatrixWorld(true);updateZoneFocus();zones.forEach((z,i)=>{v.set(z.x,z.y,z.z).project(camera);if(activeLocationBadge?.node!==z.el){placeScreenLabel(z.el,(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight+(z.labelOffsetY??0),false,dt);z.el.style.display=v.z>1?'none':'';}if(selected===i){const detail=document.querySelector('#detail'),cardHeight=detail.offsetHeight||220,cardInset=(detail.offsetWidth||280)/2+16;placeScreenLabel(detail,Math.max(cardInset,Math.min(innerWidth-cardInset,(v.x*.5+.5)*innerWidth)),Math.max(cardHeight+16,Math.min(innerHeight-16,(-v.y*.5+.5)*innerHeight+(z.labelOffsetY??0))));const cameraTravelling=!!tween||cityTour.playing&&cityTour.phase!=='panning'&&cityTour.phase!=='closing';detail.style.visibility=v.z>1||cameraTravelling?'hidden':'visible';if(v.z<=1&&!cameraTravelling&&cityTour.phase!=='closing')animateDetailEntrance();}});updateRefuelling(dt);updateTrain(dt);updateStationEscalators(dt);updateStationEntranceSigns(motionNow);updateStationClock();if(now-lastDayNightUpdate>1000){updateDayNight();lastDayNightUpdate=now;}updateStationFlag(motionNow);updateAirportFlag(motionNow);updateAirport(dt);updateRunwayLights(dt);updateCaptureFans(dt);updateHarbour(motionNow);updateHarbourTraffic(dt);updateSea(motionNow);updateFactorySmoke(motionNow);updateWater(dt);updateWaterBubbles(dt);updateCurrent(dt);updateDirections(dt);if(dt>0){cameraMotionVelocity.copy(camera.position).sub(previousCameraPose).divideScalar(dt);cameraTargetVelocity.copy(controls.target).sub(previousCameraTarget).divideScalar(dt);}previousCameraPose.copy(camera.position);previousCameraTarget.copy(controls.target);renderer.render(scene,camera);}startWorldAnimation();if(!globalThis.atlasBoot)cameraPanStart=performance.now();window.atlas={scene,camera,controls,select,reset,setView:setSceneView,cycleView:cycleSceneView,wireframe:wireframeView,cityTour,startCityTour,stopCityTour,zones,panels,rotors,cars,flowRoutes,mergedConduitCount,hydrogenTrucks,stationTrain,trainService,freightTrains,airportPlane,airportPlanes,airportService,lightingState:dayNightState,startup:cityAssembly,northRoadVehicles,getPerformanceInfo:()=>({drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,staticBatchStats})};










































































































































































































































{
 const {createCityXR}=await import(new URL("./city-xr.js",document.baseURI).href);
 immersiveCity=createCityXR({showEntry:xrRequested,THREE,renderer,scene,zones,overview:openingView,advanceWorld:advanceImmersiveWorld,leaveTour:()=>{stopCityTour();window.atlasNarration?.stop();}});
}
