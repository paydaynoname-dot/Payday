'use strict';
const nylon=paint(0x34404a,.84,.07,weave),leather=paint(0x162028,.55,.19,weave),rubber=paint(0x21282b,.5,.07),stitch=paint(0x84785e,.76),strap=paint(0x69543b,.84,.09,weave);
const paper=paint(0xb6bc99,.81),band=paint(0xf1ba75,.63),ink=paint(0xffffff,.8,0,{map:tex(512,256,(c,w,h)=>{
 c.fillStyle='#cfdfbd';c.fillRect(0,0,w,h);c.strokeStyle='#345853';c.lineWidth=5;c.strokeRect(12,12,488,232);c.lineWidth=2;c.strokeRect(18,18,476,220);
 for(let i=0;i<70;i++){c.beginPath();for(let x=22;x<=490;x+=3)c.lineTo(x,27+2.88*i+sin(x*.071+i*.36)*5);c.strokeStyle='#52775780';c.stroke()}
 c.fillStyle='#274d42';c.font='bold 54px Georgia';for(let x of [28,392])for(let y of [66,218])c.fillText('100',x,y);
 for(let x of [115,397]){c.beginPath();c.arc(x,125,44,0,TAU);c.fill();c.fillStyle='#ccdcab';c.font='bold 32px Georgia';c.textAlign='center';c.fillText('M',x,137);c.fillStyle='#274d42'}
 c.font='bold 24px Georgia';c.fillText('MERIDIAN',256,44);c.fillText('ONE HUNDRED',256,225);
})});
function stack(p,x,y,z){
 let g=group(p,x,y,z);box(g,paper,0,0,0,.17,.049,.079);
 let o=plane(g,ink,0,.02465,0,.17,.079);o.rotation.x=-PI/2;
 for(let k=-2;k<3;k++)box(g,stitch,0,k*.009,0,.1703,.00065,.0793);
 box(g,band,0,0,0,.032,.051,.0806);box(g,cream,0,0,0,.021,.0512,.081);return g
}
const spots=[[-1.48,-8],[-.94,-8.38],[1.33,-8.07],[-1.29,-10.82],[.99,-10.66],[1.65,-11.03]];
const loot=spots.map(([x,z],i)=>{
 let g=group(world,x,1.073,z);g.rotation.y=(rand()-.5)*.42;
 for(let j=0;j<5;j++)for(let k=0;k<3;k++){let n=stack(g,(j%2-.5)*.188,.027+k*.052,(Math.floor(j/2)-1)*.112);n.rotation.y=(rand()-.5)*.13}
 shadow(g,0,0,.76,.62,.001);return batch(g)
});
const load=group(view);stack(load,0,0,0);stack(load,0,.051,0).rotation.y=.06;batch(load);
const bag=group(view),bagShell=group(bag),payload=[];
const cavity=paint(0x030506,.97);
rounded(bagShell,nylon,0,-.058,0,.404,.138,.201,.046);
rounded(bagShell,cavity,0,.012,0,.375,.005,.162,.032);
for(let s of [-1,1]){
 rounded(bagShell,leather,0,-.055,s*.105,.414,.145,.028,.034);
 rounded(bagShell,nylon,s*.201,-.048,0,.05,.145,.194,.021);
 for(let x of [-.125,.125]){
 box(bagShell,strap,x,-.05,.124*s,.037,.16,.009);
 for(let k of [-1,1])box(bagShell,stitch,x+.015*k,-.05,.130*s,.001,.157,.001);
 rounded(bagShell,brass,x,.018,.126*s,.037,.021,.007,.004);
 box(bagShell,black,x,.018,.132*s,.028,.013,.005)
 }
 tube(bagShell,leather,[[-.2,.018,.092*s],[-.119,.027,.094*s],[0,.006,.09*s],[.12,.026,.096*s],[.2,.019,.09*s]],.006);
 for(let j=0;j<54;j++){let x=(j-27)*.007;box(bagShell,brass,x,.017-.01*cos(26*x),s*.087,.004,.006,.008)}
}
rounded(bagShell,black,0,-.052,.124,.109,.049,.005,.003);
label(bagShell,'K G S    /    0 7',.096,.018,0,-.05,.128,'#c7b38d');
tube(bagShell,strap,[[-.125,.02,-.12],[-.11,.092,-.133],[-.06,.123,-.14],[.07,.12,-.14],[.12,.074,-.13],[.125,.02,-.12]],.009);
tube(bagShell,strap,[[-.125,.02,.135],[-.092,-.068,.16],[-.03,-.078,.168],[.076,-.086,.16],[.125,.02,.135]],.009);
batch(bagShell);
for(let i=0;i<6;i++){let l=stack(bag,(i%2-.5)*.174,.006+.017*Math.floor(i/2),i<2?.03:-.024);l.rotation.y=(rand()-.5)*.158;payload.push(batch(l))}
// The face shell uses a curved cross section with a pronounced bridge and recessed eye sockets.
const mask=group(view),ivory=paint(0xefe6cf,.28,.2),obsidian=paint(0x081116,.24,.67);
function face(x,y){
 let a=abs(x),fold=Math.exp(-((a-.049)**2/.00046+(y-.021)**2/.00032));
 return .046-.058*(x/.114)**2-.019*(y/.151)**2+.036*Math.exp(-((x/.017)**2+((y+.018)/.036)**2))-.021*fold+.009*Math.exp(-(((y-.047)/.015)**2))
}
function shell(){
 let v=[],uv=[],idx=[],n=72,h=64;
 for(let j=0;j<=h;j++){let t=j/h,y=(t-.5)*.297,w=.116*sqrt(max(.0003,1-(2*t-1)**2))*(.7+.3*q(t,0,.52));
 for(let i=0;i<=n;i++){let x=w*(2*i/n-1);v.push(x,y,face(x,y));uv.push(i/n,t);let k=j*(n+1)+i;if(i*j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
mesh(mask,shell(),ivory);
for(let s of [-1,1]){
 let edge=(points,m,r,off=.003)=>tube(mask,m,points.map(([x,y])=>[s*x,y,face(x,y)+off]),r);
 let lens=orb(mask,obsidian,s*.051,.019,.039,.043,.021,.013);lens.rotation.z=s*.22;lens.rotation.y=s*.43;
 edge([[.009,.026],[.028,.044],[.062,.052],[.1,.063]],obsidian,.006);
 edge([[.012,.037],[.032,.055],[.07,.064],[.092,.075]],gold,.002);
 edge([[.017,.011],[.04,-.004],[.078,.001],[.105,.034]],black,.0035);
 for(let j=0;j<3;j++){let x=.019+j*.014;edge([[x,-.063+j*.011],[x+.005,-.083+j*.011],[x+.012,-.104+j*.013]],black,.0038)}
 edge([[.096,.001],[.083,-.034],[.06,-.059],[.054,-.094]],gold,.0026);
 edge([[.013,.091],[.035,.105],[.052,.118]],gold,.002);
 for(let y of [-.019,.065])disk(mask,brass,s*.097,y,face(.097,y)+.004,.004,.008,8)
}
edgeCenter();
function edgeCenter(){for(let i=0;i<2;i++){let r=.015+i*.007;tube(mask,gold,[[0,.092+r,.047],[r,.092,.045],[0,.092-r,.049],[-r,.092,.045],[0,.092+r,.047]],.0015,12)}}
batch(mask);
// Elliptical cross sections, ordered from cuff towards the fingertips along local -Z.
function loft(p,m,rows,n=20){
 let v=[],uv=[],idx=[];
 rows.forEach(([z,x,y,w,h],i)=>{for(let j=0;j<=n;j++){let a=j*TAU/n;v.push(x+cos(a)*w,y+sin(a)*h,z);uv.push(j/n,i/(rows.length-1));let k=v.length/3-1;if(i*j)idx.push(k-n-2,k,k-n-1,k-n-2,k-1,k)}});
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,m)
}
function glove(s){
 let arm=group(view),root=group(arm);root.scale.x=s;
 let palm=group(root);
 loft(palm,nylon,[[.61,.084,-.12,.093,.092],[.35,.042,-.064,.076,.079],[.18,.018,-.025,.066,.065],[.149,.006,-.012,.068,.059],[.138,.007,-.011,.059,.057],[.122,0,-.003,.061,.058],[.105,0,0,.056,.054],[.067,0,0,.054,.049],[.054,0,0,.044,.043],[.052,0,0,.04,.036]]);
 loft(palm,leather,[[.087,0,0,.039,.034],[.023,0,0,.037,.032],[0,0,0,.036,.031],[-.021,0,0,.041,.031],[-.057,0,0,.05,.026],[-.083,.001,.001,.048,.023],[-.094,0,0,.04,.015],[-.102,0,0,.026,.004]]);
 loft(palm,rubber,[[.044,0,0,.044,.039],[.011,0,0,.042,.036],[.009,0,0,.038,.032]]);
 for(let z of [.012,.041,.063]){let r=ring(palm,black,0,0,z,z>.05?.052:.042,.0025,28);r.scale.y=.89}
 for(let i=0;i<4;i++){
 let x=(i-1.5)*.022;orb(palm,rubber,x,.018,-.073+abs(x)*.17,.012,.009,.019);
 tube(palm,rubber,[[x*.74,.026,-.017],[x*.91,.024,-.042],[x,.019,-.069]],.0015,6)
 }
 if(s<0){
 let g=group(palm,0,.034,.033);cyl(g,iron,0,.004,0,.032,.014);cyl(g,gold,0,.012,0,.029,.004);cyl(g,black,0,.015,0,.026,.003);
 for(let i=0;i<12;i++){let h=group(g);h.rotation.y=i*TAU/12;box(h,cream,0,.017,.021,.0017,.001,.005)}
 for(let i of [1,-1]){let h=group(g);h.rotation.y=i*.97;box(h,mint,0,.018,.008,.0014,.001,i===1?.022:.015)}
 }else rounded(palm,rubber,0,.034,.026,.056,.009,.029,.004);
 batch(palm);
 let fingers=[];
 for(let i=0;i<5;i++){
 let thumb=i===4,x=thumb?-.037:(i-1.5)*.023,f=group(root,x,thumb?-.009:.001,thumb?-.022:-.086+abs(x)*.27),joints=[],l=[.079,.086,.081,.067,.075][i],r=[.012,.0125,.0118,.0107,.015][i];
 for(let j=0;j<3;j++){
 let d=l*[.45,.31,.24][j];r*=.96;
 let m=group(f);
 loft(m,leather,[[r*.35,0,0,r*.77,r*.83],[0,0,0,r,r],[-.55*d,0,0,r*.92,r*.96],[-.92*d,0,0,r*.94,r*.91],[-d-r*.48,0,0,r*.74,r*.66],[-d-r*.73,0,0,.0001,.0001]],12);
 orb(m,rubber,0,r*.79,-d*.46,r*.71,.0027,d*.43);
 batch(m);joints.push(f);f=group(f,0,0,-d)
 }
 fingers.push(joints)
 }
 arm.pose=(x,y,z,pitch,yaw,roll,curl)=>{
 if(arm.blend!=null){
 let blend=arm.blend,base=arm.base;
 [x,y,z,pitch,yaw,roll,curl]=[x,y,z,pitch,yaw,roll,curl].map((v,i)=>mix(base[i],v,blend))
 }else arm.base=[x,y,z,pitch,yaw,roll,curl];
 arm.position.set(s*x,y,z);arm.rotation.set(pitch,s*yaw,s*roll,'YXZ');
 fingers.forEach(([a,b,c],i)=>{
 if(i===4){a.rotation.set(-.45,-.0+.65-.71*curl,1.04);b.rotation.x=-.19-.56*curl;c.rotation.x=-.28-.55*curl}
 else {let v=curl*(.91+i*.053);a.rotation.set(-.1-v*.88,(1.5-i)*.068,0);b.rotation.x=-.09-v*1.19;c.rotation.x=-.1-v*.87}
 })
 };
 return arm
}
const left=glove(-1),right=glove(1);
function animateGear(action,t,count,clock,speed,sway){
 let bob=.006*sin(clock*2.7)+.013*speed*sin(clock*12),swing=.026*sin(clock*6)*speed;
 left.blend=right.blend=null;
 left.pose(.292+sway,-.221+bob,-.316+swing,.48,.43,-.84,.41);
 right.pose(.285-sway,-.208-bob,-.328-swing,.52,.45,-.86,.45);
 left.blend=right.blend=q(t,.015,.22)*(1-q(t,action==='mask'?.87:.8,1));
 mask.visible=action==='mask';bag.visible=action==='bag'||action==='cash';load.visible=action==='cash'&&t>.22&&t<.75;
 if(mask.visible){
 let a=q(t,0,.41),b=q(t,.48,.94),z=-.46+.485*b,y=-.52+.502*a+.034*b;
 mask.position.set(.038*(1-a),y,z);mask.rotation.set(-.43*(1-a)+b*.12,.44*(1-a),.13*sin(t*TAU));
 for(let [i,h] of [[-1,left],[1,right]])h.pose(.141+.041*(1-a)+.12*b,y-.065+i*.014,z+.077,.39,.26,-1.22,.39)
 }
 if(bag.visible){
 let equip=action==='bag',a=q(t,0,.33),b=q(t,.57,1),lift=equip?.305*b:0;
 let x=equip?-.024-.39*b:-.146,y=(equip?-.148:-.209)-.35*(1-a)+lift-(equip?0:.32*q(t,.76,1)),z=-.495+(equip?.49*b:.058);
 bag.position.set(x,y,z);bag.rotation.set(.26-.32*b,equip?.19+.86*b:.28,equip?-.16+.73*b:.045+.026*sin(t*PI*4));
 payload.forEach((m,i)=>m.visible=i<count+(t>=.71&&action==='cash'?1:0));
 left.pose(.217-x,y+.04,z+.107,.23,.19,-1.06,.58);
 if(equip)right.pose(.196+x*.28,y+.045-.39*b,z+.096,.22,.41,-1.14,.61);
 else {
 let reach=q(t,0,.24),lift=q(t,.21,.48),drop=q(t,.49,.76),out=q(t,.73,1);
 let x=.23-.089*reach+.05*lift-.313*drop+.39*out,y=-.225+.112*reach+.121*lift-.19*drop-.104*out,z=-.341-.322*reach+.293*lift-.086*drop+.141*out;
 load.position.set(x,y,z);load.rotation.set(.61-.31*drop,.24+.04*drop,-.15*lift+.19*drop);
 right.pose(x+.119,y+.02,z+.096,.19+.23*out,.24,-1.12,.14+.21*reach-.25*out)
 }}
 if(action==='panel'){let a=sin(t*PI);right.pose(.28-.133*a,-.22+.192*a,-.32-.27*a,.49-.37*a,.49,-.94,.51-.48*a)}
}
