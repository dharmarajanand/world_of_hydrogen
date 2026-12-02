export function drawGazeBadge(c,index,progress=null){
  c.clearRect(0,0,232,128);
  if(index>=0){
    c.beginPath();c.roundRect(6,12,220,104,52);
    c.fillStyle='rgba(233,247,251,.92)';c.fill();
    c.strokeStyle='#ffffff';c.lineWidth=4;c.stroke();
    c.font='500 54px Manrope';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#215c76';
    c.fillText(String(index+1).padStart(2,'0'),164,66);
  }
  const glass=c.createLinearGradient(42,41,83,88);
  const idlePointer=index<0 && progress===null;
  glass.addColorStop(0,idlePointer?'#a6a6a6':'#6484bc');
  glass.addColorStop(.4,idlePointer?'#858585':'#517aa3');
  glass.addColorStop(.75,idlePointer?'#aeaeae':'#63b6b0');
  glass.addColorStop(1,idlePointer?'#d6d6d6':'#a2efd0');
  c.beginPath();c.arc(64,64,28,0,Math.PI*2);c.fillStyle=glass;c.fill();
  const glint=c.createRadialGradient(53,50,1,54,51,24);
  glint.addColorStop(0,'rgba(255,255,255,.76)');glint.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=glint;c.fill();
  if(progress>0){
    const sweep=c.createLinearGradient(18,18,106,112);
    sweep.addColorStop(0,'#578acd');sweep.addColorStop(1,'#36be9f');
    const twelveOClock=-Math.PI/2;
    const sweepAngle=2*Math.PI*Math.min(1,progress);
    c.beginPath();c.arc(64,64,44,twelveOClock,twelveOClock+sweepAngle,false);
    c.lineWidth=6;c.lineCap='round';c.strokeStyle=sweep;c.stroke();
  }
}
export function createGazeTour(THREE,zones){
  const group=new THREE.Group(),offset=new THREE.Vector3();
  const badgeScale=0.5;
  const radius=Math.tan(2*Math.PI/180);
  const right=new THREE.Vector3(),screenUp=new THREE.Vector3();
  let hovered=-1,since=0;
  for(const [index,zone] of zones.entries()){
    const canvas=document.createElement('canvas');
    canvas.width=232;canvas.height=128;
    const ctx=canvas.getContext('2d');
    drawGazeBadge(ctx,index);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const pin=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false}));
    pin.position.set(zone.x,zone.y,zone.z);pin.renderOrder=8;group.add(pin);
  }
  function reset(){hovered=-1;since=0;}
  function update(position,direction,now,current,up){
    right.crossVectors(direction,up).normalize();
    screenUp.crossVectors(right,direction);
    let best=-1,bestScore=Infinity;
    group.children.forEach((pin,i)=>{
      offset.subVectors(pin.position,position);
      const height=badgeScale*2*radius*offset.length();
      pin.scale.set(height*232/128,height,1);
      if(i===current||height===0||offset.dot(direction)<=0)return;
      // The painted capsule spans x=6..226, y=12..116 on a 232 by 128 canvas.
      const units=128/height;
      const x=offset.dot(right)*units,y=offset.dot(screenUp)*units;
      const end=Math.max(0,Math.abs(x)-58);
      if(end*end+y*y>54*54)return;
      // Where two bubbles overlap, keep the current one until the ray leaves it.
      const score=i===hovered?-1:x*x+y*y;
      if(score<bestScore){best=i;bestScore=score;}
    });
    if(document.hidden)best=-1;
    if(best!==hovered){hovered=best;since=now;}
    const fraction=best<0?0:Math.min(1,(now-since)/3000);
    return {target:best,progress:fraction};
  }
  return {group,update,reset};
}
