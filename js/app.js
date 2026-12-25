const $=id=>document.getElementById(id);
const world=$('world'),fallback=$('fallback');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand=(a,b)=>a+Math.random()*(b-a);
const stages=['intro','tree','gift','letter'];
let stage='intro',threeReady=false,threeControl=null;
const bokeh=$('bokeh');
for(let i=0;i<22;i++){
 const el=document.createElement('i');
 el.style.setProperty('--x',rand(2,98)+'%');el.style.setProperty('--y',rand(5,95)+'%');
 el.style.setProperty('--s',rand(2,7)+'px');el.style.setProperty('--t',rand(4,10)+'s');
 el.style.setProperty('--d',(-rand(0,10))+'s');el.style.setProperty('--c',['#fff0b6','#8fffe0','#ffc3d1','#8dcfff'][i%4]);
 bokeh.appendChild(el);
}
function setStage(next){
 stage=next;
 const ids={intro:'introScene',tree:'treeScene',gift:'giftScene',letter:'letterScene'};
 Object.entries(ids).forEach(([key,id])=>$(id).classList.toggle('active',key===next));
 $('progressDots').classList.toggle('visible',next!=='intro');
 [...$('progressDots').children].forEach((dot,i)=>dot.classList.toggle('active',i===Math.max(0,stages.indexOf(next)-1)));
}
function toast(message){
 const el=$('toast');el.textContent=message;el.classList.add('show');
 clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1900);
}
function fallbackScene(){
 world.style.display='none';fallback.style.display='block';
 const ctx=fallback.getContext('2d');let w=0,h=0,dpr=1,flakes=[],angle=0;
 function resize(){
  dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;
  fallback.width=w*dpr;fallback.height=h*dpr;fallback.style.width=w+'px';fallback.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  flakes=Array.from({length:Math.min(190,Math.floor(w/5))},()=>({x:Math.random()*w,y:Math.random()*h,r:rand(.7,2.6),v:rand(.5,1.6),a:rand(.25,.85)}));
 }
 function draw(){
  ctx.clearRect(0,0,w,h);angle+=reduceMotion?0:.001;
  const cx=w/2,base=h*.77,height=Math.min(h*.54,440),g=ctx.createRadialGradient(cx,base-height*.55,5,cx,base-height*.55,height);
  g.addColorStop(0,'#238b68');g.addColorStop(1,'#073b35');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(cx,base-height);ctx.lineTo(cx-height*.55,base);ctx.lineTo(cx+height*.55,base);ctx.closePath();ctx.fill();
  for(let i=0;i<1250;i++){const t=(i/1250),a=i*2.399+angle*8,r=(1-t)*height*.5*Math.sqrt((i%97)/97);ctx.fillStyle=['#ffe2a1','#ff6d7d','#91ffe0','#e8faff'][i%4];ctx.globalAlpha=.4+(i%5)*.12;ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,base-height+t*height,1+(i%4)*.25,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;ctx.fillStyle='#ffe4a1';ctx.font='34px Georgia';ctx.textAlign='center';ctx.fillText('★',cx,base-height-9);
  for(const f of flakes){ctx.globalAlpha=f.a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();if(!reduceMotion){f.y+=f.v;f.x+=Math.sin(f.y/45)*.4}if(f.y>h+4){f.y=-4;f.x=Math.random()*w}}
  ctx.globalAlpha=1;if(!reduceMotion)requestAnimationFrame(draw);
 }
 addEventListener('resize',resize);resize();draw();
}
async function start3D(){
 let THREE;
 try{THREE=await import('https://unpkg.com/three@0.169.0/build/three.module.js')}
 catch(e){try{THREE=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js')}catch(e2){fallbackScene();return}}
 let renderer,scene,camera;
 try{renderer=new THREE.WebGLRenderer({canvas:world,antialias:true,alpha:false,powerPreference:'high-performance'})}
 catch(e){fallbackScene();return}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x03111d);scene.fog=new THREE.FogExp2(0x03111d,.025);
 camera=new THREE.PerspectiveCamera(innerWidth<600?52:43,innerWidth/innerHeight,.1,100);
 const homePos=new THREE.Vector3(0,3.15,15.5),homeLook=new THREE.Vector3(0,2.8,0);
 const treePosCam=new THREE.Vector3(0,3.15,12.2),treeLook=new THREE.Vector3(0,2.8,0);
 const giftPosCam=new THREE.Vector3(0,2.5,8.0),giftLook=new THREE.Vector3(0,1.1,2.2);
 camera.position.copy(homePos);camera.lookAt(homeLook);
 let cameraGoal=homePos.clone(),lookGoal=homeLook.clone(),lookNow=homeLook.clone();
 scene.add(new THREE.AmbientLight(0xb7d9ff,1.05));
 const goldLight=new THREE.PointLight(0xffc979,95,22);goldLight.position.set(0,6.8,2.5);scene.add(goldLight);
 const tealLight=new THREE.PointLight(0x36d9b1,38,20);tealLight.position.set(-4,2.8,3);scene.add(tealLight);
 const pinkLight=new THREE.PointLight(0xff6686,34,18);pinkLight.position.set(4,3.2,-2);scene.add(pinkLight);

 const tree=new THREE.Group();tree.visible=false;scene.add(tree);
 const treeCount=9500,treePos=new Float32Array(treeCount*3),treeCol=new Float32Array(treeCount*3);
 const palette=[0x0b4935,0x116548,0x17734f,0x25825a,0xd1ad70,0xf2dfb6];
 for(let i=0;i<treeCount;i++){
  const t=i/(treeCount-1),y=.18+t*5.9,a=rand(0,Math.PI*2),r=(1-t)*1.92*(.18+.82*Math.sqrt(Math.random()));
  treePos[i*3]=Math.cos(a)*r;treePos[i*3+1]=y;treePos[i*3+2]=Math.sin(a)*r;
  const c=new THREE.Color(palette[Math.random()<.86?Math.floor(Math.random()*4):4+Math.floor(Math.random()*2)]).multiplyScalar(rand(.7,1.25));
  treeCol[i*3]=c.r;treeCol[i*3+1]=c.g;treeCol[i*3+2]=c.b;
 }
 const treeGeo=new THREE.BufferGeometry();treeGeo.setAttribute('position',new THREE.BufferAttribute(treePos,3));treeGeo.setAttribute('color',new THREE.BufferAttribute(treeCol,3));treeGeo.setDrawRange(0,0);
 const treeMat=new THREE.PointsMaterial({size:.055,vertexColors:true,transparent:true,opacity:.94,depthWrite:false,blending:THREE.AdditiveBlending});
 tree.add(new THREE.Points(treeGeo,treeMat));
 const canopy=new THREE.Mesh(new THREE.ConeGeometry(1.94,5.85,56,20,true),new THREE.MeshStandardMaterial({color:0x0b704d,emissive:0x08764b,emissiveIntensity:.72,roughness:.82,metalness:.04,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));
 canopy.position.y=3.12;tree.add(canopy);
 const spiralCount=1150,spiralPos=new Float32Array(spiralCount*3),spiralCol=new Float32Array(spiralCount*3);
 for(let i=0;i<spiralCount;i++){const t=i/(spiralCount-1),y=.3+t*5.7,a=t*Math.PI*2*10.5,r=(1-t)*1.98+.035;spiralPos[i*3]=Math.cos(a)*r;spiralPos[i*3+1]=y;spiralPos[i*3+2]=Math.sin(a)*r;const c=new THREE.Color(i%4===0?0xfff0bd:0xffbf59);spiralCol[i*3]=c.r;spiralCol[i*3+1]=c.g;spiralCol[i*3+2]=c.b}
 const spiralGeo=new THREE.BufferGeometry();spiralGeo.setAttribute('position',new THREE.BufferAttribute(spiralPos,3));spiralGeo.setAttribute('color',new THREE.BufferAttribute(spiralCol,3));
 const spiral=new THREE.Points(spiralGeo,new THREE.PointsMaterial({size:.052,vertexColors:true,transparent:true,opacity:.94,depthWrite:false,blending:THREE.AdditiveBlending}));tree.add(spiral);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,.75,12),new THREE.MeshStandardMaterial({color:0x88512d,roughness:.8}));trunk.position.y=.08;tree.add(trunk);
 const starShape=new THREE.Shape();
 for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2===0?.42:.19,x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)starShape.moveTo(x,y);else starShape.lineTo(x,y)}starShape.closePath();
 const starGeo=new THREE.ExtrudeGeometry(starShape,{depth:.13,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.045,bevelThickness:.045});starGeo.center();
 const star=new THREE.Mesh(starGeo,new THREE.MeshStandardMaterial({color:0xffd36e,emissive:0xffa51f,emissiveIntensity:2.3,metalness:.55,roughness:.22}));star.position.set(0,6.47,0);tree.add(star);
 const starGlow=new THREE.PointLight(0xffcb67,45,7);starGlow.position.set(0,6.5,0);tree.add(starGlow);
 const ornamentMats=[
  new THREE.MeshStandardMaterial({color:0xf34d69,metalness:.72,roughness:.2,emissive:0x5b0718,emissiveIntensity:.5}),
  new THREE.MeshStandardMaterial({color:0xffd47e,metalness:.85,roughness:.15,emissive:0x6c3b03,emissiveIntensity:.5}),
  new THREE.MeshStandardMaterial({color:0x72e6cb,metalness:.7,roughness:.18,emissive:0x075a49,emissiveIntensity:.65}),
  new THREE.MeshStandardMaterial({color:0xb3dfff,metalness:.8,roughness:.16,emissive:0x173b66,emissiveIntensity:.6})
 ];
 for(let i=0;i<32;i++){const y=rand(.7,5.55),a=rand(0,Math.PI*2),r=(1-y/6.2)*1.9;const ball=new THREE.Mesh(new THREE.SphereGeometry(rand(.055,.105),12,10),ornamentMats[i%ornamentMats.length]);ball.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(ball)}
 // Dây đèn nhiều màu quấn quanh cây thông; từng bóng nhấp nháy lệch nhịp.
 const lightBulbs=[];
 const bulbPalette=[0xff526d,0xffd77d,0x72e6cb,0x9acfff,0xe2b6ff];
 for(let i=0;i<54;i++){
  const t=(i+.5)/54,y=.38+t*5.52,a=t*Math.PI*2*9.4,r=(1-y/6.2)*1.94+.075;
  const color=bulbPalette[i%bulbPalette.length];
  const material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.85,metalness:.22,roughness:.2});
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.052,10,8),material);
  bulb.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(bulb);
  lightBulbs.push({material,phase:rand(0,Math.PI*2),speed:rand(1.8,3.2)});
  if(i%9===0){const glow=new THREE.PointLight(color,1.5,1.15);glow.position.copy(bulb.position);tree.add(glow);lightBulbs.push({light:glow,phase:rand(0,Math.PI*2),speed:rand(1.8,3.2)});}
 }

 const floorPos=new Float32Array(5500*3),floorColors=new Float32Array(5500*3);
 for(let i=0;i<5500;i++){const a=rand(0,Math.PI*2),r=Math.sqrt(Math.random())*17;floorPos[i*3]=Math.cos(a)*r;floorPos[i*3+1]=rand(-.12,.04);floorPos[i*3+2]=Math.sin(a)*r-1;const c=new THREE.Color(i%11===0?0xffd79a:0x9acbd5);floorColors[i*3]=c.r;floorColors[i*3+1]=c.g;floorColors[i*3+2]=c.b}
 const floorGeo=new THREE.BufferGeometry();floorGeo.setAttribute('position',new THREE.BufferAttribute(floorPos,3));floorGeo.setAttribute('color',new THREE.BufferAttribute(floorColors,3));scene.add(new THREE.Points(floorGeo,new THREE.PointsMaterial({size:.035,vertexColors:true,transparent:true,opacity:.68,depthWrite:false})));
 const skyPos=new Float32Array(700*3);for(let i=0;i<700;i++){skyPos[i*3]=rand(-17,17);skyPos[i*3+1]=rand(-1,13);skyPos[i*3+2]=rand(-14,-7)}
 const skyGeo=new THREE.BufferGeometry();skyGeo.setAttribute('position',new THREE.BufferAttribute(skyPos,3));scene.add(new THREE.Points(skyGeo,new THREE.PointsMaterial({color:0xcceaff,size:.035,transparent:true,opacity:.8})));
 // Sao băng mảnh xuất hiện ngẫu nhiên phía sau cây thông.
 const shootingStars=[];
 for(let i=0;i<3;i++){
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
  const material=new THREE.LineBasicMaterial({color:[0xffe6b0,0xc9efff,0xffc9de][i],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  const line=new THREE.Line(geometry,material);line.visible=false;scene.add(line);
  shootingStars.push({line,x:0,y:0,z:0,vx:0,vy:0,life:0,wait:rand(.8,4)});
 }

 const snowCount=1400,snowPos=new Float32Array(snowCount*3),snowVel=new Float32Array(snowCount);
 for(let i=0;i<snowCount;i++){snowPos[i*3]=rand(-10,10);snowPos[i*3+1]=rand(-1,11);snowPos[i*3+2]=rand(-7,8);snowVel[i]=rand(.3,1.25)}
 const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));scene.add(new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xeaf9ff,size:.045,transparent:true,opacity:.85,depthWrite:false})));
 const flakeCanvas=document.createElement('canvas');flakeCanvas.width=flakeCanvas.height=64;const fctx=flakeCanvas.getContext('2d');fctx.translate(32,32);fctx.strokeStyle='#fff';fctx.lineWidth=3;fctx.shadowColor='#b8e9ff';fctx.shadowBlur=9;
 for(let k=0;k<6;k++){fctx.rotate(Math.PI/3);fctx.beginPath();fctx.moveTo(0,-24);fctx.lineTo(0,24);fctx.moveTo(0,-13);fctx.lineTo(-7,-19);fctx.moveTo(0,-13);fctx.lineTo(7,-19);fctx.stroke()}
 const flakeTexture=new THREE.CanvasTexture(flakeCanvas),bigFlakes=[];
 for(let i=0;i<26;i++){const mat=new THREE.SpriteMaterial({map:flakeTexture,color:0xffffff,transparent:true,opacity:rand(.45,.85),depthWrite:false});const sp=new THREE.Sprite(mat),s=rand(.12,.28);sp.scale.set(s,s,1);sp.position.set(rand(-9,9),rand(-1,10),rand(-4,7));scene.add(sp);bigFlakes.push({sprite:sp,speed:rand(.35,1.1),drift:rand(-.2,.2),spin:rand(-.7,.7)})}

 // Đoàn xe Giáng Sinh 3D: ông già Noel ngồi xe trượt tuyết,
 // ba chú tuần lộc có gạc, dây cương và mũi đỏ dẫn đầu.
 const sleighTeam=new THREE.Group();scene.add(sleighTeam);
 sleighTeam.scale.set(-.66,.66,.66);
 const furMat=new THREE.MeshStandardMaterial({color:0xfff0dc,roughness:.88});
 const santaRed=new THREE.MeshStandardMaterial({color:0xb91f3d,roughness:.48,metalness:.08});
 const darkRed=new THREE.MeshStandardMaterial({color:0x74162b,roughness:.5});
 const reindeerBrown=new THREE.MeshStandardMaterial({color:0x94603a,roughness:.78});
 const reindeerLight=new THREE.MeshStandardMaterial({color:0xc18a5d,roughness:.8});
 const hoofMat=new THREE.MeshStandardMaterial({color:0x302a2a,roughness:.7});
 const antlerMat=new THREE.MeshStandardMaterial({color:0xc69a62,roughness:.75});
 const harnessMat=new THREE.MeshStandardMaterial({color:0xffd47d,metalness:.72,roughness:.28,emissive:0x69400c,emissiveIntensity:.3});
 const eyeMat=new THREE.MeshStandardMaterial({color:0x171719,roughness:.3});
 const noseMat=new THREE.MeshStandardMaterial({color:0xff263c,emissive:0xe90024,emissiveIntensity:2.2,roughness:.2});
 const flightLegs=[];
 function addSegment(parent,a,b,radius,material,radiusEnd=radius*.78){
  const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),delta=new THREE.Vector3().subVectors(vb,va);
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radiusEnd,radius,delta.length(),8),material);
  mesh.position.copy(va).add(vb).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  parent.add(mesh);return mesh;
 }
 function makeReindeer(isLead=false){
  const deer=new THREE.Group();
  const body=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),reindeerBrown);body.scale.set(.72,.34,.31);body.position.set(0,0,0);deer.add(body);
  const chest=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),reindeerLight);chest.scale.set(.78,1.1,.85);chest.position.set(.47,.04,0);deer.add(chest);
  const neck=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.48,5,10),reindeerBrown);neck.position.set(.57,.32,0);neck.rotation.z=.55;deer.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),reindeerLight);head.scale.set(1,.9,.83);head.position.set(.82,.59,0);deer.add(head);
  const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),reindeerLight);muzzle.scale.set(1.25,.72,.9);muzzle.position.set(1.02,.48,.015);deer.add(muzzle);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(isLead?.105:.065,14,10),isLead?noseMat:hoofMat);nose.position.set(1.19,.51,.03);deer.add(nose);
  for(const side of [-1,1]){
   const eye=new THREE.Mesh(new THREE.SphereGeometry(.038,10,8),eyeMat);eye.position.set(.91,.68,side*.205);deer.add(eye);
   const ear=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),reindeerBrown);ear.scale.set(.58,1.6,.42);ear.position.set(.63,.79,side*.19);ear.rotation.z=-.45;deer.add(ear);
   const bell=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),harnessMat);bell.position.set(.48,.23,side*.27);deer.add(bell);
   // Hai nhánh gạc trên mỗi bên đầu.
   addSegment(deer,[.78,.78,side*.12],[.73,1.12,side*.16],.055,antlerMat);
   addSegment(deer,[.73,.99,side*.15],[.53,1.12,side*.19],.042,antlerMat);
   addSegment(deer,[.74,1.04,side*.155],[.91,1.22,side*.19],.04,antlerMat);
   addSegment(deer,[.53,1.12,side*.19],[.49,1.25,side*.19],.03,antlerMat);
   addSegment(deer,[.91,1.22,side*.19],[1.02,1.31,side*.19],.03,antlerMat);
  }
  const legs=[];
  for(const x of [-.43,.43])for(const z of [-.19,.19]){
   const pivot=new THREE.Group();pivot.position.set(x,-.2,z);deer.add(pivot);
   const shin=new THREE.Mesh(new THREE.CylinderGeometry(.055,.045,.42,9),reindeerBrown);shin.position.y=-.21;pivot.add(shin);
   const hoof=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.13,9),hoofMat);hoof.position.set(.025,-.45,0);pivot.add(hoof);
   legs.push(pivot);
  }
  const tail=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),reindeerLight);tail.scale.set(.55,1.3,.6);tail.position.set(-.72,.16,0);tail.rotation.z=-.6;deer.add(tail);
  deer.scale.setScalar(.78);
  flightLegs.push(legs);
  return deer;
 }
 // Xe trượt tuyết màu đỏ với hai thanh trượt ánh vàng.
 const sleigh=new THREE.Group();sleigh.position.set(-4.35,-.12,0);sleighTeam.add(sleigh);
 const sleighHull=new THREE.Mesh(new THREE.BoxGeometry(1.55,.42,.88),santaRed);sleighHull.position.y=.28;sleigh.add(sleighHull);
 const sleighSeat=new THREE.Mesh(new THREE.BoxGeometry(1.18,.13,.68),darkRed);sleighSeat.position.set(0,.51,0);sleigh.add(sleighSeat);
 for(const z of [-.43,.43]){
  const side=new THREE.Mesh(new THREE.BoxGeometry(1.48,.36,.09),darkRed);side.position.set(-.02,.48,z);sleigh.add(side);
  const curve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(-.92,-.14,z),new THREE.Vector3(-.82,-.42,z),
   new THREE.Vector3(-.45,-.49,z),new THREE.Vector3(.55,-.49,z),
   new THREE.Vector3(.88,-.38,z),new THREE.Vector3(.98,-.08,z)
  ]);
  sleigh.add(new THREE.Mesh(new THREE.TubeGeometry(curve,28,.045,8,false),harnessMat));
 }
 const sleighFront=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),harnessMat);sleighFront.position.set(.78,.43,0);sleigh.add(sleighFront);
 // Ông già Noel: áo đỏ, viền lông trắng, râu và mũ chóp.
 const santa=new THREE.Group();santa.position.set(-4.38,.02,.02);sleighTeam.add(santa);
 const coat=new THREE.Mesh(new THREE.SphereGeometry(.43,18,14),santaRed);coat.scale.set(.82,1.12,.82);coat.position.set(0,.62,0);santa.add(coat);
 const coatTrim=new THREE.Mesh(new THREE.CylinderGeometry(.24,.32,.12,18),furMat);coatTrim.position.set(0,.24,0);santa.add(coatTrim);
 const belt=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.09,18),new THREE.MeshStandardMaterial({color:0x28282b,roughness:.65}));belt.position.set(0,.55,0);santa.add(belt);
 const buckle=new THREE.Mesh(new THREE.BoxGeometry(.13,.12,.045),harnessMat);buckle.position.set(0,.55,.34);santa.add(buckle);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.255,18,14),new THREE.MeshStandardMaterial({color:0xf0b98e,roughness:.72}));face.position.set(.02,1.16,.015);santa.add(face);
 const beard=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),furMat);beard.scale.set(1.05,.82,.86);beard.position.set(.015,.96,.17);santa.add(beard);
 const moustache=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),furMat);moustache.scale.set(1.45,.48,.72);moustache.position.set(.02,1.08,.245);santa.add(moustache);
 for(const z of [-.105,.105]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.026,8,8),eyeMat);eye.position.set(.12,1.2,z+.12);santa.add(eye)}
 const hatBrim=new THREE.Mesh(new THREE.TorusGeometry(.22,.075,8,18),furMat);hatBrim.position.set(.015,1.36,.005);santa.add(hatBrim);
 const hat=new THREE.Mesh(new THREE.ConeGeometry(.24,.58,16),santaRed);hat.position.set(-.055,1.62,0);hat.rotation.z=-.22;santa.add(hat);
 const pom=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),furMat);pom.position.set(-.13,1.91,0);santa.add(pom);
 for(const side of [-1,1]){
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.34,4,8),santaRed);arm.position.set(side*.34,.71,.02);arm.rotation.z=side*.62;santa.add(arm);
  const cuff=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),furMat);cuff.position.set(side*.49,.55,.04);santa.add(cuff);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.095,10,8),new THREE.MeshStandardMaterial({color:0xe8ad7f}));hand.position.set(side*.52,.49,.04);santa.add(hand);
 }
 // Ba chú tuần lộc nối tiếp nhau bằng dây cương vàng.
 const deerX=[-1.8,.05,1.9],deer=[];
 deerX.forEach((x,i)=>{const d=makeReindeer(i===2);d.position.set(x,.08,0);sleighTeam.add(d);deer.push(d)});
 function harnessLine(points){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  sleighTeam.add(new THREE.Mesh(new THREE.TubeGeometry(curve,18,.018,6,false),harnessMat));
 }
 harnessLine([[-3.55,.25,.34],[-2.95,.34,.34],[-2.25,.3,.22]]);
 harnessLine([[-1.15,.28,.22],[-.65,.34,.22],[-.3,.28,.22]]);
 harnessLine([[.8,.28,.22],[1.25,.34,.22],[1.55,.3,.22]]);
 const flightGlow=new THREE.PointLight(0xffb95f,7,5);flightGlow.position.set(-3.8,1.45,.2);sleighTeam.add(flightGlow);
 sleighTeam.position.set(6.8,7.05,-3.2);

 // Hộp quà 3D gồm thân, nắp bản lề, ruy-băng, nơ và ánh sáng bên trong.
 const gift=new THREE.Group();gift.position.set(0,.38,2.1);gift.scale.setScalar(.001);gift.visible=false;scene.add(gift);
 const redMat=new THREE.MeshStandardMaterial({color:0xc92f50,roughness:.28,metalness:.18,emissive:0x4b0819,emissiveIntensity:.35});
 const redTopMat=new THREE.MeshStandardMaterial({color:0xf36c78,roughness:.25,metalness:.12,emissive:0x52121b,emissiveIntensity:.25});
 const goldMat=new THREE.MeshStandardMaterial({color:0xffd77d,metalness:.76,roughness:.2,emissive:0x70400b,emissiveIntensity:.35});
 const box=new THREE.Mesh(new THREE.BoxGeometry(1.65,1.05,1.35),redMat);box.position.y=.52;gift.add(box);
 const bandV=new THREE.Mesh(new THREE.BoxGeometry(.22,1.07,1.37),goldMat);bandV.position.set(0,.53,0);gift.add(bandV);
 const bandH=new THREE.Mesh(new THREE.BoxGeometry(1.67,.16,1.37),goldMat);bandH.position.set(0,1.08,0);gift.add(bandH);
 const lidPivot=new THREE.Group();lidPivot.position.set(0,1.12,-.65);gift.add(lidPivot);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(1.82,.25,1.48),redTopMat);lid.position.set(0,.12,.69);lidPivot.add(lid);
 const lidBand=new THREE.Mesh(new THREE.BoxGeometry(.24,.27,1.49),goldMat);lidBand.position.set(0,.12,.69);lidPivot.add(lidBand);
 const knot=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),goldMat);knot.position.set(0,.32,.69);lidPivot.add(knot);
 const loopGeo=new THREE.TorusGeometry(.25,.065,10,24,Math.PI*1.8);
 const loopA=new THREE.Mesh(loopGeo,goldMat);loopA.position.set(-.23,.34,.69);loopA.rotation.set(.2,0,.65);loopA.scale.set(1,.72,1);lidPivot.add(loopA);
 const loopB=new THREE.Mesh(loopGeo,goldMat);loopB.position.set(.23,.34,.69);loopB.rotation.set(.2,0,-.65);loopB.scale.set(1,.72,1);lidPivot.add(loopB);
 const tailA=new THREE.Mesh(new THREE.BoxGeometry(.13,.38,.07),goldMat);tailA.position.set(-.12,.19,.7);tailA.rotation.z=.42;lidPivot.add(tailA);
 const tailB=new THREE.Mesh(new THREE.BoxGeometry(.13,.38,.07),goldMat);tailB.position.set(.12,.19,.7);tailB.rotation.z=-.42;lidPivot.add(tailB);
 const giftGlow=new THREE.PointLight(0xffb951,0,7);giftGlow.position.set(0,2.2,2.7);scene.add(giftGlow);

 const burstCount=260,burstPos=new Float32Array(burstCount*3),burstVel=new Float32Array(burstCount*3),burstCol=new Float32Array(burstCount*3);
 const burstPalette=[0xffdc91,0xff7890,0x9affdf,0xe4f8ff,0xffc5f2];
 for(let i=0;i<burstCount;i++){const c=new THREE.Color(burstPalette[i%burstPalette.length]);burstCol.set([c.r,c.g,c.b],i*3)}
 const burstGeo=new THREE.BufferGeometry();burstGeo.setAttribute('position',new THREE.BufferAttribute(burstPos,3));burstGeo.setAttribute('color',new THREE.BufferAttribute(burstCol,3));burstGeo.setDrawRange(0,0);
 const burstPoints=new THREE.Points(burstGeo,new THREE.PointsMaterial({size:.11,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(burstPoints);
 let burstAge=99,burstStarted=false;
 function launchBurst(){
  for(let i=0;i<burstCount;i++){const a=rand(0,Math.PI*2),z=rand(-1,1),v=rand(1.1,4.1),s=Math.sqrt(1-z*z);burstPos[i*3]=0;burstPos[i*3+1]=1.35;burstPos[i*3+2]=2.6;burstVel[i*3]=Math.cos(a)*s*v;burstVel[i*3+1]=z*v+rand(.3,1.7);burstVel[i*3+2]=Math.sin(a)*s*v}
  burstGeo.attributes.position.needsUpdate=true;burstGeo.setDrawRange(0,burstCount);burstPoints.material.opacity=1;burstAge=0;burstStarted=true;
 }
 let build=0,treeStarted=false,dragging=false,lastX=0,lastY=0,targetY=0,targetX=0,treeRotationEnabled=true,treeScaleTarget=.70,treeYTarget=-1.75;
 tree.scale.setScalar(treeScaleTarget);tree.position.y=treeYTarget;
 const clock=new THREE.Clock();
 world.addEventListener('pointerdown',e=>{if(stage!=='tree')return;dragging=true;lastX=e.clientX;lastY=e.clientY;world.classList.add('dragging');world.setPointerCapture?.(e.pointerId)});
 world.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;targetY+=dx*.006;targetX=Math.max(-.22,Math.min(.22,targetX+dy*.002))});
 const stopDrag=()=>{dragging=false;world.classList.remove('dragging')};
 world.addEventListener('pointerup',stopDrag);world.addEventListener('pointercancel',stopDrag);world.addEventListener('lostpointercapture',stopDrag);
 function moveCamera(pos,look){cameraGoal.copy(pos);lookGoal.copy(look)}
 function resize(){const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.fov=w<600?52:43;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(w,h,false)}
 addEventListener('resize',resize);
 function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04),elapsed=clock.elapsedTime;
  camera.position.lerp(cameraGoal,.035);lookNow.lerp(lookGoal,.04);camera.lookAt(lookNow);
  sleighTeam.visible=(stage==='intro');
  if(!reduceMotion){
   // Đoàn xe bay ngang bầu trời; các chân tuần lộc đung đưa theo nhịp.
   sleighTeam.position.x=6.8-((elapsed*1.15)%27);
   sleighTeam.position.y=7.05+Math.sin(elapsed*2.1)*.16;
   sleighTeam.rotation.z=Math.sin(elapsed*1.35)*.025;
   flightLegs.forEach((legs,deerIndex)=>legs.forEach((leg,legIndex)=>{
    leg.rotation.z=Math.sin(elapsed*8.5+deerIndex*1.35+legIndex*Math.PI)*.24;
   }));
   if(treeStarted)build=Math.min(1,build+dt*.34);
   tree.rotation.y+=(targetY-tree.rotation.y)*.055;if(!dragging&&stage==='tree'&&treeRotationEnabled)targetY+=dt*.095;
   tree.rotation.x+=(targetX-tree.rotation.x)*.055;tree.scale.setScalar(tree.scale.x+(treeScaleTarget-tree.scale.x)*.045+Math.sin(elapsed*1.15)*.00045);tree.position.y+=(treeYTarget-tree.position.y)*.045;
   for(const bulb of lightBulbs){const twinkle=.5+.5*Math.sin(elapsed*bulb.speed+bulb.phase);if(bulb.material)bulb.material.emissiveIntensity=.32+twinkle*1.45;if(bulb.light)bulb.light.intensity=.35+twinkle*2.1;}
   for(const meteor of shootingStars){
    if(meteor.life<=0){meteor.wait-=dt;if(meteor.wait<=0){meteor.x=rand(-8,9);meteor.y=rand(6,10);meteor.z=rand(-9,-6);meteor.vx=-rand(4,7);meteor.vy=-rand(1.2,2.5);meteor.life=rand(.65,1.1);meteor.line.visible=true;}}
    if(meteor.life>0){meteor.life-=dt;meteor.x+=meteor.vx*dt;meteor.y+=meteor.vy*dt;const p=meteor.line.geometry.attributes.position.array;p[0]=meteor.x;p[1]=meteor.y;p[2]=meteor.z;p[3]=meteor.x+1.35;p[4]=meteor.y+.42;p[5]=meteor.z;meteor.line.geometry.attributes.position.needsUpdate=true;meteor.line.material.opacity=Math.min(1,meteor.life/.18)*.9;if(meteor.life<=0){meteor.line.visible=false;meteor.wait=rand(2,5.5);}}
   }
   star.rotation.y=elapsed*.35;star.rotation.z=Math.sin(elapsed*1.2)*.08;goldLight.intensity=88+Math.sin(elapsed*2)*10;
   treeMat.opacity=.8+Math.sin(elapsed*2.5)*.12;spiral.rotation.y=-elapsed*.08;
   for(let i=0;i<snowCount;i++){const p=i*3;snowPos[p+1]-=snowVel[i]*dt;snowPos[p]+=Math.sin(elapsed*.7+i)*dt*.12;if(snowPos[p+1]<-1){snowPos[p+1]=11;snowPos[p]=rand(-10,10)}}
   snowGeo.attributes.position.needsUpdate=true;
   for(const f of bigFlakes){f.sprite.position.y-=f.speed*dt;f.sprite.position.x+=Math.sin(elapsed+f.sprite.position.z)*f.drift*dt;f.sprite.material.rotation+=f.spin*dt;if(f.sprite.position.y<-.8){f.sprite.position.y=10.5;f.sprite.position.x=rand(-9,9)}}
   if(gift.visible){const s=gift.scale.x;if(s<1){const n=s+(1-s)*.085;gift.scale.setScalar(n)}gift.rotation.y=Math.sin(elapsed*.65)*.07}
   if(burstStarted&&burstAge<3.4){burstAge+=dt;for(let i=0;i<burstCount;i++){const p=i*3;burstVel[p+1]-=2.5*dt;burstPos[p]+=burstVel[p]*dt;burstPos[p+1]+=burstVel[p+1]*dt;burstPos[p+2]+=burstVel[p+2]*dt}burstGeo.attributes.position.needsUpdate=true;burstPoints.material.opacity=Math.max(0,1-burstAge/3.4)}
  }else{if(treeStarted)build=1}
  treeGeo.setDrawRange(0,Math.floor(treeCount*build));
  renderer.render(scene,camera);
 }
 animate();
 threeReady=true;
 threeControl={
  startTree(){tree.visible=true;treeStarted=true;build=0;treeScaleTarget=innerWidth<600?.82:.89;treeYTarget=0;gift.visible=false;moveCamera(treePosCam,treeLook)},
  showGift(){tree.visible=false;gift.visible=true;gift.scale.setScalar(.001);lidPivot.rotation.x=0;giftGlow.intensity=9;moveCamera(giftPosCam,giftLook)},
  openGift(){lidPivot.rotation.x=-2.15;giftGlow.intensity=95;launchBurst()},
  showLetter(){tree.visible=false;giftGlow.intensity=0;moveCamera(treePosCam,treeLook)},
  reset(){tree.visible=false;treeStarted=false;build=0;treeScaleTarget=.70;treeYTarget=-1.75;treeGeo.setDrawRange(0,0);gift.visible=false;gift.scale.setScalar(.001);lidPivot.rotation.x=0;burstStarted=false;burstAge=99;burstPoints.material.opacity=0;burstGeo.setDrawRange(0,0);giftGlow.intensity=0;tree.rotation.set(0,0,0);targetY=targetX=0;moveCamera(homePos,homeLook)}
 };
 if(stage==='tree')threeControl.startTree();else if(stage==='gift')threeControl.showGift();
}
start3D();

