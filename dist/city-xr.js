import {createGazeTour,drawGazeBadge} from './gaze-tour.js';
export function createCityXR({showEntry=false,THREE,renderer,scene,zones,overview,advanceWorld,leaveTour}) {
  const ui=document.createElement('section');
  ui.id='city-xr';
  ui.innerHTML='<style>#city-xr{position:fixed;z-index:30;right:16px;bottom:16px;width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:#eff9fccf;backdrop-filter:blur(12px);color:#183c50;border:1px solid white;border-radius:15px;padding:16px;font:15px/1.4 system-ui,sans-serif}#city-xr h2{font-size:19px;margin:0 0 6px}#city-xr p{margin:0 0 12px}#city-xr button{font:inherit;border:1px solid #87acba;border-radius:7px;padding:7px 10px;background:#f5fcff;color:#164c61;margin:2px;cursor:pointer}#city-xr button:disabled{opacity:.45;cursor:default}#city-xr [hidden]{display:none}</style><h2>Hydrogen City XR</h2><p role="status">Checking immersive modes…</p><div class="entry"><button data-mode="immersive-ar" disabled>Place in AR</button><button data-mode="immersive-vr" disabled>Enter VR</button><button class="flat">Explore in 3D</button></div><div class="active" hidden><button class="move" hidden>Move city</button><button class="exit">Exit</button></div>';
  const overlay=document.createElement('div');
  overlay.className='xr-overlay';
  ui.hidden=!showEntry;
  overlay.append(ui);
  document.body.append(overlay);
  const status=ui.querySelector('[role=status]'),entry=ui.querySelector('.entry'),active=ui.querySelector('.active'),move=ui.querySelector('.move');
  const buttons=[...ui.querySelectorAll('[data-mode]')],supported=new Set();
  const qr=document.createElement('dialog');
  qr.className='ar-handoff';
  qr.setAttribute('aria-label','Place Hydrogen City in AR');
  qr.innerHTML='<form method="dialog"><h2>Place Hydrogen City in AR</h2><p>Scan with your phone camera, then tap <strong>Place in AR</strong>.</p><img src="./Hydrogen%20City%20XR%20QR.png" alt="QR code for Hydrogen City on mobile" width="224" height="224"><a href="https://dharmarajanand.github.io/world_of_hydrogen/?xr=1">Open mobile link</a><button>Close</button></form>';
  overlay.after(qr);
  const vrLink='https://dharmarajanand.github.io/world_of_hydrogen/?xr=vr';
  const vrQR=document.createElement('dialog');
  vrQR.className='ar-handoff';
  vrQR.setAttribute('aria-label','View Hydrogen City in 360°');
  vrQR.innerHTML='<form method="dialog"><h2>Hydrogen City in 360°</h2><p>No VR device connection found. Scan the code below.</p><img src="./hydrogen-vr-qr.png" width="224" height="224" alt="VR tour QR code"><a>Open the 360° link</a><button type="button" class="here">View here in 360°</button><button>Close</button></form>';
  vrQR.querySelector('a').href=vrLink;
  overlay.after(vrQR);
  const panorama=document.createElement('section');
  panorama.className='city-panorama';
  panorama.hidden=true;
  panorama.innerHTML='<div class="look" aria-label="Look around"></div><div class="pano-controls"><span role="status"></span><button class="next">Next stop</button><button class="headset" hidden>Enter VR</button><button class="back">Exit 360°</button></div>';
  document.body.append(panorama);
  const fullscreen=document.createElement('button');
  fullscreen.textContent='Full screen';
  const root=document.documentElement;
  const canFullscreen=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  const isFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  let tourFullscreen=false;
  async function enterFullscreen(){
    if(isFullscreen()||!canFullscreen)return;
    try{
      if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
      else await root.webkitRequestFullscreen();
      tourFullscreen=true;
    }catch{ /* The viewport-sized tour remains usable when the browser declines. */ }
  }
  function exitFullscreen(){
    return document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen?.();
  }
  fullscreen.hidden=!canFullscreen;
  panorama.querySelector('.back').before(fullscreen);
  fullscreen.onclick=async()=>{
    try{
      if(isFullscreen())await exitFullscreen();
      else await enterFullscreen();
    }catch{}
  };
  function syncFullscreen(){fullscreen.textContent=isFullscreen()?'Exit full screen':'Full screen';if(!isFullscreen())tourFullscreen=false;}
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenchange',syncFullscreen);
  const panoCamera=new THREE.PerspectiveCamera(70,1,.1,2200);
  panoCamera.rotation.order='YXZ';
  const look=panorama.querySelector('.look');
  const gaze=createGazeTour(THREE,zones),direction=new THREE.Vector3();
  const stereo=new THREE.StereoCamera();stereo.aspect=.5;
  const splitButton=document.createElement('button');
  splitButton.textContent='Left / right eyes';splitButton.setAttribute('aria-pressed','false');
  panorama.querySelector('.headset').before(splitButton);
  const eyes=[0,1].map(()=>{
    const pane=document.createElement('div');pane.className='tour-eye';
    pane.innerHTML='<canvas class="gaze-dot" width="232" height="128" aria-hidden="true"></canvas><aside hidden><strong></strong><p></p></aside>';
    panorama.insertBefore(pane,look);return pane;
  });
  let split=false,flight=null;
  const sensorOffset=new THREE.Quaternion(),sensorPose=new THREE.Quaternion(),sensorEuler=new THREE.Euler();
  let calibrated=false;
  const vertical=new THREE.Vector3(0,0,1);
  const cameraBasis=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
  function orient(e){
    if(!split||flight||e.alpha==null||e.beta==null||e.gamma==null)return;
    const rad=Math.PI/180;
    sensorPose.setFromEuler(sensorEuler.set(e.beta*rad,e.alpha*rad,-e.gamma*rad,'YXZ')).multiply(cameraBasis)
      .multiply(new THREE.Quaternion().setFromAxisAngle(vertical,-(screen.orientation?.angle??window.orientation??0)*rad));
    if(!calibrated){sensorOffset.copy(sensorPose).invert().premultiply(panoCamera.quaternion);calibrated=true;}
    panoCamera.quaternion.copy(sensorOffset).multiply(sensorPose);
  }
  function setSplit(on){
    split=on;flight=null;calibrated=false;gaze.reset();
    panorama.classList.toggle('split-view',on);splitButton.setAttribute('aria-pressed',String(on));
    if(on){scene.add(gaze.group);window.addEventListener('deviceorientation',orient);}
    else{gaze.group.removeFromParent();window.removeEventListener('deviceorientation',orient);}
    updateCard(on?panoStop:-1);
    panorama.querySelector('[role=status]').textContent=panoStop>=0?zones[panoStop].name:on?'Aim at a number for 5 seconds':'Drag to look around';
  }
  function askForMotion(){
    if(window.DeviceOrientationEvent?.requestPermission)void window.DeviceOrientationEvent.requestPermission().catch(()=>{});
  }
  splitButton.onclick=()=>{
    setSplit(!split);
    if(split){void enterFullscreen();askForMotion();}
  };
  function updateCard(index){
    for(const pane of eyes){
      const card=pane.querySelector('aside');card.hidden=index<0;
      if(index>=0){card.querySelector('strong').textContent=String(index+1).padStart(2,'0')+' '+zones[index].name;card.querySelector('p').textContent=zones[index].copy;}
    }
  }
  document.addEventListener('visibilitychange',gaze.reset);
  let panoStop=-1,drag=null;
  function showStop(index){
    flight=null;calibrated=false;gaze.reset();updateCard(index);
    panoStop=index;
    const zone=zones[index];
    panoCamera.position.copy(zone?new THREE.Vector3(...zone.viewPosition):overview.position);
    panoCamera.lookAt(zone?new THREE.Vector3(...zone.viewTarget):overview.target);
    panorama.querySelector('[role=status]').textContent=zone?zone.name:'Drag to look around';
    window.atlasNarration?.stop();
    if(zone)void window.atlasNarration?.play(index);
  }
  function openPanorama(){
    if(vrQR.open)vrQR.close();
    leaveTour();ui.hidden=true;panorama.hidden=false;document.body.classList.add('panorama-open');showStop(-1);
  }
  function closePanorama(){
    if(tourFullscreen&&isFullscreen())Promise.resolve(exitFullscreen()).catch(()=>{});
    setSplit(false);
    panorama.hidden=true;drag=null;document.body.classList.remove('panorama-open');window.atlasNarration?.stop();
  }
  vrQR.querySelector('.here').onclick=()=>{openPanorama();void enterFullscreen();};
  panorama.querySelector('.next').onclick=()=>showStop(panoStop+1<zones.length?panoStop+1:-1);
  panorama.querySelector('.headset').onclick=()=>{closePanorama();ui.hidden=false;void enter('immersive-vr');};
  panorama.querySelector('.back').onclick=()=>{closePanorama();document.querySelector('#view-vr').focus();};
  look.onpointerdown=e=>{if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};look.setPointerCapture(e.pointerId);};
  look.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const speed=Math.PI/Math.max(320,innerHeight);
    panoCamera.rotation.y+=(e.clientX-drag.x)*speed;
    panoCamera.rotation.x=THREE.MathUtils.clamp(panoCamera.rotation.x+(e.clientY-drag.y)*speed,-Math.PI/2,Math.PI/2);
    drag.x=e.clientX;drag.y=e.clientY;
    calibrated=false;
  };
  look.onlostpointercapture=()=>{drag=null;};
  const stage=new THREE.Scene(),anchor=new THREE.Group(),world=new THREE.Group();
  const eye=new THREE.PerspectiveCamera(70,1,.01,2200);
  const reticle=new THREE.Mesh(new THREE.RingGeometry(.059,.067,56).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2bcabe,side:THREE.DoubleSide}));
  reticle.visible=false;reticle.matrixAutoUpdate=false;anchor.add(world);stage.add(anchor,reticle);
  const boardCanvas=document.createElement('canvas');boardCanvas.width=896;boardCanvas.height=380;
  const texture=new THREE.CanvasTexture(boardCanvas);texture.colorSpace=THREE.SRGBColorSpace;
  const board=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.49),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}));
  board.visible=false;board.renderOrder=5;stage.add(board);
  const orbCanvas=eyes[0].querySelector('.gaze-dot');
  const orb=orbCanvas.getContext('2d'),otherEye=eyes[1].querySelector('.gaze-dot').getContext('2d');
  const orbTexture=new THREE.CanvasTexture(orbCanvas);orbTexture.colorSpace=THREE.SRGBColorSpace;
  const headsetDot=new THREE.Sprite(new THREE.SpriteMaterial({map:orbTexture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
  headsetDot.scale.set(.032*232/128,.032,1);headsetDot.center.set(64/232,.5);
  let painted=-1,paintedTarget=-2;
  function paintGaze(progress,target=-1){
    const step=Math.round(progress*360);
    if(step===painted&&target===paintedTarget)return;
    painted=step;paintedTarget=target;
    drawGazeBadge(orb,target,step/360);
    otherEye.clearRect(0,0,232,128);otherEye.drawImage(orbCanvas,0,0);orbTexture.needsUpdate=true;
  }
  paintGaze(0);
  headsetDot.renderOrder=10;headsetDot.visible=false;stage.add(headsetDot);
  const headPoint=new THREE.Vector3(),headRotation=new THREE.Quaternion(),worldRay=new THREE.Vector3();
  let headsetFlight=null;
  let session=null,mode=null,hits=null,placed=false,pending=false,stop=-1,elapsed=0,spoken=false,firstPose=true;
  let initialHeading=0,origin=new THREE.Vector3(),savedClip=[],savedXR=false;
  const scale=.0036,arPlanes=[];
  function message(s){status.textContent=s;}
  function paintBoard(title,body){
    const c=boardCanvas.getContext('2d');c.clearRect(0,0,896,380);c.fillStyle='rgba(231,246,251,.94)';c.beginPath();c.roundRect(4,4,888,372,27);c.fill();c.fillStyle='#08748a';c.font='bold 48px Arial';c.fillText(title,36,72,824);c.font='34px Arial';c.fillStyle='#234758';let text='',y=135;
    for(const word of body.split(' ')){const next=text?text+' '+word:word;if(text&&c.measureText(next).width>820){c.fillText(text,36,y);y+=46;text=word;}else text=next;}c.fillText(text,36,y);texture.needsUpdate=true;
  }
  function viewpoint(index){
    headsetFlight=null;gaze.reset();
    stop=index;elapsed=0;spoken=false;window.atlasNarration?.stop();
    const zone=zones[index],pos=zone?new THREE.Vector3(...zone.viewPosition):overview.position.clone(),aim=zone?new THREE.Vector3(...zone.viewTarget):overview.target.clone();
    const direction=aim.sub(pos);anchor.rotation.set(0,Math.atan2(direction.x,-direction.z)-initialHeading,0);anchor.scale.setScalar(1);world.position.copy(pos).multiplyScalar(-1);anchor.position.copy(origin);anchor.visible=true;
    board.visible=true;board.rotation.set(0,-initialHeading,0);board.position.set(.58,.22,-2.45).applyQuaternion(board.quaternion).add(origin);
    paintBoard(zone?String(index+1).padStart(2,'0')+'  '+zone.name:'Hydrogen City',zone?zone.copy:'Look around the city. Use the controller trigger to advance to the next stop.');
  }
  function nextStop(){if(firstPose||!session)return;if(stop+1>=zones.length){void session.end();return;}viewpoint(stop+1);}
  function select(){
    if(mode==='immersive-vr'){nextStop();return;}
    if(placed||!reticle.visible)return;
    anchor.position.setFromMatrixPosition(reticle.matrix);anchor.rotation.set(0,0,0);anchor.scale.setScalar(scale);world.position.set(-28,0,-9);anchor.visible=true;reticle.visible=false;placed=true;
    anchor.updateMatrixWorld(true);world.updateMatrixWorld(true);
    const bounds=[[[1,0,0],107],[[-1,0,0],164],[[0,0,1],86],[[0,0,-1],110],[[0,1,0],.4],[[0,-1,0],43]];
    arPlanes.splice(0,arPlanes.length,...bounds.map(([axis,d])=>new THREE.Plane(new THREE.Vector3(...axis),d).applyMatrix4(world.matrixWorld)));
    move.hidden=false;message('Walk around the animated city.');
  }
  function cleanup(){
    headsetFlight=null;headsetDot.visible=false;gaze.group.removeFromParent();gaze.reset();
    hits?.cancel();hits=null;session=null;mode=null;pending=false;placed=false;reticle.visible=board.visible=false;
    window.atlasNarration?.stop();renderer.clippingPlanes=savedClip;renderer.xr.enabled=savedXR;
    active.hidden=true;entry.hidden=false;move.hidden=true;ui.hidden=false;
    buttons.forEach(b=>b.disabled=b.dataset.mode==='immersive-ar'&&!supported.has(b.dataset.mode));message('Choose a view.');
  }
  async function enter(type){
    if(pending||session)return;pending=true;buttons.forEach(b=>b.disabled=true);
    let requested;
    try{
      const ar=type==='immersive-ar';
      if(!ar){
        const available=await navigator.xr?.isSessionSupported(type);
        if(!available)throw new DOMException('Immersive VR unavailable','NotSupportedError');
        supported.add(type);
      }
      const options=ar?{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:overlay}}:{optionalFeatures:['local-floor']};
      const request=navigator.xr.requestSession(type,options);
      void window.atlasMusic?.getContext()?.resume().catch(()=>{});
      requested=await request;leaveTour();session=requested;mode=type;firstPose=true;placed=false;elapsed=0;
      savedClip=renderer.clippingPlanes;savedXR=renderer.xr.enabled;renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');
      requested.addEventListener('end',cleanup,{once:true});requested.addEventListener('select',select);
      await renderer.xr.setSession(requested);
      if(session!==requested)return;
      if(ar){
        const viewer=await requested.requestReferenceSpace('viewer');const source=await requested.requestHitTestSource({space:viewer});
        if(session!==requested){source.cancel();return;}hits=source;stage.background=null;anchor.visible=false;
        message('Move your phone slowly over a flat floor. Tap when the ring appears.');
      }else{stage.background=scene.background;message('Look around. Press the controller trigger to skip a stop.');}
      entry.hidden=true;active.hidden=false;pending=false;
    }catch(error){
      if(requested&&session===requested)await requested.end().catch(()=>{});
      pending=false;
      buttons.forEach(b=>b.disabled=b.dataset.mode==='immersive-ar'&&!supported.has(b.dataset.mode));
      if(type==='immersive-vr'&&error.name!=='NotAllowedError'){
        ui.hidden=true;
        if(!vrQR.open)vrQR.showModal();
        return;
      }
      message(error.name==='NotAllowedError'?'Camera or headset access was declined. You can try again.':'This device could not start the immersive view. Try a compatible browser or explore in 3D.');
    }
  }
  ui.addEventListener('beforexrselect',e=>e.preventDefault());
  ui.querySelector('.exit').onclick=()=>session?.end();
  move.onclick=()=>{placed=false;anchor.visible=false;move.hidden=true;message('Tap a surface to place the city again.');};
  const notice=document.createElement('div');
  notice.className='view-notice';notice.setAttribute('role','status');document.body.append(notice);
  let noticeTimer;
  async function explore3D(){
    if(session)await session.end();
    ui.hidden=true;
    if(!panorama.hidden)closePanorama();
    window.atlas?.reset();
    notice.textContent='3D city view';
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{notice.textContent='';},2000);
    document.querySelector('#view-3d').focus();
  }
  ui.querySelector('.flat').onclick=explore3D;
  document.querySelector('#view-3d').onclick=explore3D;
  for(const [id,type] of [['view-ar','immersive-ar'],['view-vr','immersive-vr']]){
    document.getElementById(id).onclick=()=>{
      if(type==='immersive-ar'&&!supported.has(type)&&!matchMedia('(pointer:coarse)').matches){
        qr.showModal();
        return;
      }
      ui.hidden=false;
      if(type==='immersive-vr'||supported.has(type)){void enter(type);return;}
      message(!isSecureContext?'Open the HTTPS site to use AR or VR.':type==='immersive-ar'?'Open this link on an AR-compatible phone to place the city on a flat surface.':'Open this link in your VR headset browser to enter the tour.');
    };
  }
  async function detect(){
    await Promise.all(buttons.map(async b=>{
      const type=b.dataset.mode;
      b.onclick=()=>enter(type);
      if(type==='immersive-vr')b.disabled=false;
      if(await navigator.xr?.isSessionSupported(type).catch(()=>false)){supported.add(type);b.disabled=false;}
    }));
    message(supported.has('immersive-ar')?'Tap Place in AR to scan your floor.':supported.size?'Choose a view.':!isSecureContext?'Open the HTTPS site to use AR or VR.':'For floor placement, open this link in a WebXR-compatible mobile browser. You can explore in 3D here.');
    panorama.querySelector('.headset').hidden=!supported.has('immersive-vr');
  }
  void detect();
  function render(now,dt,frame){
    if(!panorama.hidden&&!session){
      advanceWorld(now,dt);
      const aspect=renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight);
      if(panoCamera.aspect!==aspect){panoCamera.aspect=aspect;panoCamera.updateProjectionMatrix();}
      if(split){
        if(flight){
          const t=Math.min(1,(now-flight.start)/900),ease=t*t*(3-2*t);
          panoCamera.position.lerpVectors(flight.from,flight.to,ease);
          panoCamera.quaternion.slerpQuaternions(flight.rotation,flight.endRotation,ease);
          if(t===1)showStop(flight.index);
        }
        const result=gaze.update(panoCamera.position,panoCamera.getWorldDirection(direction),now,panoStop);
        paintGaze(flight?0:result.progress,flight?-1:result.target);
        if(!flight&&result.progress===1){
          const index=result.target,zone=zones[index],destination=panoCamera.clone();
          destination.position.fromArray(zone.viewPosition);destination.lookAt(...zone.viewTarget);
          flight={index,start:now,from:panoCamera.position.clone(),to:destination.position,rotation:panoCamera.quaternion.clone(),endRotation:destination.quaternion};gaze.reset();
        }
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
      renderer.render(scene,panoCamera);
      return true;
    }
    if(!frame||!session||frame.session!==session)return false;
    advanceWorld(now,dt);const ref=renderer.xr.getReferenceSpace(),pose=ref&&frame.getViewerPose(ref);
    if(!pose)return true;
    if(mode==='immersive-ar'){
      if(!placed&&hits){const valid=frame.getHitTestResults(hits).map(h=>h.getPose(ref)).find(p=>p&&p.transform.matrix[5]>.90);reticle.visible=!!valid;if(valid){reticle.matrix.fromArray(valid.transform.matrix);reticle.matrixWorldNeedsUpdate=true;}}
      renderer.clippingPlanes=placed?arPlanes:[];
    }else{
      if(firstPose){const t=pose.transform;origin.set(t.position.x,t.position.y,t.position.z);const d=new THREE.Vector3(0,0,-1).applyQuaternion(new THREE.Quaternion(t.orientation.x,t.orientation.y,t.orientation.z,t.orientation.w));initialHeading=Math.atan2(d.x,-d.z);viewpoint(-1);world.add(gaze.group);firstPose=false;}
      const {position,orientation}=pose.transform;
      headPoint.copy(position);headRotation.set(orientation.x,orientation.y,orientation.z,orientation.w);
      direction.set(0,0,-1).applyQuaternion(headRotation);
      headsetDot.visible=true;headsetDot.position.copy(headPoint).addScaledVector(direction,1);
      world.updateWorldMatrix(true,false);
      world.worldToLocal(headPoint);worldRay.copy(direction).applyQuaternion(headRotation.copy(anchor.quaternion).invert());
      const aim=gaze.update(headPoint,worldRay,now,stop);
      paintGaze(headsetFlight?0:aim.progress,headsetFlight?-1:aim.target);
      if(aim.progress===1&&!headsetFlight){
        headsetFlight={index:aim.target,start:now,from:world.position.clone(),to:new THREE.Vector3(...zones[aim.target].viewPosition).negate()};
        board.visible=false;window.atlasNarration?.stop();
      }
      if(headsetFlight){
        const t=Math.min(1,(now-headsetFlight.start)/900);
        world.position.lerpVectors(headsetFlight.from,headsetFlight.to,t*t*(3-2*t));
        if(t===1){initialHeading=Math.atan2(direction.x,-direction.z);viewpoint(headsetFlight.index);}
      }
      elapsed+=dt;
      if(stop>=0&&!spoken&&elapsed>.3){spoken=true;void window.atlasNarration?.play(stop);}
      if(aim.target<0&&!headsetFlight&&elapsed>(stop<0?3:6)&&!window.atlasNarration?.state.busy)nextStop();
    }
    // Apply the physical pose only for drawing. Simulation uses original city coordinates.
    world.add(scene);
    try{renderer.render(stage,eye);}finally{world.remove(scene);renderer.clippingPlanes=savedClip;}
    return true;
  }
  return {render};
}
