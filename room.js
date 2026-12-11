
(() => {
"use strict";
const world=document.getElementById("roomWorld"), items=document.getElementById("roomItems");
if(!world||!items)return;
const $r=id=>document.getElementById(id);
const saveKey="le-room-v1", heardKey="le-heard-v1";
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
let layout=read(saveKey,{}),heard=read(heardKey,{}),drawerOpen=false,z=10,press=null;
if(!layout||typeof layout!=="object"||Array.isArray(layout))layout={};
if(!heard||typeof heard!=="object"||Array.isArray(heard))heard={};
const mobile=()=>matchMedia("(max-width:760px)").matches;
const defs=[
{id:"window",label:"Window",x:15,y:25,w:18,mx:19,my:20,mw:32,r:-2,move:false,html:'<div class="window-face"></div>'},
{id:"board",label:"Bulletin board",x:76,y:22,w:26,mx:75,my:20,mw:40,r:1,move:false,html:'<div class="mini-board"><i></i><i></i><i></i></div>'},
{id:"door",label:"Room 9",x:92,y:47,w:11,mx:90,my:47,mw:15,r:0,move:false,html:'<div class="door-face">9</div>'},
{id:"tv",label:"Television",x:19,y:57,w:20,mx:20,my:48,mw:31,r:-2,move:false,html:'<div class="tv-face"></div>'},
{id:"drawer",label:"Drawer",x:20,y:81,w:26,mx:25,my:78,mw:42,r:0,move:false,html:'<div class="drawer-front"></div>'},
{id:"mirror",label:"Mirror",x:44,y:55,w:18,mx:47,my:56,mw:29,r:-8,move:true,html:'<span></span>'},
{id:"card",label:"Membership card",x:39,y:72,w:9,mx:45,my:70,mw:18,r:12,move:true,html:'<span class="card-face">BLOCKBUSTER<br><small>MEMBERSHIP</small></span>'},
{id:"paper",label:"Loose lyric sheet",x:58,y:72,w:10,mx:68,my:76,mw:18,r:13,move:true,html:'<span class="paper-face">Her lies...<br>his alibi.</span>'},
{id:"photo",label:"Photographs",x:76,y:58,w:15,mx:74,my:55,mw:22,r:8,move:true,html:'<img src="art0.webp" alt="Project artwork">' },
{id:"notebook",label:"Notebook",x:65,y:87,w:11,mx:79,my:85,mw:19,r:-12,move:true,html:'<span class="book-face">Execrate</span>'},
{id:"cigarette",label:"Cigarette",x:45,y:87,w:8,mx:46,my:87,mw:15,r:-19,move:true,html:'<span class="ember"></span><span class="smoke"></span>'}
];
const nodes=new Map();
function apply(d,n){const v=layout[d.id]?.[mobile()?"mobile":"desktop"];const x=Number.isFinite(v?.x)?Math.max(7,Math.min(93,v.x)):mobile()?d.mx:d.x;const y=Number.isFinite(v?.y)?Math.max(7,Math.min(91,v.y)):mobile()?d.my:d.y;n.style.setProperty("--x",x+"%");n.style.setProperty("--y",y+"%");n.style.setProperty("--mx",x+"%");n.style.setProperty("--my",y+"%");n.style.setProperty("--w",d.w+"%");n.style.setProperty("--mw",d.mw+"%");n.style.setProperty("--r",d.r+"deg");n.style.zIndex=String(v?.z||10)}
for(const d of defs){const n=document.createElement("button");n.type="button";n.className="room-object";n.dataset.id=d.id;n.setAttribute("aria-label",d.label+(d.move?", drag to move or tap to inspect":""));n.innerHTML=d.html+'<span class="room-obj-label">'+d.label+'</span>';apply(d,n);nodes.set(d.id,n);items.append(n);
 n.addEventListener("pointerdown",e=>{if(!d.move||e.button!==0)return;const rect=world.getBoundingClientRect(),nr=n.getBoundingClientRect();press={id:e.pointerId,node:n,d,x:e.clientX,y:e.clientY,originX:(nr.left+nr.width/2-rect.left)/rect.width*100,originY:(nr.top+nr.height/2-rect.top)/rect.height*100,moved:false};n.setPointerCapture(e.pointerId)});
 n.addEventListener("pointermove",e=>{if(!press||press.node!==n||press.id!==e.pointerId)return;const dx=e.clientX-press.x,dy=e.clientY-press.y;if(!press.moved&&Math.hypot(dx,dy)<8)return;if(!press.moved){press.moved=true;n.classList.add("is-moving");z++}const r=world.getBoundingClientRect(),nr=n.getBoundingClientRect(),hx=Math.min(40,nr.width/r.width*50+2),hy=Math.min(40,nr.height/r.height*50+2),x=Math.max(hx,Math.min(100-hx,press.originX+dx/r.width*100)),y=Math.max(hy,Math.min(96-hy,press.originY+dy/r.height*100));layout[d.id]??={};layout[d.id][mobile()?"mobile":"desktop"]={x,y,z};apply(d,n)});
 function end(e){if(!press||press.node!==n||press.id!==e.pointerId)return;const moved=press.moved;press=null;n.classList.remove("is-moving");if(moved){n.dataset.suppressClick="1";save(saveKey,layout);setTimeout(()=>delete n.dataset.suppressClick,350)}}
 n.addEventListener("pointerup",end);n.addEventListener("pointercancel",end);n.addEventListener("lostpointercapture",end);
 n.addEventListener("click",()=>{if(!n.dataset.suppressClick)inspect(d.id)});
}
const mq=matchMedia("(max-width:760px)");const relayout=()=>defs.forEach(d=>apply(d,nodes.get(d.id)));if(mq.addEventListener)mq.addEventListener("change",relayout);else mq.addListener(relayout);for(const d of defs){for(const v of Object.values(layout[d.id]||{})){if(Number.isFinite(v?.z))z=Math.max(z,Math.min(100000,v.z))}}
$r("roomReset").onclick=()=>{layout={};save(saveKey,layout);z=10;relayout();drawerOpen=false;nodes.get("drawer").classList.remove("drawer-open")};
$r("roomHelp").onclick=()=>{const root=open("Explore the room");root.append(p("Tap objects to inspect them. Drag loose objects with a finger or mouse to move them. Open the drawer, turn pages, and flip photographs. Return to the record player at any time. Object positions are saved on this device."));};
function p(t,cls){const n=document.createElement("p");n.textContent=t;if(cls)n.className=cls;return n}
function button(t,fn){const n=document.createElement("button");n.type="button";n.textContent=t;n.onclick=fn;return n}
let viewToken=0;
function open(title){++viewToken;++lyricSequence;const root=show(title);const content=document.createElement("div");content.className="room-read";root.append(content);return content}
const cache=new Map();
async function source(i){if(!cache.has(i)){const path="lyrics/"+tracks[i].id+".txt";cache.set(i,fetch(path).then(r=>{if(!r.ok)throw Error("Lyrics unavailable");return r.text()}).catch(e=>{cache.delete(i);throw e}))}return cache.get(i)}
function image(src,cls){const img=document.createElement("img");img.src=src;img.alt="Existing Execrate artwork";if(cls)img.className=cls;return img}
function sheet(title,body){const n=document.createElement("div");n.className="paper-sheet";const label=document.createElement("div");label.className="sheet-label";label.textContent=title;n.append(label,document.createTextNode(body));return n}
const titles=()=>tracks.map(t=>t.title);
const fragmentPairs=[
{track:0,title:"Two accounts",a:"She never knew.",b:"(I knew.)"},
{track:1,title:"First encounter",a:"Mine.",b:"(Not for long.)"},
{track:2,title:"Control",a:"...No.\nThis is too much for me.",b:"Too much...?\nMmm... unstrap him. I'm leaving."}
];
function exact(text,needle){return text.includes(needle)?needle:null}
function heardTrack(i){return !!heard[tracks[i].id]}
const media=$r("audio");let lastTime=null,lastTrack=null,acc=0;
media.addEventListener("timeupdate",()=>{const id=tracks[current]?.id,t=media.currentTime;if(!id||media.paused||!Number.isFinite(t))return;if(id!==lastTrack){lastTrack=id;lastTime=t;acc=Number(heard[id+"-seconds"]||0);return}if(lastTime!=null){const dt=t-lastTime;if(dt>0&&dt<2){acc+=dt;if(Math.floor(acc/10)>Math.floor(Number(heard[id+"-seconds"]||0)/10)){heard[id+"-seconds"]=acc;save(heardKey,heard)}}}lastTime=t});
media.addEventListener("seeking",()=>{lastTime=null});media.addEventListener("ended",()=>{const id=lastTrack;if(id&&Number.isFinite(media.duration)&&acc>=media.duration*.8){heard[id]=true;heard[id+"-seconds"]=acc;save(heardKey,heard)}lastTime=null});
function showNotebook(start=current){const root=open("Notebook");let index=Math.max(0,Math.min(tracks.length-1,start));let page=0;let pages=[];const bar=document.createElement("div");bar.className="book-tabs";const body=document.createElement("div");const controls=document.createElement("div");controls.className="object-buttons";const prev=button("Previous page",()=>{if(page>0){page--;draw()}}),next=button("Next page",()=>{if(page<pages.length-1){page++;draw()}});const count=p("");controls.append(prev,count,next);root.append(bar,body,controls);
 async function load(){const id=++viewToken;body.replaceChildren(p("Opening notebook…"));try{const text=await source(index);if(id!==viewToken||!root.isConnected)return;pages=text.split(/\n\s*\n/).map(x=>x.trim()).filter(x=>x&&!/^\[[^\]]+\]$/.test(x));page=0;draw()}catch{if(root.isConnected)body.replaceChildren(p("The recording's lyric sheet is unavailable."))}}
 function draw(){body.replaceChildren(sheet(tracks[index].title+" · "+(page+1),pages[page]||""));count.textContent=(page+1)+" / "+pages.length;prev.disabled=page===0;next.disabled=page>=pages.length-1}
 tracks.forEach((t,i)=>{const b=button(t.title,()=>{index=i;load()});bar.append(b)});load()
}
function showPhotos(start=0){const root=open("Photographs");let i=start,back=false;const photo=document.createElement("div");const control=document.createElement("div");control.className="object-buttons";const label=p("");const prev=button("Previous",()=>{i=(i+4)%5;back=false;draw()}),flip=button("Turn over",()=>{back=!back;draw()}),next=button("Next",()=>{i=(i+1)%5;back=false;draw()});control.append(prev,flip,next);root.append(photo,label,control);
 function draw(){photo.replaceChildren();if(back){const b=document.createElement("div");b.className="photo-back";b.textContent="EXECRATE\nArtwork "+String(i+1).padStart(2,"0");b.style.whiteSpace="pre-wrap";photo.append(b);flip.textContent="Turn to front"}else{photo.append(image("art"+i+".webp","photo-large"));flip.textContent="Turn over"}label.textContent=(i+1)+" / 5"}draw()
}
function showCard(){const root=open("Membership card");const card=document.createElement("div");card.className="large-card";card.textContent="BLOCKBUSTER";let back=false;const flip=button("Turn over",()=>{back=!back;card.classList.toggle("back",back);card.textContent=back?"MEMBERSHIP CARD":"BLOCKBUSTER";flip.textContent=back?"Turn to front":"Turn over"});root.append(card,flip)}
function showDrawer(){drawerOpen=!drawerOpen;nodes.get("drawer").classList.toggle("drawer-open",drawerOpen);if(!drawerOpen)return;const root=open("Inside the drawer"),grid=document.createElement("div");grid.className="drawer-contents";const b=button("Notebook",()=>showNotebook());const c=button("Photographs",()=>showPhotos());c.prepend(image("art1.webp"));const d=button("Membership card",showCard);const e=button("Hidden contact print",()=>showPhotos(4));e.prepend(image("art4.webp"));const f=button("Folded fragment",showHidden);grid.append(b,c,d,e,f);root.append(grid,button("Close drawer",()=>{drawerOpen=false;nodes.get("drawer").classList.remove("drawer-open");modal.close()}))}
async function showHidden(){const root=open("Folded fragment");if(!heardTrack(current)){root.append(p("Listen to this recording before unfolding the fragment."));return}const f=fragmentPairs.find(x=>x.track===current);if(!f)return;try{const text=await source(f.track);if(!root.isConnected)return;const a=exact(text,f.a),b=exact(text,f.b);if(a&&b)root.append(sheet(tracks[f.track].title+" · Two voices",a+"\n\n"+b));else root.append(p("No verified fragment available."))}catch{if(root.isConnected)root.append(p("Fragment unavailable."))}}
async function showBoard(){const root=open("Accounts & evidence"),token=viewToken;const board=document.createElement("div");board.className="case-board";board.append(p("Separate accounts. Not established facts.","case-title"));root.append(board);let added=0;for(const f of fragmentPairs){if(!heardTrack(f.track))continue;try{const text=await source(f.track);if(token!==viewToken||!root.isConnected)return;const a=exact(text,f.a),b=exact(text,f.b);if(!a||!b)continue;const title=p(tracks[f.track].title+" — "+f.title,"case-title"),row=document.createElement("div");row.className="case-pair";for(const [name,quote] of [["Colt's account",a],["Reign's account",b]]){const n=document.createElement("div");n.className="case-note";const h=document.createElement("strong");h.textContent=name;n.append(h,document.createTextNode(quote));row.append(n)}board.append(title,row);added++}catch{}}
 if(token!==viewToken||!root.isConnected)return;if(!added)board.append(p("Listen to a recording to uncover its competing accounts.","case-lock"));if(fragmentPairs.some(f=>!heardTrack(f.track)))board.append(p("Further accounts remain sealed until the corresponding recordings have been heard.","case-lock"))}
function showTV(){const root=open("Television");const v=document.createElement("video");v.src="reel.mp4";v.poster="art1.webp";v.controls=true;v.playsInline=true;v.preload="metadata";v.addEventListener("play",()=>media.pause());root.append(v);modal.addEventListener("close",()=>v.pause(),{once:true})}
function showWindow(){const root=open("Window");const img=document.createElement("div");img.className="room-object";img.dataset.id="window";img.style.cssText="position:relative;left:auto;top:auto;transform:none;width:min(100%,400px);margin:auto;cursor:default";img.innerHTML='<div class="window-face"></div>';root.append(img,p("The weather shifts with the recording."))}
function showMirror(){const root=open("Mirror");const m=document.createElement("div");m.className="room-object";m.dataset.id="mirror";m.style.cssText="position:relative;left:auto;top:auto;transform:rotate(-5deg);width:min(100%,360px);margin:12px auto;cursor:default";root.append(m)}
function showDoor(){const root=open("Room 9");if(!heardTrack(0)){root.append(p("Continue listening to uncover the connection."));return}source(0).then(text=>{if(!root.isConnected)return;const needle="room nine";const i=text.toLowerCase().indexOf(needle);if(i!==-1){const line=text.slice(text.lastIndexOf("\n",i)+1,text.indexOf("\n",i)===-1?text.length:text.indexOf("\n",i));root.append(sheet("Prologue · Reign's account",line))}}).catch(()=>{})}
function inspect(id){switch(id){case "notebook":showNotebook();break;case "photo":showPhotos();break;case "drawer":showDrawer();break;case "card":showCard();break;case "paper":showLyrics(current);break;case "board":showBoard();break;case "tv":showTV();break;case "window":showWindow();break;case "mirror":showMirror();break;case "door":showDoor();break;case "cigarette":{const root=open("Cigarette");const cig=document.createElement("div");cig.className="room-object";cig.dataset.id="cigarette";cig.style.cssText="position:relative;left:auto;top:auto;transform:rotate(-8deg);width:150px;margin:60px auto;cursor:default";cig.innerHTML='<span class="ember"></span><span class="smoke"></span>';root.append(cig);break}}}
const cvs=$r("roomRain"),cx=cvs.getContext("2d");let drops=[],w=0,h=0,frame=0;function size(){const r=world.getBoundingClientRect();w=cvs.width=Math.round(r.width);h=cvs.height=Math.round(r.height);drops=Array.from({length:Math.min(120,Math.round(w/10))},()=>({x:Math.random()*w,y:Math.random()*h,l:12+Math.random()*23,v:4+Math.random()*8}))}
function animate(){if(!cx)return;const t=tracks[current]?.id||"prologue";if(world.dataset.mood!==t)world.dataset.mood=t;cx.clearRect(0,0,w,h);const intensity=t==="mark"?.6:t==="good-years"?1.4:1;cx.strokeStyle="rgba(201,190,211,.25)";cx.lineWidth=.6;for(const d of drops){cx.beginPath();cx.moveTo(d.x,d.y);cx.lineTo(d.x-5,d.y+d.l);cx.stroke();d.y+=d.v*intensity;d.x-=1.5*intensity;if(d.y>h){d.y=-d.l;d.x=Math.random()*w}if(d.x<0)d.x=w}frame=requestAnimationFrame(animate)}
size();addEventListener("resize",size);if(!matchMedia("(prefers-reduced-motion: reduce)").matches)animate();else{world.dataset.mood=tracks[current]?.id||"prologue";media.addEventListener("loadedmetadata",()=>{world.dataset.mood=tracks[current]?.id||"prologue"})}
})();
