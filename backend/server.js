const http = require('node:http');
const {randomBytes,scrypt,timingSafeEqual} = require('node:crypto');
const {promisify} = require('node:util');
const {readFileSync,existsSync} = require('node:fs');
const {join} = require('node:path');
const game = require('./game');
const boards = require('./board');
const rooms = new Map(), accounts = new Map(), closedRooms = new Map();
const passwordAttempts = new Map(), joinAttempts = new Map(), derivePassword=promisify(scrypt);
const types = {'index.html':'text/html','style.css':'text/css','app.js':'text/javascript','dice3d.bundle.js':'text/javascript'};
types['imagenes/logo.png']='image/png';
for(const name of ['salida','carcel','vacaciones','ir-carcel'])types['imagenes/'+name+'.svg']='image/svg+xml';
for(const token of game.tokens)types['jugadores/'+token.id+'.png']='image/png';
const files = Object.fromEntries(Object.keys(types).map(name=>[name,readFileSync(join(__dirname,'..','frontend',name))]));
const musicPath=join(__dirname,'..','frontend','Dime-Por-Qué_lyricsvideo_v_1.ogg');
if(existsSync(musicPath)){types['musica-partida.ogg']='audio/ogg';files['musica-partida.ogg']=readFileSync(musicPath);}
for(const code of ['bo','co','cl','ar','pe','il','mx','py','uy','ec','ve','br','pa','cr','ni','hn','sv','gt','cu','do','ht','jm','ca','us','de','es','fr','it','pt','ru','cn']){
 const name='banderas/'+code+'.svg';
 types[name]='image/svg+xml';
 files[name]=readFileSync(join(__dirname,'..','node_modules','flag-icons','flags','4x3',code+'.svg'));
}
const key = () => randomBytes(24).toString('hex');
function update(r) {
 game.tick(r);
 if(r.phase==='finished'&&!r.scored) {
  r.scored=true;
  for(const p of r.players) {
   p.stats.games++;
   if(r.winners.includes(p.id)) p.stats.wins++;
   p.stats.karma=Math.max(0,p.stats.karma+(Date.now()-p.seen<120000?1:-1));
  }
 }
}
function revokePlayer(r,id) {
 for(const [token,playerId] of r.tokens)if(playerId===id)r.tokens.delete(token);
}
function closeIfAbandoned(r) {
 const remaining=r.players.filter(p=>!p.departed).length;
 if(remaining===0||(r.phase==='lobby'&&r.hadMultiple&&remaining===1)){
  update(r);
  rooms.delete(r.code);
  closedRooms.set(r.code,Date.now()+game.reconnectGrace);
  return true;
 }
 return false;
}
function removePlayer(r,p,now=Date.now()) {
 game.leave(r,p,now);
 revokePlayer(r,p.id);
}
function pruneRoom(r,now=Date.now()) {
 for(const p of [...r.players]){
  if(!p.departed&&now-p.seen>=game.reconnectGrace)removePlayer(r,p,now);
 }
 return closeIfAbandoned(r);
}
const timer=setInterval(()=>{
 for(const [code,r] of rooms) {
  if(!pruneRoom(r))update(r);
 }
 for(const [code,until] of closedRooms)if(Date.now()>=until)closedRooms.delete(code);
 for(const [id,entry] of passwordAttempts)if(Date.now()>=entry.until)passwordAttempts.delete(id);
 for(const [id,entry] of joinAttempts)if(Date.now()>=entry.until)joinAttempts.delete(id);
},500);
timer.unref();
function view(r,p) {
 const {decks,random,password,reconnectPause,revokedTokens,hadMultiple,...publicRoom}=r;
 return {...publicRoom, assets:r.assets?.map((asset,i)=>({...asset,currentRent:r.board[i].price&&asset.owner?game.rent(r,i,1):null})), protected:!!password, maxPlayers:game.capacities[r.rules.map], reconnectGrace:game.reconnectGrace, mapPreview:r.phase==='lobby'?boards.variant(r.rules.map,r.rules.countries).map(({name,type,country,group})=>({name,type,country,group})):undefined,
  currency:game.currency, mortgageLimit:game.mortgageLimit, tokenCatalog:game.tokens, players:r.players.map(({blocked,friends,seen,pendingDebt,...q})=>({...q,online:Date.now()-seen<12000,away:Date.now()-seen>=game.reconnectGrace,reconnectUntil:Date.now()-seen>=12000?seen+game.reconnectGrace:undefined,debtPending:!!pendingDebt})),
  chat:r.chat.filter(m=>!p.blocked.includes(m.id)&&(m.team===null||m.team===p.team)),
  offers:r.offers,
  blocked:p.blocked,friends:p.friends,me:p.id};
}
function roomSummary(r) {
 const {map,cash,clock,jailBail,auction,even,mortgage,teams,jackpot,doubleStart,tradeOutside,countries}=r.rules;
 const players=r.players.filter(p=>!p.departed);
 return {code:r.code,host:players.find(p=>p.id===r.host).name,players:players.map(({name,icon,color})=>({name,icon,color})),
  protected:!!r.password,status:r.phase==='lobby'?'waiting':r.phase==='finished'?'finished':'playing',
  maxPlayers:game.capacities[map],joinable:r.phase==='lobby'&&players.length<game.capacities[map],
  rules:{map,cash,clock,jailBail,auction,even,mortgage,teams,jackpot,doubleStart,tradeOutside,countries}};
}
function reply(res,status,data) {
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
 res.end(JSON.stringify(data));
}
async function body(req) {
 let raw='';
 for await(const chunk of req) {
  raw+=chunk;
  if(raw.length>16000) throw new Error('Solicitud demasiado grande.');
 }
 return JSON.parse(raw);
}
const server=http.createServer(async(req,res)=>{
 try {
  const url=new URL(req.url,'http://localhost');
  if(req.method==='POST'&&url.pathname.startsWith('/api/')) {
   if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return reply(res,403,{error:'Origen no permitido.'});
   if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return reply(res,415,{error:'Se requiere una solicitud JSON.'});
  }
  if(req.method==='GET'&&url.pathname==='/api/rooms') {
   if(url.searchParams.has('code')){
    const r=rooms.get(url.searchParams.get('code').trim().toUpperCase());
    if(!r||pruneRoom(r))return reply(res,404,{error:'No encontramos esa sala.'});
    return reply(res,200,roomSummary(r));
   }
   const active=[...rooms.values()].filter(r=>!pruneRoom(r)&&r.phase!=='finished');
   return reply(res,200,active.map(roomSummary));
  }
  if(req.method==='POST'&&url.pathname==='/api/join') {
   const address=req.socket.remoteAddress, previous=joinAttempts.get(address);
   const attempt=previous&&Date.now()<previous.until?previous:{count:0,until:Date.now()+60000};
   if(attempt.count>=60)return reply(res,429,{error:'Demasiados intentos. Espera un minuto.'});
   attempt.count++;joinAttempts.set(address,attempt);
   const d=await body(req);
   if(d.password!==undefined&&(typeof d.password!=='string'||d.password.length>64))throw new Error('Contraseña inválida.');
   const password=d.password||'';
   let r=rooms.get(String(d.code||'').toUpperCase().trim());
   if(d.create) {
    if(rooms.size>=500) throw new Error('Servidor lleno.');
    if(password&&password.length<4)throw new Error('La contraseña debe tener entre 4 y 64 caracteres.');
    let code;
    do {code=randomBytes(4).toString('hex').slice(0,6).toUpperCase();} while(rooms.has(code)||closedRooms.has(code));
    r=game.room(code,d.map);
    if(password){const salt=randomBytes(16);r.password={salt,hash:await derivePassword(password,salt,32)};}
   }
   if(!r) throw new Error('No encontramos esa sala.');
   if(!d.create&&r.password) {
    const attemptKey=req.socket.remoteAddress+':'+r.code, previous=passwordAttempts.get(attemptKey);
    if(previous&&Date.now()<previous.until&&previous.count>=8)return reply(res,429,{error:'Demasiados intentos. Espera un minuto.'});
    const attempt=previous&&Date.now()<previous.until?previous:{count:0,until:Date.now()+60000};
    attempt.count++;passwordAttempts.set(attemptKey,attempt);
    const candidate=await derivePassword(password,r.password.salt,32);
    if(!timingSafeEqual(candidate,r.password.hash)) {
     return reply(res,403,{error:'Contraseña de sala incorrecta.'});
    }
    passwordAttempts.delete(attemptKey);
   }
   if(!d.create&&(rooms.get(r.code)!==r||pruneRoom(r)))throw new Error('La sala ya no está disponible.');
   const identity=accounts.has(d.identity)?d.identity:key();
   const stats=accounts.get(identity)||{games:0,wins:0,karma:0};
   const token=key(), id=key().slice(0,16);
   const p=game.add(r,id,d,stats);
   if(!r.tokens) r.tokens=new Map();
   r.tokens.set(token,id); accounts.set(identity,stats);
   p.seen=r.seen=Date.now();if(r.players.length>1)r.hadMultiple=true;rooms.set(r.code,r);
   return reply(res,200,{token,identity,code:r.code});
  }
  if(url.pathname==='/api/room'&&['GET','POST'].includes(req.method)) {
   const d=req.method==='POST'?await body(req):null;
   const code=url.searchParams.get('code');
   let r=rooms.get(code);
   if(r&&pruneRoom(r))r=null;
   const id=r?.tokens.get(req.headers.authorization);
   if(!id) return reply(res,401,{error:closedRooms.has(code)?'La sala se cerró porque no quedan suficientes jugadores.':r?.revokedTokens?.has(req.headers.authorization)?'El anfitrión te expulsó de la sala. Puedes volver a unirte.':'Sesión de sala caducada.'});
   const p=r.players.find(q=>q.id===id);
   p.seen=r.seen=Date.now(); update(r);
   if(d) {
    if(d.action==='leave'){
     removePlayer(r,p);
     if(!closeIfAbandoned(r))update(r);
     return reply(res,200,{left:true});
    }
    game.act(r,p,d);
    if(d.action==='kick'){
     if(!r.revokedTokens)r.revokedTokens=new Set();
     for(const [token,playerId] of r.tokens)if(playerId===d.target){r.tokens.delete(token);r.revokedTokens.add(token);}
     while(r.revokedTokens.size>100)r.revokedTokens.delete(r.revokedTokens.values().next().value);
     if(closeIfAbandoned(r))return reply(res,401,{error:'La sala se cerró porque no quedan suficientes jugadores.'});
    }
    update(r);
   }
   const {tokens,seen,...state}=view(r,p);
   return reply(res,200,state);
  }
  const normal=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(req.method==='GET'&&Object.hasOwn(files,normal)) {
   res.writeHead(200,{'Content-Type':types[normal]+(/^(image|audio)\//.test(types[normal])?'':'; charset=utf-8'),'X-Content-Type-Options':'nosniff'});
   return res.end(files[normal]);
  }
  reply(res,404,{error:'Página no encontrada.'});
 } catch(e) {reply(res,400,{error:e.message});}
});
if(require.main===module) {
 const port=Number(process.env.PORT||3000);
 server.listen(port,'0.0.0.0',()=>console.log('Campo Grobal · http://localhost:'+port));
}
module.exports=server;
