const {test,after,before}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const game=require('../backend/game');
const boards=require('../backend/board');
const server=require('../backend/server');
let root;
before(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));root='http://127.0.0.1:'+server.address().port;});
after(()=>new Promise(resolve=>server.close(resolve)));
const stats=()=>({games:0,wins:0,karma:0});
function match(rules={}) {
 const r=game.room('PLAY');
 const p=game.add(r,'a',{name:'Ada',color:game.colors[0]},stats());
 const q=game.add(r,'b',{name:'Leo',color:game.colors[1],team:1},stats());
 game.act(r,p,{action:'rules',...rules});
 game.act(r,p,{action:'start'});
 return {r,p,q};
}
function fixedRoll(r,a=1,b=2){let i=0;r.random=()=>i++%2?b:a;}
function nextCard(r,deck,effect){
 const index=r.decks[deck].findIndex(card=>card.effect===effect);
 assert.notEqual(index,-1);r.decks[deck].unshift(r.decks[deck].splice(index,1)[0]);
}
test('Boards have the expected size, corners and property counts',()=>{
 assert.deepEqual(Object.values(boards).map(b=>b.length),[40,48,64]);
 for(const board of Object.values(boards)){
  const side=board.length/4;
  assert.deepEqual([0,1,2,3].map(n=>board[n*side].type),['start','jail','rest','arrest']);
  assert.ok(board.every((tile,i)=>i%side===0||!['start','jail','rest','arrest'].includes(tile.type)));
 }
 for(const [type,count] of [['city',22],['hub',4],['service',2],['tax',2],['fund',3],['news',3]])
  assert.equal(boards.classic.filter(t=>t.type===type).length,count);
 const locations=boards.classic.filter(t=>t.type==='city');
 assert.ok(locations.every(t=>t.country&&t.history&&t.era));
 for(const country of ['Bolivia','Colombia','Chile','Argentina']) assert.ok(locations.some(t=>t.country===country));
 const countries=boards.global.filter(t=>t.type==='city');
 assert.equal(countries.length,28);
 assert.ok(countries.every(t=>t.name!==t.country&&t.history&&t.era));
 assert.equal(new Set(countries.map(t=>t.name)).size,countries.length);
 for(const board of Object.values(boards)){
  const cities=board.filter(tile=>tile.type==='city');
  for(const tile of cities)for(const other of cities)assert.equal(tile.group===other.group,tile.country===other.country);
  const cityGroups=new Set(cities.map(tile=>tile.group));
  const hubs=board.filter(tile=>tile.type==='hub'),services=board.filter(tile=>tile.type==='service');
  for(const tile of [...hubs,...services])assert.equal(cityGroups.has(tile.group),false);
  if(hubs.length&&services.length)assert.notEqual(hubs[0].group,services[0].group);
 }
 assert.equal(new Set(countries.map(t=>t.group)).size,10);
});
test('Classic board follows the required country layout and balanced prices',()=>{
 const board=boards.classic, cities=board.filter(tile=>tile.type==='city');
 assert.deepEqual(board.map(tile=>tile.type==='city'?tile.country:tile.type),[
  'start','Bolivia','fund','Bolivia','tax','hub','Perú','news','Perú','Perú',
  'jail','Chile','service','Chile','Chile','hub','Colombia','fund','Colombia','Colombia',
  'rest','Ecuador','news','Ecuador','Ecuador','hub','México','México','service','México',
  'arrest','Brasil','Brasil','fund','Brasil','hub','news','Argentina','tax','Argentina'
 ]);
 const counts={Bolivia:2,Perú:3,Chile:3,Colombia:3,Ecuador:3,México:3,Brasil:3,Argentina:2};
 for(const [country,count] of Object.entries(counts)){
  const group=cities.filter(tile=>tile.country===country);
  assert.equal(group.length,count);
  assert.equal(new Set(group.map(tile=>tile.group)).size,1);
  assert.ok(Math.max(...group.map(tile=>tile.price))-Math.min(...group.map(tile=>tile.price))<=50);
 }
 assert.equal(new Set(cities.map(tile=>tile.name)).size,22);
 assert.equal(cities[0].price,60);assert.equal(cities.at(-1).price,400);
 assert.deepEqual(cities.map(tile=>tile.price),cities.map(tile=>tile.price).sort((a,b)=>a-b));
 for(let side=0;side<4;side++){
  const tiles=board.slice(side*10,side*10+10);
  assert.equal(tiles[5].type,'hub');assert.equal(tiles[5].price,200);
  assert.equal(new Set(tiles.filter(tile=>tile.type==='city').map(tile=>tile.country)).size,2);
 }
 assert.ok(board.filter(tile=>tile.type==='service').every(tile=>tile.price===150));
 assert.match(board[12].name,/Energía/);assert.match(board[28].name,/Agua/);
});
test('International board has the required 48-space layout and country groups',()=>{
 const board=boards.global,cities=board.filter(tile=>tile.type==='city');
 assert.deepEqual(board.map(tile=>tile.type==='city'?tile.country:tile.type),[
  'start','Bolivia','fund','Bolivia','tax','Perú','hub','Perú','Perú','news','Ecuador','Ecuador',
  'jail','Chile','Chile','service','Chile','Chile','hub','Colombia','fund','Colombia','service','Colombia',
  'rest','Uruguay','news','Uruguay','fund','Uruguay','hub','Paraguay','Paraguay','service','México','México',
  'arrest','Brasil','Brasil','fund','Brasil','Brasil','hub','Argentina','news','Argentina','tax','Argentina'
 ]);
 const counts={Bolivia:2,Perú:3,Ecuador:2,Chile:4,Colombia:3,Uruguay:3,Paraguay:2,México:2,Brasil:4,Argentina:3};
 for(const [country,count] of Object.entries(counts)){
  const tiles=cities.filter(tile=>tile.country===country);
  assert.equal(tiles.length,count);
  assert.equal(new Set(tiles.map(tile=>tile.group)).size,1);
  assert.ok(Math.max(...tiles.map(tile=>tile.price))-Math.min(...tiles.map(tile=>tile.price))<=50);
 }
 for(const [type,count] of [['city',28],['hub',4],['fund',4],['news',3],['service',3],['tax',2]])
  assert.equal(board.filter(tile=>tile.type===type).length,count);
 for(let side=0;side<4;side++){
  const tiles=board.slice(side*12,side*12+12);
  assert.equal(tiles.filter(tile=>tile.type==='city').length,7);
  assert.equal(tiles[6].type,'hub');assert.equal(tiles[6].price,200);
 }
 for(let i=0;i<board.length;i++)
  assert.ok(![0,1,2].every(offset=>board[(i+offset)%board.length].type==='city'));
 const prices=cities.map(tile=>tile.price);
 assert.equal(prices[0],60);assert.equal(prices.at(-1),400);
 assert.deepEqual(prices,[...prices].sort((a,b)=>a-b));
 assert.ok(board.filter(tile=>tile.type==='service').every(tile=>tile.price===150));
 assert.match(board[15].name,/Energía/);assert.match(board[22].name,/Gas/);assert.match(board[33].name,/Agua/);
});
test('World board has the exact 64-space layout, groups, prices and special spaces',()=>{
 const board=boards.world,cities=board.filter(t=>t.type==='city');
 assert.equal(new Set(board).size,64);
 assert.deepEqual(board.map(t=>t.type==='city'?t.country:t.type),[
  'start','Bolivia','fund','Bolivia','Bolivia','tax','Perú','Perú','hub','Perú','news','Colombia','Colombia','service','Colombia','Colombia',
  'jail','Chile','news','Chile','Chile','service','Argentina','Argentina','hub','Argentina','loan','México','México','robbery','México','México',
  'rest','Brasil','fund','Brasil','Brasil','service','España','España','hub','España','news','Alemania','Alemania','robbery','Alemania','Alemania',
  'arrest','Rusia','loan','Rusia','Rusia','service','China','China','hub','China','China','news','Estados Unidos','tax','Estados Unidos','Estados Unidos'
 ]);
 assert.equal(cities.length,40);assert.equal(new Set(cities.map(t=>t.country)).size,12);
 assert.equal(new Set(cities.map(t=>t.name)).size,40);
 assert.deepEqual(cities.map(t=>t.price),[60,80,100,120,140,160,180,200,220,240,260,280,300,320,340,360,380,400,420,440,460,480,500,520,540,560,580,600,620,640,660,680,700,720,740,760,780,800,850,900]);
 for(const [type,count] of [['hub',4],['service',4],['fund',2],['news',4],['robbery',2],['loan',2],['tax',2]])assert.equal(board.filter(t=>t.type===type).length,count);
 for(let side=0;side<4;side++){
  const tiles=board.slice(side*16,side*16+16);
  assert.equal(tiles.filter(t=>t.type==='city').length,10);assert.equal(tiles[8].type,'hub');
 }
 for(const country of new Set(cities.map(t=>t.country))){
  const group=cities.filter(t=>t.country===country);
  assert.ok(group.length>=3&&group.length<=4);assert.equal(new Set(group.map(t=>t.group)).size,1);
  assert.ok(group.every(t=>t.rents.length===7&&t.buildingCost===Math.ceil(t.price/2)&&t.mortgageValue===Math.floor(t.price/2)));
 }
 assert.ok(board.filter(t=>t.type==='hub').every(t=>t.price===350));
 assert.ok(board.filter(t=>t.type==='service').every(t=>t.price===250));
});
test('Every world property has a photo reference',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const declaration=app.slice(app.indexOf('const photoArticles='),app.indexOf('const photoCache='));
 const articles=vm.runInNewContext(declaration+'\nphotoArticles');
 const missing=boards.world.filter(tile=>['city','hub','service'].includes(tile.type)&&!articles[tile.name]).map(tile=>tile.name);
 assert.deepEqual(missing,[]);
});
test('Country variants preserve prices and groups, and never change Classic',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const articles=vm.runInNewContext(app.slice(app.indexOf('const photoArticles='),app.indexOf('const photoCache='))+'\nphotoArticles');
 for(const map of ['global','world']){
  const original=boards[map], board=boards.variant(map,{Bolivia:true,Perú:true});
  for(let i=0;i<board.length;i++){
   assert.equal(board[i].price,original[i].price);
   assert.equal(board[i].group,original[i].group);
   if(['Bolivia','Perú'].includes(original[i].country)){
    assert.equal(board[i].country,original[i].country==='Bolivia'?'Venezuela':'Israel');
    assert.notEqual(board[i].name,original[i].name);
    assert.ok(articles[board[i].name]);
   }else assert.deepEqual(board[i],original[i]);
  }
 }
 assert.deepEqual(boards.variant('classic',{Bolivia:true,Perú:true}),boards.classic);
 assert.equal(boards.global[1].country,'Bolivia');
});
test('Lobby country choices are shared, validated and used when starting',async()=>{
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 const [,host]=await call('/api/join',{create:true,map:'global',name:'Ada'});
 const [,guest]=await call('/api/join',{code:host.code,name:'Leo'});
 const path='/api/room?code='+host.code;
 assert.equal((await call(path,{action:'rules',countries:{Bolivia:true,Perú:true}},guest.token))[0],400);
 assert.equal((await call(path,{action:'rules',countries:{Bolivia:'yes'}},host.token))[0],400);
 assert.equal((await call(path,{action:'rules',countries:{Bolivia:true,Perú:true}},host.token))[0],200);
 const [,lobby]=await call(path,undefined,guest.token);
 assert.equal(lobby.mapPreview[1].country,'Venezuela');
 assert.equal(lobby.mapPreview[5].country,'Israel');
 const [,started]=await call(path,{action:'start'},host.token);
 assert.equal(started.board[1].country,'Venezuela');
 assert.equal(started.board[5].country,'Israel');
 assert.equal((await fetch(root+'/banderas/il.svg')).status,200);
});
test('Eliminations record bankruptcy and departures once, including team winners',()=>{
 const r=game.room('RANK');
 const a=game.add(r,'a',{name:'Ada'},stats());
 const b=game.add(r,'b',{name:'Leo',team:1},stats());
 const c=game.add(r,'c',{name:'Sol',team:1},stats());
 const d=game.add(r,'d',{name:'Luz'},stats());
 game.act(r,a,{action:'rules',teams:true});game.act(r,a,{action:'start'});
 r.phase='debt';r.debt={amount:2000};game.act(r,a,{action:'bankrupt'});
 assert.deepEqual(r.announcements.map(({player,bankruptcy})=>({player,bankruptcy})),[{player:'a',bankruptcy:true}]);
 game.leave(r,a);
 assert.deepEqual(r.eliminations,[{player:'a',reason:'bankrupt'}]);
 game.leave(r,d);
 assert.deepEqual(r.eliminations,[{player:'a',reason:'bankrupt'},{player:'d',reason:'left'}]);
 assert.equal(r.announcements.length,1);
 assert.equal(r.phase,'finished');assert.deepEqual(r.winners,[b.id,c.id]);
});
test('Bankruptcy announcement finishes before victory and does not replay',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf("let announcementRoom="),app.indexOf("let lastMatch="));
 const node=()=>({children:[],hidden:true,open:false,style:{setProperty(){}},
  append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;},
  setAttribute(){},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}});
 const nodes={achievement:node(),bankruptcy:node(),closeVictory:node(),victory:node()};
 const state={code:'TEST',phase:'finished',announcements:[{id:1,at:Date.now(),player:'a',bankruptcy:true}]};
 const player={id:'a',name:'Ada',icon:'gato'},sounds=[];
 let timer;
 const context=vm.createContext({state,$:id=>nodes[id],el:()=>node(),person:()=>player,tokenImage:()=>node(),serverNow:()=>Date.now(),
  setTimeout:fn=>{timer=fn;return 1;},clearTimeout:()=>{},playEffect:name=>sounds.push(name)});
 vm.runInContext(source+'\nshowVictory=()=>{globalThis.victories=(globalThis.victories||0)+1;};renderAnnouncements();maybeShowVictory();',context);
 assert.equal(nodes.bankruptcy.open,true);
 assert.equal(context.victories,undefined);
 assert.deepEqual(sounds,[]);
 timer();
 assert.equal(nodes.bankruptcy.open,false);
 assert.equal(context.victories,1);
 assert.deepEqual(sounds,['victory']);
 vm.runInContext('renderAnnouncements();maybeShowVictory();',context);
 assert.equal(nodes.bankruptcy.open,false);
 assert.equal(context.victories,1);
});
test('Board positions start at the upper left and visit every square clockwise',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function position('),app.indexOf('function drawBoard()'));
 const position=vm.runInNewContext(source+'\nposition');
 for(const side of [10,12,16]){
  assert.deepEqual(Array.from(position(0,side)),[1,1]);
  assert.deepEqual([0,1,2,3].map(n=>Array.from(position(n*side,side))),[[1,1],[1,side+1],[side+1,side+1],[side+1,1]]);
  const cells=Array.from({length:side*4},(_,i)=>Array.from(position(i,side)).join(','));
  assert.equal(new Set(cells).size,side*4);
 }
});
test('Board pieces keep their image nodes across updates and moves',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function syncPieces('),app.indexOf('function drawBoard()'));
 const movingPieces=new Map();
 let created=0;
 const badge=()=>{
  created++;
  return {dataset:{},classList:{toggle:()=>{}},remove(){if(this.parent){const i=this.parent.children.indexOf(this);this.parent.children.splice(i,1);this.parent=null;}}};
 };
 const container=()=>({
  children:[],style:{setProperty:()=>{}},
  get lastElementChild(){return this.children.at(-1);},
  insertBefore(piece,reference){
   piece.remove();const index=reference?this.children.indexOf(reference):this.children.length;
   this.children.splice(index,0,piece);piece.parent=this;
  }
 });
 const sync=vm.runInNewContext(source+'\nsyncPieces',{badge,movingPieces});
 const a=container(),b=container(),player={id:'a'};
 sync(a,[player],new Map());
 const piece=a.children[0],existing=new Map([['a',piece]]);
 sync(a,[player],existing);assert.equal(a.children[0],piece);assert.equal(created,1);
 sync(b,[player],existing);sync(a,[],existing);
 assert.equal(b.children[0],piece);assert.equal(a.children.length,0);assert.equal(created,1);
});
test('Property icons use flags for cities and planes for airports with a country',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function tokenImage('),app.indexOf('function propertyIdentity('));
 const el=(tag,content,cls)=>({tag,content,cls,setAttribute(name,value){this[name]=value;}});
 const icon=vm.runInNewContext(source+'\ntileIdentityIcon',{el,countryFlags:{Bolivia:'bo'},tileSymbol:t=>t.type==='hub'?'✈':'ϟ'});
 const city=icon({type:'city',country:'Bolivia'},'flag','icon');
 assert.equal(city.src,'/banderas/bo.svg');assert.equal(city.cls,'flag');
 const airport=icon({type:'hub',country:'Bolivia'},'flag','icon');
 assert.equal(airport.tag,'span');assert.equal(airport.content,'✈');assert.equal(airport.cls,'icon');
});
test('Portfolio property shortcuts respect rules and perform building, sale and mortgage actions',async()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function propertyControls('),app.indexOf('function property(i)'));
 const {r,p,q}=match({even:true});
 r.me=p.id;
 const city=r.board.findIndex(tile=>tile.type==='city');
 const group=r.board.flatMap((tile,i)=>tile.group===r.board[city].group?[i]:[]);
 r.assets[city].owner=p.id;
 const el=()=>({children:[],append(child){this.children.push(child);}});
 const button=(text,onclick)=>({text,onclick,setAttribute(name,value){this[name]=value;}});
 const action=async(name,data)=>{game.act(r,p,{action:name,...data});return true;};
 const controls=vm.runInNewContext(source+'\npropertyControls',{state:r,me:()=>p,el,button,action,money:n=>'$'+n});
 const find=(prefix)=>controls(city).children.find(item=>item.text.startsWith(prefix));
 assert.equal(find('Comprar casa').disabled,true);
 assert.match(find('Comprar casa').title,/todos los terrenos/);
 for(const i of group)r.assets[i].owner=p.id;
 assert.equal(find('Comprar casa').disabled,false);
 await find('Comprar casa').onclick();
 assert.equal(r.assets[city].level,1);
 assert.equal(find('Hipotecar').disabled,true);
 r.assets[group[1]].level=2;
 assert.equal(find('Vender casa').disabled,true);
 r.assets[group[1]].level=0;
 await find('Vender casa').onclick();
 assert.equal(r.assets[city].level,0);
 await find('Hipotecar').onclick();
 assert.equal(r.assets[city].mortgage,true);
 assert.equal(find('Comprar casa').disabled,true);
 r.phase='debt';
 assert.equal(find('Deshipotecar').disabled,true);
 assert.match(find('Deshipotecar').title,/deuda/);
 p.cash=0;r.phase='roll';
 assert.match(find('Deshipotecar').title,/efectivo/);
 p.cash=1500;
 await find('Deshipotecar').onclick();
 assert.equal(r.assets[city].mortgage,false);
 r.assets[city].level=4;r.assets[group[1]].level=4;
 assert.equal(find('Comprar hotel').disabled,false);
 await find('Comprar hotel').onclick();
 assert.equal(r.assets[city].level,5);
 assert.ok(find('Vender hotel'));
 r.phase='auction';
 assert.match(find('Vender hotel').title,/subasta/);
 r.phase='roll';
 r.turn=r.players.indexOf(q);
 assert.equal(find('Vender hotel').disabled,true);
 assert.match(find('Vender hotel')['aria-label'],/turno/);
});
test('Property card shows its information and photo together with actions below',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function property(i)'),app.indexOf('function photoText('));
 const {r,p}=match();r.me=p.id;
 const city=r.board.findIndex(tile=>tile.type==='city');r.assets[city].owner=p.id;
 const el=(tag,text,cls)=>({tag,textContent:text,cls,children:[],style:{setProperty(){}},
  append(...nodes){this.children.push(...nodes);},prepend(...nodes){this.children.unshift(...nodes);},
  setAttribute(name,value){this[name]=value;}});
 const button=(text,onclick)=>({textContent:text,onclick});
 const dialog={classList:{add(){}}};let content,actionDone;
 const property=vm.runInNewContext(source+'\nproperty',{state:r,person:id=>r.players.find(player=>player.id===id),
  me:()=>p,el,button,groupColor:()=>'red',money:n=>'$'+n,cityBaseRent:t=>Math.max(4,Math.floor(t.price/12)),
  propertyControls:(i,done)=>{actionDone=done;return el('div','Controles');},
  photoArticles:{[r.board[city].name]:'photo'},propertyPhoto:()=>el('figure','Foto'),
  open:(title,node)=>{content=node;},$:()=>dialog});
 property(city);
 const main=content.children[0], visual=main.children[0], info=main.children[1];
 assert.equal(visual.children[0].textContent,'Foto');
 assert.ok(info.children[0].children.some(node=>node.textContent===r.board[city].history));
 assert.equal(info.children[1].children[0].cls,'rents');
 assert.equal(info.children[1].children[1].cls,'building-panel');
 assert.equal(content.children[1].textContent,'Controles');
 actionDone();assert.equal(content.children[1].textContent,'Controles');
 property(0);
 assert.equal(content.children[0].children.length,1);
 assert.match(content.children[0].children[0].children[0].children[0].textContent,/Cobra/);
});
test('Room pagination adapts to screen size and clamps the current page',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function renderRoomList()'),app.indexOf("$('previousRooms').onclick"));
 const nodes=Object.fromEntries(['roomList','roomPagination','previousRooms','nextRooms','roomPage'].map(id=>[id,{replaceChildren(...children){this.children=children;}}]));
 const el=(tag,text)=>({text,children:[],append(...children){this.children.push(...children);}});
 const context={innerWidth:1000,innerHeight:800,roomPage:0,
  availableRooms:Array.from({length:4},(_,i)=>({code:String(i),host:'Host '+i,status:'waiting',players:[],maxPlayers:6})),
  roomStatus:{waiting:'En espera'},$:id=>nodes[id],el,button:()=>el('button'),badge:()=>el('span')};
 const render=vm.runInNewContext(source+'\nrenderRoomList',context);
 render();assert.equal(nodes.roomList.children.length,3);assert.equal(nodes.roomPage.textContent,'1 / 2');
 context.innerWidth=320;context.roomPage=3;render();
 assert.equal(nodes.roomList.children.length,1);assert.equal(nodes.roomPage.textContent,'4 / 4');
 context.innerWidth=1000;render();
 assert.equal(context.roomPage,1);assert.equal(nodes.roomPage.textContent,'2 / 2');assert.equal(nodes.nextRooms.disabled,true);
});
test('Auction panel remains interactive when property dialogs open and close',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function placeAuctionPanel()'),app.indexOf('function renderAuction()'));
 const panel={parentNode:null},dialog={open:false,append(node){node.parentNode=this;}},body={append(node){node.parentNode=this;}};
 const place=vm.runInNewContext(source+'\nplaceAuctionPanel',{$:id=>id==='dialog'?dialog:panel,document:{body}});
 place();assert.equal(panel.parentNode,body);
 dialog.open=true;place();assert.equal(panel.parentNode,dialog);
 dialog.open=false;place();assert.equal(panel.parentNode,body);
});
test('Property owner watermark follows transfers and disappears when released',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function syncOwnerMark('),app.indexOf('function drawBoard()'));
 const sync=vm.runInNewContext(source+'\nsyncOwnerMark');
 const mark={dataset:{}};
 sync(mark,{icon:'gato'});assert.equal(mark.hidden,false);assert.equal(mark.src,'/jugadores/gato.png');
 sync(mark,{icon:'perro'});assert.equal(mark.src,'/jugadores/perro.png');
 sync(mark,null);assert.equal(mark.hidden,true);
 sync(mark,{icon:'perro'});assert.equal(mark.hidden,false);assert.equal(mark.src,'/jugadores/perro.png');
});
test('Turn card follows the active player and their owned properties',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function renderTurnCard()'),app.indexOf('function roster()'));
 const nodes=Object.fromEntries(['turnCard','turnPortrait','turnCelebration','turnName','turnProperties'].map(id=>[id,{dataset:{}}]));
 const state={phase:'roll',turn:0,players:[{id:'a',name:'Ada',icon:'ficha_rosa'},{id:'b',name:'Leo',icon:'sonic'}],assets:[{owner:'a'},{owner:'b'},{owner:null}]};
 const render=vm.runInNewContext(source+'\nrenderTurnCard',{state,$:id=>nodes[id]});
 render();
 assert.equal(nodes.turnCard.hidden,false);assert.equal(nodes.turnName.textContent,'Ada');
 assert.equal(nodes.turnProperties.textContent,'1 propiedad');
 assert.equal(nodes.turnPortrait.src,'/jugadores/ficha_rosa.png');
 state.assets[2].owner='a';render();assert.equal(nodes.turnProperties.textContent,'2 propiedades');
 state.turn=1;state.assets[1].owner=null;render();
 assert.equal(nodes.turnName.textContent,'Leo');assert.equal(nodes.turnProperties.textContent,'0 propiedades');
 assert.equal(nodes.turnCelebration.dataset.icon,'sonic');assert.equal(nodes.turnPortrait.src,'/jugadores/sonic.png');
 state.phase='finished';render();assert.equal(nodes.turnCard.hidden,true);
});
test('Turn indicator points inward from the nearest board edge',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function turnIndicatorPlacement('),app.indexOf('let turnFrame='));
 const place=vm.runInNewContext(source+'\nturnIndicatorPlacement');
 for(const [x,y,arrow] of [[40,2,'▼'],[98,40,'◀'],[40,98,'▲'],[2,40,'▶'],[0,0,'▼']])
  assert.equal(place(x,y,100,100).arrow,arrow);
 assert.equal(place(40,2,100,100).y,-16);
 assert.equal(place(98,40,100,100).x,116);
 assert.equal(place(40,98,100,100).y,116);
 assert.equal(place(2,40,100,100).x,-16);
});
test('Victory fanfare plays only when sound is enabled',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function playEffect('),app.indexOf("$('sound').onclick="));
 const events=[];
 class AudioContext {
  constructor(){this.currentTime=0;this.state='running';this.destination={};}
  createOscillator(){const tone={frequency:{},connect:()=>({connect:()=>{}}),start:time=>events.push({frequency:tone.frequency.value,time}),stop:()=>{}};return tone;}
  createGain(){return {gain:{setValueAtTime:()=>{},exponentialRampToValueAtTime:()=>{}}};}
 }
 const context=vm.createContext({window:{AudioContext},AudioContext,events,alertText:()=>{}});
 vm.runInContext('let sound=true,audio;\n'+source+'\nplayEffect("victory");sound=false;playEffect("victory");',context);
 assert.equal(events.length,7);
 assert.ok(events[6].time>events[0].time);
 assert.ok(events[6].frequency>events[0].frequency);
});
test('Successful game actions play their effects and failed actions stay silent',async()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('async function action('),app.indexOf('const me='));
 const effects=[],errors=[];
 const context=vm.createContext({
  request:async(path,token,data)=>{if(data.action==='sell')throw new Error('No disponible');return {};},
  playEffect:name=>effects.push(name),render:()=>{},alertText:message=>errors.push(message),resetSession:()=>{}
 });
 const action=vm.runInContext("let session={code:'TEST',token:'token'},busy=false,state;\n"+source+'\naction',context);
 assert.equal(await action('build'),true);
 assert.equal(await action('accept'),true);
 assert.equal(await action('chat'),true);
 assert.equal(await action('sell'),false);
 assert.deepEqual(effects,['build','trade']);
 assert.deepEqual(errors,['No disponible']);
});
test('Jail animation walks to the arrest corner, pauses, then transfers directly',()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const source=app.slice(app.indexOf('function animatePiece('),app.indexOf('function turnIndicatorPlacement('));
 const tiles=Array.from({length:40},(_,i)=>({
  getBoundingClientRect:()=>({left:i*10,top:0,width:10,height:10}),
  querySelector:()=>({getBoundingClientRect:()=>({left:500,top:0,width:10,height:10})})
 }));
 const board={
  getBoundingClientRect:()=>({left:0,top:0}),
  querySelectorAll:selector=>selector==='.tile'?tiles:[],
  append:()=>{}
 };
 let captured;
 const badge=()=>({
  getBoundingClientRect:()=>({width:10}),setAttribute:()=>{},remove:()=>{},
  animate:(frames,options)=>{captured={frames,options};return {};}
 });
 const animate=vm.runInNewContext(source+'\nanimatePiece',{$:()=>board,badge,movingPieces:new Map()});
 animate({id:'a',pos:10,movement:{from:27,path:[28,29,30],direct:true,to:10}},27);
 assert.equal(captured.frames.length,9);
 assert.equal(captured.frames[6].transform,'translate(300px, 0px)');
 assert.equal(captured.frames[7].transform,captured.frames[6].transform);
 assert.equal(captured.frames[8].transform,'translate(500px, 0px)');
 assert.ok(captured.frames[7].offset>captured.frames[6].offset);
 assert.equal(captured.options.duration,1590);
 animate({id:'b',pos:10,movement:{direct:true,to:10}},20);
 assert.equal(captured.frames.length,2);
});
test('Dice animation ignores obsolete frames and limits catch-up after a pause',()=>{
 const bundle=readFileSync(join(__dirname,'..','frontend','dice3d.bundle.js'),'utf8');
 const DiceBox=vm.runInNewContext(bundle+'\nwindow.AvenidaDiceBox',{window:{},console,Date:{now:()=>100000}});
 const box=Object.create(DiceBox.prototype);
 let steps=0,renders=0,finished=0;
 Object.assign(box,{running:2,threadid:2,last_time:1000,framerate:1/60,iteration:0,steps:0,
  world:{step:()=>steps++},scene:{children:[]},renderer:{render:()=>renders++},
  throwFinished:()=>true,fitDice:()=>true,animateAfterThrow:()=>{}});
 box.animateThrow(1,()=>finished++);
 assert.equal(steps,0);assert.equal(renders,0);assert.equal(finished,0);
 box.animateThrow(2,()=>finished++);
 assert.ok(steps<=6);assert.ok(steps>0);assert.equal(renders,1);assert.equal(finished,1);
});
test('Network room shares state between clients, restricts actions, and serves frontend',async()=>{
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 const [html,style,script,dice]=await Promise.all(['/','/style.css','/app.js','/dice3d.bundle.js'].map(path=>fetch(root+path)));
 const htmlText=await html.text();
 assert.equal(html.status,200);assert.match(htmlText,/Campo Grobal/);
 assert.match(htmlText,/dice3d\.bundle\.js/);
 assert.match(style.headers.get('content-type'),/^text\/css/);
 assert.match(await style.text(),/repeating-conic-gradient/);
 assert.match(script.headers.get('content-type'),/^text\/javascript/);
 const scriptText=await script.text();
 assert.match(scriptText,/\/api\/room/);assert.doesNotMatch(scriptText,/12 casillas|Patrimonio latinoamericano/);
 assert.doesNotMatch(scriptText,/musica-partida|syncMusic/);
 assert.equal(dice.status,200);
 assert.match(dice.headers.get('content-type'),/^text\/javascript/);
 const image=await fetch(root+'/jugadores/'+game.tokens[0].id+'.png');
 assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/png');
 const logo=await fetch(root+'/imagenes/logo.png');
 assert.equal(logo.status,200);assert.equal(logo.headers.get('content-type'),'image/png');
 const flag=await fetch(root+'/banderas/bo.svg');
 assert.equal(flag.status,200);assert.match(flag.headers.get('content-type'),/^image\/svg\+xml/);
 const newImage=await fetch(root+'/jugadores/peon_caballero.png');
 assert.equal(newImage.status,200);assert.equal(newImage.headers.get('content-type'),'image/png');
 for(const id of ['angel','guerrera','maga','sonic']){
  const picture=await fetch(root+'/jugadores/'+id+'.png');
  assert.equal(picture.status,200);assert.equal(picture.headers.get('content-type'),'image/png');
  assert.deepEqual(Buffer.from(await picture.arrayBuffer()).subarray(0,8),Buffer.from([137,80,78,71,13,10,26,10]));
 }
 for(const name of ['salida','carcel','vacaciones','ir-carcel']){
  const picture=await fetch(root+'/imagenes/'+name+'.svg');
  assert.equal(picture.status,200);assert.match(picture.headers.get('content-type'),/^image\/svg\+xml/);
 }
 assert.equal((await fetch(root+'/jugadores/no-existe.png')).status,404);
 const [created,a]=await call('/api/join',{create:true,name:'Ada',color:game.colors[0]});
 assert.equal(created,200);
 const [joined,b]=await call('/api/join',{code:a.code,name:'Leo',color:game.colors[1],team:1});
 assert.equal(joined,200);
 const path='/api/room?code='+a.code;
 assert.equal((await call(path))[0],401);
 const lobby=(await call(path,undefined,a.token))[1];
 for(const id of ['angel','guerrera','maga','sonic']){
  assert.ok(lobby.tokenCatalog.some(token=>token.id===id));
  const [status,updated]=await call(path,{action:'profile',name:'Leo',icon:id},b.token);
  assert.equal(status,200);assert.equal(updated.players.find(player=>player.id===updated.me).icon,id);
 }
 assert.notEqual(lobby.players[0].icon,lobby.players[1].icon);
 const occupied=lobby.players[0].icon;
 const [duplicate,error]=await call(path,{action:'profile',name:'Leo',icon:occupied},b.token);
 assert.equal(duplicate,400);assert.match(error.error,/ficha ya está ocupada/);
 const chosen=game.tokens.at(-1).id;
 assert.equal((await call(path,{action:'profile',name:'Leo',icon:chosen,team:1},b.token))[1].players[1].icon,chosen);
 assert.equal((await call(path,{action:'profile',name:'Leo',icon:'no-existe'},b.token))[0],400);
 assert.equal((await call(path,undefined,b.token))[1].players[1].icon,chosen);
 assert.equal((await call(path,{action:'start'},b.token))[0],400);
 const [invalidMap,errorMap]=await call(path,{action:'rules',map:'wonders'},a.token);
 assert.equal(invalidMap,400);assert.match(errorMap.error,/Mapa no disponible/);
 assert.equal((await call(path,undefined,a.token))[1].rules.map,'classic');
 await call(path,{action:'rules',teams:true,map:'global',cash:2400},a.token);
 const [started,state]=await call(path,{action:'start'},a.token);
 assert.equal(started,200);assert.equal(state.board.length,48);assert.equal(state.players.length,2);
 assert.equal(state.decks,undefined);
 assert.deepEqual(state.currency,{name:'dólares',symbol:'$'});
 assert.ok(state.players.every(p=>p.cash===2400&&p.pos===0));
 assert.equal((await call(path,{action:'roll'},b.token))[0],400);
 const [rolled,next]=await call(path,{action:'roll'},a.token);
 assert.equal(rolled,200);assert.equal(next.dice.length,2);
 await call(path,{action:'chat',team:true,message:'solo Alba'},a.token);
 assert.equal((await call(path,undefined,b.token))[1].chat.length,0);
 assert.equal((await call(path,undefined,a.token))[1].chat.length,1);
 assert.equal((await call(path,undefined,b.token))[1].dice.length,2);
});
test('Room state reports current rent using the game rules',async()=>{
 const createRoom=game.room;
 let r, host;
 game.room=code=>{r=createRoom(code);return r;};
 try {
  const res=await fetch(root+'/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({create:true,name:'Ada'})});
  assert.equal(res.status,200);host=await res.json();
 } finally {game.room=createRoom;}
 const call=async(data)=>{
  const res=await fetch(root+'/api/room?code='+host.code,{method:data?'POST':'GET',headers:{Authorization:host.token,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
  assert.equal(res.status,200);return res.json();
 };
 const guest=await fetch(root+'/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:host.code,name:'Leo'})});
 assert.equal(guest.status,200);
 await call({action:'start'});
 const owner=r.players[0];
 r.assets[1].owner=owner.id;
 assert.equal((await call()).assets[1].currentRent,5);
 r.assets[3].owner=owner.id;
 assert.equal((await call()).assets[1].currentRent,10);
 r.assets[1].level=1;
 assert.equal((await call()).assets[1].currentRent,25);
 r.assets[1].mortgage=true;
 assert.equal((await call()).assets[1].currentRent,0);
 r.assets[1].mortgage=false;owner.jail=1;
 assert.equal((await call()).assets[1].currentRent,0);
 owner.jail=0;
 r.assets[5].owner=owner.id;r.assets[15].owner=owner.id;
 r.assets[12].owner=owner.id;
 let state=await call();
 assert.equal(state.assets[5].currentRent,50);
 assert.equal(state.assets[12].currentRent,4);
 r.assets[28].owner=owner.id;
 state=await call();
 assert.equal(state.assets[12].currentRent,10);
 assert.equal(state.assets[2].currentRent,null);
});
test('Only the host can expel a waiting player, whose old session is revoked without banning re-entry',async()=>{
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 const [,host]=await call('/api/join',{create:true,name:'Anfitrión'});
 const [,guest]=await call('/api/join',{code:host.code,name:'Invitado'});
 await call('/api/join',{code:host.code,name:'Otro'});
 const path='/api/room?code='+host.code;
 const [,lobby]=await call(path,undefined,host.token);
 const hostId=lobby.players[0].id, guestId=lobby.players[1].id, guestIcon=lobby.players[1].icon;
 assert.equal((await call(path,{action:'kick',target:hostId},guest.token))[0],400);
 assert.equal((await call(path,{action:'kick',target:hostId},host.token))[0],400);
 assert.equal((await call(path,{action:'kick',target:'desconocido'},host.token))[0],400);
 const [status,remaining]=await call(path,{action:'kick',target:guestId},host.token);
 assert.equal(status,200);assert.equal(remaining.players.length,2);assert.equal(remaining.revokedTokens,undefined);
 const [revoked,error]=await call(path,undefined,guest.token);
 assert.equal(revoked,401);assert.match(error.error,/expulsó/);
 assert.equal((await call(path,{action:'chat',message:'hola'},guest.token))[0],401);
 const [rejoined,again]=await call('/api/join',{code:host.code,name:'Invitado'});
 assert.equal(rejoined,200);assert.notEqual(again.token,guest.token);
 const [,returned]=await call(path,undefined,again.token);
 assert.equal(returned.players.find(p=>p.name==='Invitado').icon,guestIcon);
 assert.equal((await call(path,{action:'start'},host.token))[0],200);
 assert.equal((await call(path,{action:'kick',target:returned.players.find(p=>p.name==='Invitado').id},host.token))[0],400);
 assert.equal((await call(path,undefined,again.token))[0],200);
});
test('Global chat accepts up to 80 characters while team chat retains its 300-character limit',()=>{
 const {r,p}=match({teams:true});
 game.act(r,p,{action:'chat',message:'a'.repeat(80)});
 assert.equal(r.chat[0].message.length,80);assert.equal(r.chat[0].team,null);assert.equal(r.chat[0].seq,1);assert.ok(r.chat[0].at);
 assert.throws(()=>game.act(r,p,{action:'chat',message:'a'.repeat(81)}),/80 caracteres/);
 game.act(r,p,{action:'chat',team:true,message:'b'.repeat(300)});
 assert.equal(r.chat[1].message.length,300);assert.equal(r.chat[1].team,p.team);assert.equal(r.chat[1].seq,2);
 assert.throws(()=>game.act(r,p,{action:'chat',team:true,message:'b'.repeat(301)}),/300 caracteres/);
 const ordinary=match();
 assert.throws(()=>game.act(ordinary.r,ordinary.p,{action:'chat',team:true,message:'a'.repeat(81)}),/80 caracteres/);
});
test('Public room discovery reports current details without exposing credentials',async()=>{
 const createRoom=game.room;
 let room,host;
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 game.room=code=>{room=createRoom(code);return room;};
 try {
  const [status,result]=await call('/api/join',{create:true,name:'Anfitrión',password:'clave-privada'});
  assert.equal(status,200);host=result;
 } finally {game.room=createRoom;}
 const path='/api/room?code='+host.code, detail='/api/rooms?code='+host.code.toLowerCase();
 assert.equal((await call('/api/rooms?code=NOEXISTE'))[0],404);
 await call(path,{action:'rules',map:'global',cash:2400},host.token);
 const [,initial]=await call(detail);
 assert.equal(initial.host,'Anfitrión');assert.equal(initial.protected,true);
 assert.equal(initial.status,'waiting');assert.equal(initial.joinable,true);
 assert.equal(initial.rules.map,'global');assert.equal(initial.rules.cash,2400);
 assert.deepEqual(initial.players.map(p=>p.name),['Anfitrión']);
 assert.deepEqual(Object.keys(initial.players[0]).sort(),['color','icon','name']);
 const [,list]=await call('/api/rooms');
 assert.deepEqual(list.find(r=>r.code===host.code),initial);
 for(const secret of ['clave-privada',host.token,host.identity,room.password.hash.toString('hex'),room.password.salt.toString('hex')]){
  assert.equal(JSON.stringify(initial).includes(secret),false);
  assert.equal(JSON.stringify(list).includes(secret),false);
 }
 assert.equal((await call('/api/join',{code:host.code,name:'Invitado',password:'mal'}))[0],403);
 for(let i=1;i<8;i++)assert.equal((await call('/api/join',{code:host.code,name:'Invitado '+i,password:'clave-privada'}))[0],200);
 const [,full]=await call(detail);
 assert.equal(full.players.length,8);assert.equal(full.joinable,false);assert.equal(full.status,'waiting');
 assert.equal((await call(path,{action:'start'},host.token))[0],200);
 const [,started]=await call(detail);
 assert.equal(started.status,'playing');assert.equal(started.joinable,false);
 room.phase='finished';room.scored=true;
 assert.equal((await call('/api/rooms'))[1].some(r=>r.code===host.code),false);
});
test('Leaving transfers the host and closes rooms once only one or no players remain',async()=>{
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 const [,solo]=await call('/api/join',{create:true,name:'Solo'});
 const soloPath='/api/room?code='+solo.code;
 assert.equal((await call('/api/rooms?code='+solo.code))[0],200);
 assert.equal((await call(soloPath,{action:'leave'},solo.token))[0],200);
 assert.equal((await call('/api/rooms?code='+solo.code))[0],404);
 const [,host]=await call('/api/join',{create:true,name:'Anfitrión'});
 const [,next]=await call('/api/join',{code:host.code,name:'Siguiente'});
 const [,other]=await call('/api/join',{code:host.code,name:'Otro'});
 const path='/api/room?code='+host.code;
 assert.equal((await call(path,{action:'leave'},host.token))[0],200);
 const [,summary]=await call('/api/rooms?code='+host.code);
 assert.equal(summary.host,'Siguiente');assert.equal(summary.players.length,2);
 assert.equal((await call(path,undefined,host.token))[0],401);
 const [,state]=await call(path,undefined,next.token);
 assert.equal(state.host,state.me);
 assert.equal((await call(path,{action:'rules',cash:2300},next.token))[0],200);
 assert.equal((await call(path,{action:'rules',cash:2400},other.token))[0],400);
 assert.equal((await call(path,{action:'leave'},other.token))[0],200);
 assert.equal((await call('/api/rooms?code='+host.code))[0],404);
 const [status,error]=await call(path,undefined,next.token);
 assert.equal(status,401);assert.match(error.error,/sala se cerró/);
});
test('Expired connections are removed after the grace period, including an absent host',async()=>{
 const createRoom=game.room;
 let room,host;
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 game.room=code=>{room=createRoom(code);return room;};
 try {[,host]=await call('/api/join',{create:true,name:'Anfitrión'});} finally {game.room=createRoom;}
 const [,next]=await call('/api/join',{code:host.code,name:'Siguiente'});
 await call('/api/join',{code:host.code,name:'Otro'});
 const path='/api/room?code='+host.code;
 room.players[0].seen=Date.now()-game.reconnectGrace+10000;
 assert.equal((await call('/api/rooms?code='+host.code))[1].host,'Anfitrión');
 room.players[0].seen=Date.now()-game.reconnectGrace-1;
 assert.equal((await call('/api/rooms?code='+host.code))[1].host,'Siguiente');
 assert.equal((await call(path,undefined,host.token))[0],401);
 assert.equal((await call(path,{action:'rules',cash:2200},next.token))[0],200);
 room.players.find(p=>p.name==='Otro').seen=Date.now()-game.reconnectGrace-1;
 assert.equal((await call('/api/rooms?code='+host.code))[0],404);
 assert.equal((await call(path,undefined,next.token))[0],401);
 game.room=code=>{room=createRoom(code);return room;};
 let solo;
 try {[,solo]=await call('/api/join',{create:true,name:'Solo'});} finally {game.room=createRoom;}
 room.players[0].seen=Date.now()-game.reconnectGrace-1;
 assert.equal((await call('/api/rooms?code='+solo.code))[0],404);
});
test('Leaving an ongoing match transfers control and preserves the victory result',async()=>{
 const createRoom=game.room;
 let room,host;
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 game.room=code=>{room=createRoom(code);return room;};
 try {[,host]=await call('/api/join',{create:true,name:'Anfitrión'});} finally {game.room=createRoom;}
 const [,next]=await call('/api/join',{code:host.code,name:'Siguiente'});
 const [,other]=await call('/api/join',{code:host.code,name:'Otro'});
 const path='/api/room?code='+host.code;
 assert.equal((await call(path,{action:'start'},host.token))[0],200);
 room.assets[1].owner=room.players[0].id;
 assert.equal((await call(path,{action:'leave'},host.token))[0],200);
 const [,state]=await call(path,undefined,next.token);
 assert.equal(state.host,state.me);assert.equal(state.players[state.turn].id,state.me);
 assert.equal(state.assets[1].owner,null);assert.equal(state.players[0].departed,true);
 const [,summary]=await call('/api/rooms?code='+host.code);
 assert.equal(summary.host,'Siguiente');assert.equal(summary.players.length,2);
 assert.equal((await call(path,{action:'leave'},other.token))[0],200);
 const [status,result]=await call(path,undefined,next.token);
 assert.equal(status,200);assert.equal(result.phase,'finished');
 assert.deepEqual(result.winners,[result.me]);
 assert.deepEqual(result.eliminations.map(entry=>entry.player),[state.players[0].id,state.players[2].id]);
 assert.equal((await call(path,{action:'leave'},next.token))[0],200);
 assert.equal((await call('/api/rooms?code='+host.code))[0],404);
});
test('A departure during a game releases assets and preserves turn and auction state',()=>{
 const r=game.room('LEAVE');
 const p=game.add(r,'a',{name:'Ada'},stats());
 const q=game.add(r,'b',{name:'Leo'},stats());
 const s=game.add(r,'c',{name:'Sol'},stats());
 const t=game.add(r,'d',{name:'Luz'},stats());
 game.act(r,p,{action:'start'});
 r.assets[1]={owner:p.id,level:2,mortgage:true};
 r.offers=[{from:p.id,to:q.id}];
 game.leave(r,p);
 assert.equal(r.host,q.id);assert.equal(r.players[r.turn],q);
 assert.deepEqual(r.assets[1],{owner:null,level:0,mortgage:false,mortgageLaps:0});
 assert.equal(p.departed,true);assert.equal(p.out,true);assert.equal(r.offers.length,0);
 r.phase='auction';r.auction={i:3,bid:100,leader:s.id,until:Date.now()+7000};
 game.leave(r,s);
 assert.equal(r.players[r.turn],q);assert.equal(r.phase,'auction');
 assert.equal(r.auction.leader,null);assert.equal(r.auction.bid,0);
 assert.equal(t.out,undefined);
});
test('Expelling the last other player closes the room',async()=>{
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:token}:{})},body:JSON.stringify(data)});
  return [res.status,await res.json()];
 };
 const [,host]=await call('/api/join',{create:true,name:'Anfitrión'});
 await call('/api/join',{code:host.code,name:'Invitado'});
 const path='/api/room?code='+host.code;
 const lobby=await (await fetch(root+path,{headers:{Authorization:host.token}})).json();
 assert.equal((await call(path,{action:'kick',target:lobby.players[1].id},host.token))[0],401);
 assert.equal((await fetch(root+'/api/rooms?code='+host.code)).status,404);
});
test('Other room members can observe offers but cannot respond or counter them',async()=>{
 const createRoom=game.room;
 let room,host;
 const call=async(path,data,token)=>{
  const res=await fetch(root+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 game.room=code=>{room=createRoom(code);return room;};
 try {[,host]=await call('/api/join',{create:true,name:'Anfitrión'});} finally {game.room=createRoom;}
 const [,guest]=await call('/api/join',{code:host.code,name:'Invitado'});
 const [,observer]=await call('/api/join',{code:host.code,name:'Observador'});
 const path='/api/room?code='+host.code;
 const [,started]=await call(path,{action:'start'},host.token);
 const guestId=started.players.find(p=>p.name==='Invitado').id;
 room.assets[1].owner=started.me;room.assets[3].owner=guestId;
 const [,sent]=await call(path,{action:'offer',target:guestId,give:{cash:100,ids:[1]},get:{cash:50,ids:[3]}},host.token);
 const offer=sent.offers[0];
 const [,visible]=await call(path,undefined,observer.token);
 assert.deepEqual(visible.offers,[offer]);
 for(const action of ['accept','decline','cancel']){
  assert.equal((await call(path,{action,id:offer.id},observer.token))[0],400);
 }
 assert.equal((await call(path,{action:'offer',target:started.me,counter:offer.id,give:{cash:1}},observer.token))[0],400);
 const [,countered]=await call(path,{action:'offer',target:started.me,counter:offer.id,give:{cash:25,ids:[3]},get:{cash:55,ids:[1]}},guest.token);
 assert.equal(countered.offers.length,1);assert.notEqual(countered.offers[0].id,offer.id);
 assert.deepEqual((await call(path,undefined,observer.token))[1].offers,countered.offers);
 assert.equal((await call(path,{action:'accept',id:countered.offers[0].id},host.token))[0],200);
 const [,done]=await call(path,undefined,observer.token);
 assert.deepEqual(done.offers,[]);assert.equal(done.assets[1].owner,guestId);assert.equal(done.assets[3].owner,started.me);
});
test('Protected rooms validate access, keep passwords private and reject duplicate names',async()=>{
 const call=async(data,token)=>{
  const res=await fetch(root+(token?'/api/room?code='+data.code:'/api/join'),{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:token}:{})},body:JSON.stringify(data)});
  return [res.status,await res.json()];
 };
 assert.equal((await call({create:true,name:'Anfitrión',password:'abc'}))[0],400);
 const [,host]=await call({create:true,name:'Anfitrión',password:'clave-segura'});
 assert.equal((await call({code:host.code,name:'Invitado',password:'incorrecta'}))[0],403);
 const [status,guest]=await call({code:host.code,name:'Invitado',password:'clave-segura'});
 assert.equal(status,200);
 assert.equal((await call({code:host.code,name:'invitado',password:'clave-segura'}))[0],400);
 const [,lobby]=await call({code:host.code,action:'profile',name:'Invitado'},guest.token);
 assert.equal(lobby.protected,true);assert.equal(lobby.mapPreview.length,40);
 assert.equal(lobby.password,undefined);assert.equal(JSON.stringify(lobby).includes('clave-segura'),false);
 const foreign=await fetch(root+'/api/join',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.invalid'},body:JSON.stringify({create:true,name:'Otro'})});
 assert.equal(foreign.status,403);
 for(let i=0;i<8;i++)assert.equal((await call({code:host.code,name:'Otro',password:'error'}))[0],403);
 assert.equal((await call({code:host.code,name:'Otro',password:'clave-segura'}))[0],429);
 let limited=false;
 for(let i=0;i<61;i++){if((await call({code:'INVALID',name:'Otro'}))[0]===429){limited=true;break;}}
 assert.equal(limited,true);
});
test('Disconnected players get a three-minute grace period and keep their turn clock',()=>{
 const {r,p,q}=match();const now=Date.now();
 p.seen=now-12000;q.seen=now;r.deadline=now+30000;r.baseEnd=now+10000;
 game.tick(r,now);assert.equal(r.phase,'roll');assert.equal(r.turn,0);
 game.tick(r,now+100000);assert.equal(r.turn,0);
 p.seen=now+100000;q.seen=p.seen;
 game.tick(r,p.seen);assert.equal(r.turn,0);assert.ok(r.deadline>p.seen);
});
test('A player away for three minutes keeps their place and a debt is deferred until their return',()=>{
 const {r,p,q}=match();const now=Date.now();
 p.seen=now-game.reconnectGrace;q.seen=now;
 r.phase='debt';r.debt={amount:75,to:q.id,next:'end',pot:false};r.deadline=now-1;
 game.tick(r,now);
 assert.equal(r.turn,1);assert.equal(r.phase,'roll');assert.equal(p.out,undefined);assert.equal(p.pendingDebt.debt.amount,75);
 r.phase='end';game.act(r,q,{action:'end'});assert.equal(r.turn,1);
 p.seen=Date.now();r.phase='end';game.act(r,q,{action:'end'});
 assert.equal(r.turn,0);assert.equal(r.phase,'debt');assert.equal(r.debt.amount,75);
 game.act(r,p,{action:'settle'});assert.equal(q.cash,1575);
});
test('The game pauses when everyone is away and resumes when someone reconnects',()=>{
 const {r,p,q}=match();const now=Date.now();
 p.seen=q.seen=now-game.reconnectGrace;
 game.tick(r,now);assert.equal(r.phase,'paused');
 q.seen=now+1;game.tick(r,now+1);
 assert.equal(r.phase,'roll');assert.equal(r.players[r.turn],q);
});
test('Salary, visiting jail, direct jail and optional contributions follow corner rules',()=>{
 for(const [pos,doubleStart,expected] of [[37,false,1700],[37,true,1900],[38,true,1700]]){
  const {r,p}=match({doubleStart});fixedRoll(r);p.pos=pos;
  game.act(r,p,{action:'roll'});assert.equal(p.cash,expected);
 }
 {
  const {r,p}=match();fixedRoll(r);p.pos=7;
  game.act(r,p,{action:'roll'});assert.equal(p.pos,10);assert.equal(p.jail,0);
 }
 {
  const {r,p}=match();fixedRoll(r);p.pos=27;
  game.act(r,p,{action:'roll'});assert.equal(p.pos,10);assert.equal(p.jail,3);
  assert.equal(p.cash,1500);assert.equal(r.phase,'end');assert.equal(r.extra,false);assert.equal(p.movement.direct,true);
   assert.deepEqual(p.movement,{from:27,path:[28,29,30],direct:true,to:10});
 }
 for(const enabled of [false,true]){
  const {r,p}=match({jackpot:enabled});fixedRoll(r);p.pos=1;
  game.act(r,p,{action:'roll'});assert.equal(r.pot,enabled?150:0);
  r.phase='roll';p.pos=17;game.act(r,p,{action:'roll'});
  assert.equal(p.cash,enabled?1500:1350);assert.equal(r.pot,0);assert.equal(p.vacation,1);
 }
});
test('Moving to the arrest corner retains the complete path on all boards',()=>{
 for(const map of ['classic','global','world']){
  const {r,p}=match({map});const arrest=r.board.findIndex(tile=>tile.type==='arrest');
  p.pos=arrest-3;fixedRoll(r);game.act(r,p,{action:'roll'});
  assert.deepEqual(p.movement,{from:arrest-3,path:[arrest-2,arrest-1,arrest],direct:true,to:r.board.findIndex(tile=>tile.type==='jail')});
 }
});
test('Vacation with an empty pot ends doubles and skips exactly the next turn',()=>{
 const {r,p,q}=match();fixedRoll(r,2,2);p.pos=16;
 game.act(r,p,{action:'roll'});
 assert.equal(p.pos,20);assert.equal(p.cash,1500);assert.equal(r.pot,0);assert.equal(p.vacation,1);assert.equal(r.extra,false);
 game.act(r,p,{action:'end'});assert.equal(r.players[r.turn],q);
 r.phase='end';game.act(r,q,{action:'end'});
 assert.equal(r.players[r.turn],q);assert.equal(p.vacation,0);assert.match(r.log.join(' '),/pierde este turno por vacaciones/);
 r.phase='end';game.act(r,q,{action:'end'});assert.equal(r.players[r.turn],p);
});
test('Community chest payments accumulate for vacation regardless of the optional rule',()=>{
 for(const jackpot of [false,true]){
  const {r,p,q}=match({jackpot});fixedRoll(r);
  p.pos=14;nextCard(r,'fund','fine');game.act(r,p,{action:'roll'});
  assert.equal(p.cash,1400);assert.equal(r.pot,100);
  r.turn=1;r.phase='roll';q.pos=14;nextCard(r,'fund','pay');game.act(r,q,{action:'roll'});
  assert.equal(q.cash,1450);assert.equal(r.pot,150);
  r.turn=0;r.phase='roll';p.pos=14;r.assets[1].owner=p.id;r.assets[1].level=1;
  nextCard(r,'fund','repairs');game.act(r,p,{action:'roll'});
  assert.equal(p.cash,1360);assert.equal(r.pot,190);
  r.turn=1;r.phase='roll';q.pos=17;game.act(r,q,{action:'roll'});
  assert.equal(q.cash,1640);assert.equal(r.pot,0);assert.equal(q.vacation,1);
 }
});
test('Unpaid community chest debt enters the pot only after settlement',()=>{
 const {r,p}=match();fixedRoll(r);p.pos=14;p.cash=0;nextCard(r,'fund','fine');
 game.act(r,p,{action:'roll'});assert.equal(r.phase,'debt');assert.equal(r.pot,0);
 p.cash=100;game.act(r,p,{action:'settle'});assert.equal(p.cash,0);assert.equal(r.pot,100);
});
test('Jailed owners cannot collect rent, but visitors and released owners can',()=>{
 const {r,p,q}=match();r.assets[1].owner=q.id;q.jail=3;fixedRoll(r);p.pos=38;
 game.act(r,p,{action:'roll'});assert.equal(p.pos,1);assert.equal(q.cash,1500);assert.equal(p.cash,1700);
 q.jail=0;assert.equal(game.rent(r,1,3),5);
});
test('Purchases, auctions and exchanges announce newly completed color groups',()=>{
 const {r,p,q}=match();
 p.pos=1;r.phase='buy';game.act(r,p,{action:'buy'});
 assert.deepEqual(r.announcements.at(-1),{id:1,at:r.announcements[0].at,player:p.id,property:1,groups:[]});
 p.pos=3;r.phase='buy';game.act(r,p,{action:'buy'});
 assert.deepEqual(r.announcements.at(-1).groups,[r.board[1].group]);assert.equal(r.announcements.at(-1).property,3);
 const count=r.announcements.length;game.act(r,p,{action:'chat',message:'hola'});assert.equal(r.announcements.length,count);
 for(const i of [21,23])r.assets[i].owner=q.id;
 p.pos=24;r.phase='buy';game.act(r,p,{action:'auction'});game.act(r,q,{action:'bid',amount:50});game.tick(r,r.auction.until);
 assert.equal(r.announcements.at(-1).player,q.id);assert.equal(r.announcements.at(-1).property,24);assert.deepEqual(r.announcements.at(-1).groups,[r.board[24].group]);
 game.act(r,p,{action:'offer',target:q.id,give:{ids:[1,3]}});
 game.act(r,q,{action:'accept',id:r.offers[0].id});
 assert.equal(r.announcements.at(-1).player,q.id);assert.equal(r.announcements.at(-1).property,null);assert.deepEqual(r.announcements.at(-1).groups,[r.board[1].group]);
});
test('Jail attempts and configurable bail preserve debt until it is paid',()=>{
 const {r,p}=match({jailBail:75,jackpot:true});fixedRoll(r);p.pos=10;p.jail=3;p.cash=0;
 for(const remaining of [2,1]){game.act(r,p,{action:'roll'});assert.equal(p.jail,remaining);assert.equal(p.pos,10);r.phase='roll';}
 game.act(r,p,{action:'roll'});assert.equal(r.phase,'debt');assert.equal(r.debt.amount,75);assert.equal(p.jail,1);
 p.cash=75;game.act(r,p,{action:'settle'});assert.equal(p.jail,0);assert.equal(p.pos,13);assert.equal(r.pot,0);
 const another=match({jailBail:80});another.p.jail=3;another.p.pos=10;
 game.act(another.r,another.p,{action:'bail'});assert.equal(another.p.cash,1420);assert.equal(another.p.jail,0);assert.equal(another.r.phase,'roll');
 const doubles=match();fixedRoll(doubles.r,2,2);doubles.p.jail=2;doubles.p.pos=10;
 game.act(doubles.r,doubles.p,{action:'roll'});assert.equal(doubles.p.jail,0);assert.equal(doubles.p.pos,14);assert.equal(doubles.r.extra,false);
});
test('Distinct decks apply cards, movement and fines, and keep salvoconductos until used',()=>{
 {
  const {r,p}=match({jackpot:true});fixedRoll(r);p.pos=4;nextCard(r,'news','back');
  game.act(r,p,{action:'roll'});assert.equal(p.pos,4);assert.deepEqual(p.movement.path,[5,6,7,6,5,4]);
  assert.equal(p.cash,1350);assert.equal(r.pot,150);assert.equal(r.lastCard.deck,'Suerte');
 }
 {
  const {r,p}=match({doubleStart:true});fixedRoll(r);p.pos=4;nextCard(r,'news','start');
  game.act(r,p,{action:'roll'});assert.equal(p.pos,0);assert.equal(p.cash,1900);
 }
 {
  const {r,p}=match({jackpot:true});fixedRoll(r);p.pos=4;p.cash=20;nextCard(r,'news','fine');
  game.act(r,p,{action:'roll'});assert.equal(r.phase,'debt');assert.equal(r.pot,0);
  p.cash=50;game.act(r,p,{action:'settle'});assert.equal(r.pot,50);assert.equal(p.cash,0);
 }
 {
  const {r,p,q}=match();fixedRoll(r);p.pos=4;nextCard(r,'news','pardon');
  game.act(r,p,{action:'roll'});assert.equal(p.cards,1);assert.ok(!r.decks.news.some(card=>card.effect==='pardon'));
  game.act(r,p,{action:'offer',target:q.id,give:{cards:1}});
  game.act(r,q,{action:'accept',id:r.offers[0].id});assert.equal(q.cards,1);assert.equal(p.cards,0);
  r.turn=1;r.phase='roll';q.jail=3;q.pos=10;game.act(r,q,{action:'card'});
  assert.equal(q.jail,0);assert.equal(q.cards,0);assert.equal(r.decks.news.at(-1).effect,'pardon');
 }
 {
  const {r,p}=match();fixedRoll(r);p.pos=39;
  const i=r.decks.fund.findIndex(card=>card.effect==='receive'&&card.amount===100);
  r.decks.fund.unshift(r.decks.fund.splice(i,1)[0]);
  game.act(r,p,{action:'roll'});assert.equal(r.lastCard.deck,'Arca comunal');assert.equal(p.cash,1800);
 }
 {
  const {r,p}=match();fixedRoll(r);p.pos=4;nextCard(r,'news','jail');
  game.act(r,p,{action:'roll'});assert.equal(p.pos,10);assert.equal(p.jail,3);assert.equal(p.cash,1500);assert.equal(r.extra,false);
 }
 {
  const {r,p}=match();fixedRoll(r);p.pos=4;nextCard(r,'news','city');
  game.act(r,p,{action:'roll'});assert.equal(p.pos,8);assert.equal(r.phase,'buy');
 }
 {
  const {r,p}=match();fixedRoll(r);p.pos=39;nextCard(r,'fund','repairs');
  r.assets[1].owner=p.id;r.assets[1].level=2;r.assets[3].owner=p.id;r.assets[3].level=5;
  game.act(r,p,{action:'roll'});assert.equal(p.cash,1500+200-2*40-115);
 }
});
test('Chained card draws publish separate ordered player-specific notices',()=>{
 const {r,p,q}=match();q.name=p.name;fixedRoll(r);p.pos=33;
 nextCard(r,'news','back');nextCard(r,'fund','receive');
 game.act(r,p,{action:'roll'});
 assert.equal(r.announcements.length,2);
 assert.deepEqual(r.announcements.map(event=>event.id),[1,2]);
 assert.deepEqual(r.announcements.map(event=>event.player),[p.id,p.id]);
 assert.deepEqual(r.announcements.map(event=>event.card.deck),['Suerte','Arca comunal']);
 assert.ok(r.announcements.every(event=>event.card.text&&event.at));
});
test('Host selects the international board only in the lobby and its countries use normal rules',()=>{
 const {r,p,q}=match({map:'global'});
 assert.equal(r.board.length,48);
 assert.throws(()=>game.act(r,p,{action:'rules',map:'classic'}),/Acción no disponible/);
 const group=r.board.flatMap((t,i)=>t.type==='city'&&t.group===0?[i]:[]);
 assert.equal(group.length,2);
 r.assets[group[0]].owner=p.id;
 assert.throws(()=>game.act(r,p,{action:'build',i:group[0]}),/personalmente/);
 r.assets[group[1]].owner=p.id;
 assert.equal(game.rent(r,group[0],7),10);
 game.act(r,p,{action:'build',i:group[0]});
 assert.equal(r.assets[group[0]].level,1);
 game.act(r,p,{action:'sell',i:group[0]});
 game.act(r,p,{action:'offer',target:q.id,give:{ids:[group[0]]}});
 game.act(r,q,{action:'accept',id:r.offers[0].id});
 assert.equal(r.assets[group[0]].owner,q.id);
});
test('International country monopolies and three utilities use their complete groups',()=>{
 const {r,p,q}=match({map:'global'});
 const chile=r.board.flatMap((tile,i)=>tile.type==='city'&&tile.country==='Chile'?[i]:[]);
 for(const i of chile.slice(0,-1))r.assets[i].owner=p.id;
 assert.equal(game.rent(r,chile[0],7),11);
 assert.throws(()=>game.act(r,p,{action:'build',i:chile[0]}),/personalmente/);
 r.assets[chile.at(-1)].owner=p.id;
 assert.equal(game.rent(r,chile[0],7),22);
 game.act(r,p,{action:'build',i:chile[0]});
 assert.equal(game.rent(r,chile[0],7),55);
 assert.throws(()=>game.act(r,p,{action:'build',i:chile[0]}),/uniforme/);
 const services=r.board.flatMap((tile,i)=>tile.type==='service'?[i]:[]);
 r.assets[services[0]].owner=q.id;assert.equal(game.rent(r,services[0],7),28);
 r.assets[services[1]].owner=q.id;assert.equal(game.rent(r,services[0],7),70);
 r.assets[services[2]].owner=q.id;assert.equal(game.rent(r,services[0],7),70);
 r.assets[services[0]].mortgage=true;assert.equal(game.rent(r,services[0],7),0);
});
test('Uniform construction, mortgage, and live auction',()=>{
 const {r,p,q}=match();
 for(const i of [1,3])r.assets[i].owner=p.id;
 game.act(r,p,{action:'build',i:1});
 assert.throws(()=>game.act(r,p,{action:'build',i:1}),/uniforme/);
 assert.throws(()=>game.act(r,p,{action:'mortgage',i:3}),/mejoras/);
 game.act(r,p,{action:'sell',i:1});
 game.act(r,p,{action:'mortgage',i:3});
 assert.equal(game.rent(r,3,7),0);
 game.act(r,p,{action:'redeem',i:3});
 assert.equal(r.assets[3].mortgage,false);
 p.pos=6;r.phase='buy';
 game.act(r,p,{action:'auction'});
 game.act(r,q,{action:'bid',amount:50});
 game.tick(r,r.auction.until);
 assert.equal(r.assets[6].owner,q.id);assert.equal(q.cash,1450);
 assert.match(r.log.at(-1),/50 dólares/);
});
test('Separated country properties support movement, purchases, rent and construction',()=>{
 const {r,p,q}=match();fixedRoll(r);p.pos=38;
 game.act(r,p,{action:'roll'});assert.equal(p.pos,1);assert.deepEqual(p.movement.path,[39,0,1]);
 game.act(r,p,{action:'buy'});assert.equal(p.cash,1640);
 assert.throws(()=>game.act(r,p,{action:'build',i:1}),/personalmente/);
 p.pos=0;r.phase='roll';game.act(r,p,{action:'roll'});assert.equal(p.pos,3);
 game.act(r,p,{action:'buy'});assert.equal(p.cash,1580);
 assert.equal(game.rent(r,1,3),10);assert.equal(game.rent(r,3,3),10);
 game.act(r,p,{action:'build',i:1});assert.equal(p.cash,1550);assert.equal(game.rent(r,1,3),25);
 assert.throws(()=>game.act(r,p,{action:'build',i:1}),/uniforme/);
 r.turn=1;r.phase='roll';q.pos=38;game.act(r,q,{action:'roll'});
 assert.equal(q.pos,1);assert.equal(q.cash,1675);assert.equal(p.cash,1575);
});
test('Houses and hotels require individual ownership, no mortgages and uniform construction',()=>{
 const r=game.room('TEAM');
 const p=game.add(r,'a',{name:'Ada'},stats());
 const teammate=game.add(r,'b',{name:'Leo'},stats());
 game.add(r,'c',{name:'Sol',team:1},stats());
 game.act(r,p,{action:'rules',teams:true,cash:10000});game.act(r,p,{action:'start'});
 const group=r.board.flatMap((tile,i)=>tile.type==='city'&&tile.country==='Bolivia'?[i]:[]);
 for(const i of group)r.assets[i].owner=p.id;
 r.assets[group[1]].owner=teammate.id;
 assert.throws(()=>game.act(r,p,{action:'build',i:group[0]}),/personalmente/);
 r.assets[group[1]].owner=p.id;r.assets[group[1]].mortgage=true;
 assert.throws(()=>game.act(r,p,{action:'build',i:group[0]}),/hipotecas/);
 r.assets[group[1]].mortgage=false;
 for(let level=0;level<4;level++)for(const i of group)game.act(r,p,{action:'build',i});
 assert.equal(r.assets[group[0]].level,4);
 const cost=Math.ceil(r.board[group[0]].price/2), before=p.cash;
 game.act(r,p,{action:'build',i:group[0]});
 assert.equal(r.assets[group[0]].level,5);assert.equal(p.cash,before-cost);
 assert.match(r.log.at(-1),/compró un hotel/);
 assert.throws(()=>game.act(r,p,{action:'build',i:group[0]}),/ya tiene un hotel/);
});
test('Offers revalidate ownership and exchange cash, titles and release cards',()=>{
 const {r,p,q}=match();
 r.assets[1].owner=p.id;q.cards=1;q.cardDecks.push('fund');
 r.decks.fund.splice(r.decks.fund.findIndex(card=>card.effect==='pardon'),1);
 game.act(r,p,{action:'offer',target:q.id,give:{ids:[1]},get:{cash:50,cards:1}});
 const [offer]=r.offers;
 game.act(r,q,{action:'accept',id:offer.id});
 assert.equal(r.assets[1].owner,q.id);assert.equal(p.cash,1550);assert.equal(p.cards,1);
 assert.equal(r.offers.length,0);
});
test('Auction bids reserve funds while other players can still trade',()=>{
 const {r,p,q}=match();
 p.pos=6;r.phase='buy';game.act(r,p,{action:'auction'});
 assert.throws(()=>game.act(r,q,{action:'bid',amount:1}),/Puja inválida/);
 game.act(r,q,{action:'bid',amount:100});
 assert.throws(()=>game.act(r,q,{action:'bid',amount:25}),/Puja inválida/);
 assert.throws(()=>game.act(r,q,{action:'offer',target:p.id,give:{cash:1401}}),/insuficientes/);
 game.act(r,q,{action:'offer',target:p.id,give:{cash:200}});
 game.act(r,p,{action:'accept',id:r.offers[0].id});
 game.tick(r,r.auction.until);assert.equal(q.cash,1200);assert.equal(r.assets[6].owner,q.id);
});
test('Auction countdown and bid controls use server time despite a wrong device clock',async()=>{
 const app=readFileSync(join(__dirname,'..','frontend','app.js'),'utf8');
 const requestSource=app.slice(app.indexOf('async function request('),app.indexOf('function resetSession()'));
 const clockSource=app.slice(app.indexOf('function updateClock()'),app.indexOf("\nfor(const control of $('auctionButtons')"));
 const controls=[10,50,100].map(increment=>({dataset:{increment:String(increment)},disabled:false}));
 const nodes={clockProgress:{},clockText:{},auctionProgress:{},auctionTime:{},auctionButtons:{children:controls}};
 const state={board:[],phase:'auction',turn:0,players:[{online:true}],auction:{until:107000,bid:100},baseEnd:107000};
 const fakeDate={now:()=>3700000};
 const context=vm.createContext({Date:fakeDate,fetch:async()=>({ok:true,json:async()=>({serverTime:100000})}),
  state,$:id=>nodes[id],me:()=>({cash:180,out:false}),compactScreen:{matches:false}});
 vm.runInContext('let serverClockOffset=0;const serverNow=()=>Date.now()+serverClockOffset;\n'+requestSource+'\n'+clockSource,context);
 await vm.runInContext("request('/api/room',null)",context);
 vm.runInContext('updateClock()',context);
 assert.equal(nodes.auctionTime.textContent,'7 s');
 assert.deepEqual(controls.map(control=>control.disabled),[false,false,true]);
});
test('Auction restarts seven seconds on each bid and awards the last bidder',()=>{
 const {r,p,q}=match();
 p.pos=6;r.phase='buy';
 const start=Date.now();game.act(r,p,{action:'auction'});
 assert.deepEqual(r.auction.history,[]);
 assert.ok(r.auction.until>=start+7000&&r.auction.until<=Date.now()+7000);
 r.auction.until=Date.now()+1000;
 const before=Date.now();game.act(r,p,{action:'bid',amount:10});
 assert.ok(r.auction.until>=before+7000&&r.auction.until<=Date.now()+7000);
 r.auction.until=Date.now()+1000;
 const second=Date.now();game.act(r,q,{action:'bid',amount:50});
 assert.ok(r.auction.until>=second+7000&&r.auction.until<=Date.now()+7000);
 assert.equal(r.auction.bid,60);
 assert.deepEqual(r.auction.history,[{player:p.id,amount:10,increment:10},{player:q.id,amount:60,increment:50}]);
 assert.throws(()=>game.act(r,p,{action:'bid',amount:1}),/Puja inválida/);
 assert.deepEqual(r.auction.history,[{player:p.id,amount:10,increment:10},{player:q.id,amount:60,increment:50}]);
 game.act(r,p,{action:'bid',amount:10});
 assert.deepEqual(r.auction.history,[{player:q.id,amount:60,increment:50},{player:p.id,amount:70,increment:10}]);
 game.tick(r,r.auction.until-1);assert.equal(r.phase,'auction');
 game.tick(r,r.auction.until);
 assert.equal(r.assets[6].owner,p.id);assert.equal(p.cash,1430);assert.equal(q.cash,1500);
});
test('Expired auctions reject bids and unsold property remains available',()=>{
 const {r,p}=match();
 p.pos=6;r.phase='buy';game.act(r,p,{action:'auction'});
 r.auction.until=Date.now();
 assert.throws(()=>game.act(r,p,{action:'bid',amount:10}),/subasta cerrada/);
 game.tick(r,r.auction.until);
 assert.equal(r.assets[6].owner,null);assert.equal(r.phase,'end');
 assert.match(r.log.at(-1),/terminó sin pujas/);
});
test('Debt blocks ending the turn until proceeds from a mortgage cover it',()=>{
 const {r,p,q}=match({tradeOutside:false});
 assert.throws(()=>game.act(r,q,{action:'offer',target:p.id,give:{cash:1}}),/Intercambio no disponible/);
 p.cash=5;r.assets[1].owner=p.id;r.phase='debt';r.debt={amount:35,to:q.id,next:'end'};
 assert.throws(()=>game.act(r,p,{action:'end'}),/Acción no disponible/);
 game.act(r,p,{action:'mortgage',i:1});game.act(r,p,{action:'settle'});
 assert.equal(r.phase,'end');assert.equal(p.cash,0);assert.equal(q.cash,1535);
});
test('Debt pauses the clock until it is paid or bankruptcy is declared',()=>{
 const {r,p,q}=match();fixedRoll(r);
 p.cash=0;p.pos=1;game.act(r,p,{action:'roll'});
 assert.equal(r.phase,'debt');assert.equal(r.debt.amount,150);
 const now=Date.now();r.deadline=now-5000;r.baseEnd=now-5000;p.seen=now+60000;
 game.tick(r,now+60000);assert.equal(r.phase,'debt');assert.equal(p.out,undefined);
 assert.throws(()=>game.act(r,p,{action:'end'}),/Acción no disponible/);
 r.debt.pausedAt=Date.now()-40000;p.cash=150;
 game.act(r,p,{action:'settle'});
 assert.equal(r.phase,'end');assert.ok(r.deadline>Date.now());assert.equal(p.cash,0);
 assert.equal(q.cash,1500);
});
function creditorDebt() {
 const r=game.room('DEBT');
 const p=game.add(r,'a',{name:'Ada'},stats()),q=game.add(r,'b',{name:'Leo'},stats()),observer=game.add(r,'c',{name:'Sol'},stats());
 game.act(r,p,{action:'start'});fixedRoll(r);
 p.cash=0;p.pos=8;r.assets[11].owner=q.id;r.assets[1].owner=p.id;
 game.act(r,p,{action:'roll'});
 assert.equal(r.phase,'debt');assert.equal(r.debt.to,q.id);
 return {r,p,q,observer};
}
test('A creditor can accept properties to forgive the full debt without transferring cash',()=>{
 const {r,p,q,observer}=creditorDebt();
 r.assets[1].mortgage=true;r.assets[1].mortgageLaps=3;
 r.debt.pausedAt=Date.now()-40000;const deadline=r.deadline;
 game.act(r,p,{action:'debtOffer',ids:[1]});
 game.act(r,p,{action:'debtOffer',ids:[1]});
 const offer=r.offers[0],amount=r.debt.amount;
 assert.equal(offer.amount,amount);assert.equal(offer.to,q.id);
 assert.throws(()=>game.act(r,observer,{action:'accept',id:offer.id}),/Oferta no disponible/);
 assert.throws(()=>game.act(r,p,{action:'accept',id:offer.id}),/Oferta no disponible/);
 game.act(r,q,{action:'accept',id:offer.id});
 assert.equal(r.phase,'end');assert.equal(r.debt,null);assert.equal(r.offers.length,0);
 assert.equal(p.cash,0);assert.equal(q.cash,1500);
 assert.equal(r.assets[1].owner,q.id);assert.equal(r.assets[1].mortgage,true);assert.equal(r.assets[1].mortgageLaps,3);
 assert.ok(r.deadline>=deadline+40000);assert.match(r.log.join(' '),/perdonó la deuda/);
 game.act(r,p,{action:'end'});assert.equal(r.turn,1);
});
test('Debt offers require an active player creditor and eligible properties',()=>{
 const {r,p,q,observer}=creditorDebt();
 assert.throws(()=>game.act(r,q,{action:'debtOffer',ids:[1]}),/acreedor/);
 assert.throws(()=>game.act(r,observer,{action:'debtOffer',ids:[1]}),/acreedor/);
 assert.throws(()=>game.act(r,p,{action:'debtOffer',ids:[]}),/Selecciona/);
 assert.throws(()=>game.act(r,p,{action:'debtOffer',ids:[11]}),/propiedades propias/);
 r.assets[3].owner=p.id;r.assets[3].level=1;
 assert.throws(()=>game.act(r,p,{action:'debtOffer',ids:[1]}),/sin edificios/);
 r.assets[3].level=0;q.blocked.push(p.id);
 assert.throws(()=>game.act(r,p,{action:'debtOffer',ids:[1]}),/acreedor/);
 q.blocked=[];r.debt.to=null;
 assert.throws(()=>game.act(r,p,{action:'debtOffer',ids:[1]}),/acreedor/);
});
test('Debt offers cannot be countered, accepted after changing assets, or survive debt settlement',()=>{
 const {r,p,q}=creditorDebt();
 game.act(r,p,{action:'debtOffer',ids:[1]});const offer=r.offers[0];
 assert.throws(()=>game.act(r,q,{action:'offer',target:p.id,counter:offer.id,give:{cash:1}}),/Oferta original/);
 r.assets[1].owner=q.id;
 assert.throws(()=>game.act(r,q,{action:'accept',id:offer.id}),/propiedades propias/);
 r.assets[1].owner=p.id;
 r.assets[3].level=1;
 assert.throws(()=>game.act(r,q,{action:'accept',id:offer.id}),/sin edificios/);
 r.assets[3].level=0;
 const original=r.debt.id;r.debt.id++;
 assert.throws(()=>game.act(r,q,{action:'accept',id:offer.id}),/deuda ya no está disponible/);
 r.debt.id=original;p.cash=r.debt.amount;
 game.act(r,p,{action:'settle'});
 assert.equal(r.offers.length,0);assert.equal(r.assets[1].owner,p.id);
 assert.throws(()=>game.act(r,q,{action:'accept',id:offer.id}),/Oferta no disponible/);
});
test('Rejecting or withdrawing a debt offer leaves the debt and properties unchanged',()=>{
 const {r,p,q}=creditorDebt(),amount=r.debt.amount;
 game.act(r,p,{action:'debtOffer',ids:[1]});game.act(r,q,{action:'decline',id:r.offers[0].id});
 game.act(r,p,{action:'debtOffer',ids:[1]});game.act(r,p,{action:'cancel',id:r.offers[0].id});
 assert.equal(r.phase,'debt');assert.equal(r.debt.amount,amount);assert.equal(r.assets[1].owner,p.id);
 game.act(r,p,{action:'debtOffer',ids:[1]});game.leave(r,q);
 assert.equal(r.offers.length,0);assert.equal(r.debt.to,null);
 assert.throws(()=>game.act(r,p,{action:'debtOffer',ids:[1]}),/acreedor/);
});
test('Declaring bankruptcy removes outstanding debt offers',()=>{
 const {r,p,q}=creditorDebt();
 game.act(r,p,{action:'debtOffer',ids:[1]});const id=r.offers[0].id;
 game.act(r,p,{action:'bankrupt'});
 assert.equal(r.offers.length,0);assert.equal(r.assets[1].owner,null);
 assert.throws(()=>game.act(r,q,{action:'accept',id}),/Oferta no disponible/);
});
test('Deferred debt removes old offers and accepts new ones only after the debtor returns',()=>{
 const {r,p,q}=creditorDebt(),now=Date.now();
 game.act(r,p,{action:'debtOffer',ids:[1]});
 p.seen=now-game.reconnectGrace;game.tick(r,now);
 assert.equal(r.offers.length,0);assert.equal(r.phase,'roll');assert.ok(p.pendingDebt);
 p.seen=Date.now();r.phase='end';game.act(r,q,{action:'end'});
 r.phase='end';game.act(r,r.players[r.turn],{action:'end'});
 assert.equal(r.phase,'debt');assert.equal(r.turn,0);
 game.act(r,p,{action:'debtOffer',ids:[1]});game.act(r,q,{action:'accept',id:r.offers[0].id});
 assert.equal(r.phase,'end');assert.equal(r.assets[1].owner,q.id);
});
function worldMatch(){
 const r=game.room('WORLD','world'),p=game.add(r,'a',{name:'Ada'},stats()),q=game.add(r,'b',{name:'Leo'},stats());
 game.add(r,'c',{name:'Sol'},stats());game.act(r,p,{action:'start'});return {r,p,q};
}
test('Room capacity follows its map and rejects switching to a smaller full map',()=>{
 for(const [map,capacity] of Object.entries(game.capacities)){
  const r=game.room('CAP',map);
  for(let i=0;i<capacity;i++)game.add(r,'p'+i,{name:'Jugador '+i},stats());
  assert.equal(new Set(r.players.map(p=>p.color)).size,capacity);
  assert.equal(new Set(r.players.map(p=>p.icon)).size,capacity);
  assert.throws(()=>game.add(r,'extra',{name:'Extra'},stats()),/Sala llena/);
  if(capacity>6)assert.throws(()=>game.act(r,r.players[0],{action:'rules',map:'classic'}),/admite hasta 6/);
 }
});
test('World room supports twelve network players and synchronizes loan and robbery actions',async()=>{
 const moduleId=require.resolve('../backend/server'),cached=require.cache[moduleId];
 delete require.cache[moduleId];
 const isolated=require('../backend/server');require.cache[moduleId]=cached;
 await new Promise(resolve=>isolated.listen(0,'127.0.0.1',resolve));
 const isolatedRoot='http://127.0.0.1:'+isolated.address().port;
 try {
 const create=game.room;let room;
 game.room=(code,map)=>{room=create(code,map);return room;};
 const call=async(path,data,token)=>{
  const res=await fetch(isolatedRoot+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:token}:{})},body:data?JSON.stringify(data):undefined});
  return [res.status,await res.json()];
 };
 let host;
 try {[ ,host]=await call('/api/join',{create:true,map:'world',name:'Anfitrión mundial'});}finally{game.room=create;}
 const guests=[];
 for(let i=1;i<12;i++){
  const [status,guest]=await call('/api/join',{code:host.code,name:'Mundial '+i});
  assert.equal(status,200);guests.push(guest);
 }
 assert.equal((await call('/api/join',{code:host.code,name:'Excedente'}))[0],400);
 let [,summary]=await call('/api/rooms?code='+host.code);
 assert.equal(summary.maxPlayers,12);assert.equal(summary.players.length,12);assert.equal(summary.joinable,false);
 const path='/api/room?code='+host.code;
 assert.equal((await call(path,{action:'rules',map:'classic'},host.token))[0],400);
 let [status,state]=await call(path,{action:'start'},host.token);
 assert.equal(status,200);assert.equal(state.board.length,64);assert.equal(state.players.length,12);assert.equal(state.maxPlayers,12);
 room.players[0].pos=23;fixedRoll(room);
 [,state]=await call(path,{action:'roll'},host.token);assert.equal(state.phase,'loan');
 assert.equal((await call(path,{action:'takeLoan',amount:100},guests[0].token))[0],400);
 [,state]=await call(path,{action:'takeLoan',amount:100},host.token);
 assert.equal(state.players[0].cash,3600);assert.equal(state.players[0].loan.balance,100);
 [,state]=await call(path,undefined,guests[0].token);assert.equal(state.players[0].loan.remainingLaps,3);
 room.phase='roll';room.players[0].pos=26;fixedRoll(room);
 [,state]=await call(path,{action:'roll'},host.token);assert.equal(state.phase,'robbery');
 room.random=()=>2;
 [,state]=await call(path,{action:'rob',amount:200,target:room.players[1].id},host.token);
 assert.equal(state.players[0].cash,3800);assert.equal(state.players[1].cash,3300);
 [,state]=await call(path,undefined,guests[0].token);
 assert.equal(state.lastRobbery.die,2);assert.equal(state.lastRobbery.success,true);
 assert.ok(state.transactions.some(entry=>entry.operation==='rob'&&entry.player===room.players[1].id));
 } finally {await new Promise(resolve=>isolated.close(resolve));}
});
test('World economy applies its own salary, rents and mandatory property rules',()=>{
 const {r,p,q}=worldMatch();
 assert.equal(p.cash,3500);assert.equal(r.rules.jailBail,100);
 for(const i of [8,24,40,56]){r.assets[i].owner=q.id;assert.equal(game.rent(r,i,7),50*2**([8,24,40,56].indexOf(i)));}
 for(const i of [13,21,37,53]){r.assets[i].owner=q.id;assert.equal(game.rent(r,i,7),28*([13,21,37,53].indexOf(i)+1));}
 fixedRoll(r);p.pos=61;game.act(r,p,{action:'roll'});assert.equal(p.pos,0);assert.equal(p.cash,4500);
 const lobby=game.room('RULE','world'),host=game.add(lobby,'a',{name:'A'},stats());
 game.act(lobby,host,{action:'rules',even:false,mortgage:false,auction:false});
 assert.equal(lobby.rules.even,true);assert.equal(lobby.rules.mortgage,true);assert.equal(lobby.rules.auction,true);
});
test('World start pays $1000 on passing or landing and respects double start',()=>{
 for(const [pos,doubleStart,expected] of [[61,false,4500],[62,false,4500],[61,true,5500],[62,true,4500]]){
  const {r,p}=worldMatch();r.rules.doubleStart=doubleStart;fixedRoll(r);p.pos=pos;
  game.act(r,p,{action:'roll'});assert.equal(p.cash,expected);
 }
 const {r,p}=worldMatch();fixedRoll(r);p.pos=7;nextCard(r,'news','start');
 game.act(r,p,{action:'roll'});assert.equal(p.pos,0);assert.equal(p.cash,4500);
});
test('World loans support partial payments and become due on the third start crossing',()=>{
 const {r,p}=worldMatch();fixedRoll(r);p.pos=23;game.act(r,p,{action:'roll'});
 assert.equal(r.phase,'loan');game.act(r,p,{action:'takeLoan',amount:1000});
 assert.equal(p.loan.balance,1000);assert.equal(p.loan.remainingLaps,3);assert.equal(p.cash,4500);
 assert.throws(()=>game.act(r,p,{action:'takeLoan',amount:500}),/no disponible/);
 game.act(r,p,{action:'repayLoan',amount:200});assert.equal(p.loan.balance,800);
 for(let lap=1;lap<=3;lap++){
  r.phase='roll';p.pos=61;p.cash=0;fixedRoll(r);game.act(r,p,{action:'roll'});
  assert.equal(p.loan.remainingLaps,3-lap);assert.equal(p.laps,lap);
  if(lap<3){assert.equal(r.phase,'end');assert.equal(p.cash,1000);}
 }
 assert.equal(p.cash,200);assert.equal(p.loan.status,'paid');assert.equal(r.phase,'end');assert.equal(p.pos,0);
 assert.ok(r.transactions.some(t=>t.player===p.id&&t.operation==='repayLoan'));
});
test('A due loan is paid before resolving the destination and jail does not count as a lap',()=>{
 const {r,p,q}=worldMatch();fixedRoll(r);p.pos=23;game.act(r,p,{action:'roll'});game.act(r,p,{action:'takeLoan',amount:100});
 p.laps=2;p.loan.remainingLaps=1;p.cash=0;p.pos=62;r.phase='roll';fixedRoll(r);
 game.act(r,p,{action:'roll'});
 assert.equal(p.pos,1);assert.equal(p.cash,900);assert.equal(p.loan.status,'paid');assert.equal(r.phase,'buy');
 p.pos=26;r.phase='roll';fixedRoll(r);game.act(r,p,{action:'roll'});r.random=()=>1;
 const laps=p.laps;game.act(r,p,{action:'rob',amount:200,target:q.id});
 assert.equal(p.jail,3);assert.equal(p.laps,laps);assert.equal(r.phase,'end');
});
test('A due loan is paid before a subsequent tax on landing',()=>{
 const {r,p}=worldMatch();p.pos=23;fixedRoll(r);game.act(r,p,{action:'roll'});game.act(r,p,{action:'takeLoan',amount:500});
 p.laps=2;p.loan.remainingLaps=1;p.cash=0;p.pos=62;r.phase='roll';fixedRoll(r,2,5);
 game.act(r,p,{action:'roll'});
 assert.equal(p.pos,5);assert.equal(p.loan.status,'paid');assert.equal(r.phase,'end');assert.equal(p.cash,350);
});
test('World loan requires valid payments and cannot be duplicated or avoided through trades',()=>{
 const {r,p,q}=worldMatch();fixedRoll(r);p.pos=23;game.act(r,p,{action:'roll'});game.act(r,p,{action:'takeLoan',amount:500});
 assert.throws(()=>game.act(r,p,{action:'repayLoan',amount:0}),/inválido/);
 assert.throws(()=>game.act(r,p,{action:'repayLoan',amount:501}),/inválido/);
 assert.throws(()=>game.act(r,q,{action:'repayLoan',amount:1}),/turno/);
 r.phase='loan';assert.throws(()=>game.act(r,p,{action:'takeLoan',amount:100}),/préstamo pendiente/);
 game.act(r,p,{action:'skipSpecial'});
 game.act(r,p,{action:'offer',target:q.id,give:{cash:10}});game.act(r,q,{action:'accept',id:r.offers[0].id});
 assert.equal(p.loan.balance,500);
 game.act(r,p,{action:'repayLoan',amount:500});assert.equal(p.loan.status,'paid');
 r.phase='loan';game.act(r,p,{action:'takeLoan',amount:100});assert.equal(p.loan.principal,100);
});
test('World strategic robbery validates targets and uses one server die for success or jail and fine',()=>{
 const {r,p,q}=worldMatch();fixedRoll(r);p.pos=26;game.act(r,p,{action:'roll'});
 assert.equal(r.phase,'robbery');
 assert.throws(()=>game.act(r,p,{action:'rob',amount:200,target:p.id}),/otro jugador/);
 q.cash=199;assert.throws(()=>game.act(r,p,{action:'rob',amount:200,target:q.id}),/suficiente/);
 q.cash=1500;r.random=()=>2;const before=p.cash;game.act(r,p,{action:'rob',amount:500,target:q.id});
 assert.equal(p.cash,before+500);assert.equal(q.cash,1000);assert.equal(r.lastRobbery.die,2);assert.equal(r.phase,'end');
 r.phase='roll';p.pos=26;fixedRoll(r);game.act(r,p,{action:'roll'});r.random=()=>3;p.cash=0;
 game.act(r,p,{action:'rob',amount:500,target:q.id});
 assert.equal(p.pos,16);assert.equal(p.jail,3);assert.equal(r.extra,false);assert.equal(r.phase,'debt');assert.equal(r.debt.amount,200);
 assert.equal(r.debt.reason,'Multa por robo fallido');
 assert.throws(()=>game.act(r,p,{action:'rob',amount:500,target:q.id}),/no disponible/);
});
test('World bankruptcy transfers assets only to a player creditor and clears bank debts to the bank',()=>{
 const {r,p,q}=worldMatch();r.assets[1].owner=p.id;r.assets[1].mortgage=true;r.assets[1].mortgageLaps=2;
 p.cash=0;r.phase='debt';r.debt={id:999,amount:200,to:q.id,next:'end'};
 game.act(r,p,{action:'bankrupt'});
 assert.equal(p.out,true);assert.equal(r.assets[1].owner,q.id);assert.equal(r.assets[1].mortgageLaps,2);
 const other=worldMatch();other.r.assets[1].owner=other.p.id;other.p.cash=0;other.r.phase='debt';other.r.debt={id:998,amount:200,next:'end'};
 game.act(other.r,other.p,{action:'bankrupt'});assert.equal(other.r.assets[1].owner,null);
});
test('World country construction and mortgaged trades use the new property values',()=>{
 const {r,p,q}=worldMatch();
 for(const i of [1,3,4])r.assets[i].owner=p.id;
 game.act(r,p,{action:'build',i:1});assert.equal(p.cash,3470);assert.equal(game.rent(r,1,7),25);
 assert.throws(()=>game.act(r,p,{action:'mortgage',i:1}),/mejoras/);
 game.act(r,p,{action:'sell',i:1});game.act(r,p,{action:'mortgage',i:1});
 assert.equal(p.cash,3515);assert.equal(game.rent(r,1,7),0);
 game.act(r,p,{action:'offer',target:q.id,give:{ids:[1]}});game.act(r,q,{action:'accept',id:r.offers.at(-1).id});
 assert.equal(r.assets[1].owner,q.id);assert.equal(r.assets[1].mortgage,true);
});
test('Mortgages expire on the fifth crossing and redeeming prevents forfeiture',()=>{
 const {r,p,q}=match();fixedRoll(r);
 r.assets[1].owner=p.id;r.assets[3].owner=p.id;
 game.act(r,p,{action:'mortgage',i:1});
 const lap=()=>{r.phase='roll';p.pos=37;game.act(r,p,{action:'roll'});};
 lap();lap();assert.equal(r.assets[1].mortgageLaps,2);
 game.act(r,p,{action:'mortgage',i:3});
 lap();lap();
 assert.equal(r.assets[1].mortgageLaps,4);assert.equal(r.assets[3].mortgageLaps,2);
 game.act(r,p,{action:'offer',target:q.id,give:{ids:[1]}});
 lap();
 assert.deepEqual(r.assets[1],{owner:null,level:0,mortgage:false,mortgageLaps:0});
 assert.equal(r.offers.length,0);assert.match(r.log.join(' '),/vencer su hipoteca/);
 assert.equal(r.assets[3].owner,p.id);assert.equal(r.assets[3].mortgageLaps,3);
 game.act(r,p,{action:'redeem',i:3});
 assert.equal(r.assets[3].mortgage,false);assert.equal(r.assets[3].mortgageLaps,0);
 lap();lap();assert.equal(r.assets[3].owner,p.id);
});
test('A mortgage keeps its remaining laps when traded and counts the new owner’s crossings',()=>{
 const {r,p,q}=match();fixedRoll(r);
 r.assets[1].owner=p.id;game.act(r,p,{action:'mortgage',i:1});
 for(let n=0;n<4;n++){r.phase='roll';p.pos=37;game.act(r,p,{action:'roll'});}
 game.act(r,p,{action:'offer',target:q.id,give:{ids:[1]}});
 game.act(r,q,{action:'accept',id:r.offers[0].id});
 assert.equal(r.assets[1].owner,q.id);assert.equal(r.assets[1].mortgageLaps,4);
 r.turn=1;r.phase='roll';q.pos=37;game.act(r,q,{action:'roll'});
 assert.equal(r.assets[1].owner,null);assert.equal(r.assets[1].mortgage,false);
});
test('A card advancing to Inicio counts as a mortgage lap',()=>{
 const {r,p}=match();fixedRoll(r);r.assets[1].owner=p.id;
 game.act(r,p,{action:'mortgage',i:1});
 nextCard(r,'news','start');p.pos=4;game.act(r,p,{action:'roll'});
 assert.equal(p.pos,0);assert.equal(r.assets[1].mortgageLaps,1);
});
test('Bankruptcy returns every property to the bank, even when a player is owed money',()=>{
 const r=game.room('BANK');
 const p=game.add(r,'a',{name:'Ada'},stats()),q=game.add(r,'b',{name:'Leo'},stats());
 game.add(r,'c',{name:'Sol'},stats());game.act(r,p,{action:'start'});
 r.assets[1].owner=p.id;r.assets[1].level=2;
 r.assets[3].owner=p.id;r.assets[3].mortgage=true;r.assets[3].mortgageLaps=4;
 p.cash=15;r.phase='debt';r.debt={amount:2000,to:q.id,next:'end'};
 game.act(r,p,{action:'bankrupt'});
 for(const i of [1,3])assert.deepEqual(r.assets[i],{owner:null,level:0,mortgage:false,mortgageLaps:0});
 assert.equal(q.cash,1515);assert.equal(p.out,true);
 fixedRoll(r);q.pos=38;game.act(r,q,{action:'roll'});
 assert.equal(r.phase,'buy');game.act(r,q,{action:'buy'});assert.equal(r.assets[1].owner,q.id);
});
test('Clock expiry, reserved time, team bankruptcy and victory',()=>{
 const {r,p,q}=match();
 game.act(r,q,{action:'gift'});
 assert.equal(r.gifts[0],q.id);
 game.tick(r,r.deadline);assert.equal(r.turn,1);
 const team=game.room('TEAM');
 const a=game.add(team,'a',{name:'A',color:game.colors[0]},stats());
 const b=game.add(team,'b',{name:'B',color:game.colors[1]},stats());
 const c=game.add(team,'c',{name:'C',color:game.colors[2],team:1},stats());
 game.act(team,a,{action:'rules',teams:true});game.act(team,a,{action:'start'});
 team.assets[1].owner=a.id;team.phase='debt';team.debt={amount:2000};
 game.act(team,a,{action:'bankrupt'});
 assert.equal(team.assets[1].owner,null);assert.equal(team.turn,1);
 game.tick(team,team.deadline);assert.equal(team.players[team.turn],c);
 team.phase='debt';team.debt={amount:2000};
 game.act(team,c,{action:'bankrupt'});
 assert.equal(team.phase,'finished');assert.deepEqual(team.winners,[b.id]);
});