const fx=$('fx');
function screenBurst(x=innerWidth/2,y=innerHeight/2,count=78){
 const symbols=['✦','✧','❄','♥','✺','✷'],colors=['#ffe4a0','#ff7188','#9fffe0','#d9f5ff','#f7c4ff'];
 for(let i=0;i<count;i++){
  const el=document.createElement('span'),a=Math.random()*Math.PI*2,d=rand(60,Math.max(innerWidth,innerHeight)*.42);
  el.className='burst';el.textContent=symbols[i%symbols.length];el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px');
  el.style.setProperty('--dx',Math.cos(a)*d+'px');el.style.setProperty('--dy',Math.sin(a)*d+'px');
  el.style.setProperty('--size',rand(10,25)+'px');el.style.setProperty('--color',colors[i%colors.length]);el.style.setProperty('--rot',rand(-180,180)+'deg');
  fx.appendChild(el);setTimeout(()=>el.remove(),1800);
 }
}

const music=$('music'),musicBtn=$('musicBtn');
let musicOn=false,fadeToken=0;
async function startMusic(){
 try{
  await music.play();musicOn=true;musicBtn.textContent='TẮT NHẠC';musicBtn.setAttribute('aria-pressed','true');
  const token=++fadeToken;music.volume=0;const target=.42,start=performance.now();
  function fade(now){if(token!==fadeToken)return;music.volume=Math.min(target,(now-start)/900*target);if(music.volume<target)requestAnimationFrame(fade)}
  requestAnimationFrame(fade);
 }catch(e){toast('CHẠM NÚT NHẠC ĐỂ BẬT ÂM THANH')}
}
function stopMusic(){
 const token=++fadeToken,start=performance.now(),from=music.volume;
 function fade(now){if(token!==fadeToken)return;music.volume=Math.max(0,from*(1-(now-start)/450));if(music.volume>0)requestAnimationFrame(fade);else{music.pause();music.currentTime=0}}
 requestAnimationFrame(fade);musicOn=false;musicBtn.textContent='BẬT NHẠC';musicBtn.setAttribute('aria-pressed','false');
}
musicBtn.addEventListener('click',()=>{if(musicOn)stopMusic();else startMusic()});

