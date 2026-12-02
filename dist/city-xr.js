import {detailMotionDuration,detailSurfaceFrames} from './detail-motion.js';
import {createGazeTour,drawGazeBadge} from './gaze-tour.js';
export function createCityXR({showEntry=false,THREE,renderer,scene,zones,overview,advanceWorld,leaveTour}) {
  const ui=document.createElement('section');
  ui.id='city-xr';
  ui.innerHTML='<p role="status"></p><div class="active" hidden><button class="move" hidden>Move city</button><button class="exit">Exit</button></div>';
  const overlay=document.createElement('div');
  overlay.className='xr-overlay';ui.hidden=true;overlay.append(ui);document.body.append(overlay);
  const status=ui.querySelector('[role=status]'),active=ui.querySelector('.active'),move=ui.querySelector('.move');
  const arButton=document.querySelector('#view-ar'),vrButton=document.querySelector('#view-vr'),videoButton=document.querySelector('#view-video');
  const supported=new Set();
  const appleMobile=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const handheld=appleMobile||matchMedia('(pointer:coarse)').matches;
  let quickLook;
  function installQuickLook(){
    quickLook=document.createElement('a');quickLook.href='./ar.html';
    quickLook.id='view-ar';quickLook.setAttribute('aria-label','AR');quickLook.title='AR';
    const image=document.createElement('img');image.alt='';
    const icon=arButton.querySelector('svg').cloneNode(true);icon.setAttribute('xmlns','http://www.w3.org/2000/svg');icon.setAttribute('stroke','#387f9b');
    image.src='data:image/svg+xml,'+encodeURIComponent(icon.outerHTML);
    quickLook.append(image,arButton.querySelector('span').cloneNode(true));arButton.replaceWith(quickLook);
  }
  function syncButtons(){
    arButton.disabled=pending||!!session||(!supported.has('immersive-ar')&&handheld);
    vrButton.disabled=pending||!!session;
  }
  const glassStyle=document.createElement('link');
  glassStyle.rel='stylesheet';glassStyle.href=new URL('./ar-glass.css',import.meta.url).href;
  document.head.append(glassStyle);
  const arHeading='Explore the Hydrogen City in Augmented Reality';
  const tourIcon=mode=>Object.assign(document.createElement('img'),{className:'ar-tour-icon',src:'./assets/icon-'+mode+'.svg',alt:''});
  const qr=document.createElement('dialog');
  qr.className='ar-handoff ar-tour-glass';
  qr.setAttribute('aria-label',arHeading);
  qr.innerHTML='<form method="dialog"><h2></h2><p>Scan to explore the city on your floor or table.</p><img src="./Hydrogen%20City%20XR%20QR.png" alt="QR code for Hydrogen City on mobile" class="tour-qr" width="224" height="224"><a href="https://dharmarajanand.github.io/world_of_hydrogen/?xr=ar">Open mobile link</a><button>Close</button></form>';
  qr.querySelector('h2').textContent=arHeading;
  qr.querySelector('form').prepend(tourIcon('ar'));
  overlay.after(qr);
  const vrLink='https://dharmarajanand.github.io/world_of_hydrogen/?xr=vr';
  const vrQR=document.createElement('dialog');
  vrQR.className='ar-handoff ar-tour-glass';
  vrQR.setAttribute('aria-label','Virtual reality tour');
  vrQR.innerHTML='<form method="dialog"><h2 class="vr-qr-title">Virtual reality tour</h2><p>No VR device connection found. Scan the code below.</p><img src="./hydrogen-vr-qr.png" class="tour-qr" width="224" height="224" alt="VR tour QR code"><a>Open the VR tour link</a><button type="button" class="here">View VR tour here</button><button type="submit" class="vr-qr-close" aria-label="Close VR panel">×</button></form>';
  vrQR.querySelector('a').href=vrLink;
  vrQR.querySelector('form').prepend(tourIcon('vr'));
  overlay.after(vrQR);
  const panorama=document.createElement('section');
  panorama.className='city-panorama';
  panorama.hidden=true;
  panorama.innerHTML='<div class="look" aria-label="Look around"></div><button class="vr-exit" aria-label="Exit VR">Exit VR</button><span class="vr-motion" hidden role="status"></span>';
  document.body.append(panorama);
  const panoCamera=new THREE.PerspectiveCamera(70,1,.1,2200);
  const gaze=createGazeTour(THREE,zones),direction=new THREE.Vector3(),aimUp=new THREE.Vector3();
  const stereo=new THREE.StereoCamera();stereo.aspect=.5;
  const eyes=[0,1].map(()=>{
    const pane=document.createElement('div');pane.className='tour-eye';
    pane.innerHTML='<canvas class="gaze-dot" width="232" height="128" aria-hidden="true"></canvas>';
    panorama.insertBefore(pane,panorama.querySelector('.look'));return pane;
  });
  let flight=null,calibrated=false,tourFullscreen=false;
  const sensorOffset=new THREE.Quaternion(),sensorPose=new THREE.Quaternion(),sensorEuler=new THREE.Euler();
  const vertical=new THREE.Vector3(0,0,1);
  const cameraBasis=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
  function orient(e){
    if(flight||pointers.size||e.alpha==null||e.beta==null||e.gamma==null)return;
    const rad=Math.PI/180;
    sensorPose.setFromEuler(sensorEuler.set(e.beta*rad,e.alpha*rad,-e.gamma*rad,'YXZ')).multiply(cameraBasis)
      .multiply(new THREE.Quaternion().setFromAxisAngle(vertical,-(screen.orientation?.angle??window.orientation??0)*rad));
    if(!calibrated){sensorOffset.copy(sensorPose).invert().premultiply(panoCamera.quaternion);calibrated=true;}
    panoCamera.quaternion.copy(sensorOffset).multiply(sensorPose);
  }
  let panoStop=-1;
  function landmarkCameraPosition(zone){
    const position=new THREE.Vector3(...zone.viewPosition);
    return position.lerp(new THREE.Vector3(...zone.viewTarget),0.20);
  }
  function showStop(index,now){
    flight=null;calibrated=false;gaze.reset();panoStop=index;
    const zone=zones[index];
    panoCamera.position.copy(zone?landmarkCameraPosition(zone):overview.position);
    panoCamera.lookAt(zone?new THREE.Vector3(...zone.viewTarget):overview.target);
    arriveAtBoard(index,now);
  }
  function flightDuration(from,to){
    return 3000+5000*THREE.MathUtils.smoothstep(from.distanceTo(to),20,150);
  }
  function flightEase(t){return t*t*t*(t*(6*t-15)+10);}
  function visit(index,now){
    if(flight||index===panoStop||!zones[index])return;
    const zone=zones[index],destination=panoCamera.clone();
    destination.position.copy(landmarkCameraPosition(zone));destination.lookAt(...zone.viewTarget);
    collapseBoard(now);window.atlasNarration?.stop();
    flight={index,start:now,duration:flightDuration(panoCamera.position,destination.position),from:panoCamera.position.clone(),to:destination.position,rotation:panoCamera.quaternion.clone(),endRotation:destination.quaternion};
    gaze.reset();
  }
  const look=panorama.querySelector('.look'),pointers=new Map(),projected=new THREE.Vector3();
  function pick(x,y){
    const bounds=renderer.domElement.getBoundingClientRect(),half=Math.floor(bounds.width/2);
    const right=x-bounds.left>=half,width=right?bounds.width-half:half;
    const eye=right?stereo.cameraR:stereo.cameraL;
    let nearest=-1,limit=22*22;
    gaze.group.children.forEach((pin,index)=>{
      if(!pin.visible)return;
      projected.copy(pin.position).project(eye);
      if(projected.z< -1||projected.z>1||Math.abs(projected.x)>1||Math.abs(projected.y)>1)return;
      const dx=bounds.left+(right?half:0)+(projected.x+1)*width/2-x;
      const dy=bounds.top+(1-projected.y)*bounds.height/2-y;
      const squared=dx*dx+dy*dy;
      if(squared<limit){nearest=index;limit=squared;}
    });
    if(nearest>=0)visit(nearest,performance.now());
  }
  function zoom(factor){

    panoCamera.fov=THREE.MathUtils.clamp(panoCamera.fov*factor,30,95);
    panoCamera.updateProjectionMatrix();
  }
  const separation=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  look.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.1));},{passive:false});
  look.onpointerdown=e=>{
    if(e.button!==0)return;

    look.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,drag:false});
    if(pointers.size>1)for(const p of pointers.values())p.drag=true;
  };
  look.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;
    const pinch=pointers.size===2,oldDistance=pinch?separation():0;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pinch){const distance=separation();if(distance&&oldDistance)zoom(oldDistance/distance);return;}
    if(pointers.size!==1||flight)return;
    if(Math.hypot(p.x-p.startX,p.y-p.startY)>4)p.drag=true;
    if(!p.drag)return;
    const angles=new THREE.Euler().setFromQuaternion(panoCamera.quaternion,'YXZ');
    const rate=panoCamera.fov*Math.PI/180/Math.max(1,look.clientHeight);
    angles.y+=dx*rate;angles.x=THREE.MathUtils.clamp(angles.x+dy*rate,-1.55,1.55);
    panoCamera.quaternion.setFromEuler(angles);calibrated=false;
  };
  look.onpointerup=e=>{
    const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
    if(p&&!p.drag&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<=4)pick(e.clientX,e.clientY);
  };
  look.onlostpointercapture=look.onpointercancel=e=>{pointers.delete(e.pointerId);};
  document.addEventListener('visibilitychange',gaze.reset);
  function prepareVrShortcut(){
    if(document.querySelector('link[rel="manifest"]'))return;
    const manifest=document.createElement('link');
    manifest.rel='manifest';
    manifest.href=new URL('./vr.webmanifest',import.meta.url).href;
    document.head.append(manifest);
  }
  function explainIphoneFullscreen(){
    if(!appleMobile||panorama.hidden||navigator.standalone||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches)return;
    const dialog=document.createElement('dialog');
    dialog.className='ar-handoff';
    dialog.setAttribute('aria-label','Full-screen VR on iPhone');
    dialog.innerHTML='<form method="dialog"><h2>Full-screen VR on iPhone</h2><p>Tap Share, then Add to Home Screen. Open Hydrogen City VR from that icon and tap Start VR to tour without the address bar.</p><button>Continue in browser</button></form>';
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
  }
  function requestTourFullscreen(onUnavailable){
    const root=document.documentElement;
    if(document.fullscreenElement||document.webkitFullscreenElement||navigator.standalone||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches)return;
    const request=root.requestFullscreen||root.webkitRequestFullscreen;
    const unavailable=()=>queueMicrotask(()=>onUnavailable?.());
    if(!request){unavailable();return;}
    try{
      Promise.resolve(request.call(root,{navigationUI:'hide'}))
        .then(()=>{tourFullscreen=true;}).catch(unavailable);
    }catch{unavailable();}
  }
  function exitTourFullscreen(){
    if(tourFullscreen&&(document.fullscreenElement||document.webkitFullscreenElement)){
      Promise.resolve((document.exitFullscreen||document.webkitExitFullscreen).call(document)).catch(()=>{});
    }
    tourFullscreen=false;
  }
  for(const dialog of [vrQR,qr]){
    dialog.addEventListener('close',()=>{if(panorama.hidden)exitTourFullscreen();});
  }
  function openPanorama(){
    prepareVrShortcut();
    if(handheld)requestTourFullscreen(explainIphoneFullscreen);
    if(vrQR.open)vrQR.close();
    leaveTour();ui.hidden=true;panorama.hidden=false;
    panorama.classList.add('split-view');document.body.classList.add('panorama-open');
    panoCamera.fov=70;panoCamera.updateProjectionMatrix();scene.add(gaze.group,panelLayer);showStop(-1);
    window.addEventListener('deviceorientation',orient);
    const hint=panorama.querySelector('.vr-motion');hint.hidden=true;
    function denied(){hint.hidden=false;hint.textContent='Drag to look around. To use head movement, allow motion access when you reopen VR.';}
    if(window.DeviceOrientationEvent?.requestPermission)window.DeviceOrientationEvent.requestPermission().then(result=>{if(result!=='granted')denied();},denied);
  }
  function closePanorama(){
    exitTourFullscreen();
    pointers.clear();tourFullscreen=false;flight=null;gaze.reset();gaze.group.removeFromParent();panelLayer.removeFromParent();hideBoard();
    window.removeEventListener('deviceorientation',orient);
    panorama.hidden=true;document.body.classList.remove('panorama-open');window.atlasNarration?.stop();
  }
  vrQR.querySelector('.here').onclick=openPanorama;
  panorama.querySelector('.vr-exit').onclick=()=>{closePanorama();document.querySelector('#view-vr').focus();};
  const stage=new THREE.Scene(),anchor=new THREE.Group(),world=new THREE.Group();
  const eye=new THREE.PerspectiveCamera(70,1,.01,2200);
  const reticle=new THREE.Mesh(new THREE.RingGeometry(.059,.067,56).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2bcabe,side:THREE.DoubleSide}));
  reticle.visible=false;reticle.matrixAutoUpdate=false;anchor.add(world);stage.add(anchor,reticle);
  const boardCanvas=document.createElement('canvas');boardCanvas.width=896;
  const texture=new THREE.CanvasTexture(boardCanvas);texture.colorSpace=THREE.SRGBColorSpace;
  const panelLayer=new THREE.Group();
  panelLayer.renderOrder=9;
  const board=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false}));
  board.visible=false;board.renderOrder=9;board.center.set(.5,0);panelLayer.add(board);
  let openBoard=-1,motion=null;
  const measure=document.createElement('div');
  measure.style.cssText='position:fixed;left:-10000px;top:0;visibility:hidden;contain:strict;box-sizing:border-box;pointer-events:none';
  document.body.append(measure);
  const artwork=document.createElement('canvas');
  function saveArtwork(){
    artwork.width=boardCanvas.width;artwork.height=boardCanvas.height;
    artwork.getContext('2d').drawImage(boardCanvas,0,0);
  }
  function startMotion(opening,now){
    motion?.animation.cancel();
    const animation=measure.animate(detailSurfaceFrames(opening,artwork.width/3,artwork.height/3),
      {duration:detailMotionDuration,easing:'linear',fill:'both'});
    animation.pause();animation.currentTime=0;
    motion={opening,start:now,animation,reverseFrom:null};
  }
  function collapseBoard(now){
    if(!board.visible||motion?.opening===false||motion?.reverseFrom!=null)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){hideBoard();return;}
    if(motion?.opening && now-motion.start<detailMotionDuration){
      motion.reverseFrom=Math.max(0,now-motion.start);motion.start=now;
    }else startMotion(false,now);
  }
  const panelArt=[];
  function loadPanelArt(index){
    if(panelArt[index])return panelArt[index];
    const image=new Image();
    image.onload=()=>{if(board.visible&&openBoard===index){drawPanelArt(image);saveArtwork();}};
    image.src=new URL('./assets/vr-panels/'+String(index+1).padStart(2,'0')+'.png',import.meta.url).href;
    panelArt[index]=image;
    return image;
  }
  function drawPanelArt(image){
    texture.dispose();boardCanvas.width=image.naturalWidth;boardCanvas.height=image.naturalHeight;
    const c=boardCanvas.getContext('2d');
    // Back the translucent artwork so distant number bubbles cannot show through the copy.
    c.fillStyle='#dfecf1';c.beginPath();c.roundRect(2,2,boardCanvas.width-4,boardCanvas.height-4,51);c.fill();
    c.drawImage(image,0,0);texture.needsUpdate=true;
  }
  function hideBoard(){
    if(openBoard>=0)gaze.group.children[openBoard].visible=true;
    motion?.animation.cancel();motion=null;openBoard=-1;board.visible=false;
  }
  function arriveAtBoard(index,now){
    if(index<0){hideBoard();return;}
    showBoard(index,now);
    void window.atlasNarration?.play(index,()=>{
      if(openBoard===index)collapseBoard(performance.now());
    });
  }
  function showBoard(index,now){
    hideBoard();openBoard=index;board.visible=true;
    gaze.group.children[index].visible=false;
    const art=loadPanelArt(index);
    if(art.complete&&art.naturalWidth)drawPanelArt(art);
    else{const zone=zones[index];paintBoard(String(index+1).padStart(2,'0')+'  '+zone.name,zone.copy);}
    saveArtwork();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)startMotion(true,now);
  }
  function sizeBoard(position,now){
    if(!board.visible||openBoard<0)return;
    const pin=gaze.group.children[openBoard];
    const distance=pin.position.distanceTo(position);
    const w=artwork.width/3,h=artwork.height/3;
    let width=w,height=h,expanded=1;
    if(motion){
      const time=motion.reverseFrom===null?now-motion.start:motion.reverseFrom-(now-motion.start);
      const t=THREE.MathUtils.clamp(time/detailMotionDuration,0,1);
      motion.animation.currentTime=t*detailMotionDuration;
      const style=getComputedStyle(measure);width=parseFloat(style.width);height=parseFloat(style.height);
      const progress=motion.opening?t:1-t;
      expanded=THREE.MathUtils.clamp((progress-.4)/.42,0,1);
      const fade=THREE.MathUtils.clamp((progress-.82)/.18,0,1);
      const c=boardCanvas.getContext('2d');
      c.setTransform(boardCanvas.width/width,0,0,boardCanvas.height/height,0,0);
      c.clearRect(0,0,width,height);
      c.save();c.beginPath();c.roundRect(0,0,width,height,17);c.clip();
      const padding=parseFloat(style.paddingLeft),top=parseFloat(style.paddingTop);
      const orbSize=18+12*expanded,fontSize=12+8*expanded;
      const glass=c.createLinearGradient(0,0,width,height);glass.addColorStop(0,'#f5fbfc');glass.addColorStop(1,'#dbeaf0');
      c.fillStyle=glass;c.fillRect(0,0,width,height);c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
      c.drawImage(artwork,23*3,22*3,30*3,30*3,padding,top,orbSize,orbSize);
      c.fillStyle='#008fb6';c.textBaseline='middle';c.font='700 '+fontSize+'px Manrope';
      const tx=padding+orbSize+7,cy=top+orbSize/2,num=String(openBoard+1).padStart(2,'0');
      c.fillText(num,tx,cy);
      c.globalAlpha=THREE.MathUtils.clamp(progress/.4,0,1);
      const titleX=tx+c.measureText(num).width+7;c.font='700 '+(13+7*expanded)+'px Manrope';
      c.fillText(zones[openBoard].name,titleX,cy);
      if(fade>0){c.globalAlpha=fade;c.drawImage(artwork,0,0,width,height);}
      c.restore();texture.needsUpdate=true;
      if((motion.reverseFrom!==null&&time<=0)||(!motion.opening&&t===1)){hideBoard();return;}
      if(motion.opening&&t===1){motion.animation.cancel();motion=null;}
    }
    const unit=distance*.34/300;
    // Match the actual gaze badge at the collapsed endpoint in both eyes.
    const badgeWidth=pin.scale.x*220/232,badgeHeight=pin.scale.y*104/128;
    const widthFraction=(width-62)/(w-62),heightFraction=(height-34)/(h-34);
    board.scale.set(THREE.MathUtils.lerp(badgeWidth,w*unit,widthFraction),
      THREE.MathUtils.lerp(badgeHeight,h*unit,heightFraction),1);
    board.center.y=.5*(1-heightFraction);
    board.position.copy(pin.position);board.position.y+=distance*.044*heightFraction;
  }
  const orbCanvas=eyes[0].querySelector('.gaze-dot');
  const orb=orbCanvas.getContext('2d'),otherEye=eyes[1].querySelector('.gaze-dot').getContext('2d');
  const orbTexture=new THREE.CanvasTexture(orbCanvas);orbTexture.colorSpace=THREE.SRGBColorSpace;
  const pointerLayer=new THREE.Group();pointerLayer.renderOrder=10;stage.add(pointerLayer);
  const headsetDot=new THREE.Sprite(new THREE.SpriteMaterial({map:orbTexture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
  headsetDot.scale.set(.032*232/128,.032,1);headsetDot.center.set(64/232,.5);
  let painted=-1,paintedTarget=-2;
  function paintGaze(progress,target=-1){
    const step=Math.round(progress*360);
    if(step===painted&&target===paintedTarget)return;
    painted=step;paintedTarget=target;
    drawGazeBadge(orb,-1,target<0?null:step/360);
    otherEye.clearRect(0,0,232,128);otherEye.drawImage(orbCanvas,0,0);orbTexture.needsUpdate=true;
  }
  paintGaze(0);
  headsetDot.renderOrder=10;headsetDot.visible=false;pointerLayer.add(headsetDot);
  const headPoint=new THREE.Vector3(),headRotation=new THREE.Quaternion(),worldRay=new THREE.Vector3();
  let headsetFlight=null;
  let session=null,mode=null,hits=null,placed=false,pending=false,stop=-1,firstPose=true;
  let initialHeading=0,origin=new THREE.Vector3(),savedClip=[],savedXR=false;
  const scale=.0036,arPlanes=[],modelClipPlanes=new Map();
  function message(s){status.textContent=s;}
  function paintBoard(title,body){
    const c=boardCanvas.getContext('2d'),scale=3,textX=60,padding=22;
    c.font='700 20px Manrope';
    const width=Math.ceil(Math.max(336,textX+c.measureText(title).width+padding));
    const lines=[];
    let line='';
    c.font='400 15px Manrope';
    for(const word of body.trim().split(/\s+/)){
      const next=line?line+' '+word:word;
      if(line&&c.measureText(next).width>width-textX-padding){lines.push(line);line=word;}
      else line=next;
    }
    if(line)lines.push(line);
    const bodyBaseline=72,lineHeight=21;
    const height=Math.ceil(bodyBaseline+(lines.length-1)*lineHeight+c.measureText(lines.at(-1)||'').actualBoundingBoxDescent+padding);
    if(boardCanvas.width!==width*scale||boardCanvas.height!==height*scale){
      texture.dispose();boardCanvas.width=width*scale;boardCanvas.height=height*scale;
    }
    c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,width,height);
    const glass=c.createLinearGradient(0,0,width,height);
    glass.addColorStop(0,'#f7fcfd');glass.addColorStop(.48,'#e8f4f8');glass.addColorStop(1,'#cfdee6');
    c.fillStyle=glass;c.strokeStyle='rgba(255,255,255,.91)';c.lineWidth=1.5;
    c.beginPath();c.roundRect(1,1,width-2,height-2,17);c.fill();c.stroke();
    const orb=c.createLinearGradient(26,25,49,48);
    orb.addColorStop(0,'#5675aa');orb.addColorStop(.5,'#75a2b8');orb.addColorStop(1,'#85e0b7');
    c.beginPath();c.arc(38,37,14.5,0,2*Math.PI);c.fillStyle=orb;c.fill();
    const shine=c.createRadialGradient(32,30,0,32,30,15);
    shine.addColorStop(0,'rgba(255,255,255,.32)');shine.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=shine;c.fill();
    c.font='700 20px Manrope';c.fillStyle='#008fb6';c.textBaseline='middle';
    c.fillText(title,textX,37);
    c.font='400 15px Manrope';c.fillStyle='#354f60';c.textBaseline='alphabetic';
    lines.forEach((text,i)=>c.fillText(text,textX,bodyBaseline+i*lineHeight));
    texture.needsUpdate=true;
  }
  function viewpoint(index,now){
    headsetFlight=null;gaze.reset();
    stop=index;
    const zone=zones[index],pos=zone?landmarkCameraPosition(zone):overview.position.clone(),aim=zone?new THREE.Vector3(...zone.viewTarget):overview.target.clone();
    const direction=aim.sub(pos);anchor.rotation.set(0,Math.atan2(direction.x,-direction.z)-initialHeading,0);anchor.scale.setScalar(1);world.position.copy(pos).multiplyScalar(-1);anchor.position.copy(origin);anchor.visible=true;
    arriveAtBoard(index,now);

  }
  const arPicker=new THREE.Raycaster(),arPose=new THREE.Matrix4();
  function select(event){
    if(mode!=='immersive-ar')return;
    if(placed){
      const ray=event.frame.getPose(event.inputSource.targetRaySpace,renderer.xr.getReferenceSpace());
      if(!ray)return;
      arPose.fromArray(ray.transform.matrix);
      arPicker.ray.origin.setFromMatrixPosition(arPose);
      arPicker.ray.direction.set(0,0,-1).transformDirection(arPose);
      arPicker.camera=renderer.xr.getCamera().cameras[0];
      if(!arPicker.camera)return;
      const hit=arPicker.intersectObjects(gaze.group.children,false).find(h=>h.object.visible);
      if(hit)arriveAtBoard(gaze.group.children.indexOf(hit.object),performance.now());
      return;
    }
    if(!reticle.visible)return;
    anchor.position.setFromMatrixPosition(reticle.matrix);anchor.rotation.set(0,0,0);anchor.scale.setScalar(scale);world.position.set(-28,0,-9);anchor.visible=true;reticle.visible=false;placed=true;
    anchor.updateMatrixWorld(true);world.updateMatrixWorld(true);
    const bounds=[[[1,0,0],107],[[-1,0,0],164],[[0,0,1],86],[[0,0,-1],110],[[0,1,0],.4],[[0,-1,0],72]];
    arPlanes.splice(0,arPlanes.length,...bounds.map(([axis,d])=>new THREE.Plane(new THREE.Vector3(...axis),d).applyMatrix4(world.matrixWorld)));
    modelClipPlanes.clear();
    scene.traverse(object=>{
      for(const material of [].concat(object.material||[])){
        for(const plane of material.clippingPlanes||[]){
          if(!modelClipPlanes.has(plane))modelClipPlanes.set(plane,plane.clone());
        }
      }
    });
    world.add(gaze.group,panelLayer);
    for(const pin of gaze.group.children)pin.scale.set(11,11*128/232,1);
    move.hidden=false;message('Tap a number to hear about that location.');
  }
  function cleanup(){
    headsetFlight=null;headsetDot.visible=false;panelLayer.removeFromParent();gaze.group.removeFromParent();gaze.reset();
    hits?.cancel();hits=null;session=null;mode=null;pending=false;placed=false;reticle.visible=false;hideBoard();
    window.atlasNarration?.stop();renderer.clippingPlanes=savedClip;renderer.xr.enabled=savedXR;
    active.hidden=true;move.hidden=true;ui.hidden=true;
    syncButtons();message('Choose a view.');
  }
  async function enter(type){
    if(pending||session)return;pending=true;syncButtons();
    let requested;
    try{
      const ar=type==='immersive-ar';
      if(!ar&&!supported.has(type)){
        const available=await navigator.xr?.isSessionSupported(type);
        if(!available)throw new DOMException('Immersive VR unavailable','NotSupportedError');
        supported.add(type);
      }
      const options=ar?{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:overlay}}:{optionalFeatures:['local-floor']};
      
      const request=navigator.xr.requestSession(type,options);
      void window.atlasMusic?.getContext()?.resume().catch(()=>{});
      requested=await request;leaveTour();session=requested;mode=type;firstPose=true;placed=false;
      savedClip=renderer.clippingPlanes;savedXR=renderer.xr.enabled;renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');
      requested.addEventListener('end',cleanup,{once:true});requested.addEventListener('select',select);
      await renderer.xr.setSession(requested);
      if(session!==requested)return;
      if(ar){
        const viewer=await requested.requestReferenceSpace('viewer');const source=await requested.requestHitTestSource({space:viewer});
        if(session!==requested){source.cancel();return;}hits=source;stage.background=null;anchor.visible=false;
        message('Move your phone slowly over a flat floor. Tap when the ring appears.');
      }else{stage.background=scene.background;message('Look around. Hold the center orb on a number until the ring fills. Nearby places open faster.');}
      active.hidden=!ar;ui.hidden=!ar;pending=false;
    }catch(error){
      if(requested&&session===requested)await requested.end().catch(()=>{});
      ui.hidden=true;
      pending=false;
      syncButtons();
      if(type==='immersive-vr'&&error.name!=='NotAllowedError'){
        ui.hidden=true;
        if(!vrQR.open)vrQR.showModal();
        return;
      }
      ui.hidden=false;message(error.name==='NotAllowedError'?'Camera or headset access was declined. You can try again.':'This device could not start the immersive view. Try a compatible browser or explore in 3D.');
    }
  }
  ui.addEventListener('beforexrselect',e=>e.preventDefault());
  ui.querySelector('.exit').onclick=()=>session?.end();
  move.onclick=()=>{window.atlasNarration?.stop();hideBoard();placed=false;anchor.visible=false;move.hidden=true;message('Tap a surface to place the city again.');};
  const videoDialog=document.createElement('dialog');
  videoDialog.className='ar-handoff ar-tour-glass';
  videoDialog.setAttribute('aria-label','Hydrogen City 360° video');
  videoDialog.innerHTML='<form method="dialog"><h2>Hydrogen City 360° video</h2><p role="status">The YouTube link will appear here once the video is available.</p><img hidden class="tour-qr" width="224" height="224" alt="Scan to open the Hydrogen City 360° video on YouTube"><a hidden>Watch on YouTube</a><button>Close</button></form>';
  videoDialog.querySelector('form').prepend(tourIcon('360'));
  overlay.after(videoDialog);
  videoButton.disabled=true;
  videoButton.title='360° video will be available after publication';
  async function configureVideo(){
    try{
      const response=await fetch('./youtube-video.json');if(!response.ok)return;
      const {videoId}=await response.json();if(!/^[A-Za-z0-9_-]{11}$/.test(videoId||''))return;
      const link=videoDialog.querySelector('a'),image=videoDialog.querySelector('.tour-qr');
      link.href='https://youtu.be/'+videoId;link.hidden=false;
      videoDialog.querySelector('[role=status]').textContent='Open the 360° tour on YouTube.';
      image.onload=()=>{image.hidden=false;videoDialog.querySelector('[role=status]').textContent='Scan to watch the 360° tour on your phone.';};
      image.src='./assets/youtube-360-qr.png';
      videoButton.title='Watch the 360° video';videoButton.disabled=false;
    }catch{ /* An unpublished video has no active destination. */ }
  }
  let restoreVideoMusic=false;
  videoButton.onclick=()=>{
    videoDialog.showModal();
    window.atlasNarration?.stop();
    const music=window.atlasMusic;
    restoreVideoMusic=!!music&&!music.state.muted;
    if(restoreVideoMusic)document.querySelector('#music-toggle').click();
  };
  videoDialog.addEventListener('close',()=>{
    if(restoreVideoMusic&&window.atlasMusic?.state.muted)document.querySelector('#music-toggle').click();
    restoreVideoMusic=false;
  });
  vrButton.onclick=()=>{
    if(supported.has('immersive-vr'))void enter('immersive-vr');
    else if(handheld)openPanorama();
    else vrQR.showModal();
  };
  arButton.onclick=()=>{
    if(supported.has('immersive-ar'))void enter('immersive-ar');else qr.showModal();
  };
  async function detect(){
    arButton.disabled=vrButton.disabled=true;
    await Promise.all(['immersive-ar','immersive-vr'].map(async type=>{
      try{if(await navigator.xr?.isSessionSupported(type))supported.add(type);}catch{}
    }));
    if(appleMobile && !supported.has('immersive-ar'))installQuickLook();
    syncButtons();
    const target=new URLSearchParams(location.search).get('xr');
    if(target==='vr')prepareVrShortcut();
    if(target==='ar'||target==='vr'){
      const isAR=target==='ar';
      const entry=document.createElement('dialog');
      entry.className='ar-handoff ar-tour-glass';
      const form=document.createElement('form');form.method='dialog';
      const heading=document.createElement('h2');heading.textContent=isAR?arHeading:'Virtual reality tour';
      const tile=isAR?(quickLook||arButton):vrButton;
      const ready=target==='vr'||!!quickLook||supported.has('immersive-ar');
      const launch=document.createElement('button');launch.type='button';
      launch.textContent=isAR?'Start AR':'Start VR';launch.disabled=!ready;
      launch.onclick=()=>{entry.close();if(!isAR&&!supported.has('immersive-vr'))openPanorama();else tile.click();};
      const dismiss=document.createElement('button');dismiss.textContent='Return to city';
      form.append(tourIcon(isAR?'ar':'vr'));
      form.append(heading);
      if(!ready){const hint=document.createElement('p');hint.textContent='Open this link on an AR-compatible phone.';form.append(hint);}
      form.append(launch,dismiss);entry.append(form);document.body.append(entry);
      entry.addEventListener('close',()=>entry.remove(),{once:true});entry.showModal();
    }else if(showEntry){
      const tile=target==='vr'?vrButton:(quickLook||arButton);
      const sidebar=tile.closest('aside');
      if(sidebar && matchMedia('(max-width:900px)').matches && sidebar.dataset.open!=='true')document.querySelector('#locations-toggle').click();
      requestAnimationFrame(()=>tile.scrollIntoView({block:'nearest'}));
    }
  }
  void configureVideo();void detect();
  function render(now,dt,frame){
    if(!panorama.hidden&&!session){
      advanceWorld(now,dt);
      const aspect=renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight);
      if(panoCamera.aspect!==aspect){panoCamera.aspect=aspect;panoCamera.updateProjectionMatrix();}
      {
        if(flight){
          const t=Math.min(1,(now-flight.start)/flight.duration),ease=flightEase(t);
          panoCamera.position.lerpVectors(flight.from,flight.to,ease);
          panoCamera.quaternion.slerpQuaternions(flight.rotation,flight.endRotation,ease);
          if(t===1)showStop(flight.index,now);
        }

        const result=gaze.update(panoCamera.position,panoCamera.getWorldDirection(direction),now,panoStop,aimUp.set(0,1,0).applyQuaternion(panoCamera.quaternion));

        paintGaze(flight?0:result.progress,flight?-1:result.target);
        if(!flight&&result.progress===1)visit(result.target,now);
        sizeBoard(panoCamera.position,now);
        panoCamera.updateMatrixWorld();stereo.update(panoCamera);
        const width=renderer.domElement.clientWidth,height=renderer.domElement.clientHeight,half=Math.floor(width/2);
        renderer.setScissorTest(true);
        try{
          for(const [i,camera] of [stereo.cameraL,stereo.cameraR].entries()){
            const x=i*half,w=i?width-half:half;
            renderer.setViewport(x,0,w,height);renderer.setScissor(x,0,w,height);renderer.render(scene,camera);
          }
        }finally{renderer.setScissorTest(false);renderer.setViewport(0,0,width,height);renderer.setScissor(0,0,width,height);}
        return true;
      }

    }
    if(!frame||!session||frame.session!==session)return false;
    advanceWorld(now,dt);const ref=renderer.xr.getReferenceSpace(),pose=ref&&frame.getViewerPose(ref);
    if(!pose)return true;
    if(mode==='immersive-ar'){
      if(!placed&&hits){const valid=frame.getHitTestResults(hits).map(h=>h.getPose(ref)).find(p=>p&&p.transform.matrix[5]>.90);reticle.visible=!!valid;if(valid){reticle.matrix.fromArray(valid.transform.matrix);reticle.matrixWorldNeedsUpdate=true;}}
      renderer.clippingPlanes=placed?arPlanes:[];
      if(placed){headPoint.copy(pose.transform.position);world.worldToLocal(headPoint);sizeBoard(headPoint,now);}
    }else{
      if(firstPose){zones.forEach((_,i)=>loadPanelArt(i));const t=pose.transform;origin.set(t.position.x,t.position.y,t.position.z);const d=new THREE.Vector3(0,0,-1).applyQuaternion(new THREE.Quaternion(t.orientation.x,t.orientation.y,t.orientation.z,t.orientation.w));initialHeading=Math.atan2(d.x,-d.z);viewpoint(-1);world.add(gaze.group,panelLayer);firstPose=false;}
      const {position,orientation}=pose.transform;
      headPoint.copy(position);headRotation.set(orientation.x,orientation.y,orientation.z,orientation.w);
      direction.set(0,0,-1).applyQuaternion(headRotation);
      headsetDot.visible=true;headsetDot.position.copy(headPoint).addScaledVector(direction,1);

      world.updateWorldMatrix(true,false);
      aimUp.set(0,1,0).applyQuaternion(headRotation);
      world.worldToLocal(headPoint);worldRay.copy(direction).applyQuaternion(headRotation.copy(anchor.quaternion).invert());
      const aim=gaze.update(headPoint,worldRay,now,stop,aimUp.applyQuaternion(headRotation));

      paintGaze(headsetFlight?0:aim.progress,headsetFlight?-1:aim.target);
      if(aim.progress===1&&!headsetFlight){
        const zone=zones[aim.target],to=landmarkCameraPosition(zone).negate();
        const forward=new THREE.Vector3(...zone.viewTarget).add(to);
        initialHeading=Math.atan2(direction.x,-direction.z);
        const yaw=anchor.rotation.y,turn=Math.atan2(forward.x,-forward.z)-initialHeading-yaw;
        headsetFlight={index:aim.target,start:now,from:world.position.clone(),to,duration:flightDuration(world.position,to),yaw,turn:Math.atan2(Math.sin(turn),Math.cos(turn))};
        collapseBoard(now);window.atlasNarration?.stop();
      }
      if(headsetFlight){
        const t=Math.min(1,(now-headsetFlight.start)/headsetFlight.duration),ease=flightEase(t);
        world.position.lerpVectors(headsetFlight.from,headsetFlight.to,ease);
        anchor.rotation.y=headsetFlight.yaw+headsetFlight.turn*ease;
        if(t===1)viewpoint(headsetFlight.index,now);
      }
      sizeBoard(headPoint,now);


    }
    // Apply the physical pose only for drawing. Simulation uses original city coordinates.
    world.add(scene);
    const transformPlanes=mode==='immersive-ar'&&placed;
    if(transformPlanes)for(const [plane,original] of modelClipPlanes)plane.copy(original).applyMatrix4(world.matrixWorld);
    try{renderer.render(stage,eye);}finally{
      if(transformPlanes)for(const [plane,original] of modelClipPlanes)plane.copy(original);
      world.remove(scene);renderer.clippingPlanes=savedClip;
    }
    return true;
  }
  return {render};
}
