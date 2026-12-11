const {randomInt} = require('node:crypto');
const boards = require('./board');
const currency = {name:'dólares', symbol:'$'};
const mortgageLimit = 5;
const money = amount => amount.toLocaleString('es')+' '+currency.name;
const colors = ['#fb7185','#38bdf8','#facc15','#4ade80','#c084fc','#fb923c','#2dd4bf','#e2e8f0','#f472b6','#a3e635','#818cf8','#fbbf24'];
const tokens = [
 {id:'ficha_rosa',name:'Ficha rosa'}, {id:'ficha_azul',name:'Ficha azul'},
 {id:'ficha_amarillo',name:'Ficha amarilla'}, {id:'ficha_verde',name:'Ficha verde'},
 {id:'ficha_morado',name:'Ficha morada'}, {id:'ficha_naranja',name:'Ficha naranja'},
 {id:'ficha_turquesa',name:'Ficha turquesa'}, {id:'ficha_gris',name:'Ficha gris'},
 {id:'peon_armadura_roja',name:'Armadura roja'}, {id:'peon_combatiente',name:'Combatiente'},
 {id:'peon_distorsion',name:'Distorsión'}, {id:'peon_enmascarado',name:'Enmascarado'},
 {id:'peon_sparkman',name:'Sparkman'}, {id:'peon_zorro',name:'Zorro'},
 {id:'peon_caballero',name:'Caballero'}, {id:'peon_cantante_rosa',name:'Cantante rosa'},
 {id:'peon_cantante_turquesa',name:'Cantante turquesa'}, {id:'peon_hechicero',name:'Hechicero'},
 {id:'peon_heroe_bicolor',name:'Héroe bicolor'}, {id:'peon_insecto',name:'Insecto'},
 {id:'peon_maga_de_hielo',name:'Maga de hielo'}, {id:'peon_mistico_dorado',name:'Místico dorado'},
 {id:'peon_orco',name:'Orco'}, {id:'peon_soldado_azul',name:'Soldado azul'},
 {id:'angel',name:'Ángel'}, {id:'guerrera',name:'Guerrera'},
 {id:'maga',name:'Maga'}, {id:'sonic',name:'Sonic'}
];
const defaults = {map:'classic', auction:true, even:true, mortgage:true, teams:false, jackpot:false, doubleStart:false, tradeOutside:true, cash:1500, clock:60, jailBail:50};
const capacities = {classic:6,global:8,world:12};
const mapEconomy = map => map==='world'?{cash:3500,jailBail:100}:{cash:1500,jailBail:50};
const reconnectGrace = 180000;
const offline = (p,now) => Number.isFinite(p.seen) && now-p.seen>=reconnectGrace;
const cardSets = {
 news:[
  {text:'Tu proyecto de viaje recibe una ayuda de $150.',effect:'receive',amount:150},
  {text:'Una infracción de tránsito cuesta $50.',effect:'fine',amount:50},
  {text:'Regresa a Salida y cobra el salario correspondiente.',effect:'start'},
  {text:'Avanza hasta la siguiente propiedad de ciudad o país.',effect:'city'},
  {text:'Retrocede tres casillas y cumple su efecto.',effect:'back'},
  {text:'Una inspección te envía directamente a la cárcel.',effect:'jail'},
  {text:'Repara tus propiedades: $25 por casa y $100 por hotel.',effect:'repairs',house:25,hotel:100},
  {text:'Conserva este salvoconducto para salir de la cárcel.',effect:'pardon'}
 ],
 fund:[
  {text:'Un fondo vecinal te entrega $100.',effect:'receive',amount:100},
  {text:'Recibes una devolución bancaria de $200.',effect:'receive',amount:200},
  {text:'Una beca cultural te aporta $50.',effect:'receive',amount:50},
  {text:'Paga una multa municipal de $100.',effect:'fine',amount:100},
  {text:'Una consulta médica cuesta $50.',effect:'pay',amount:50},
  {text:'Mantenimiento comunitario: $40 por casa y $115 por hotel.',effect:'repairs',house:40,hotel:115},
  {text:'Conserva este salvoconducto para salir de la cárcel.',effect:'pardon'}
 ]
};
function assert(ok, message) { if (!ok) throw new Error(message); }
const log = (r,text) => {r.log.push(text); if(r.log.length>120) r.log.shift();};
const player = (r,id) => r.players.find(p=>p.id===id);
const active = r => r.players[r.turn];
const alive = r => r.players.filter(p=>!p.out);
const own = (r,p,i) => r.assets[i].owner===p.id;
const group = (r,i) => r.board.map((t,j)=>t.group===r.board[i].group?j:-1).filter(j=>j>=0);
const allied = (r,p,q) => p.id===q.id || (r.rules.teams && p.team===q.team);
const setPhase = (r, phase) => {r.phase=phase;};
const begin = (r,now=Date.now()) => {
 const p=active(r); r.doubles=0; r.dice=[]; r.extra=false; r.gifts=[];
 r.baseEnd=now+r.rules.clock*1000; r.deadline=r.baseEnd+p.reserve*1000;
 if(p.pendingDebt){r.debt=p.pendingDebt.debt;r.debt.pausedAt=now;r.dice=p.pendingDebt.dice;delete p.pendingDebt;setPhase(r,'debt');}
 else setPhase(r,'roll');
 log(r,'Turno de '+p.name+'.');
};
function room(code,map='classic') {
 assert(Object.hasOwn(capacities,map),'Mapa no disponible.');
 return {code,players:[],rules:{...defaults,...mapEconomy(map),map,countries:{Bolivia:false,Perú:false}},phase:'lobby',log:[],chat:[],chatSequence:0,offers:[],announcements:[],announcementSequence:0,eliminations:[],pot:0,turn:0,sequence:0,random:randomInt};
}
function add(r,id,data,stats) {
 assert(r.phase==='lobby'&&r.players.length<capacities[r.rules.map],'Sala llena o partida empezada.');
 const color=colors.find(c=>!r.players.some(q=>q.color===c));
 const p={id,name:'',color,icon:null,team:0, cash:r.rules.cash,pos:0,jail:0,vacation:0,cards:0,cardDecks:[],reserve:30,stats, friends:[],blocked:[],laps:0,loan:null};
 customize(r,p,data); r.players.push(p); if(!r.host)r.host=p.id;
 log(r,p.name+' entró en la sala.'); return p;
}
function releaseAsset(asset) {
 Object.assign(asset,{owner:null,level:0,mortgage:false,mortgageLaps:0});
}
function leave(r,p,now=Date.now()) {
 if(r.phase==='lobby') {
  r.players=r.players.filter(other=>other!==p);
  for(const other of r.players){
   other.friends=other.friends.filter(id=>id!==p.id);
   other.blocked=other.blocked.filter(id=>id!==p.id);
  }
 } else {
  p.departed=true;
  if(r.phase!=='finished'){
   r.offers=r.offers.filter(o=>o.from!==p.id&&o.to!==p.id);
   if(r.debt?.to===p.id)r.debt.to=null;
   for(const other of r.players)if(other.pendingDebt?.debt.to===p.id)other.pendingDebt.debt.to=null;
   delete p.pendingDebt;
   if(r.phase==='auction'&&r.auction.leader===p.id){r.auction.leader=null;r.auction.bid=0;}
   if(!p.out){
    for(const asset of r.assets)if(asset.owner===p.id)releaseAsset(asset);
    for(const deck of p.cardDecks)r.decks[deck].push(cardSets[deck].find(card=>card.effect==='pardon'));
    p.cardDecks=[];p.cards=0;p.cash=0;p.out=true;r.eliminations.push({player:p.id,reason:'left'});
   }
   const survivors=alive(r);
   if(survivors.length<=1||(r.rules.teams&&survivors.every(q=>q.team===survivors[0].team))){
    r.winners=survivors.map(q=>q.id);setPhase(r,'finished');
    if(survivors.length)log(r,'Victoria de '+survivors.map(q=>q.name).join(' y ')+'.');
   }else if(active(r)===p){
    r.auction=null;r.debt=null;r.reconnectPause=null;nextTurn(r,now);
   }
  }
 }
 log(r,p.name+' salió de la sala.');
 if(r.host===p.id){
  const successor=r.players.find(other=>!other.departed);
  r.host=successor?.id;
  if(successor)log(r,successor.name+' es el nuevo anfitrión.');
 }
}
function customize(r,p,data) {
 assert(data.name===undefined||typeof data.name==='string','Nombre inválido.');
 const name=String(data.name||p.name).trim().slice(0,24);
 assert(name,'Escribe un nombre.');
 assert(!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(name),'El nombre contiene caracteres no permitidos.');
 assert(!r.players.some(q=>q!==p&&q.name.normalize('NFKC').toLocaleLowerCase()===name.normalize('NFKC').toLocaleLowerCase()),'Ese nombre ya está en la sala.');
 const free=icon=>!r.players.some(q=>q!==p&&q.icon===icon);
 const icon=data.icon===undefined?(p.icon||tokens.find(token=>free(token.id))?.id):data.icon;
 assert(tokens.some(token=>token.id===icon),'Ficha inválida.');
 assert(free(icon),'Esa ficha ya está ocupada.');
 Object.assign(p,{name,icon,team:data.team===undefined?p.team:data.team===1?1:0});
}
function rent(r,i,dice) {
 const t=r.board[i], a=r.assets[i], p=player(r,a.owner);
 if(!p || a.mortgage || p.jail) return 0;
 const count=group(r,i).filter(j=>own(r,p,j)).length;
 if(t.type==='hub') return (r.rules.map==='world'?50:25)*2**(count-1);
 if(t.type==='service') return dice*(r.rules.map==='world'?count*4:count>=2?10:4);
 const base=t.baseRent||Math.max(4,Math.floor(t.price/12));
 const complete=group(r,i).every(j=>r.assets[j].owner&&(r.rules.map==='world'?own(r,p,j):allied(r,p,player(r,r.assets[j].owner))));
 return base*[complete?2:1,5,15,35,60,90][a.level];
}
function nextTurn(r,now) {
 for(let i=0;i<r.players.length*2;i++){
  r.turn=(r.turn+1)%r.players.length;
  const next=active(r);
  if(next.out||offline(next,now))continue;
  if(next.vacation){next.vacation--;log(r,next.name+' pierde este turno por vacaciones.');continue;}
  begin(r,now);return;
 }
 setPhase(r,'paused');
}
function finishTurn(r,now=Date.now()) {
 const p=active(r), remaining=(r.baseEnd-now)/1000;
 p.reserve=Math.min(60,Math.max(0,p.reserve+Math.floor(remaining*(remaining>0?0.4:1))));
 nextTurn(r,now);
}
function completedGroups(r) {
 const groups=new Map();
 r.board.forEach((t,i)=>{
  if(t.type==='city'){if(!groups.has(t.group))groups.set(t.group,[]);groups.get(t.group).push(i);}
 });
 const result=new Set();
 for(const [id,indices] of groups){
  const owner=r.assets[indices[0]].owner;
  if(owner&&indices.every(i=>r.assets[i].owner===owner))result.add(owner+':'+id);
 }
 return result;
}
function announce(r,event) {
 r.announcements.push({id:++r.announcementSequence,at:Date.now(),...event});
 if(r.announcements.length>60)r.announcements.shift();
}
function announceOwnership(r,before,purchase) {
 const newlyCompleted=new Map();
 for(const entry of completedGroups(r))if(!before.has(entry)){
  const [id,groupId]=entry.split(':'), groups=newlyCompleted.get(id)||[];
  groups.push(Number(groupId));newlyCompleted.set(id,groups);
 }
 if(purchase&&!newlyCompleted.has(purchase.player))newlyCompleted.set(purchase.player,[]);
 for(const [id,groups] of newlyCompleted){
  announce(r,{player:id,property:purchase?.player===id?purchase.property:null,groups});
 }
}
function bankrupt(r,p,creditor) {
 const teammate=r.rules.teams&&alive(r).find(q=>q!==p&&allied(r,p,q));
 const recipient=r.rules.map==='world'?creditor:teammate||creditor;
 for(const a of r.assets)if(a.owner===p.id){if(r.rules.map==='world'&&creditor)a.owner=creditor.id;else releaseAsset(a);}
 if(recipient) {recipient.cash+=p.cash; recipient.cards+=p.cards;recipient.cardDecks.push(...p.cardDecks);}
 else for(const deck of p.cardDecks)r.decks[deck].push(cardSets[deck].find(card=>card.effect==='pardon'));
 p.cardDecks=[];
 p.cash=0; p.cards=0; p.out=true; r.debt=null;r.eliminations.push({player:p.id,reason:'bankrupt'});
 announce(r,{player:p.id,bankruptcy:true});
 if(p.loan&&p.loan.status!=='paid')p.loan.status='defaulted';
 r.offers=r.offers.filter(o=>o.from!==p.id&&o.to!==p.id);
 log(r,p.name+' se declaró en quiebra.');
 const survivors=alive(r);
 if(survivors.length===1 || (r.rules.teams && survivors.every(q=>q.team===survivors[0].team))) {
  r.winners=survivors.map(q=>q.id); setPhase(r,'finished'); log(r,'Victoria de '+survivors.map(q=>q.name).join(' y ')+'.');
 } else finishTurn(r);
}
function pay(r,p,amount,to,next='end',pot=false,reason='Pago pendiente') {
 if(p.cash<amount) {r.debt={id:++r.sequence,amount,to:to?.id,pot,next,reason,pausedAt:Date.now()}; setPhase(r,'debt'); return;}
 p.cash-=amount;
 if(to) {to.cash+=amount;log(r,p.name+' pagó '+money(amount)+' a '+to.name+'.');}
 else if(pot) r.pot+=amount;
 setPhase(r,next);
}
function jail(r,p,retainPath=false) {
 const movement=retainPath?p.movement:null;
 p.pos=r.board.findIndex(t=>t.type==='jail');p.jail=3;
 p.movement={...(movement?{from:movement.from,path:movement.path}:{}),direct:true,to:p.pos};
 r.extra=false;setPhase(r,'end');log(r,p.name+' fue directamente a la cárcel.');
}
function move(r,p,steps) {
 const from=p.pos, destination=((from+steps)%r.board.length+r.board.length)%r.board.length;
 if(steps>0&&from+steps>=r.board.length) {
  const crossings=Math.floor((from+steps)/r.board.length), expired=[];
  const salary=(r.rules.map==='world'?1000:200)*(destination===0&&r.rules.doubleStart?2:1);
  p.cash+=salary*crossings;log(r,p.name+' cobró '+money(salary*crossings)+(destination===0?' al caer en Salida.':' al pasar por Salida.'));
  if(r.rules.map==='world'){
   p.laps+=crossings;
   if(p.loan?.status==='active'){
    p.loan.remainingLaps=Math.max(0,p.loan.dueLap-p.laps);
    if(!p.loan.remainingLaps){p.loan.status='due';log(r,'Venció el préstamo de '+p.name+'.');}
    else if(p.loan.remainingLaps===1)log(r,'A '+p.name+' le queda una vuelta para pagar su préstamo.');
   }
  }
  r.assets.forEach((asset,i)=>{
   if(asset.owner!==p.id||!asset.mortgage)return;
   asset.mortgageLaps+=crossings;
   if(asset.mortgageLaps>=mortgageLimit){
    releaseAsset(asset);expired.push(i);
    log(r,p.name+' perdió '+r.board[i].name+' por vencer su hipoteca; vuelve a estar disponible.');
   }
  });
  if(expired.length){
   const before=r.offers.length;
   r.offers=r.offers.filter(o=>![...o.give.ids,...o.get.ids].some(i=>expired.includes(i)));
   if(r.offers.length<before)log(r,'Se cancelaron ofertas que incluían propiedades recuperadas por el banco.');
  }
 }
 const movement=p.movement;
 for(let i=1;i<=Math.abs(steps);i++)movement.path.push((from+Math.sign(steps)*i+r.board.length)%r.board.length);
 p.pos=destination;
}
function moveAndLand(r,p,steps,sum) {
 move(r,p,steps);
 if(p.loan?.status==='due'){
  const loan=p.loan;
  pay(r,p,loan.balance,null,'land',false,'Préstamo vencido');
  if(r.phase==='debt'){r.debt.loanId=loan.id;r.debt.sum=sum;return;}
  loan.balance=0;loan.status='paid';log(r,p.name+' pagó su préstamo vencido.');
 }
 land(r,p,sum);
}
function shuffle(r,cards) {
 const deck=cards.slice();
 for(let i=deck.length-1;i>0;i--){const j=r.random(i+1);[deck[i],deck[j]]=[deck[j],deck[i]];}
 return deck;
}
function draw(r,p,type,sum) {
 const deck=r.decks[type], card=deck.shift();
 if(card.effect==='pardon'){p.cards++;p.cardDecks.push(type);}else deck.push(card);
 r.lastCard={player:p.name,deck:type==='news'?'Suerte':'Arca comunal',text:card.text};
 announce(r,{player:p.id,card:{deck:r.lastCard.deck,text:card.text}});
 log(r,p.name+' · '+(type==='news'?'Suerte':'Arca comunal')+': '+card.text);
 if(card.effect==='receive')p.cash+=card.amount;
 else if(card.effect==='fine'||card.effect==='pay')pay(r,p,card.amount,null,'end',type==='fund'||(card.effect==='fine'&&r.rules.jackpot),'Carta: '+card.text);
 else if(card.effect==='repairs'){
  const amount=r.assets.reduce((total,a)=>total+(a.owner===p.id?(a.level===5?card.hotel:a.level*card.house):0),0);
  log(r,'Total de mantenimiento: '+money(amount)+'.');pay(r,p,amount,null,'end',type==='fund','Mantenimiento de edificios');
 }else if(card.effect==='jail')jail(r,p);
 else if(['start','city','back'].includes(card.effect)){
  let steps;
  if(card.effect==='back')steps=-3;
  else if(card.effect==='start')steps=r.board.length-p.pos;
  else {steps=1;while(r.board[(p.pos+steps)%r.board.length].type!=='city')steps++;}
  moveAndLand(r,p,steps,sum);
 }
}
function land(r,p,sum) {
 const i=p.pos,t=r.board[i],a=r.assets[i]; log(r,p.name+' llegó a '+t.name+'.'); setPhase(r,'end');
 if(t.price) {
  if(!a.owner) setPhase(r,'buy');
  else if(!allied(r,p,player(r,a.owner))) {
   const amount=rent(r,i,sum); if(amount) {const owner=player(r,a.owner);log(r,p.name+' debe '+money(amount)+' de alquiler a '+owner.name+'.');pay(r,p,amount,owner,'end',false,'Alquiler de '+t.name);}
  }
 } else if(t.type==='arrest') jail(r,p,true);
 else if(t.type==='rest') {
  const amount=r.pot;p.cash+=amount;r.pot=0;p.vacation=1;r.extra=false;
  log(r,p.name+' recibió '+money(amount)+' del bote en Vacaciones y perderá su próximo turno.');
 }
 else if(t.type==='tax') {log(r,'Impuesto a '+p.name+' por '+money(t.amount)+'.');pay(r,p,t.amount,null,'end',r.rules.jackpot,t.name);}
 else if(t.type==='news'||t.type==='fund')draw(r,p,t.type,sum);
 else if(t.type==='robbery'||t.type==='loan')setPhase(r,t.type);
}
function roll(r,p) {
 r.lastCard=null;r.lastRobbery=null;
 p.movement={from:p.pos,path:[]};
 const d=[r.random(1,7),r.random(1,7)], sum=d[0]+d[1], doubles=d[0]===d[1]; r.dice=d; r.rollId=(r.rollId||0)+1;
 log(r,p.name+' tiró '+d.join(' y ')+'.');
 if(p.jail) {
  r.extra=false;
  if(doubles) p.jail=0;
  else if(p.jail>1) {p.jail--;setPhase(r,'end'); return;}
  else {pay(r,p,r.rules.jailBail,null,'release',false,'Fianza de la cárcel'); if(r.phase==='debt') return;p.jail=0;}
 } else {
  r.extra=doubles;
  if(doubles&&++r.doubles===3) {jail(r,p); return;}
 }
 moveAndLand(r,p,sum);
}
function auction(r,i) {
 if(!r.rules.auction){setPhase(r,'end');return;}
 r.auction={i,bid:0,leader:null,history:[],until:Date.now()+7000}; setPhase(r,'auction');
 log(r,'Subasta de '+r.board[i].name+'.');
}
function tick(r,now=Date.now()) {
 if(r.phase==='paused') {
  if(alive(r).some(p=>!offline(p,now)))nextTurn(r,now);
  return;
 }
 if(r.phase==='auction'&&now>=r.auction.until) {
  const {leader,bid,i}=r.auction, winner=player(r,leader);
  if(winner&&winner.cash>=bid) {const before=completedGroups(r);winner.cash-=bid;r.assets[i].owner=leader;log(r,winner.name+' ganó la subasta por '+money(bid)+'.');announceOwnership(r,before,{player:winner.id,property:i});}
  else if(!leader)log(r,'La subasta de '+r.board[i].name+' terminó sin pujas.');
  r.auction=null; r.deadline=Math.max(r.deadline,now+10000);setPhase(r,'end');
 } else if(r.phase==='debt') {
  const p=active(r);
  if(offline(p,now)){
   p.pendingDebt={debt:r.debt,dice:r.dice};
   r.offers=r.offers.filter(o=>o.kind!=='debt'||o.debtId!==r.debt.id);
   r.debt=null;log(r,p.name+' tiene una deuda pendiente hasta su regreso.');finishTurn(r,now);
  }
 } else if(['roll','buy','end','robbery','loan'].includes(r.phase)) {
  const p=active(r);
  const absent=Number.isFinite(p.seen)&&now-p.seen>=12000;
  if(absent&&!offline(p,now)){
   if(!r.reconnectPause)r.reconnectPause={player:p.id,since:p.seen+12000};
   return;
  }
  if(r.reconnectPause) {
   if(!absent&&r.reconnectPause.player===p.id){
    const paused=now-r.reconnectPause.since;r.baseEnd+=paused;r.deadline+=paused;
   }
   r.reconnectPause=null;
  }
  if(!offline(p,now)&&now<r.deadline)return;
  if(r.phase==='buy'&&r.rules.auction) auction(r,p.pos);
  else finishTurn(r,now);
 }
}
function property(r,p,action,i) {
 const t=r.board[i],a=r.assets[i]; assert(t?.price&&own(r,p,i),'La propiedad debe ser tuya.');
 const set=group(r,i), levels=set.map(j=>r.assets[j].level), cost=t.buildingCost||Math.ceil(t.price/2), loan=t.mortgageValue||Math.floor(t.price/2), payoff=Math.ceil(loan*1.1);
 if(action==='build') {
  assert(t.type==='city','Solo puedes construir en terrenos.');
  assert(set.every(j=>own(r,p,j)),'Necesitas poseer personalmente todos los terrenos del país.');
  assert(set.every(j=>!r.assets[j].mortgage),'Levanta las hipotecas de todo el grupo antes de construir.');
  assert(a.level<5,'Este terreno ya tiene un hotel.');
  assert(p.cash>=cost,'No tienes suficiente efectivo para construir.');
  assert(!r.rules.even||a.level===Math.min(...levels),'Construye de forma uniforme.');
  p.cash-=cost; a.level++;
  log(r,p.name+' compró '+(a.level===5?'un hotel':'una casa')+' en '+t.name+' por '+money(cost)+'.');
  return;
 } else if(action==='sell') {
  assert(a.level>0&&(!r.rules.even||a.level===Math.max(...levels)),'Vende primero en una propiedad con más edificios.');
  a.level--; p.cash+=Math.floor(cost/2);
 } else if(action==='mortgage') {
  assert(r.rules.mortgage&&!a.mortgage&&levels.every(n=>!n),'Liquida las mejoras del grupo antes de hipotecar.');
  a.mortgage=true;a.mortgageLaps=0;p.cash+=loan;
 } else {
  assert(a.mortgage&&p.cash>=payoff,'No hay hipoteca o falta efectivo.');
  a.mortgage=false;a.mortgageLaps=0;p.cash-=payoff;
 }
 log(r,p.name+' gestionó '+t.name+'.');
}
function bundle(r,p,b={}) {
 const cash=Number(b.cash||0), cards=Number(b.cards||0);
 const ids=Array.isArray(b.ids)?[...new Set(b.ids)]:[];
 const reserved=r.phase==='auction'&&r.auction.leader===p.id?r.auction.bid:0;
 assert(Number.isSafeInteger(cash)&&cash>=0&&cash<=p.cash-reserved&&Number.isSafeInteger(cards)&&cards>=0&&cards<=p.cards,'Efectivo o salvoconductos insuficientes.');
 assert(ids.every(i=>Number.isInteger(i)&&r.board[i]?.price&&own(r,p,i)&&group(r,i).every(j=>!r.assets[j].level)),'Solo se intercambian propiedades propias de grupos sin edificios.');
 return {cash,cards,ids};
}
function exchange(r,p,a,q,b) {
 const before=completedGroups(r);
 p.cash+=b.cash-a.cash; q.cash+=a.cash-b.cash; p.cards+=b.cards-a.cards; q.cards+=a.cards-b.cards;
 const fromP=p.cardDecks.splice(0,a.cards),fromQ=q.cardDecks.splice(0,b.cards);
 p.cardDecks.push(...fromQ);q.cardDecks.push(...fromP);
 for(const i of a.ids) r.assets[i].owner=q.id;
 for(const i of b.ids) r.assets[i].owner=p.id;
 announceOwnership(r,before);
}
function resolveDebt(r,p,debt,forgiven=false) {
 if(Number.isFinite(debt.pausedAt)){
  const paused=Math.max(0,Date.now()-debt.pausedAt);r.baseEnd+=paused;r.deadline+=paused;
 }
 r.offers=r.offers.filter(o=>o.kind!=='debt'||o.debtId!==debt.id);
 r.debt=null;
 if(forgiven){setPhase(r,debt.next);log(r,player(r,debt.to).name+' perdonó la deuda de '+p.name+'.');}
 else pay(r,p,debt.amount,player(r,debt.to),debt.next,debt.pot);
 if(debt.loanId){p.loan.balance=0;p.loan.status='paid';log(r,p.name+' pagó su préstamo vencido.');}
 if(debt.next==='land')land(r,p,debt.sum);
 if(debt.next==='release'){p.jail=0;p.movement={from:p.pos,path:[]};const sum=r.dice[0]+r.dice[1];moveAndLand(r,p,sum,sum);}
 if(debt.next==='free'){p.jail=0;setPhase(r,'roll');}
}
function act(r,p,d) {
 const {action}=d, q=player(r,d.target);
 if(action==='chat') {
  assert(typeof d.message==='string','Escribe un mensaje válido.');
  const message=d.message.trim(), team=r.rules.teams&&d.team?p.team:null, limit=team===null?80:300;
  assert(message&&message.length<=limit,'El mensaje debe tener entre 1 y '+limit+' caracteres.');
  r.chat.push({id:p.id,name:p.name,message,team,seq:++r.chatSequence,at:Date.now()});if(r.chat.length>120)r.chat.shift();
  return;
 }
 if(['friend','block'].includes(action)) {
  assert(q&&q!==p,'Jugador inválido.');
  const key=action==='friend'?'friends':'blocked';
  p[key]=p[key].includes(q.id)?p[key].filter(id=>id!==q.id):[...p[key],q.id]; return;
 }
 if(r.phase==='lobby') {
  if(action==='profile') return customize(r,p,d);
  assert(r.host===p.id,'Solo el anfitrión puede cambiar las reglas, expulsar jugadores o iniciar.');
  if(action==='kick') {
   assert(q&&q!==p,'Selecciona otro jugador de la sala.');
   r.players=r.players.filter(other=>other!==q);
   for(const other of r.players){
    other.friends=other.friends.filter(id=>id!==q.id);
    other.blocked=other.blocked.filter(id=>id!==q.id);
   }
   log(r,p.name+' expulsó a '+q.name+' de la sala.');
   return;
  }
  if(action==='rules') {
   if(d.countries!==undefined){
    assert(d.countries&&typeof d.countries==='object'&&!Array.isArray(d.countries)&&Object.keys(d.countries).every(key=>['Bolivia','Perú'].includes(key)&&typeof d.countries[key]==='boolean'),'Selección de países inválida.');
   }
   if(d.map!==undefined){
    assert(typeof d.map==='string'&&Object.hasOwn(capacities,d.map),'Mapa no disponible.');
    assert(r.players.length<=capacities[d.map],'El mapa seleccionado admite hasta '+capacities[d.map]+' jugadores.');
    if(d.map!==r.rules.map)Object.assign(r.rules,mapEconomy(d.map));
   }
   for(const key of Object.keys(defaults)) if(typeof defaults[key]==='boolean'&&typeof d[key]==='boolean')r.rules[key]=d[key];
   if(d.map!==undefined)r.rules.map=d.map;
   if(d.countries!==undefined)r.rules.countries={...r.rules.countries,...d.countries};
   if(r.rules.map==='world')Object.assign(r.rules,{even:true,mortgage:true,auction:true});
   if([30,60,90].includes(d.clock))r.rules.clock=d.clock;
   if(Number.isSafeInteger(d.cash)&&d.cash>=100&&d.cash<=10000)r.rules.cash=d.cash;
   if(Number.isSafeInteger(d.jailBail)&&d.jailBail>=0&&d.jailBail<=1000)r.rules.jailBail=d.jailBail;
   return;
  }
  assert(action==='start'&&r.players.length>=2,'Se necesitan al menos dos jugadores.');
  assert(!r.rules.teams||new Set(r.players.map(x=>x.team)).size===2,'Debe haber jugadores en ambos equipos.');
  for(const participant of r.players)participant.cash=r.rules.cash;
  r.board=boards.variant(r.rules.map,r.rules.countries); r.assets=r.board.map(()=>({owner:null,level:0,mortgage:false,mortgageLaps:0}));
  r.decks=Object.fromEntries(Object.entries(cardSets).map(([type,cards])=>[type,shuffle(r,cards)]));begin(r);return;
 }
 assert(r.phase!=='finished'&&!p.out,'La partida o tu participación terminó.');
 if(action==='gift') {
  assert(p!==active(r)&&!r.gifts.includes(p.id),'Ya regalaste tiempo en este turno.');
  r.gifts.push(p.id);r.baseEnd+=60000;r.deadline+=60000;return;
 }
 if(action==='bid') {
  const a=r.auction;
  assert(r.phase==='auction'&&Date.now()<a.until&&[10,50,100].includes(d.amount)&&d.amount<=p.cash-a.bid,'Puja inválida, subasta cerrada o saldo insuficiente.');
  a.bid+=d.amount;a.leader=p.id;a.history.push({player:p.id,amount:a.bid,increment:d.amount});a.history=a.history.slice(-2);a.until=Date.now()+7000;return;
 }
 if(action==='debtOffer') {
  const debt=r.debt,creditor=debt&&player(r,debt.to);
  assert(r.phase==='debt'&&p===active(r)&&creditor&&!creditor.out&&!creditor.blocked.includes(p.id),'No hay un acreedor disponible para este acuerdo.');
  assert(r.offers.length<40,'Límite de ofertas alcanzado.');
  const give=bundle(r,p,{ids:d.ids});
  assert(give.ids.length>0,'Selecciona al menos una propiedad.');
  r.offers.push({id:++r.sequence,kind:'debt',debtId:debt.id,amount:debt.amount,from:p.id,to:creditor.id,give,get:{cash:0,cards:0,ids:[]}});
  log(r,p.name+' ofreció propiedades a '+creditor.name+' para saldar su deuda.');return;
 }
 if(action==='offer') {
  assert(q&&q!==p&&!q.out&&!q.blocked.includes(p.id)&&(r.rules.tradeOutside||p===active(r)),'Intercambio no disponible.');
  const counter=d.counter&&r.offers.find(o=>o.id===d.counter&&o.to===p.id&&o.from===q.id);
  assert((!d.counter||counter&&!counter.kind)&&(counter||r.offers.length<40),'Oferta original no disponible o límite de ofertas alcanzado.');
  const give=bundle(r,p,d.give), get=bundle(r,q,d.get);
  assert(give.cash+give.cards+give.ids.length+get.cash+get.cards+get.ids.length>0,'Añade algo a la oferta.');
  if(counter)r.offers=r.offers.filter(o=>o!==counter);
  r.offers.push({id:++r.sequence,from:p.id,to:q.id,give,get});return;
 }
 if(['accept','decline','cancel'].includes(action)) {
  const o=r.offers.find(x=>x.id===d.id);
  assert(o&&(action==='cancel'?o.from===p.id:o.to===p.id),'Oferta no disponible.');
  if(action==='accept') {
   const sender=player(r,o.from);
   assert(r.rules.tradeOutside||sender===active(r)||p===active(r),'Solo se aceptan tratos con el jugador activo.');
   if(o.kind==='debt')assert(r.phase==='debt'&&sender===active(r)&&r.debt.id===o.debtId&&r.debt.to===p.id,'La deuda ya no está disponible.');
   exchange(r,sender,bundle(r,sender,o.give),p,bundle(r,p,o.get));
   if(o.kind==='debt')return resolveDebt(r,sender,r.debt,true);
   log(r,p.name+' aceptó un intercambio con '+sender.name+'.');
  }
  r.offers=r.offers.filter(x=>x!==o);return;
 }
 assert(r.phase!=='auction','Espera a que termine la subasta.');
 assert(p===active(r),'Espera tu turno.');
 if(action==='repayLoan') {
  const loan=p.loan,amount=d.amount;
  assert(r.rules.map==='world'&&loan&&['active','due'].includes(loan.status),'No tienes un préstamo pendiente.');
  assert(Number.isSafeInteger(amount)&&amount>0&&amount<=loan.balance&&amount<=p.cash,'Importe de pago inválido o efectivo insuficiente.');
  if(loan.status==='due')assert(r.phase==='debt'&&r.debt.loanId===loan.id,'El préstamo vencido no está disponible.');
  p.cash-=amount;loan.balance-=amount;
  log(r,p.name+' abonó '+money(amount)+' a su préstamo.');
  if(loan.status==='due'){
   r.debt.amount=loan.balance;
   if(!loan.balance)return resolveDebt(r,p,r.debt);
  }else if(!loan.balance){loan.status='paid';log(r,p.name+' pagó su préstamo.');}
  return;
 }
 if(action==='skipSpecial') {
  assert(['robbery','loan'].includes(r.phase),'Acción no disponible.');
  setPhase(r,'end');return;
 }
 if(action==='takeLoan') {
  assert(r.phase==='loan'&&[100,500,1000].includes(d.amount),'Préstamo no disponible.');
  assert(!p.loan||['paid','defaulted'].includes(p.loan.status),'Ya tienes un préstamo pendiente.');
  p.loan={id:++r.sequence,player:p.id,principal:d.amount,balance:d.amount,startedLap:p.laps,dueLap:p.laps+3,remainingLaps:3,status:'active'};
  p.cash+=d.amount;log(r,p.name+' solicitó un préstamo de '+money(d.amount)+' a tres vueltas.');setPhase(r,'end');return;
 }
 if(action==='rob') {
  assert(r.phase==='robbery'&&[200,500].includes(d.amount),'Intento de robo no disponible.');
  assert(q&&q!==p&&!q.out&&!q.departed&&q.cash>=d.amount,'Elige otro jugador activo con suficiente efectivo.');
  const die=r.random(1,7),success=die%2===0;
  r.lastRobbery={player:p.id,target:q.id,amount:d.amount,die,success};
  log(r,p.name+' intentó robar '+money(d.amount)+' a '+q.name+': dado '+die+(success?', éxito.':', fracaso.'));
  if(success){q.cash-=d.amount;p.cash+=d.amount;setPhase(r,'end');}
  else {jail(r,p);if(d.amount===500)pay(r,p,200,null,'end',false,'Multa por robo fallido');}
  return;
 }
 if(['build','sell','mortgage','redeem'].includes(action)) {
  assert(r.phase!=='debt'||['sell','mortgage'].includes(action),'Liquida la deuda primero.');
  return property(r,p,action,d.i);
 }
 if(r.phase==='roll') {
  if(action==='roll') return roll(r,p);
  if(action==='bail'&&p.jail) return pay(r,p,r.rules.jailBail,null,'free',false,'Fianza de la cárcel') || (r.phase==='free'&&(p.jail=0,setPhase(r,'roll')));
  if(action==='card'&&p.jail&&p.cards){const deck=p.cardDecks.shift();r.decks[deck].push(cardSets[deck].find(card=>card.effect==='pardon'));p.cards--;p.jail=0;log(r,p.name+' usó un salvoconducto.');return;}
 } else if(r.phase==='buy') {
  if(action==='auction') return auction(r,p.pos);
  if(action==='buy'&&p.cash>=r.board[p.pos].price){const before=completedGroups(r);p.cash-=r.board[p.pos].price;r.assets[p.pos].owner=p.id;log(r,p.name+' compró '+r.board[p.pos].name+' por '+money(r.board[p.pos].price)+'.');announceOwnership(r,before,{player:p.id,property:p.pos});setPhase(r,'end');return;}
 } else if(r.phase==='end'&&action==='reroll'&&r.extra) {
  r.extra=false;return roll(r,p);
 } else if(r.phase==='end'&&action==='end') {
  return r.extra?(r.extra=false,setPhase(r,'roll')):finishTurn(r);
 } else if(r.phase==='debt') {
  const debt=r.debt;
  if(action==='bankrupt') return bankrupt(r,p,player(r,debt.to));
  if(action==='settle'&&p.cash>=debt.amount)return resolveDebt(r,p,debt);
 }
 assert(false,'Acción no disponible o efectivo insuficiente.');
}
function financeSnapshot(r) {
 return new Map(r.players.map(p=>[p.id,{cash:p.cash,loan:p.loan?{id:p.loan.id,balance:p.loan.balance,status:p.loan.status}:null,
  assets:r.assets.map((a,i)=>a.owner===p.id?{i,level:a.level,mortgage:a.mortgage}:null).filter(Boolean)}]));
}
function recorded(r,operation,run) {
 if(r.rules.map!=='world'||!r.assets)return run();
 const before=financeSnapshot(r),result=run(),after=financeSnapshot(r);
 if(!r.transactions)r.transactions=[];
 for(const [id,current] of after){
  const previous=before.get(id);
  if(!previous)continue;
  const oldAssets=new Map(previous.assets.map(a=>[a.i,a])),newAssets=new Map(current.assets.map(a=>[a.i,a]));
  const changed=[...new Set([...oldAssets.keys(),...newAssets.keys()])].filter(i=>JSON.stringify(oldAssets.get(i))!==JSON.stringify(newAssets.get(i)));
  if(current.cash===previous.cash&&!changed.length&&JSON.stringify(current.loan)===JSON.stringify(previous.loan))continue;
  r.transactions.push({id:++r.sequence,at:Date.now(),player:id,operation,cashDelta:current.cash-previous.cash,
   properties:changed.map(i=>r.board[i].name),loanBalance:current.loan?.balance??null,loanStatus:current.loan?.status??null});
 }
 if(r.transactions.length>400)r.transactions.splice(0,r.transactions.length-400);
 return result;
}
module.exports={colors,tokens,currency,mortgageLimit,reconnectGrace,capacities,room,add,
 leave:(r,p,now)=>recorded(r,'leave',()=>leave(r,p,now)),
 act:(r,p,d)=>recorded(r,d.action,()=>act(r,p,d)),
 tick:(r,now)=>recorded(r,'tick',()=>tick(r,now)),rent};