let audioCtx=null;
function chime(){
 try{
  audioCtx??=new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const now=audioCtx.currentTime;
  [659.25,783.99,987.77,1318.5].forEach((f,i)=>{
   const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;
   g.gain.setValueAtTime(.0001,now+i*.11);g.gain.exponentialRampToValueAtTime(.11,now+i*.11+.02);g.gain.exponentialRampToValueAtTime(.0001,now+i*.11+.7);
   o.connect(g);g.connect(audioCtx.destination);o.start(now+i*.11);o.stop(now+i*.11+.75);
  });
 }catch{}
}
let opening=false;
$('beginBtn').addEventListener('click',()=>{
 setStage('tree');if(threeReady)threeControl.startTree();startMusic();
});
$('treeContinue').addEventListener('click',()=>{
 setStage('gift');if(threeReady)threeControl.showGift();
 $('giftFallback').style.display=threeReady?'none':'block';$('giftFallback').classList.remove('open');startMusic();
});
$('openGiftBtn').addEventListener('click',()=>{
 if(opening)return;opening=true;
 if(threeReady)threeControl.openGift();else $('giftFallback').classList.add('open');
 const r=$('openGiftBtn').getBoundingClientRect();screenBurst(r.left+r.width/2,r.top+r.height/2,100);chime();
 $('openGiftBtn').textContent='MÓN QUÀ ĐANG MỞ ✨';$('openGiftBtn').disabled=true;
 setTimeout(()=>{
  if(threeReady)threeControl.showLetter();
  setStage('letter');const card=$('letterCard');card.classList.remove('open');void card.offsetWidth;card.classList.add('open');
  screenBurst(innerWidth/2,innerHeight/2,115);
 },1450);
});
$('restartBtn').addEventListener('click',()=>{
 opening=false;
 if(threeReady)threeControl.reset();
 $('openGiftBtn').disabled=false;$('openGiftBtn').textContent='MỞ HỘP QUÀ ♥';$('giftFallback').style.display='none';$('giftFallback').classList.remove('open');
 $('letterCard').classList.remove('open');setStage('intro');
});
music.addEventListener('error',()=>{musicOn=false;musicBtn.textContent='NHẠC KHÔNG TẢI ĐƯỢC';musicBtn.setAttribute('aria-pressed','false')});
