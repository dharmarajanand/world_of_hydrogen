export function drawGazeBadge(c,index,progress=null){
  c.clearRect(0,0,232,128);
  if(index>=0){
    c.beginPath();c.roundRect(6,12,220,104,52);
    c.fillStyle='rgba(233,247,251,.92)';c.fill();
    c.strokeStyle='#ffffff';c.lineWidth=4;c.stroke();
    c.font='500 54px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#215c76';
    c.fillText(String(index+1).padStart(2,'0'),164,66);
  }
  const glass=c.createLinearGradient(42,41,83,88);
  glass.addColorStop(0,'#6484bc');glass.addColorStop(.4,'#517aa3');glass.addColorStop(.75,'#63b6b0');glass.addColorStop(1,'#a2efd0');
  c.beginPath();c.arc(64,64,28,0,Math.PI*2);c.fillStyle=glass;c.fill();
  const glint=c.createRadialGradient(53,50,1,54,51,24);
  glint.addColorStop(0,'rgba(255,255,255,.76)');glint.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=glint;c.fill();
  if(progress===null)return;
  c.beginPath();c.arc(64,64,44,0,Math.PI*2);c.lineWidth=8;c.strokeStyle='rgba(37,69,86,.58)';c.stroke();
  if(progress>0){
    const sweep=c.createLinearGradient(18,18,106,112);
    sweep.addColorStop(0,'#578acd');sweep.addColorStop(1,'#36be9f');
    c.beginPath();c.arc(64,64,44,-Math.PI/2,(progress*2-.5)*Math.PI);
    c.lineWidth=6;c.lineCap='round';c.strokeStyle=sweep;c.stroke();
  }
}
export function createGazeTour(THREE,zones){
  const group=new THREE.Group(),offset=new THREE.Vector3();
  const radius=Math.tan(1.35*Math.PI/180);
  let hovered=-1,since=0,lastTime=0;
  for(const [index,zone] of zones.entries()){
    const canvas=document.createElement('canvas');
    canvas.width=232;canvas.height=128;
    const ctx=canvas.getContext('2d');
    drawGazeBadge(ctx,index);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const pin=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,depthWrite:false}));
    pin.position.set(zone.x,zone.y+2,zone.z);pin.renderOrder=8;group.add(pin);
  }
  function reset(){hovered=-1;since=0;lastTime=0;}
  function update(position,direction,now,current){
    let best=-1,bestCos=1/Math.sqrt(1+radius*radius);
    group.children.forEach((pin,i)=>{
      offset.subVectors(pin.position,position);
      const distance=offset.length();
      const height=2*radius*distance;
      pin.scale.set(height*232/128,height,1);
      const cos=offset.dot(direction)/Math.max(.0001,distance);
      if(i!==current&&cos>bestCos){best=i;bestCos=cos;}
    });
    if(best!==hovered||document.hidden||now-lastTime>1000){hovered=best;since=now;}
    lastTime=now;
    const fraction=best<0?0:Math.min(1,(now-since)/5000);
    group.children.forEach((pin,i)=>pin.material.color.setHex(i===best?0x8fffd5:0xffffff));
    return {target:best,progress:fraction};
  }
  return {group,update,reset};
}
