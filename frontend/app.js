'use strict';
const $=id=>document.getElementById(id);
const labels={tradeOutside:'Intercambios fuera del turno',auction:'Subastas',even:'Construcción uniforme',mortgage:'Hipotecas',teams:'Modo equipos',jackpot:'Añadir impuestos y multas de Suerte al bote',doubleStart:'Cobro doble al caer exactamente en Salida'};
const countryColors={Bolivia:'#b4e9c2',Colombia:'#ffe39a',Chile:'#ffbdb4',Argentina:'#b4dfff',Perú:'#dcc4ff',México:'#ffc4dc',
 Paraguay:'#e5b3e8',Uruguay:'#a7e7e5',Ecuador:'#ffe18a',Venezuela:'#f4bca1',Brasil:'#96d8a0',
 Panamá:'#a9caf4','Costa Rica':'#f3c3a9',Nicaragua:'#b8d7f0',Honduras:'#a3e4db','El Salvador':'#a9c7ec',
 Guatemala:'#c6e7f0',Cuba:'#f3b4be','República Dominicana':'#d0b6ef',Haití:'#b8b8ec',Jamaica:'#cde699',
 Canadá:'#f4c2b9','Estados Unidos':'#b8c5ed',Alemania:'#f2d594',España:'#ffc6a4',Francia:'#d5b9ef',Italia:'#b7e5b3',Portugal:'#e1bc9e'};
const classicCountryColors={Bolivia:'#cbb5a0',Perú:'#75d7ec',Chile:'#de81e3',Colombia:'#ffad73',
 Ecuador:'#f1df69',México:'#f18289',Brasil:'#85d88e',Argentina:'#8baef6'};
const globalCountryColors={...classicCountryColors,Venezuela:classicCountryColors.Bolivia,Israel:classicCountryColors.Perú,Uruguay:'#909040',Paraguay:'#609070'};
const worldCountryColors={Bolivia:'#86cba0',Venezuela:'#86cba0',Perú:'#bca5e3',Israel:'#bca5e3',Colombia:'#d8ba36',Chile:'#dd8b7b',Argentina:'#87bfe4',México:'#906445',Brasil:'#23764b',España:'#dc853b',Alemania:'#808795',Rusia:'#6860ad',China:'#c84348','Estados Unidos':'#304c85'};
const countryFlags={Bolivia:'bo',Colombia:'co',Chile:'cl',Argentina:'ar',Perú:'pe',México:'mx',
 Paraguay:'py',Uruguay:'uy',Ecuador:'ec',Venezuela:'ve',Brasil:'br',Panamá:'pa','Costa Rica':'cr',
 Nicaragua:'ni',Honduras:'hn','El Salvador':'sv',Guatemala:'gt',Cuba:'cu','República Dominicana':'do',
 Haití:'ht', Jamaica:'jm',Canadá:'ca','Estados Unidos':'us',Alemania:'de',España:'es',Francia:'fr',Italia:'it',Portugal:'pt',Rusia:'ru',China:'cn',Israel:'il'};
const countryColor=tile=>tile.type==='city'&&state.rules.map==='classic'?classicCountryColors[tile.country]:
 tile.type==='city'&&state.rules.map==='global'?globalCountryColors[tile.country]:tile.type==='city'&&state.rules.map==='world'?worldCountryColors[tile.country]:countryColors[tile.country];
const groupColor=tile=>tile.type==='city'?countryColor(tile):'#bfc1d4';
function groupTile(id){return (state.board||state.mapPreview).find(tile=>tile.group===id);}
const maps=[['classic','Clásico · 40 casillas · 6 jugadores'],['global','Continental · 48 casillas · 8 jugadores'],['world','Potencias Mundiales · 64 casillas · 12 jugadores']];
const symbols={start:'↗',jail:'▤',rest:'✦',arrest:'⚑',news:'?',fund:'▣',tax:'¤',hub:'✈',service:'ϟ',robbery:'🎭💰',loan:'🏦'};
const tileSymbol=tile=>tile.type==='service'&&state.rules.map==='world'?({'Empresa de electricidad':'⚡','Empresa de agua':'💧','Empresa de gas':'🔥','Empresa de telecomunicaciones':'📡'}[tile.name]||symbols.service):symbols[tile.type];
const cornerImages={start:'salida',jail:'carcel',rest:'vacaciones',arrest:'ir-carcel'};
const photoArticles={
 'Tiwanaku':'Tiahuanaco', 'San Agustín':'Parque Arqueológico de San Agustín', 'Putre':'Putre',
 'Humahuaca':'File:Quebrada de Humahuaca 01.jpg', 'Cusco':'Cuzco', 'Santa Fe de Antioquia':'Santa Fe de Antioquia',
 'Córdoba':'Córdoba (Argentina)', 'Potosí':'Potosí', 'Santa Marta':'Santa Marta (Colombia)',
 'Cartagena':'Cartagena de Indias', 'Valparaíso':'Valparaíso', 'La Paz':'La Paz (Bolivia)',
 'Mendoza':'Mendoza (Argentina)', 'Tunja':'Tunja', 'Tucumán':'San Miguel de Tucumán',
 'Maipú':'Maipú (Chile)', 'Sucre':'Sucre (Bolivia)', 'Rosario':'Rosario (Argentina)',
 'Antofagasta':'Antofagasta', 'Medellín':'Medellín', 'Bogotá':'Bogotá',
 'Buenos Aires':'Buenos Aires',
 'Arequipa':'Arequipa', 'Lima':'Lima', 'Quito':'Quito', 'Cuenca':'Cuenca (Ecuador)', 'Guayaquil':'Guayaquil',
 'Oaxaca':'Oaxaca de Juárez', 'Guanajuato':'Guanajuato', 'Ciudad de México':'Ciudad de México',
 'Salvador de Bahía':'Salvador (Bahía)', 'Salvador':'Salvador (Bahía)', 'Río de Janeiro':'Río de Janeiro', 'Brasilia':'Brasilia',
 'Montevideo':'Montevideo', 'Colonia del Sacramento':'Colonia del Sacramento', 'Punta del Este':'Punta del Este',
 'Asunción':'Asunción', 'Encarnación':'Encarnación (Paraguay)', 'Recife':'Recife',
 'El Alto':'Aeropuerto Internacional El Alto', 'El Dorado':'Aeropuerto Internacional El Dorado',
 'Santiago':'File:SCL airport banner.jpg', 'Ezeiza':'Aeropuerto Internacional Ministro Pistarini',
 'Bolivia':'La Paz (Bolivia)', 'Paraguay':'Asunción', 'Uruguay':'Montevideo', 'Ecuador':'Quito',
 'Perú':'Lima', 'Colombia':'Bogotá', 'Venezuela':'Caracas', 'Chile':'Santiago de Chile',
 'Argentina':'Buenos Aires', 'Brasil':'Río de Janeiro', 'Panamá':'Ciudad de Panamá',
 'Costa Rica':'San José (Costa Rica)', 'Nicaragua':'Managua', 'Honduras':'Tegucigalpa',
 'El Salvador':'San Salvador', 'Guatemala':'Ciudad de Guatemala', 'México':'Ciudad de México',
 'Cuba':'La Habana', 'República Dominicana':'Santo Domingo', 'Haití':'Puerto Príncipe',
 'Jamaica':'Kingston (Jamaica)', 'Canadá':'Ottawa', 'Estados Unidos':'Washington D. C.',
 'Alemania':'Berlín', 'España':'Madrid', 'Francia':'París', 'Italia':'Roma', 'Portugal':'Lisboa',
 'Mérida':'Mérida (México)', 'Madrid':'Madrid', 'Barcelona':'Barcelona', 'Sevilla':'Sevilla',
 'Berlín':'Berlín', 'Múnich':'Múnich', 'Hamburgo':'Hamburgo', 'Colonia':'Colonia (Alemania)',
 'Moscú':'Moscú', 'San Petersburgo':'San Petersburgo', 'Kazán':'Kazán',
 'Pekín':'Pekín', 'Shanghái':'Shanghái', 'Cantón':'Cantón (China)', 'Chengdu':'Chengdu',
 'Nueva York':'Nueva York', 'Chicago':'Chicago', 'Los Ángeles':'Los Ángeles',
 'Barajas':'File:Barajas September 2016-5.jpg', 'Pekín Capital':'Aeropuerto Internacional de Pekín-Capital',
 'Rusia':'Moscú', 'China':'Pekín',
 'Coro':'Coro (Venezuela)', 'Caracas':'Caracas', 'Mérida de Venezuela':'Mérida (Venezuela)', 'Maiquetía':'Aeropuerto Internacional de Maiquetía Simón Bolívar',
 'Jerusalén':'Jerusalén', 'Haifa':'Haifa', 'Tel Aviv':'Tel Aviv', 'Israel':'Jerusalén',
 'Empresa de electricidad':'File:Transmission towers at sunset in East Texas.jpg',
 'Empresa de agua':'File:The coagulation and filtration processes at a drinking water treatment plant. (14868618507).jpg',
 'Empresa de gas':'File:Gasoducto junto a la B-145, Chile, 2016-02-09, DD 32.JPG',
 'Empresa de telecomunicaciones':'File:Telecommunications towers of Bukit Nyabau, Bintulu.jpg'
};
const photoCache=new Map();
let state, session, feed='history', busy=false, polling=false, sound=true, audio, toastTimer, lastPlayerName='', serverClockOffset=0;
const serverNow=()=>Date.now()+serverClockOffset;
const music=new Audio('/musica-partida.wav');
music.loop=true;music.volume=.035;music.preload='none';
let musicPending=false,musicBlocked=false,musicAwaitingGesture=false;
let diceRenderer, diceRendererReady, dice3dFailed=false, diceRequestId=0;
let balanceRoom='';
const lastBalances=new Map(), balanceChanges=new Map(), balanceDuration=1800;
const urlCode=new URLSearchParams(location.search).get('sala');
try {session=JSON.parse(sessionStorage.getItem('avenida')||'null');} catch {}
if(urlCode&&urlCode!==session?.code) session=null;
$('joinForm').elements.code.value=urlCode||'';
function el(tag,content,cls) {
 const node=document.createElement(tag);
 if(content!==undefined)node.textContent=content;
 if(cls)node.className=cls;
 return node;
}
function button(text,fn,cls) {const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;}
function tokenImage(icon,alt){const image=el('img');image.src='/jugadores/'+icon+'.png';image.alt=alt;return image;}
function flagImage(country,cls,alt){const image=el('img',undefined,cls);image.src='/banderas/'+countryFlags[country]+'.svg';image.alt=alt;return image;}
function tileIdentityIcon(tile,flagClass,iconClass,flagAlt=''){
 if(tile.country&&tile.type!=='hub')return flagImage(tile.country,flagClass,flagAlt);
 const icon=el('span',tileSymbol(tile)||'',iconClass);icon.setAttribute('aria-hidden','true');return icon;
}
function propertyIdentity(tile){
 const identity=el('span',undefined,'property-identity');
 identity.append(tileIdentityIcon(tile,'property-flag','property-icon','Bandera de '+tile.country));
 const text=el('span',undefined,'property-identity-text');
 text.append(el('strong',tile.name),el('small',tile.country||'Empresa de servicios'));
 identity.append(text);return identity;
}
const cityBaseRent=tile=>tile.baseRent||Math.max(4,Math.floor(tile.price/12));
function badge(p) {const b=el('span',undefined,'token');b.style.setProperty('--token',p.color);b.title=p.name;b.append(tokenImage(p.icon,'Ficha de '+p.name));return b;}
function alertText(text) {
 const surface=!$('auctionPanel').hidden?$('auctionPanel'):$('dialog').open?$('dialog'):document.body;
 surface.append($('toast'));
 $('toast').hidden=false;$('toast').textContent=text;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('toast').hidden=true,4200);
}
async function request(path,sessionToken,data) {
 const started=Date.now();
 const res=await fetch(path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(sessionToken?{Authorization:sessionToken}:{})},body:data?JSON.stringify(data):undefined});
 const json=await res.json();
 if(!res.ok){const err=new Error(json.error);err.status=res.status;throw err;}
 if(Number.isFinite(json.serverTime)){serverClockOffset=json.serverTime-(started+Date.now())/2;delete json.serverTime;}
 return json;
}
function resetSession() {
 if($('dialog').open)$('dialog').close();
 session=null;state=null;sessionStorage.removeItem('avenida');$('connectionStatus').hidden=true;history.replaceState(null,'','/');render();
 void refreshRoomList();
}
$('joinForm').onkeydown=e=>{
 if(e.key==='Enter'&&e.target.tagName==='INPUT'){
  e.preventDefault();e.currentTarget.requestSubmit(e.currentTarget.querySelector('button[value="join"]'));
 }
};
$('joinForm').onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const form=e.currentTarget;
 if(e.submitter?.value==='create'){createRoomDialog();return;}
 const code=form.elements.code.value.trim().toUpperCase();
 if(!code){form.elements.code.focus();alertText('Escribe el código de la sala.');return;}
 await openRoomDetails(code);
};
async function joinRoom(data,submit) {
 if(busy)return;
 busy=true;submit.disabled=true;
 try {
  session=await request('/api/join',null,{...data,identity:localStorage.getItem('avenidaIdentity')});
  localStorage.setItem('avenidaIdentity',session.identity);sessionStorage.setItem('avenida',JSON.stringify(session));
  lastPlayerName=data.name;
  $('dialog').close();
  history.replaceState(null,'','?sala='+session.code);
 } catch(err){alertText(err.message);} finally {busy=false;submit.disabled=false;}
 if(session)void poll();
}
function createRoomDialog(){
 const form=el('form',undefined,'stack'), name=el('input'), password=el('input');
 const map=select(maps,'classic');
 name.name='name';name.required=true;name.maxLength=24;name.autocomplete='nickname';name.placeholder='Escribe tu nombre';name.value=lastPlayerName;
 password.type='password';password.minLength=4;password.maxLength=64;password.autocomplete='new-password';
 password.placeholder='Opcional · 4 a 64 caracteres';
 const submit=el('button','Crear sala','primary');submit.type='submit';
 form.append(el('p','Elige el mapa y, si quieres, protege la sala con una contraseña.'),field('Tu nombre',name),field('Mapa',map),field('Contraseña opcional',password),submit);
 form.onsubmit=e=>{e.preventDefault();void joinRoom({create:true,map:map.value,name:name.value,password:password.value},submit);};
 open('Crear partida',form);name.focus();
}
const roomStatus={waiting:'En espera',playing:'En partida',finished:'Terminada'};
let listingRooms=false, roomListSignature='', roomDetailsRequest=0, roomPage=0, availableRooms=[];
function renderRoomList(){
 const pageSize=innerWidth<=760||innerHeight<=600?1:3;
 const pageCount=Math.max(1,Math.ceil(availableRooms.length/pageSize));
 roomPage=Math.min(roomPage,pageCount-1);
 const list=$('roomList'),pager=$('roomPagination');
 pager.hidden=pageCount===1;
 $('previousRooms').disabled=roomPage===0;$('nextRooms').disabled=roomPage===pageCount-1;
 $('roomPage').textContent=(roomPage+1)+' / '+pageCount;
 if(!availableRooms.length){list.replaceChildren(el('p','No hay salas activas. Crea una para empezar.','muted'));return;}
 list.replaceChildren(...availableRooms.slice(roomPage*pageSize,(roomPage+1)*pageSize).map(room=>{
  const card=button('',()=>openRoomDetails(room.code),'room-card');
  const info=el('span',undefined,'room-card-info');
  info.append(el('strong','Sala de '+room.host),el('small',room.code+' · '+roomStatus[room.status]+(room.protected?' · Con contraseña':'')));
  const players=el('span',undefined,'room-card-players'), tokens=el('span',undefined,'room-card-tokens');
  for(const p of room.players)tokens.append(badge(p));
  players.append(tokens,el('strong',room.players.length+' / '+room.maxPlayers));
  card.append(info,players);return card;
 }));
}
$('previousRooms').onclick=()=>{roomPage--;renderRoomList();};
$('nextRooms').onclick=()=>{roomPage++;renderRoomList();};
window.addEventListener('resize',()=>{if(roomListSignature)renderRoomList();});
async function refreshRoomList(){
 if(session||listingRooms)return;
 listingRooms=true;
 try {
  const rooms=await request('/api/rooms');
  if(session)return;
  const signature=JSON.stringify(rooms);
  if(signature===roomListSignature)return;
  roomListSignature=signature;
  availableRooms=rooms;renderRoomList();
 } catch(err){
  if(!session){roomListSignature='';$('roomPagination').hidden=true;$('roomList').replaceChildren(el('p','No se pudieron cargar las salas: '+err.message,'room-list-error'));}
 } finally {listingRooms=false;}
}
$('refreshRooms').onclick=()=>void refreshRoomList();
async function openRoomDetails(code){
 if(busy)return;
 const requestId=++roomDetailsRequest;
 let room;
 try {room=await request('/api/rooms?code='+encodeURIComponent(code));}
 catch(err){if(requestId===roomDetailsRequest){alertText(err.message);void refreshRoomList();}return;}
 if(session||requestId!==roomDetailsRequest)return;
 const content=el('div',undefined,'stack'), info=el('div',undefined,'room-details');
 const map=maps.find(([id])=>id===room.rules.map);
 const facts=[['Anfitrión',room.host],['Estado',roomStatus[room.status]],['Jugadores',room.players.length+' / '+room.maxPlayers],
  ['Mapa',map?map[1]:room.rules.map],['Dinero inicial','$'+room.rules.cash.toLocaleString('es')],
  ['Tiempo por turno',room.rules.clock+' s'],['Fianza','$'+room.rules.jailBail.toLocaleString('es')],
  ['Acceso',room.protected?'Con contraseña':'Sin contraseña']];
 for(const [name,value] of facts){const row=el('div',undefined,'lobby-setting');row.append(el('span',name),el('strong',value));info.append(row);}
 const options=el('div',undefined,'lobby-options');
 for(const [key,label] of Object.entries(labels))options.append(el('span',(room.rules[key]?'✓ ':'✕ ')+label,room.rules[key]?'enabled':'disabled'));
 const players=el('div',undefined,'room-detail-players');
 for(const p of room.players)players.append(badge(p));
 content.append(info,el('strong','Fichas en uso'),players,options);
 if(room.joinable){
  const form=el('form',undefined,'stack'), name=el('input');
  name.name='name';name.required=true;name.maxLength=24;name.autocomplete='nickname';name.value=lastPlayerName;
  form.append(field('Tu nombre',name));
  let password;
  if(room.protected){password=el('input');password.type='password';password.required=true;password.maxLength=64;password.autocomplete='current-password';form.append(field('Contraseña de la sala',password));}
  const submit=el('button','Entrar a la sala','primary');submit.type='submit';form.append(submit);
  form.onsubmit=e=>{e.preventDefault();void joinRoom({code:room.code,name:name.value,...(password?{password:password.value}:{})},submit);};
  content.append(form);
 }else content.append(el('p',room.status==='waiting'?'La sala está llena.':'La partida ya comenzó.','muted'));
 open('Sala · '+room.code,content);
}
async function poll() {
 if(!session||busy||polling)return;
 polling=true;
 const current=session, old=state;
 try {
  const result=await request('/api/room?code='+current.code,current.token);
  if(current!==session||busy||state!==old)return;
  $('connectionStatus').hidden=true;state=result;render();
 } catch(err){
  if(current===session&&err.status===401){resetSession();alertText(err.message);}
  else if(current===session){$('connectionStatus').textContent='Sin conexión con la sala. Intentando reconectar…';$('connectionStatus').hidden=false;}
 }
 finally {polling=false;}
}
async function action(actionName,data={}) {
 if(!session||busy)return false;
 busy=true;
 try {
  state=await request('/api/room?code='+session.code,session.token,{...data,action:actionName});
  if(['roll','buy','bid'].includes(actionName))playEffect(actionName);
  render();return true;
 } catch(e){if(e.status===401)resetSession();alertText(e.message);return false;} finally{busy=false;}
}
const me=()=>person(state.me);
const person=id=>state.players.find(p=>p.id===id);
const money=(n,compact=false)=>compact?state.currency.symbol+n.toLocaleString('es'):n.toLocaleString('es')+' '+state.currency.name;
function open(title,...children) {
 delete $('dialog').dataset.specialKey;
 $('dialog').classList.remove('property-dialog');
 $('dialogTitle').textContent=title;$('dialogBody').replaceChildren(...children);if(!$('dialog').open)$('dialog').showModal();
 placeAuctionPanel();
}
$('closeDialog').onclick=()=>$('dialog').close();
$('dialog').addEventListener('close',()=>{placeAuctionPanel();syncSpecialDialog();});
$('exit').onclick=async()=>{
 if(busy||!session)return;
 busy=true;
 try {
  await request('/api/room?code='+session.code,session.token,{action:'leave'});
  resetSession();
 } catch(err){
  if(err.status===401)resetSession();
  alertText(err.message);
 } finally {busy=false;}
};
$('share').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);alertText('Enlace copiado · '+state.code);}
 catch{const input=el('input');input.value=location.href;input.readOnly=true;open('Comparte el enlace',input);input.select();}
};
function syncMusic(){
 if(!sound||!state?.board||state.phase==='finished'){
  music.pause();return;
 }
 if(musicPending||musicBlocked||!music.paused)return;
 musicPending=true;
 music.play().catch(err=>{
  if(!sound||!state?.board||state.phase==='finished')return;
  musicBlocked=true;musicAwaitingGesture=err.name==='NotAllowedError';
  alertText(musicAwaitingGesture?'Toca el tablero para activar la música.':'No se pudo reproducir la música de la partida.');
 }).finally(()=>{musicPending=false;if(!sound||!state?.board||state.phase==='finished')music.pause();});
}
function playEffect(kind){
 if(!sound||!window.AudioContext)return;
 audio ||= new AudioContext();
 if(audio.state==='suspended')audio.resume().catch(()=>alertText('No se pudieron activar los efectos de sonido.'));
 const notes=kind==='victory'?[523,659,784,1047,784,1047,1319]:kind==='buy'?[523,784]:kind==='bid'?[660]:[260,340,420];
 const start=audio.currentTime,step=kind==='victory' ? .14 : .09,duration=kind==='victory' ? .3 : .18;
 notes.forEach((frequency,i)=>{
  const tone=audio.createOscillator(),volume=audio.createGain(),at=start+i*step;
  tone.type=kind==='roll'||kind==='victory'?'triangle':'sine';tone.frequency.value=frequency;
  volume.gain.setValueAtTime(.0001,at);volume.gain.exponentialRampToValueAtTime(.035,at+.02);
  volume.gain.exponentialRampToValueAtTime(.0001,at+duration);
  tone.connect(volume).connect(audio.destination);tone.start(at);tone.stop(at+duration+.01);
 });
}
$('sound').onclick=()=>{
 sound=!sound;musicBlocked=false;musicAwaitingGesture=false;
 $('sound').textContent=sound?'🔊':'🔇';
 $('sound').setAttribute('aria-pressed',String(sound));
 $('sound').setAttribute('aria-label',sound?'Silenciar música y efectos':'Activar música y efectos');
 $('sound').title=sound?'Silenciar música y efectos':'Activar música y efectos';
 syncMusic();
};
document.addEventListener('pointerdown',()=>{
 if(musicBlocked&&musicAwaitingGesture&&sound&&state?.board&&state.phase!=='finished'){musicBlocked=false;musicAwaitingGesture=false;syncMusic();}
});
function select(values,current) {
 const s=el('select');
 for(const [value,label] of values){const o=el('option',label);o.value=value;o.selected=String(current)===String(value);s.append(o);}
 return s;
}
function field(title,input){const l=el('label',title);l.append(input);return l;}
$('ruleButton').onclick=()=>{
 const edit=state.phase==='lobby'&&state.host===state.me;
 const form=el('form',undefined,'stack');
 const map=select(maps,state.rules.map);
 const clock=select([[30,'30 segundos'],[60,'60 segundos'],[90,'90 segundos']],state.rules.clock);
 const cash=el('input');cash.type='number';cash.min=100;cash.max=10000;cash.step=1;cash.value=state.rules.cash;
 const bail=el('input');bail.type='number';bail.min=0;bail.max=1000;bail.step=1;bail.required=true;bail.value=state.rules.jailBail;
 map.disabled=clock.disabled=cash.disabled=bail.disabled=!edit;
 form.append(edit?field('Tablero',map):el('p','Tablero · '+maps.find(([id])=>id===state.rules.map)[1]),field('Tiempo base',clock),field('Efectivo inicial ($)',cash),field('Fianza de la cárcel ($)',bail));
 const countries=el('fieldset'), countryLegend=el('legend','Países alternativos');
 const bolivia=select([['false','Bolivia'],['true','Venezuela']],state.rules.countries.Bolivia);
 const peru=select([['false','Perú'],['true','Israel']],state.rules.countries.Perú);
 bolivia.disabled=peru.disabled=!edit;
 countries.append(countryLegend,field('Grupo de Bolivia',bolivia),field('Grupo de Perú',peru));form.append(countries);
 const toggles={};
 for(const [key,label] of Object.entries(labels)){
  const c=el('input');c.type='checkbox';c.checked=state.rules[key];c.disabled=!edit;toggles[key]=c;form.append(field(label,c));
 }
 const requiredWorldRules=()=>{for(const key of ['even','mortgage','auction']){toggles[key].disabled=!edit||map.value==='world';if(map.value==='world')toggles[key].checked=true;}};
 map.onchange=()=>{cash.value=map.value==='world'?3500:1500;bail.value=map.value==='world'?100:50;countries.hidden=map.value==='classic';requiredWorldRules();};
 countries.hidden=map.value==='classic';
 requiredWorldRules();
 if(edit)form.append(button('Guardar reglas',async()=>{
  if(!cash.reportValidity()||!bail.reportValidity())return;
  const data={map:map.value,clock:Number(clock.value),cash:Number(cash.value),jailBail:Number(bail.value),countries:{Bolivia:bolivia.value==='true',Perú:peru.value==='true'}};
  for(const [key,c] of Object.entries(toggles))data[key]=c.checked;
  if(await action('rules',data))$('dialog').close();
 },'primary'));
 open('Reglas de la sala',form);
};
$('sideRules').onclick=$('ruleButton').onclick;
function editProfile() {
 const p=me(), form=el('form',undefined,'stack'), name=el('input');name.name='name';name.value=p.name;name.required=true;name.maxLength=24;
 const catalog=el('div',undefined,'token-catalog');
 for(const token of state.tokenCatalog){
  const taken=state.players.find(q=>q.id!==p.id&&q.icon===token.id);
  const choice=el('label',undefined,'token-choice'), input=el('input');
  input.type='radio';input.name='icon';input.value=token.id;input.checked=p.icon===token.id;input.disabled=!!taken;
  const card=el('span',undefined,'token-card');
  card.append(tokenImage(token.id,''),el('strong',token.name));
  if(taken)card.append(el('small','Ocupada por '+taken.name));
  choice.append(input,card);catalog.append(choice);
 }
 const team=select([[0,'Equipo Alba'],[1,'Equipo Noche']],p.team);team.name='team';
 const save=el('button','Guardar ficha','primary');form.append(field('Nombre',name),el('p','Elige una ficha disponible','eyebrow'),catalog);
 if(state.rules.teams)form.append(field('Equipo',team));
 form.append(save);form.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form));d.team=Number(d.team??p.team);if(await action('profile',d))$('dialog').close();};
 open('Catálogo de fichas',form);
}
let previewRoom='',previewSelection=0;
function renderLobby(){
 $('roomCode').textContent='Código de sala · '+state.code;
 $('lobbyMap').textContent=maps.find(([id])=>id===state.rules.map)[1];
 $('lobbyMapCount').textContent=state.mapPreview.length+' casillas';
 $('lobbyCount').textContent=state.players.length+' / '+state.maxPlayers;
 const preview=$('lobbyBoard'), side=state.mapPreview.length/4;
 preview.style.setProperty('--preview-side',side-1);
 if(previewRoom!==state.code){previewRoom=state.code;previewSelection=0;}
 if(previewSelection>=state.mapPreview.length)previewSelection=0;
 const center=el('div',undefined,'lobby-board-center');center.style.gridArea='2 / 2 / '+(side+1)+' / '+(side+1);
 center.setAttribute('aria-live','polite');
 const showPreview=i=>{
  previewSelection=i;
  const tile=state.mapPreview[i];
  center.replaceChildren(el('strong',tile.name),el('span',tile.country||'Casilla especial'));
  if(tile.country||tile.type==='hub')center.prepend(tileIdentityIcon(tile,'lobby-center-flag','lobby-center-symbol','Bandera de '+tile.country));
 };
 showPreview(previewSelection);
 preview.replaceChildren(center,...state.mapPreview.map((tile,i)=>{
  const cell=button('',()=>showPreview(i),'lobby-tile lobby-tile-'+tile.type);
  const [row,column]=position(i,side);cell.style.gridArea=row+' / '+column;
  if(tile.type==='city'&&countryColor(tile))cell.style.setProperty('--preview-color',countryColor(tile));
  if(tile.group!==undefined)cell.style.setProperty('--preview-band',groupColor(tile));
  cell.append(tileIdentityIcon(tile,'lobby-flag','lobby-symbol'));
  cell.title=[tile.name,tile.country].filter(Boolean).join(' · ');cell.setAttribute('aria-label',cell.title);
  return cell;
 }));
 $('lobbyPlayers').replaceChildren(...state.players.map(p=>{
  const row=el('div',undefined,'person'), details=el('div',undefined,'lobby-player-info');
  details.append(el('strong',p.name),el('small',(p.id===state.host?'Anfitrión · ':'')+(p.online?'Conectado':p.away?'Turnos omitidos':'Reconectando')+(state.rules.teams?(p.team?' · Noche':' · Alba'):'')));
  row.append(badge(p),details);
  if(state.me===state.host&&p.id!==state.me){
   const kick=button('Expulsar',()=>open('Expulsar jugador',
    el('p',state.players.length===2?'¿Expulsar a '+p.name+'? La sala se cerrará porque solo quedaría una persona.':'¿Expulsar a '+p.name+' de la sala de espera? Podrá volver a entrar con el código.'),
    button('Confirmar expulsión',async()=>{if(await action('kick',{target:p.id}))$('dialog').close();},'danger')),'lobby-kick');
   kick.setAttribute('aria-label','Expulsar a '+p.name);row.append(kick);
  }
  return row;
 }));
 const settings=$('lobbySettings');
 const summary=[['Dinero inicial',money(state.rules.cash,true)],['Tiempo por turno',state.rules.clock+' s'],['Fianza',money(state.rules.jailBail,true)],['Acceso',state.protected?'Con contraseña':'Código de sala'],['Reconexión','3 minutos']];
 if(state.rules.map!=='classic')summary.push(['Países',`${state.rules.countries.Bolivia?'Venezuela':'Bolivia'} · ${state.rules.countries.Perú?'Israel':'Perú'}`]);
 settings.replaceChildren(...summary.map(([name,value])=>{const row=el('div',undefined,'lobby-setting');row.append(el('span',name),el('strong',value));return row;}));
 const options=el('div',undefined,'lobby-options');
 for(const [key,label] of Object.entries(labels))options.append(el('span',(state.rules[key]?'✓ ':'✕ ')+label,state.rules[key]?'enabled':'disabled'));
 settings.append(options);
 const btns=[button('Elegir ficha y equipo',editProfile)];
 if(state.me===state.host){const start=button('Iniciar partida',()=>action('start'),'primary');start.disabled=state.players.length<2;btns.push(button('Configurar partida',()=>$('ruleButton').click()),start);}
 else btns.push(el('p','Esperando al anfitrión…','muted'));
 $('lobbyActions').replaceChildren(...btns);
 if($('dialog').open&&$('dialogTitle').textContent==='Catálogo de fichas'){
  const inputs=$('dialogBody').querySelectorAll('.token-choice input');
  for(const input of inputs){
   const taken=state.players.find(q=>q.id!==state.me&&q.icon===input.value);
   input.disabled=!!taken;
   const card=input.nextElementSibling;
   let status=card.querySelector('small');
   if(taken){
    if(!status){status=el('small');card.append(status);}
    status.textContent='Ocupada por '+taken.name;
    if(input.checked){input.checked=false;const own=Array.from(inputs).find(option=>option.value===me().icon);if(own)own.checked=true;}
   }else if(status)status.remove();
  }
 }
}
let boardCode, previousPositions=new Map();
let boardZoom=1;
function setBoardZoom(value){
 boardZoom=Math.max(1,Math.min(2,value));
 $('board').style.setProperty('--board-zoom',boardZoom);
 $('board').classList.toggle('zoomed',boardZoom>1);
 $('zoomLevel').textContent=Math.round(boardZoom*100)+'%';
 $('zoomOut').disabled=boardZoom===1;$('zoomIn').disabled=boardZoom===2;
}
$('zoomOut').onclick=()=>setBoardZoom(boardZoom-.5);
$('zoomIn').onclick=()=>setBoardZoom(boardZoom+.5);
$('zoomFit').onclick=()=>{setBoardZoom(1);$('boardViewport').scrollTo(0,0);};
const movingPieces=new Map();
const compactScreen=matchMedia('(max-width:760px), (max-height:600px) and (orientation:landscape)');
let mobileChatOpened=false;
for(const control of $('mobileGameNav').children)control.onclick=()=>{
 const panel=control.dataset.panel;
 $('match').dataset.mobilePanel=panel;
 for(const item of $('mobileGameNav').children)item.setAttribute('aria-pressed',String(item===control));
 if(panel==='chat'&&!mobileChatOpened){
  mobileChatOpened=true;
  if(feed==='history'){feed='global';renderFeed(true);}
 }
};
function layoutBoard(){
 const board=$('board'), center=$('center');
 if(compactScreen.matches){center.style.gridArea='';$('boardViewport').before(center);}
 else {
  board.prepend(center);
  if(state?.board){const n=state.board.length/4;center.style.gridArea='2 / 2 / '+(n+1)+' / '+(n+1);}
 }
}
compactScreen.addEventListener('change',layoutBoard);
layoutBoard();
function position(i,side){
 if(i<=side)return [1,i+1];
 if(i<=side*2)return [i-side+1,side+1];
 if(i<=side*3)return [side+1,side*3+1-i];
 return [side*4+1-i,1];
}
function syncPieces(pieces,occupants,existing){
 pieces.style.setProperty('--columns',Math.min(occupants.length||1,4));
 occupants.forEach((p,index)=>{
  const piece=existing.get(p.id)||badge(p);
  piece.dataset.player=p.id;piece.classList.toggle('in-motion',movingPieces.has(p.id));
  if(pieces.children[index]!==piece)pieces.insertBefore(piece,pieces.children[index]||null);
 });
 while(pieces.children.length>occupants.length)pieces.lastElementChild.remove();
}
function syncOwnerMark(mark,owner){
 if(!mark)return;
 mark.hidden=!owner;
 if(owner&&mark.dataset.icon!==owner.icon){
  mark.src='/jugadores/'+owner.icon+'.png';mark.dataset.icon=owner.icon;
 }
}
function drawBoard() {
 const board=$('board'), n=state.board.length/4;
 if(boardCode!==state.code||board.querySelectorAll('.tile').length!==state.board.length) {
  for(const animation of movingPieces.values())animation.cancel();
  movingPieces.clear();previousPositions=new Map();
  boardCode=state.code;setBoardZoom(1);board.querySelectorAll('.tile').forEach(b=>b.remove());board.style.setProperty('--side',n-1);
  if(!compactScreen.matches)$('center').style.gridArea='2 / 2 / '+(n+1)+' / '+(n+1);
  const mobileSpaces=$('mobileSpaces');mobileSpaces.replaceChildren();
  state.board.forEach((t,i)=>{
   const b=button('',()=>property(i),'tile tile-'+t.type+(i%n===0?' corner':''));
   const mobileButton=button('',()=>property(i),'mobile-space');
   mobileButton.append(tileIdentityIcon(t,'property-flag','property-icon'));
   mobileButton.append(el('span',(i+1)+'. '+t.name+(t.country?' · '+t.country:''),'mobile-space-name'),el('span',undefined,'mobile-improvements'));
   mobileSpaces.append(mobileButton);
   const [row,column]=position(i,n);b.style.gridArea=row+' / '+column;
   b.dataset.side=i%n===0?'corner':i<n?'top':i<n*2?'right':i<n*3?'bottom':'left';
   if(t.price)b.style.setProperty('--band',groupColor(t));
   if(t.type==='city'&&countryColor(t)){b.dataset.country=t.country;b.style.setProperty('--country-color',countryColor(t));}
   b.title=[t.name,t.country,t.era].filter(Boolean).join(' · ');
   b.setAttribute('aria-label',[t.name,t.country,t.price?money(t.price,true):t.amount?money(t.amount,true):''].filter(Boolean).join(' · '));
   const name=el('strong',t.name), price=el('small',t.price?money(t.price,true):t.amount?money(t.amount,true):'');
   const ownerMark=t.price?el('img',undefined,'owner-watermark'):null;
   if(ownerMark){ownerMark.alt='';ownerMark.hidden=true;ownerMark.setAttribute('aria-hidden','true');}
   if(t.type==='city'){
    const face=el('span',undefined,'city-face'),flag=flagImage(t.country,'city-flag','');
    name.className='city-name'+(t.name.length>12?' long':'');price.className='city-price';
    if(ownerMark)face.append(ownerMark);
    face.append(name,price);b.append(face,flag);
   }else{
    if(ownerMark)b.append(ownerMark);
    const icon=cornerImages[t.type]?el('img',undefined,'corner-art'):el('span',tileSymbol(t)||'','tile-icon');
    if(cornerImages[t.type]){icon.src='/imagenes/'+cornerImages[t.type]+'.svg';icon.alt='';}else icon.setAttribute('aria-hidden','true');
    b.append(icon,name);
    if(t.type==='rest')b.append(el('span',undefined,'vacation-pot'));
    if(t.country&&t.country!==t.name)b.append(el('small',t.country,'tile-country'));
    if(t.type==='robbery')price.textContent='$200 / $500';
    if(t.type==='loan')price.textContent='$100 / $500 / $1000 · 3 vueltas';
    if(t.price||t.amount||['robbery','loan'].includes(t.type))price.className='tile-price';
    b.append(price);
   }
   const marks=el('span',undefined,'improvements');marks.setAttribute('aria-hidden','true');
   if(t.type==='jail'){
    const zones=el('span',undefined,'jail-zones');
    for(const [cls,label] of [['prisoners','Presos'],['visitors','Visitas']]){
     const zone=el('span',undefined,'jail-zone jail-'+cls);
     zone.append(el('span',label,'jail-label'),el('span',undefined,'pieces'));zones.append(zone);
    }
    b.append(zones);
   }else b.append(el('span',undefined,'pieces'));
   b.append(marks);board.append(b);
  });
 }
 const existing=new Map(Array.from(board.querySelectorAll('.pieces .token'),piece=>[piece.dataset.player,piece]));
 board.querySelectorAll('.tile').forEach((b,i)=>{
  const a=state.assets[i], owner=person(a.owner);
  b.dataset.owner=a.owner||'';b.style.setProperty('--owner',owner?.color||'transparent');b.classList.toggle('mortgaged',a.mortgage);
  syncOwnerMark(b.querySelector('.owner-watermark'),owner);
  const players=state.players.filter(p=>p.pos===i&&!p.out);
  b.classList.toggle('has-players',players.length>0);
  const groups=state.board[i].type==='jail'
   ?[[b.querySelector('.jail-prisoners .pieces'),players.filter(p=>p.jail)],[b.querySelector('.jail-visitors .pieces'),players.filter(p=>!p.jail)]]
   :[[b.querySelector('.pieces'),players]];
  for(const [pieces,occupants] of groups)syncPieces(pieces,occupants,existing);
  const marks=b.querySelector('.improvements'), mobileButton=$('mobileSpaces').children[i], mobileMarks=mobileButton.querySelector('.mobile-improvements');
  const status=a.mortgage?'Hipotecada':a.level===5?'Hotel':a.level?`${a.level} ${a.level===1?'casa':'casas'}`:'';
  const indicator=a.mortgage?'🔒':a.level===5?'🏨':a.level?'🏠 '+a.level:'';
  marks.className='improvements'+(a.mortgage?' mortgage':a.level===5?' hotel':'');
  marks.textContent=indicator;marks.hidden=!indicator;
  mobileMarks.textContent=status?(a.level&&a.level!==5?'🏠 '+status:indicator+' '+status):'';
  mobileMarks.hidden=!status;mobileMarks.setAttribute('aria-hidden','true');
  const tile=state.board[i],specialInfo=tile.type==='robbery'?'$200 / $500':tile.type==='loan'?'$100 / $500 / $1000 · 3 vueltas':tile.type==='rest'?'Bote: '+money(state.pot,true):'';
  if(tile.type==='rest')b.querySelector('.vacation-pot').textContent=money(state.pot,true);
  const jailInfo=tile.type==='jail'?['Presos: '+(players.filter(p=>p.jail).map(p=>p.name).join(', ')||'ninguno'),'Visitas: '+(players.filter(p=>!p.jail).map(p=>p.name).join(', ')||'ninguna')].join(' · '):'';
  const label=[tile.name,tile.country,tile.price?money(tile.price,true):tile.amount?money(tile.amount,true):specialInfo,owner?'Titular: '+owner.name:'',status,jailInfo].filter(Boolean).join(' · ');
  b.title=[label,state.board[i].era].filter(Boolean).join(' · ');b.setAttribute('aria-label',label);
  mobileButton.setAttribute('aria-label',(i+1)+'. '+label);
 });
 for(const p of state.players){
  const previous=previousPositions.get(p.id);
  if(previous!==undefined&&previous!==p.pos&&!p.out&&!matchMedia('(prefers-reduced-motion: reduce)').matches)animatePiece(p,previous);
  previousPositions.set(p.id,p.pos);
 }
 refreshTurnIndicator();
}
function animatePiece(player,from){
 const board=$('board'), tiles=board.querySelectorAll('.tile'), bounds=board.getBoundingClientRect();
 movingPieces.get(player.id)?.cancel();
 const piece=badge(player);piece.className='token moving-token';piece.setAttribute('aria-hidden','true');board.append(piece);
 const half=piece.getBoundingClientRect().width/2;
 const point=i=>{
  const r=tiles[i].getBoundingClientRect();
  return {x:r.left-bounds.left+r.width/2-half,y:r.top-bounds.top+r.height/2-half};
 };
 const direct=player.movement?.direct&&player.movement.to===player.pos;
 const recorded=player.movement?.from===from&&Array.isArray(player.movement.path);
 const path=recorded&&(direct||player.movement.path.at(-1)===player.pos)
  ?player.movement.path:direct?[]:Array.from({length:(player.pos-from+tiles.length)%tiles.length},(_,i)=>(from+i+1)%tiles.length);
 const steps=path.length,walkDuration=steps?Math.min(2400,Math.max(500,steps*180)):0;
 const duration=walkDuration+(direct?700+(steps?350:0):0),frames=[];
 const addFrame=(position,offset)=>frames.push({transform:`translate(${position.x}px, ${position.y}px)`,offset});
 addFrame(point(from),0);
 for(let i=1;i<=steps;i++){
  const before=point(i===1?from:path[i-2]),current=point(path[i-1]);
  addFrame({x:(before.x+current.x)/2,y:(before.y+current.y)/2-8},(i-.5)/steps*walkDuration/duration);
  addFrame(current,i/steps*walkDuration/duration);
 }
 if(direct){
  if(steps)addFrame(point(path.at(-1)),(walkDuration+350)/duration);
  const jailZone=tiles[player.pos].querySelector('.jail-prisoners');
  const target=jailZone?.getBoundingClientRect();
  addFrame(target?{x:target.left-bounds.left+target.width/2-half,y:target.top-bounds.top+target.height/2-half}:point(player.pos),1);
 }
 const animation=piece.animate(frames,{duration,easing:'linear'});
 movingPieces.set(player.id,animation);
 const destination=Array.from(board.querySelectorAll('.pieces .token')).find(token=>token.dataset.player===player.id);
 if(destination)destination.classList.add('in-motion');
 const finish=()=>{
  piece.remove();
  if(movingPieces.get(player.id)!==animation)return;
  movingPieces.delete(player.id);
  for(const token of board.querySelectorAll('.pieces .token'))if(token.dataset.player===player.id)token.classList.remove('in-motion');
 };
 animation.onfinish=finish;animation.oncancel=finish;
}
function turnIndicatorPlacement(x,y,width,height){
 x=Math.max(0,Math.min(width,x));y=Math.max(0,Math.min(height,y));
 const distances=[y,width-x,height-y,x],side=distances.indexOf(Math.min(...distances));
 return [{x,y:-16,arrow:'▼'},{x:width+16,y,arrow:'◀'},{x,y:height+16,arrow:'▲'},{x:-16,y,arrow:'▶'}][side];
}
let turnFrame=0;
function positionTurnIndicator(){
 turnFrame=0;
 const indicator=$('turnIndicator'),board=$('board'),p=state?.board&&state.phase!=='finished'?state.players[state.turn]:null;
 const animation=p&&movingPieces.get(p.id);
 const token=animation?.effect?.target||(p&&Array.from(board.querySelectorAll('.pieces .token')).find(piece=>piece.dataset.player===p.id));
 if(!p||p.out||p.departed||!token){indicator.hidden=true;return;}
 const bounds=board.getBoundingClientRect(),rect=token.getBoundingClientRect();
 const placement=turnIndicatorPlacement(rect.left-bounds.left-board.clientLeft+rect.width/2,rect.top-bounds.top-board.clientTop+rect.height/2,board.clientWidth,board.clientHeight);
 indicator.hidden=false;indicator.textContent=placement.arrow;indicator.style.left=placement.x+'px';indicator.style.top=placement.y+'px';indicator.style.setProperty('--token',p.color);
 if(animation)turnFrame=requestAnimationFrame(positionTurnIndicator);
}
function refreshTurnIndicator(){
 if(turnFrame)cancelAnimationFrame(turnFrame);
 positionTurnIndicator();
}
new ResizeObserver(()=>{if(state?.board)refreshTurnIndicator();}).observe($('board'));
let speechRoom='',lastChatSequence=0,speechFrame=0;
const speechBubbles=new Map(), speechDuration=4000;
function resetSpeech(){
 cancelAnimationFrame(speechFrame);speechFrame=0;
 for(const bubble of speechBubbles.values()){clearTimeout(bubble.timer);bubble.node.remove();}
 speechBubbles.clear();speechRoom='';lastChatSequence=0;
}
function positionSpeech(){
 speechFrame=0;
 const board=$('board'), bounds=board.getBoundingClientRect();
 const tokens=Array.from(board.querySelectorAll('.pieces .token'));
 for(const [id,bubble] of speechBubbles){
  const token=movingPieces.get(id)?.effect?.target||tokens.find(piece=>piece.dataset.player===id);
  if(!token){bubble.node.hidden=true;continue;}
  bubble.node.hidden=false;
  const rect=token.getBoundingClientRect(),width=bubble.node.offsetWidth,height=bubble.node.offsetHeight;
  bubble.node.style.left=Math.max(3,Math.min(board.clientWidth-width-3,rect.left-bounds.left+rect.width/2-width/2))+'px';
  bubble.node.style.top=Math.max(3,rect.top-bounds.top-height-8)+'px';
 }
 if(speechBubbles.size)speechFrame=requestAnimationFrame(positionSpeech);
}
function renderSpeech(){
 if(speechRoom!==state.code){resetSpeech();speechRoom=state.code;lastChatSequence=state.chatSequence;return;}
 for(const message of state.chat){
  if(message.seq<=lastChatSequence||message.team!==null||serverNow()-message.at>=speechDuration)continue;
  const p=person(message.id);
  if(!p||p.out)continue;
  const previous=speechBubbles.get(p.id);
  if(previous){clearTimeout(previous.timer);previous.node.remove();}
  const node=el('div',message.message,'speech-bubble');node.dataset.player=p.id;
  $('speechLayer').append(node);
  const bubble={node,timer:setTimeout(()=>{node.remove();speechBubbles.delete(p.id);},speechDuration)};
  speechBubbles.set(p.id,bubble);
 }
 lastChatSequence=state.chatSequence;
 if(speechBubbles.size&&!speechFrame)speechFrame=requestAnimationFrame(positionSpeech);
}
function propertyControls(i,onSuccess){
 const t=state.board[i],a=state.assets[i],p=me(),debt=state.phase==='debt';
 const group=state.board.flatMap((tile,j)=>tile.group===t.group?[state.assets[j]]:[]);
 const levels=group.map(asset=>asset.level),cost=t.buildingCost||Math.ceil(t.price/2);
 const loan=t.mortgageValue||Math.floor(t.price/2),payoff=Math.ceil(loan*1.1);
 const unavailable=state.phase==='finished'||p.out?'La partida o tu participación terminó.':
  state.phase==='auction'?'Espera a que termine la subasta.':
  state.players[state.turn].id!==p.id?'Disponible durante tu turno.':'';
 const controls=el('div',undefined,'actions property-actions');
 function add(label,cmd,reason){
  const control=button(label,async()=>{if(await action(cmd,{i})&&onSuccess)onSuccess();},'property-action-'+cmd);
  control.disabled=!!reason;
  control.title=reason||label+' en '+t.name;
  control.setAttribute('aria-label',label+' en '+t.name+(reason?'. '+reason:''));
  controls.append(control);
 }
 if(t.type==='city'&&a.level<5){
  const reason=unavailable||(debt?'Liquida tu deuda antes de construir.':
   !group.every(asset=>asset.owner===p.id)?'Necesitas todos los terrenos del grupo.':
   group.some(asset=>asset.mortgage)?'Levanta las hipotecas del grupo antes de construir.':
   p.cash<cost?'No tienes suficiente efectivo.':
   state.rules.even&&a.level!==Math.min(...levels)?'Construye primero en los terrenos con menos mejoras.':'');
  add('Comprar '+(a.level===4?'hotel':'casa')+' · '+money(cost,true),'build',reason);
 }
 if(t.type==='city'&&a.level>0){
  const reason=unavailable||(state.rules.even&&a.level!==Math.max(...levels)?'Vende primero en los terrenos con más mejoras.':'');
  add('Vender '+(a.level===5?'hotel':'casa')+' · '+money(Math.floor(cost/2),true),'sell',reason);
 }
 if(state.rules.mortgage){
  const reason=unavailable||(a.mortgage?(debt?'Liquida tu deuda antes de deshipotecar.':
   p.cash<payoff?'No tienes suficiente efectivo.':''):
   levels.some(level=>level>0)?'Vende las mejoras del grupo antes de hipotecar.':'');
  add(a.mortgage?'Deshipotecar · '+money(payoff,true):'Hipotecar · '+money(loan,true),a.mortgage?'redeem':'mortgage',reason);
 }
 return controls;
}
function property(i,selected='Resumen') {
 const t=state.board[i], a=state.assets[i], owner=person(a.owner), content=el('div',undefined,'property-content'), pages=[];
 const page=label=>{const node=el('section',undefined,'property-page');pages.push({label,node});return node;};
 const summary=page('Resumen');
 if(t.country)summary.append(el('p',[t.country,t.era].filter(Boolean).join(' · '),'eyebrow'));
 if(t.type==='city'){
  const groupLabel=el('p','Grupo de '+t.country+' · Franja hacia el centro','property-group');
  groupLabel.style.setProperty('--band',groupColor(t));summary.append(groupLabel);
 }
 if(t.history)page('Historia').append(el('p',t.history));
 if(t.price) {
  summary.append(el('p',(owner?'Titular · '+owner.name:'Disponible')+' · Precio '+money(t.price)));
  const group=state.board.flatMap((title,j)=>title.group===t.group?[{title,asset:state.assets[j]}]:[]);
  const levels=group.map(item=>item.asset.level), p=me(), debt=state.phase==='debt';
  const cost=t.buildingCost||Math.ceil(t.price/2), held=group.every(item=>item.asset.owner===p.id);
  const unmortgaged=group.every(item=>!item.asset.mortgage);
  if(t.type==='city') {
   const base=cityBaseRent(t);
   const rents=el('dl',undefined,'rents');
   for(const [j,l] of ['Sin mejoras','Grupo completo','1 casa','2 casas','3 casas','4 casas','Hotel'].entries())
    rents.append(el('dt',l),el('dd',money(base*[1,2,5,15,35,60,90][j])));
   page('Alquileres').append(rents);
   const section=el('section',undefined,'building-panel');
   section.style.setProperty('--band',groupColor(t));
   section.append(el('strong','Casas y hoteles'),el('p','Tu grupo de '+t.country+': '+group.filter(item=>item.asset.owner===p.id).length+' de '+group.length+' terrenos.'));
   const list=el('ul',undefined,'building-group');
   for(const item of group){
    const holder=person(item.asset.owner);
    list.append(el('li',item.title.name+' · '+(holder?(holder.id===p.id?'Tuyo':holder.name):'Sin dueño')+(item.asset.mortgage?' · Hipotecado':'')));
   }
   section.append(list);page('Grupo').append(section);
   const management=page('Mejoras');
   management.append(el('p','Mejoras: '+(a.level===5?'hotel':a.level+' de 4 casas · Próxima mejora: '+money(cost))));
   if(owner?.id===p.id){
    let reason='';
    if(state.phase==='finished'||p.out)reason='La partida o tu participación terminó.';
    else if(state.phase==='auction')reason='Espera a que termine la subasta.';
    else if(state.players[state.turn].id!==p.id)reason='Puedes gestionar mejoras durante tu turno.';
    else if(debt)reason='Liquida tu deuda antes de construir.';
    else if(!held)reason='Debes poseer personalmente todos los terrenos de este país, incluso en equipos.';
    else if(!unmortgaged)reason='Levanta todas las hipotecas del grupo antes de construir.';
    else if(a.level===5)reason='Este terreno ya tiene un hotel.';
    else if(p.cash<cost)reason='No tienes suficiente efectivo para esta mejora.';
    else if(state.rules.even&&a.level!==Math.min(...levels))reason='Construye primero en los terrenos del grupo con menos mejoras.';
    else reason=a.level===4?'Puedes comprar un hotel.':'Puedes comprar una casa.';
    management.append(el('p',reason,'building-status'));
   }
  } else page('Alquileres').append(el('p',t.type==='hub'?'Alquiler por aeropuertos del titular · '+(state.rules.map==='world'?[50,100,200,400]:[25,50,100,200]).map(amount=>money(amount)).join(' / ')+'.':state.rules.map==='world'?'Alquiler · 4, 8, 12 o 16 veces la tirada según la cantidad de empresas.':'Alquiler · 4 veces la tirada con una empresa, o 10 veces si el titular posee dos o más.'));
  const loan=t.mortgageValue||Math.floor(t.price/2);
  const canManage=owner?.id===state.me&&state.players[state.turn].id===state.me&&!['auction','finished'].includes(state.phase);
  const management=t.type==='city'?pages.find(item=>item.label==='Mejoras').node:state.rules.mortgage||canManage?page('Gestión'):null;
  if(state.rules.mortgage)management.append(el('p',a.mortgage?'🔒 Hipotecada · rescate '+money(Math.ceil(loan*1.1))+' · '+(state.mortgageLimit-a.mortgageLaps)+' vueltas restantes':'Préstamo hipotecario · '+money(loan)+' · plazo de '+state.mortgageLimit+' vueltas','muted'));
  if(canManage) {
   management.append(propertyControls(i,()=>property(i,t.type==='city'?'Mejoras':'Gestión')));
  }
 } else {
  const salary=state.rules.map==='world'?400:200;
  const descriptions={start:'Cobra '+money(salary)+' al pasar o caer en Salida.'+(state.rules.doubleStart?' Al caer exactamente cobras '+money(salary*2)+'.':''),jail:'Si llegas normalmente, estás de visita. Si te envían preso, tienes tres intentos para sacar dobles; también puedes pagar '+money(state.rules.jailBail)+' o usar un salvoconducto. Mientras estés preso no cobras alquileres.',rest:'Recoge el bote acumulado de '+money(state.pot,true)+' y pierde tu siguiente turno.',arrest:'Ve directamente a la cárcel y termina tu turno sin cobrar por Salida.',news:'Roba una carta de Suerte y cumple su efecto.',fund:'Roba una carta de Arca comunal y cumple su efecto. Los pagos de sus cartas se acumulan en el bote de Vacaciones.',tax:'Paga '+money(t.amount)+' de impuesto.',robbery:'Puedes intentar robar $200 o $500: un dado par tiene éxito; uno impar te envía a la cárcel. Si intentaste $500, además pagas una multa de $200.',loan:'Puedes pedir $100, $500 o $1000 sin intereses y devolverlo durante las próximas tres vueltas.'};
  summary.append(el('p',descriptions[t.type]));
 }
 if(photoArticles[t.name]){
  const photo=page('Foto');photo.append(propertyPhoto(t.name));
  if(t.type==='service')photo.append(el('small','Imagen ilustrativa de infraestructura.','muted'));
 }
 if(pages.length>1){
  const nav=el('nav',undefined,'property-navigation'),previous=button('← Anterior',()=>show(index-1)),next=button('Siguiente →',()=>show(index+1));
  const label=el('span');label.setAttribute('aria-live','polite');nav.setAttribute('aria-label','Secciones de la propiedad');
  nav.append(previous,label,next);content.append(nav);
  let index=Math.max(0,pages.findIndex(item=>item.label===selected));
  function show(n){
   index=n;label.textContent=pages[index].label+' · '+(index+1)+' / '+pages.length;
   previous.disabled=index===0;next.disabled=index===pages.length-1;
   body.replaceChildren(pages[index].node);
  }
  const body=el('div',undefined,'property-page-body');content.append(body);show(index);
 }else content.append(pages[0].node);
 open(t.name,content);$('dialog').classList.add('property-dialog');
}
function photoText(value){
 return new DOMParser().parseFromString(value||'','text/html').body.textContent.replace(/\s+/g,' ').trim();
}
async function loadPropertyPhoto(article){
 let file=article;
 if(!file.startsWith('File:')){
  const summaryResponse=await fetch('https://es.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(article));
  if(!summaryResponse.ok)throw new Error('Wikipedia: HTTP '+summaryResponse.status);
  const summary=await summaryResponse.json(), original=summary.originalimage?.source;
  if(!original)throw new Error('No hay una fotografía de Wikimedia Commons para este lugar.');
  const url=new URL(original);
  if(!['upload.wikimedia.org','thumb.wikimedia.org'].includes(url.hostname)||!url.pathname.startsWith('/wikipedia/commons/'))throw new Error('La fotografía no procede de Wikimedia Commons.');
  const parts=url.pathname.split('/');
  file='File:'+decodeURIComponent(url.pathname.startsWith('/wikipedia/commons/thumb/')?parts[parts.length-2]:parts[parts.length-1]);
 }
 const params=new URLSearchParams({action:'query',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'640',titles:file,format:'json',origin:'*'});
 const imageResponse=await fetch('https://commons.wikimedia.org/w/api.php?'+params);
 if(!imageResponse.ok)throw new Error('Wikimedia Commons: HTTP '+imageResponse.status);
 const data=await imageResponse.json();
 const info=Object.values(data.query?.pages||{})[0]?.imageinfo?.[0], meta=info?.extmetadata;
 const license=photoText(meta?.LicenseShortName?.value), author=photoText(meta?.Attribution?.value||meta?.Artist?.value);
 if(!info?.thumburl||!info.descriptionurl||!author||!/^(CC BY(?:-SA)?|CC0|Public domain)/i.test(license))throw new Error('La fotografía no tiene atribución o licencia libre verificable.');
 return {url:info.thumburl,source:info.descriptionurl,author,license,licenseUrl:meta.LicenseUrl?.value};
}
function propertyPhoto(name){
 const figure=el('figure',undefined,'property-photo'), caption=el('figcaption','Cargando fotografía…');
 figure.append(caption);
 let photo=photoCache.get(name);
 if(!photo){
  photo=loadPropertyPhoto(photoArticles[name]);
  photoCache.set(name,photo);
 }
 photo.then(data=>{
  const image=el('img');image.alt='Fotografía de '+name;image.loading='lazy';image.referrerPolicy='no-referrer';
  image.onerror=()=>{image.remove();caption.textContent='No se pudo cargar la fotografía de este lugar.';};
  image.src=data.url;
  const source=el('a','Wikimedia Commons');source.href=data.source;source.target='_blank';source.rel='noopener noreferrer';
  caption.replaceChildren(document.createTextNode('Foto: '+data.author+' · '),source,document.createTextNode(' · '));
  if(data.licenseUrl?.startsWith('https://')){
   const license=el('a',data.license);license.href=data.licenseUrl;license.target='_blank';license.rel='noopener noreferrer';caption.append(license);
  }else caption.append(document.createTextNode(data.license));
  figure.prepend(image);
 }).catch(error=>{
  photoCache.delete(name);
  console.error('No se pudo obtener la fotografía de '+name,error);
  caption.textContent='Fotografía no disponible.';
 });
 return figure;
}
function updateClock(){
 if(!state?.board)return;
 const progress=$('clockProgress'), time=$('clockText');
 if(!progress||!time)return;
 const auction=state.phase==='auction';
 const activePlayer=state.players[state.turn];
 if(!auction&&!activePlayer.online&&!activePlayer.away){
  const remaining=Math.max(0,Math.ceil((activePlayer.reconnectUntil-serverNow())/1000));
  time.textContent=(compactScreen.matches?'Reconexión':'Esperando reconexión')+' · '+remaining+' s';
  progress.value=0;return;
 }
 if(state.phase==='debt'){time.textContent='Reloj pausado · resuelve la deuda';progress.value=Math.max(0,Math.ceil((state.baseEnd-state.debt.pausedAt)/1000));return;}
 const seconds=Math.max(0,Math.ceil(((auction?state.auction.until:state.deadline)-serverNow())/1000));
 const base=Math.max(0,Math.ceil((state.baseEnd-serverNow())/1000));
 time.textContent=auction?seconds+(compactScreen.matches?' s para puja':' s para pujar'):base+' s base · '+(seconds-base)+(compactScreen.matches?' s reserva':' s de reserva');
 progress.value=auction?seconds:base;
 if(auction){
  $('auctionProgress').value=seconds;
  $('auctionTime').textContent=seconds+' s';
  for(const control of $('auctionButtons').children)control.disabled=me().out||seconds===0||state.auction.bid+Number(control.dataset.increment)>me().cash;
 }
}
for(const control of $('auctionButtons').children)control.onclick=()=>action('bid',{amount:Number(control.dataset.increment)});
function placeAuctionPanel(){
 const panel=$('auctionPanel'), container=$('dialog').open?$('dialog'):document.body;
 if(panel.parentNode!==container)container.append(panel);
}
function renderAuction(){
 const panel=$('auctionPanel'), auction=state?.phase==='auction'?state.auction:null;
 panel.hidden=!auction;placeAuctionPanel();
 if(!auction)return;
 const tile=state.board[auction.i], details=$('auctionDetails');
 $('auctionProperty').replaceChildren(propertyIdentity(tile));
 $('auctionCard').style.setProperty('--band',groupColor(tile));
 details.replaceChildren(el('p','Precio de compra · '+money(tile.price,true)));
 if(tile.type==='city'){
  const count=state.board.filter(t=>t.type==='city'&&t.group===tile.group).length;
  const base=cityBaseRent(tile), rents=el('dl',undefined,'auction-rents');
  for(const [label,multiplier] of [['Sin mejoras',1],['Grupo completo',2],['1 casa',5],['2 casas',15],['3 casas',35],['4 casas',60],['Hotel',90]]){
   rents.append(el('dt',label),el('dd',money(base*multiplier,true)));
  }
  details.append(el('p','Grupo de '+tile.country+' · '+count+' terrenos'),el('p','Costo por mejora · '+money(Math.ceil(tile.price/2),true)),el('strong','Alquileres'),rents);
 }else if(tile.type==='hub')details.append(el('p',state.rules.map==='world'?'Aeropuerto · alquiler: $50 / $100 / $200 / $400.':'Aeropuerto · alquiler según aeropuertos del titular: $25 / $50 / $100 / $200.'));
 else details.append(el('p',state.rules.map==='world'?'Empresa · alquiler: 4 / 8 / 12 / 16 × tirada según la cantidad.':'Empresa · alquiler: 4 × tirada con una empresa, 10 × tirada con dos o más.'));
 $('auctionBid').textContent='Puja actual · '+money(auction.bid);
 const leader=$('auctionLeader');
 if(auction.leader){const p=person(auction.leader);leader.replaceChildren(badge(p),el('span','Lidera · '+p.name));}
 else leader.textContent='Todavía no hay pujas';
 const history=$('auctionHistory');
 history.replaceChildren();
 for(const bid of [...auction.history].reverse()){
  const player=person(bid.player), item=el('li');
  item.append(badge(player),el('span',player.name,'auction-history-name'),el('strong',money(bid.amount,true)));
  item.setAttribute('aria-label',player.name+' pujó '+money(bid.amount,true)+' (aumento de '+money(bid.increment,true)+')');
  history.append(item);
 }
 if(!auction.history.length)history.append(el('li','Aún no hay pujas.','auction-history-empty'));
 const notice=$('auctionNotice');
 if(me().out)notice.textContent='Puedes observar, pero ya no participas en la partida.';
 else notice.replaceChildren(el('span','Cada puja reinicia el reloj a 7 segundos.','full-label'),el('span','Cada puja reinicia el reloj a 7 s.','short-label'));
 updateClock();
}
function debtProperties(){
 const content=el('div',undefined,'stack');
 content.append(el('p',state.rules.mortgage?'Hipoteca propiedades o vende mejoras para reunir el dinero.':'Vende mejoras para reunir el dinero. Las hipotecas están desactivadas.','muted'));
 const owned=state.assets.flatMap((asset,i)=>asset.owner===state.me?[i]:[]);
 if(!owned.length)content.append(el('p','No tienes propiedades. Puedes negociar o declarar bancarrota.','muted'));
 for(const i of owned){
  const asset=state.assets[i],tile=state.board[i],card=el('div',undefined,'debt-property'),controls=el('div',undefined,'actions');
  const levels=state.assets.flatMap((other,j)=>state.board[j].group===tile.group?[other.level]:[]);
  card.append(propertyIdentity(tile));
  if(asset.mortgage)card.append(el('small','Hipotecada · '+(state.mortgageLimit-asset.mortgageLaps)+' vueltas restantes','muted'));
  if(asset.level){
   const sell=button('Vender '+(asset.level===5?'hotel':'casa')+' · '+money(Math.floor(Math.ceil(tile.price/2)/2),true),async()=>{if(await action('sell',{i}))debtProperties();});
   sell.disabled=state.rules.even&&asset.level!==Math.max(...levels);controls.append(sell);
  }
  if(state.rules.mortgage&&!asset.mortgage){
   const mortgage=button('Hipotecar · '+money(Math.floor(tile.price/2),true),async()=>{if(await action('mortgage',{i}))debtProperties();});
   mortgage.disabled=levels.some(level=>level>0);controls.append(mortgage);
   if(mortgage.disabled)card.append(el('small','Vende las mejoras del grupo antes de hipotecar.','muted'));
  }
  card.append(controls);content.append(card);
 }
 open('Gestionar propiedades',content);
}
function debtTrade(){
 const partners=state.players.filter(p=>p.id!==state.me&&!p.out);
 const content=el('div',undefined,'stack');
 if(!partners.length)content.append(el('p','No hay jugadores disponibles para negociar.','muted'));
 for(const p of partners){const choice=button(p.name,()=>trade(p),'debt-partner');choice.prepend(badge(p));content.append(choice);}
 open('Negociar para pagar',content);
}
function debtPropertyOffer(){
 const creditor=person(state.debt.to),content=el('div',undefined,'stack'),properties=el('div',undefined,'trade-properties'),boxes=[];
 content.append(tradeParty(me(),creditor),el('p','Ofrece propiedades a cambio de perdonar toda la deuda de '+money(state.debt.amount,true)+'. No se transferirá efectivo.','muted'));
 state.assets.forEach((asset,i)=>{
  if(asset.owner!==state.me)return;
  const {card,box}=tradePropertyChoice(i);
  boxes.push([i,box]);properties.append(card);
 });
 if(!boxes.length)content.append(el('p','No tienes propiedades para ofrecer.','muted'));
 else content.append(properties);
 const submit=button('Enviar propuesta',async()=>{
  if(await action('debtOffer',{ids:boxes.filter(([,box])=>box.checked).map(([i])=>i)}))$('dialog').close();
 },'primary');
 const update=()=>{submit.disabled=!boxes.some(([,box])=>box.checked&&!box.disabled);};
 for(const [,box] of boxes)box.onchange=update;
 update();content.append(submit);open('Saldar deuda con propiedades',content);
}
let shownSpecialKey='';
function specialKey(){
 if(!state?.board||!['loan','robbery'].includes(state.phase)||state.players[state.turn].id!==state.me)return '';
 return [state.code,state.me,state.rollId,state.phase].join(':');
}
function specialDialog(){
 const key=specialKey();
 if(!key)return;
 const p=me(),content=el('div',undefined,'stack'),options=el('div',undefined,'special-options');
 const finish=async(actionName,data={})=>{if(await action(actionName,data))$('dialog').close();};
 if(state.phase==='loan'){
  content.append(el('p','Solicita un préstamo sin intereses. Debes devolverlo en un máximo de 3 vueltas.','muted'));
  if(p.loan&&['active','due'].includes(p.loan.status))content.append(el('p','Ya tienes un préstamo pendiente. Debes pagarlo antes de solicitar otro.','debt-balance'));
  for(const amount of [100,500,1000]){
   const choice=button('Solicitar '+money(amount,true),()=>finish('takeLoan',{amount}),'primary');
   choice.disabled=!!p.loan&&['active','due'].includes(p.loan.status);options.append(choice);
  }
  content.append(options,button('No solicitar',()=>finish('skipSpecial')));
  open('Préstamo bancario',content);
 }else{
  content.append(el('p','Elige cuánto intentar robar. Si el dado es par, ganas el importe; si es impar, vas a la cárcel.','muted'));
  options.append(button('Intentar '+money(200,true),()=>robberyChoice(200),'primary'),button('Intentar '+money(500,true),()=>robberyChoice(500),'primary'));
  content.append(options,el('p','El intento de $500 también conlleva una multa de $200 si falla.','muted'),button('No robar',()=>finish('skipSpecial')));
  open('Robo estratégico',content);
 }
 $('dialog').dataset.specialKey=key;shownSpecialKey=key;
}
function syncSpecialDialog(){
 const dialog=$('dialog'),key=specialKey();
 if(dialog.open&&dialog.dataset.specialKey&&dialog.dataset.specialKey!==key)dialog.close();
 if(key&&key!==shownSpecialKey&&!dialog.open)specialDialog();
}
function robberyChoice(amount){
 const key=specialKey();
 if(!key||state.phase!=='robbery')return;
 const choices=state.players.filter(p=>p.id!==state.me&&!p.out&&!p.departed&&p.cash>=amount);
 const content=el('div',undefined,'stack');
 content.append(el('p','Un dado par roba '+money(amount,true)+'. Uno impar te envía a la cárcel'+(amount===500?' y genera una multa de $200':'')+'.'));
 if(!choices.length)content.append(el('p','Ningún jugador tiene suficiente efectivo para este intento.','muted'));
 else {
  const target=select(choices.map(p=>[p.id,p.name+' · '+money(p.cash,true)]),choices[0].id);
  content.append(field('Jugador objetivo',target),button('Lanzar dado especial',async()=>{if(await action('rob',{amount,target:target.value}))$('dialog').close();},'primary'));
 }
 content.append(button('Volver a las opciones',specialDialog));
 open('Intentar robo',content);$('dialog').dataset.specialKey=key;
}
function moves() {
 const p=state.players[state.turn], mine=p.id===state.me, c=$('status'), controls=$('moves');
 const captions={roll:p.jail?'Turno desde la cárcel':'Tira los dados',buy:'En venta · '+state.board[p.pos].name,end:state.extra?'Dobles · tienes otra tirada':'Turno resuelto',auction:'Subasta · '+(state.auction?state.board[state.auction.i].name:''),debt:state.debt?'Deuda de '+money(state.debt.amount):'',robbery:'Robo estratégico',loan:'Préstamo bancario',paused:'Esperando a que regrese un jugador',finished:'Ganó '+(state.winners||[]).map(id=>person(id).name).join(' y ')};
 c.classList.toggle('debt-state',state.phase==='debt');
 c.classList.toggle('buy-state',state.phase==='buy');
 const turn=el('div',undefined,'turn-player');
 if(state.phase==='finished'||state.phase==='paused')turn.append(el('p',state.phase==='paused'?'Partida en pausa':'Partida terminada','eyebrow'));
 else turn.append(badge(p),el('p',(mine?'Tu turno · ':'Turno de ')+p.name,'eyebrow'));
 c.replaceChildren(turn,el('h2',captions[state.phase]));
 if(p.loan&&['active','due'].includes(p.loan.status)&&p.loan.remainingLaps<=1)c.append(el('p',p.loan.status==='due'?'Préstamo vencido · '+money(p.loan.balance,true):'Préstamo: queda una vuelta · '+money(p.loan.balance,true),'debt-balance'));
 if(state.lastRobbery?.player===p.id)c.append(el('p','Dado especial: '+state.lastRobbery.die+' · '+(state.lastRobbery.success?'robo exitoso':'robo fallido'),'eyebrow'));
 c.append(el('p','Bote · '+money(state.pot,true),'muted'));
 if(state.phase!=='finished'&&state.phase!=='paused'){
  const clock=el('progress');clock.id='clockProgress';clock.max=state.phase==='auction'?7:state.rules.clock;
  const time=el('small');time.id='clockText';c.append(clock,time);updateClock();
 }
 drawDice();
 $('recent').replaceChildren(...state.log.slice(-2).map(line=>el('p',line)));
 controls.replaceChildren();
 if(state.phase==='finished')controls.append(button('Ver resultado',showVictory,'primary'));
 const add=(text,cmd,params,cls)=>{const b=button(text,()=>action(cmd,params),cls);controls.append(b);return b;};
 if(state.phase!=='auction'&&mine) {
  if(state.phase==='roll'){add(p.jail?'Tirar para sacar dobles':'Tirar dados','roll',{},'primary');if(p.jail){c.append(el('p',p.jail+' intentos restantes','muted'));add('Pagar '+money(state.rules.jailBail,true),'bail');if(p.cards)add('Usar salvoconducto','card');}}
  if(state.phase==='buy'){
   const t=state.board[p.pos];
   c.append(button('Ver tarjeta',()=>property(p.pos),'view-property-action'));
   add('Comprar · '+money(t.price,true),'buy',{},'buy-action').disabled=p.cash<t.price;
   add(state.rules.auction?'Iniciar subasta':'Pasar','auction',{},'auction-action');
  }
  if(state.phase==='end')add(state.extra?'Tirar de nuevo':'Terminar turno',state.extra?'reroll':'end',{},'primary');
  if(state.phase==='robbery'){
   c.append(el('p','Opcional · dado par: éxito; impar: cárcel.','muted'));
   controls.append(button('Opciones de robo',specialDialog,'primary'));
  }
  if(state.phase==='loan'){
   c.append(el('p','Opcional · sin intereses · vencimiento en 3 vueltas.','muted'));
   controls.append(button('Opciones de préstamo',specialDialog,'primary'));
  }
  if(state.phase==='debt'){
   const creditor=person(state.debt.to),propertyValue=state.assets.reduce((total,a,i)=>total+(a.owner===p.id?state.board[i].price:0),0);
   c.append(el('p',(state.debt.reason||'Pago pendiente')+' · Acreedor: '+(creditor?.name||'Banco'),'muted'),
    el('p','Disponible '+money(p.cash,true)+' · Faltan '+money(Math.max(0,state.debt.amount-p.cash),true)+' · Propiedades '+money(propertyValue,true),'debt-balance'));
   add('Pagar deuda','settle',{},'primary').disabled=p.cash<state.debt.amount;
   controls.append(button(state.rules.mortgage?'Hipotecar / vender':'Vender mejoras',debtProperties),button('Negociar',debtTrade));
   if(p.loan&&['active','due'].includes(p.loan.status))controls.append(button('Abonar préstamo',()=>financialPanel()));
   if(creditor&&!creditor.out)controls.append(button('Ofrecer propiedades al acreedor',debtPropertyOffer));
   controls.append(button('Declarar quiebra',()=>open('Confirmar quiebra',
    el('p',state.rules.map==='world'&&creditor?'Perderás la partida y tus activos restantes pasarán al acreedor.':'Perderás la partida y tus propiedades volverán al banco para su compra o subasta.'),
    button('Declarar quiebra',async()=>{if(await action('bankrupt'))$('dialog').close();},'danger')),'danger'));
  }
 }
 $('mobileGameNav').querySelector('[data-panel="actions"]').classList.toggle('needs-attention',!!controls.querySelector('button:not(:disabled)'));
}
function drawDice(){
 const tray=$('dice'), key=[state.code,state.rollId,state.dice.join(',')].join(':');
 if(tray.dataset.key===key)return;
 diceRequestId++;
 tray.dataset.key=key;
 tray.hidden=!state.dice.length;
 $('diceResult').hidden=!state.dice.length;
 $('diceResult').textContent=state.dice.length?'Dados: '+state.dice.join(' y '):'';
 if(!state.dice.length){
  tray.querySelectorAll('.die-shell').forEach(shell=>shell.remove());
  if(diceRenderer?.initialized)diceRenderer.clearDice();
  return;
 }
 if(dice3dFailed||!tray.clientWidth||!tray.clientHeight||matchMedia('(prefers-reduced-motion: reduce)').matches)return drawDiceFallback(state.dice);
 void drawDice3d(state.dice,key);
}
async function drawDice3d(values,key){
 const tray=$('dice'), requestId=diceRequestId;
 let timeout, initialized=false;
 try{
  if(!diceRendererReady){
   if(typeof window.AvenidaDiceBox!=='function')throw new Error('No se pudo cargar el motor 3D.');
   diceRenderer=new window.AvenidaDiceBox('#dice',{
    assetPath:'/dados/public/',
    theme_surface:'green-felt',
    theme_colorset:'white',
    theme_material:'none',
    color_spotlight:0xffffff,
    color_ambient:0xffffff,
    color_ground:0xaaaaaa,
    baseScale:Math.min(tray.clientWidth,tray.clientHeight)*.6,
    light_intensity:8,
    sounds:false,
    shadows:true
   });
   diceRendererReady=diceRenderer.initialize();
  }
  await diceRendererReady;
  initialized=true;
  if(tray.dataset.key!==key||requestId!==diceRequestId)return;
  tray.querySelectorAll('.die-shell').forEach(shell=>shell.remove());
  if(diceRenderer.renderer.domElement.parentNode!==tray)tray.append(diceRenderer.renderer.domElement);
  await Promise.race([
   diceRenderer.roll('2d6@'+values.join(',')),
   new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('La animación de los dados tardó demasiado.')),8000);})
  ]);
  if(tray.dataset.key!==key||requestId!==diceRequestId)return;
  if(diceRenderer.diceList.length!==values.length||!diceRenderer.fitDice())throw new Error('Los dados quedaron fuera de la vista.');
 }catch(error){
  if(tray.dataset.key!==key||requestId!==diceRequestId)return;
  dice3dFailed=!initialized;
  console.error('No se pudo mostrar el dado 3D.',error);
  if(diceRenderer)diceRenderer.running=false;
  tray.replaceChildren();
  drawDiceFallback(values);
  alertText('No se pudo mostrar la animación 3D. Se mostrarán dados simples.');
 }finally{clearTimeout(timeout);}
}
function drawDiceFallback(values){
 const tray=$('dice');
 if(diceRenderer?.initialized)diceRenderer.clearDice();
 tray.replaceChildren(...values.map(n=>{
  const shell=el('span',undefined,'die-shell'), cube=el('span',undefined,'die-cube');
  shell.setAttribute('aria-label','Dado: '+n);
  const angles=['0deg, 0deg','0deg, -90deg','-90deg, 0deg','90deg, 0deg','0deg, 90deg','0deg, 180deg'][n-1].split(', ');
  cube.style.setProperty('--x',angles[0]);cube.style.setProperty('--y',angles[1]);
  for(const [i,face] of Array.from('⚀⚁⚂⚃⚄⚅').entries())cube.append(el('span',face,'face face-'+(i+1)));
  cube.setAttribute('aria-hidden','true');shell.append(cube);return shell;
 }));
}
function details(p){
 const content=el('div',undefined,'stack'),stats=p.stats;
 content.append(el('p','Karma '+stats.karma+' · '+stats.games+' partidas · '+(stats.games?Math.round(stats.wins/stats.games*100):0)+'% victorias'));
 if(p.id!==state.me){
  for(const [name,key,set] of [['Amistad','friend',state.friends],['Bloqueo','block',state.blocked]])content.append(button((set.includes(p.id)?'Quitar ':'Activar ')+name.toLowerCase(),async()=>{if(await action(key,{target:p.id}))details(person(p.id));}));
 }
 open(p.name,content);
}
function offerArrow(offer){
 const from=person(offer.from), to=person(offer.to);
 const control=button('',()=>openOffer(offer.id),'offer-arrow');
 const arrow=el('span','⇄','offer-direction');arrow.setAttribute('aria-hidden','true');
 const participant=(p,bundle,forgivenAmount)=>{
  const item=el('span',undefined,'offer-person'), heading=el('span',undefined,'offer-person-heading');
  heading.append(badge(p),el('strong',p.name));item.append(heading);
  if(forgivenAmount!==undefined){item.append(el('small','Perdona deuda · '+money(forgivenAmount,true)));return item;}
  const amounts=[];
  if(bundle.cash)amounts.push(money(bundle.cash,true));
  if(bundle.cards)amounts.push(bundle.cards+' salvoconducto'+(bundle.cards===1?'':'s'));
  if(amounts.length)item.append(el('small',amounts.join(' · ')));
  for(const i of bundle.ids.slice(0,2)){
   const tile=state.board[i], property=el('span',undefined,'offer-preview-property');
   property.append(tileIdentityIcon(tile,'property-flag','property-icon'));
   property.append(el('span',tile.name));item.append(property);
  }
  if(bundle.ids.length>2)item.append(el('small','+'+(bundle.ids.length-2)+' propiedades'));
  if(!amounts.length&&!bundle.ids.length)item.append(el('small','Sin aportes'));
  return item;
 };
 control.append(participant(from,offer.give),arrow,participant(to,offer.get,offer.kind==='debt'?offer.amount:undefined));
 control.setAttribute('aria-label',(offer.kind==='debt'?'Ver acuerdo de deuda de ':'Ver oferta de ')+from.name+' para '+to.name);
 control.title=from.name+' → '+to.name;
 return control;
}
function tradeParty(player,recipient,description){
 const head=el('div',undefined,'trade-party'), text=el('div',undefined,'trade-party-text');
 text.append(el('strong',player.name),el('small',description||'Entrega a '+recipient.name));
 head.append(badge(player),text);return head;
}
function offerBundle(player,recipient,bundle){
 const section=el('section',undefined,'offer-bundle');
 section.append(tradeParty(player,recipient));
 if(bundle.cash)section.append(el('p','Efectivo · '+money(bundle.cash,true),'trade-amount'));
 if(bundle.cards)section.append(el('p','Salvoconductos · '+bundle.cards,'trade-amount'));
 for(const i of bundle.ids){
  const t=state.board[i], card=el('div',undefined,'offer-property');
  card.style.setProperty('--band',groupColor(t));
  card.append(propertyIdentity(t),el('small',[t.price?money(t.price,true):'',state.assets[i].owner!==player.id?'Ya no pertenece a '+player.name:state.assets[i].mortgage?'Hipotecada · '+(state.mortgageLimit-state.assets[i].mortgageLaps)+' vueltas restantes':''].filter(Boolean).join(' · ')));
  section.append(card);
 }
 if(!bundle.cash&&!bundle.cards&&!bundle.ids.length)section.append(el('p','Sin aportes','muted'));
 return section;
}
function openOffer(id){
 const offer=state.offers.find(o=>o.id===id);
 if(!offer){alertText('Esta oferta ya no está disponible.');return;}
 const from=person(offer.from), to=person(offer.to), grid=el('div',undefined,'trade-grid'), controls=el('div',undefined,'actions');
 grid.append(offerBundle(from,to,offer.give));
 if(offer.kind==='debt'){
  const forgiven=el('section',undefined,'offer-bundle');
  forgiven.append(tradeParty(to,from,'Perdona la deuda de '+from.name),el('p','Deuda completa · '+money(offer.amount,true),'trade-amount'),el('p','No se transfiere efectivo.','muted'));
  grid.append(forgiven);
 }else grid.append(offerBundle(to,from,offer.get));
 if(offer.to===state.me){
  const available=!me().out&&state.phase!=='finished'&&(state.rules.tradeOutside||[offer.from,offer.to].includes(state.players[state.turn].id))&&(offer.kind!=='debt'||state.phase==='debt'&&state.debt.id===offer.debtId);
  const accept=button(offer.kind==='debt'?'Aceptar y perdonar deuda':'Aceptar',async()=>{if(await action('accept',{id}))$('dialog').close();},'primary');accept.disabled=!available;
  controls.append(accept,button('Rechazar',async()=>{if(await action('decline',{id}))$('dialog').close();}));
  if(offer.kind!=='debt'){const counter=button('Contraoferta',()=>trade(from,offer));counter.disabled=!available||(!state.rules.tradeOutside&&state.players[state.turn].id!==state.me);controls.append(counter);}
 }else if(offer.from===state.me)controls.append(button('Retirar oferta',async()=>{if(await action('cancel',{id}))$('dialog').close();}));
 else controls.append(el('p','Solo observación: únicamente los participantes pueden responder.','muted'));
 open(offer.kind==='debt'?'Acuerdo para saldar deuda':'Propuesta de intercambio',grid,controls);
}
function tradePropertyChoice(i,checked=false){
 const asset=state.assets[i],tile=state.board[i],box=el('input');
 box.type='checkbox';
 const card=el('label',undefined,'trade-card'),identity=propertyIdentity(tile);
 if(asset.mortgage)identity.querySelector('.property-identity-text').append(el('small','Hipotecada · '+(state.mortgageLimit-asset.mortgageLaps)+' vueltas restantes'));
 card.append(identity,box);
 box.disabled=state.assets.some((other,j)=>state.board[j].group===tile.group&&other.level>0);
 if(box.disabled)identity.querySelector('.property-identity-text').append(el('small','Grupo con edificios'));
 box.checked=!box.disabled&&checked;
 card.style.setProperty('--band',groupColor(tile));
 return {card,box};
}
function trade(q,offer){
 const current=me(), grid=el('div',undefined,'trade-grid');
 function column(p,recipient,bundle={}){
  const f=el('fieldset',undefined,'trade-editor');
  f.append(el('legend','Entrega de '+p.name,'visually-hidden'),tradeParty(p,recipient));
  const cash=el('input'), cards=el('input');
  for(const [node,max,value] of [[cash,p.cash,bundle.cash],[cards,p.cards,bundle.cards]]){node.type='number';node.min=0;node.max=max;node.step=1;node.value=value||0;}
  const slider=el('input');slider.type='range';slider.min=0;slider.max=p.cash;slider.step=1;slider.value=cash.value;
  slider.oninput=()=>{cash.value=slider.value;};cash.oninput=()=>{slider.value=cash.value;};
  const adjustment=el('details',undefined,'trade-adjustment');
  adjustment.append(el('summary','Ajustar monto'),field('Ajustar efectivo de '+p.name,slider));
  f.append(field('Efectivo ($)',cash),el('small','Saldo: '+money(p.cash,true),'muted'),adjustment);
  if(p.cards)f.append(field('Salvoconductos',cards));
  const boxes=[],properties=el('div',undefined,'trade-properties');
  state.assets.forEach((a,i)=>{
   if(a.owner!==p.id)return;
   const {card,box}=tradePropertyChoice(i,Boolean(bundle.ids?.includes(i)));
   boxes.push([i,box]);properties.append(card);
  });
  if(boxes.length)f.append(el('strong','Propiedades','trade-properties-title'),properties);
  else f.append(el('p','Sin propiedades para ofrecer.','muted'));
  grid.append(f);
  return ()=>({cash:Number(cash.value),cards:Number(cards.value),ids:boxes.filter(([,b])=>b.checked).map(([i])=>i)});
 }
 const give=column(current,q,offer?.get),get=column(q,current,offer?.give);
 open('Proponer intercambio',el('p','Elige lo que entrega cada jugador.','muted'),grid,button(offer?'Enviar contraoferta':'Enviar oferta',async()=>{
  if(await action('offer',{target:q.id,give:give(),get:get(),counter:offer?.id}))$('dialog').close();
 },'primary'));
}
function resetBalances(){
 for(const change of balanceChanges.values())clearTimeout(change.timer);
 balanceChanges.clear();lastBalances.clear();balanceRoom='';$('balanceAnnouncement').textContent='';
}
function trackBalances(){
 if(balanceRoom!==state.code){resetBalances();balanceRoom=state.code;}
 const announcements=[];
 for(const p of state.players){
  const previous=lastBalances.get(p.id);
  lastBalances.set(p.id,p.cash);
  if(previous===undefined||previous===p.cash)continue;
  const prior=balanceChanges.get(p.id);
  if(prior)clearTimeout(prior.timer);
  const amount=p.cash-previous, change={amount,at:Date.now()};
  change.timer=setTimeout(()=>{
   if(balanceChanges.get(p.id)===change){change.node?.remove();balanceChanges.delete(p.id);}
  },balanceDuration);
  balanceChanges.set(p.id,change);
  announcements.push(p.name+(amount>0?' ganó ':' perdió ')+money(Math.abs(amount),true));
 }
 if(announcements.length)$('balanceAnnouncement').textContent=announcements.join('. ');
}
function balance(p){
 const wrapper=el('div',undefined,'player-balance'), change=balanceChanges.get(p.id);
 const value=el('strong',money(p.cash,true),'balance-value');
 if(change){
  const direction=change.amount>0?'gain':'loss';
  const delta=el('span',(change.amount>0?'+':'−')+money(Math.abs(change.amount),true),'balance-delta '+direction);
  delta.setAttribute('aria-hidden','true');
  delta.style.animationDelay=value.style.animationDelay='-'+Math.max(0,Date.now()-change.at)+'ms';
  value.classList.add(direction);change.node=delta;wrapper.append(value,delta);
 }else wrapper.append(value);
 return wrapper;
}
function financialPanel(){
 const p=me(),content=el('div',undefined,'stack'),owned=state.assets.flatMap((asset,i)=>asset.owner===p.id?[{asset,tile:state.board[i]}]:[]);
 const cities=owned.filter(item=>item.tile.type==='city'),hubs=owned.filter(item=>item.tile.type==='hub'),services=owned.filter(item=>item.tile.type==='service');
 const groups=new Set(cities.filter(item=>state.board.every((tile,i)=>tile.type!=='city'||tile.group!==item.tile.group||state.assets[i].owner===p.id)).map(item=>item.tile.group));
 const buildings=cities.reduce((n,item)=>n+(item.asset.level===5?0:item.asset.level),0),hotels=cities.filter(item=>item.asset.level===5).length;
 const loan=p.loan&&['active','due'].includes(p.loan.status)?p.loan:null;
 const propertyValue=owned.reduce((sum,{asset,tile})=>sum+tile.price-(asset.mortgage?Math.ceil(Math.floor(tile.price/2)*1.1):0)+asset.level*Math.floor((tile.buildingCost||Math.ceil(tile.price/2))/2),0);
 content.append(tradeParty(p,p,'Resumen financiero'));
 const facts=[['Efectivo',money(p.cash,true)],['Terrenos',cities.length],['Países completos',groups.size],['Aeropuertos',hubs.length],['Empresas',services.length],
  ['Casas / hoteles',buildings+' / '+hotels],['Hipotecas',owned.filter(item=>item.asset.mortgage).length],['Valor neto de propiedades',money(propertyValue,true)],
  ['Préstamo pendiente',loan?money(loan.balance,true)+' · '+loan.remainingLaps+' vueltas':'Ninguno'],
  ['Deuda vencida',state.phase==='debt'&&state.players[state.turn].id===p.id?money(state.debt.amount,true):'Ninguna'],
  ['Patrimonio neto',money(p.cash+propertyValue-(loan?.balance||0)-(state.phase==='debt'&&state.players[state.turn].id===p.id&&!state.debt.loanId?state.debt.amount:0),true)]];
 for(const [label,value] of facts){const row=el('div',undefined,'lobby-setting');row.append(el('span',label),el('strong',String(value)));content.append(row);}
 if(loan&&loan.remainingLaps<=1)content.append(el('p',loan.status==='due'?'Tu préstamo ha vencido.':'Tu préstamo vence en la próxima vuelta.','debt-balance'));
 if(loan&&state.players[state.turn].id===p.id&&!p.out&&!['finished','auction'].includes(state.phase)){
  const amount=el('input');amount.type='number';amount.min=1;amount.max=Math.min(p.cash,loan.balance);amount.step=1;amount.value=amount.max;
  const payButton=button('Abonar préstamo',async()=>{if(!amount.reportValidity())return;if(await action('repayLoan',{amount:Number(amount.value)}))financialPanel();},'primary');
  payButton.disabled=Number(amount.max)<1;
  content.append(field('Abono parcial o total ($)',amount),payButton);
 }
 const history=(state.transactions||[]).filter(entry=>entry.player===p.id).reverse();
 const names={roll:'Movimiento',buy:'Compra',bid:'Puja',tick:'Subasta o turno',mortgage:'Hipoteca',redeem:'Levantar hipoteca',build:'Construcción',sell:'Venta de mejora',accept:'Intercambio',takeLoan:'Préstamo',repayLoan:'Abono de préstamo',settle:'Pago de deuda',bankrupt:'Quiebra',rob:'Robo estratégico',bail:'Fianza',leave:'Salida'};
 content.append(el('strong','Historial de operaciones'));
 if(!history.length)content.append(el('p','Todavía no hay operaciones.','muted'));
 for(const entry of history){
  const parts=[new Date(entry.at).toLocaleTimeString('es'),names[entry.operation]||entry.operation];
  if(entry.cashDelta)parts.push((entry.cashDelta>0?'+':'−')+money(Math.abs(entry.cashDelta),true));
  if(entry.properties.length)parts.push(entry.properties.join(', '));
  if(entry.loanStatus&&entry.operation!=='rob')parts.push('Préstamo: '+money(entry.loanBalance,true)+' ('+({active:'activo',due:'vencido',paid:'pagado',defaulted:'impagado'}[entry.loanStatus]||entry.loanStatus)+')');
  content.append(el('p',parts.join(' · '),'finance-entry'));
 }
 open('Panel financiero',content);
}
function roster() {
 $('players').replaceChildren(...state.players.map(p=>{
  const row=el('div',undefined,'player-row');
  if(p.id===state.players[state.turn].id)row.classList.add('active');
  const who=button(p.name,()=>details(p),'name');who.prepend(badge(p));row.append(who,balance(p));
  row.append(el('small',p.departed?'Salió de la sala':p.out?'En quiebra':(p.online?'Conectado':p.away?'Ausente · Turnos omitidos':'Reconectando')+(p.debtPending?' · Deuda pendiente':'')+(state.rules.teams?(p.team?' · Noche':' · Alba'):'')+(p.jail?' · Cárcel':'')+(p.vacation?' · Pierde próximo turno':'')+' · '+p.cards+' 🗝','muted'));
  const controls=el('div',undefined,'actions');
  if(p.id!==state.me&&!p.out&&!me().out&&state.phase!=='finished'){
   if(state.rules.tradeOutside||state.players[state.turn].id===state.me)controls.append(button('⇄ Negociar',()=>trade(p)));
   if(p.id===state.players[state.turn].id&&!state.gifts.includes(state.me))controls.append(button('+1 min',()=>action('gift')));
  }
  row.append(controls);
  row.onpointerenter=()=>document.querySelectorAll('.tile').forEach(t=>t.classList.toggle('highlight',t.dataset.owner===p.id));
  row.onpointerleave=()=>document.querySelectorAll('.highlight').forEach(t=>t.classList.remove('highlight'));
  return row;
 }));
 $('offers').replaceChildren(...state.offers.map(o=>offerArrow(o)));
 if(!state.offers.length)$('offers').append(el('p','Sin ofertas pendientes.','muted'));
 const finance=$('financialSummary');finance.hidden=state.rules.map!=='world';
 if(!finance.hidden){
  const loan=me().loan;
  finance.replaceChildren(button('📊 Panel financiero',financialPanel));
  if(loan&&['active','due'].includes(loan.status))finance.append(el('p','Préstamo: '+money(loan.balance,true)+' · '+(loan.status==='due'?'vencido':loan.remainingLaps+' vueltas restantes'),loan.remainingLaps<=1?'debt-balance':'muted'));
 }
 renderPortfolio();renderTradeAlert();
}
function renderPortfolio(){
 const groups=new Map();
 state.assets.forEach((a,i)=>{
  if(a.owner!==state.me)return;
  const t=state.board[i], set=groups.get(t.group)||[];
  const card=el('div',undefined,'portfolio-card');
  const entry=button('',()=>property(i),'portfolio-title');
  entry.append(tileIdentityIcon(t,'portfolio-flag','portfolio-icon','Bandera de '+t.country));
  const text=el('span',undefined,'portfolio-info');
  const rent=a.currentRent===0?money(0,true):t.type==='service'?a.currentRent+' × tirada':money(a.currentRent,true);
  text.append(el('strong',t.name),el('small','Alquiler: '+rent+(a.level?' · '+(a.level===5?'Hotel':a.level+' '+(a.level===1?'casa':'casas')):'')+(a.mortgage?' · Hipotecada: '+(state.mortgageLimit-a.mortgageLaps)+' vueltas':me().jail?' · En cárcel':'')));
  entry.append(text);card.append(entry,propertyControls(i));set.push(card);
  groups.set(t.group,set);
 });
 const container=$('portfolio');
 container.replaceChildren(...Array.from(groups.entries()).sort(([a],[b])=>a-b).map(([group,buttons])=>{
  const set=el('div',undefined,'portfolio-set');
  set.style.setProperty('--band',groupColor(groupTile(group)));set.append(...buttons);return set;
 }));
 if(!groups.size)container.append(el('p','Todavía no tienes propiedades.','muted'));
}
function renderTradeAlert(){
 const bar=$('tradeAlert'), offer=state.phase!=='finished'&&state.offers.find(o=>o.to===state.me);
 bar.hidden=!offer;
 if(!offer)return;
 bar.replaceChildren(el('strong','Nueva oferta'),offerArrow(offer));
}
const tabs={history:'historyTab',global:'chatTab',team:'teamTab'};
for(const [mode,id] of Object.entries(tabs))$(id).onclick=()=>{feed=mode;renderFeed(true);};
$('chatForm').onsubmit=async e=>{
 e.preventDefault();const input=$('chatForm').elements.message;
 if(input.value.length>input.maxLength){alertText('El mensaje supera el límite de '+input.maxLength+' caracteres.');return;}
 if(await action('chat',{message:input.value,team:feed==='team'})){input.value='';if(feed==='history'){feed='global';renderFeed(true);}}
};
function renderFeed(force=false) {
 $('teamTab').hidden=!state.rules.teams;
 const input=$('chatForm').elements.message;input.maxLength=feed==='team'?300:80;
 input.setAttribute('aria-label',feed==='team'?'Mensaje de equipo, máximo 300 caracteres':'Mensaje global, máximo 80 caracteres');
 for(const [mode,id] of Object.entries(tabs))$(id).classList.toggle('selected',feed===mode);
 const entries=feed==='history'?state.log:state.chat.filter(m=>feed==='global'?m.team===null:m.team===me().team).map(m=>m.name+' · '+m.message);
 const node=$('feed'), signature=JSON.stringify(entries);
 if(force||node.dataset.sig!==signature) {
  const bottom=node.scrollHeight-node.clientHeight-node.scrollTop<44;
  node.dataset.sig=signature;node.replaceChildren(...entries.map(t=>el('p',t)));
  if(force||bottom)node.scrollTop=node.scrollHeight;
 }
}
let announcementRoom='',lastAnnouncement=0,announcementTimer,currentAnnouncement;
const announcementQueue=[];
function resetAnnouncements(){
 clearTimeout(announcementTimer);announcementTimer=null;currentAnnouncement=null;announcementRoom='';lastAnnouncement=0;
 announcementQueue.length=0;$('achievement').hidden=true;$('achievement').replaceChildren();
 if($('bankruptcy').open)$('bankruptcy').close();
 $('bankruptcy').hidden=true;$('bankruptcy').replaceChildren();
}
function finishAnnouncement(){
 if(currentAnnouncement?.bankruptcy){$('bankruptcy').close();$('bankruptcy').hidden=true;}
 else $('achievement').hidden=true;
 announcementTimer=null;currentAnnouncement=null;showAnnouncement();maybeShowVictory();
}
function showAnnouncement(){
 if(announcementTimer||!announcementQueue.length||state.phase==='auction')return;
 const event=announcementQueue.shift(), player=person(event.player), panel=$('achievement');
 currentAnnouncement=event;
 if(event.bankruptcy){
  const dialog=$('bankruptcy'),card=el('div',undefined,'bankruptcy-card'),stage=el('div',undefined,'bankruptcy-stage');
  const image=tokenImage(player.icon,'Ficha de '+player.name);image.className='bankruptcy-token';
  const tears=el('span',undefined,'bankruptcy-tears');tears.setAttribute('aria-hidden','true');
  tears.append(el('span'),el('span'));stage.append(image,tears);
  const copy=el('div',undefined,'bankruptcy-copy'),title=el('strong',player.name+' entró en bancarrota');
  title.id='bankruptcyTitle';copy.append(el('span','Fin de la partida para','bankruptcy-label'),title);
  card.append(stage,copy);dialog.replaceChildren(card);dialog.hidden=false;dialog.showModal();
  announcementTimer=setTimeout(finishAnnouncement,4000);
  return;
 }
 if(event.card){
  const card=el('div',undefined,'draw-popup'), copy=el('div',undefined,'draw-copy'), art=el('div',undefined,'draw-card');
  const image=tokenImage(player.icon,'Ficha de '+player.name);image.className='draw-token';
  copy.append(el('span',event.card.deck,'draw-label'),el('strong',player.name),el('p',event.card.text));
  art.append(el('span',event.card.deck,'draw-card-title'),el('span',event.card.deck==='Suerte'?'?':'▣','draw-symbol'),image);
  card.append(copy,art);panel.replaceChildren(card);panel.hidden=false;
  announcementTimer=setTimeout(finishAnnouncement,4000);
  return;
 }
 const card=el('div',undefined,'achievement-card'), image=tokenImage(player.icon,'Ficha de '+player.name);
 image.className='achievement-token';
 const copy=el('div',undefined,'achievement-copy');
 copy.append(el('span',event.groups.length?'¡Grupo completo!':'¡Nueva propiedad!','achievement-label'),el('strong',player.name));
 if(event.property!==null)copy.append(el('p','Compró '+state.board[event.property].name));
 for(const group of event.groups){
  const tile=groupTile(group),tag=el('span','Grupo de '+tile.country+' completo','achievement-group');tag.style.setProperty('--band',groupColor(tile));copy.append(tag);
 }
 card.append(image,copy);panel.replaceChildren(card);panel.hidden=false;
 announcementTimer=setTimeout(finishAnnouncement,4000);
}
function renderAnnouncements(){
 if(announcementRoom!==state.code){resetAnnouncements();announcementRoom=state.code;}
 if(state.phase==='auction'&&currentAnnouncement){
  clearTimeout(announcementTimer);announcementTimer=null;announcementQueue.unshift(currentAnnouncement);
  if(currentAnnouncement.bankruptcy){$('bankruptcy').close();$('bankruptcy').hidden=true;}
  else $('achievement').hidden=true;
  currentAnnouncement=null;
 }
 for(const event of state.announcements){
  if(event.id>lastAnnouncement&&serverNow()-event.at<4000)announcementQueue.push(event);
  lastAnnouncement=Math.max(lastAnnouncement,event.id);
 }
 showAnnouncement();
}
let victoryRoom='';
$('bankruptcy').addEventListener('cancel',event=>event.preventDefault());
function maybeShowVictory(){
 if(state?.phase!=='finished'||victoryRoom===state.code||currentAnnouncement?.bankruptcy||announcementQueue.some(event=>event.bankruptcy))return;
 victoryRoom=state.code;playEffect('victory');showVictory();
}
function showVictory(){
 if(currentAnnouncement?.bankruptcy||announcementQueue.some(event=>event.bankruptcy)){alertText('Espera a que termine el aviso de bancarrota.');return;}
 const winners=$('victoryWinners'), ranking=$('victoryRanking');
 winners.replaceChildren(...state.winners.map(id=>{
  const p=person(id), item=el('div',undefined,'victory-winner'), stage=el('span',undefined,'victory-stage');
  stage.style.setProperty('--token',p.color);
  const image=tokenImage(p.icon,'Ficha de '+p.name);image.className='victory-token';
  stage.append(image);item.append(stage,el('strong',p.name));return item;
 }));
 const entries=state.eliminations.map(({player,reason})=>{
  const p=person(player), item=el('li');
  item.append(badge(p),el('strong',p.name),el('small',reason==='left'?'Abandonó':'En quiebra'));return item;
 });
 ranking.replaceChildren(...entries);
 if(!entries.length)ranking.append(el('li','Sin eliminaciones'));
 const dialog=$('victory');dialog.hidden=false;if(!dialog.open)dialog.showModal();
}
$('closeVictory').onclick=()=>$('victory').close();
$('victory').addEventListener('close',()=>$('victory').hidden=true);
let lastMatch='',lastLobby='';
function render() {
 syncMusic();
 $('home').hidden=!!state;$('toolbar').hidden=!state;$('lobby').hidden=state?.phase!=='lobby';$('match').hidden=!state?.board;
 if(!state||state.phase!=='auction')$('auctionPanel').hidden=true;
 if(!state){
  if(turnFrame)cancelAnimationFrame(turnFrame);turnFrame=0;$('turnIndicator').hidden=true;
  lastMatch='';lastLobby='';shownSpecialKey='';feed='history';mobileChatOpened=false;$('match').dataset.mobilePanel='actions';
  for(const item of $('mobileGameNav').children)item.setAttribute('aria-pressed',String(item.dataset.panel==='actions'));
  $('tradeAlert').hidden=true;if($('victory').open)$('victory').close();$('victory').hidden=true;victoryRoom='';resetAnnouncements();resetBalances();resetSpeech();return;
 }
 if(!state.board){const signature=JSON.stringify(state);if(lastLobby!==signature){lastLobby=signature;renderLobby();}return;}
 $('match').classList.toggle('world-mode',state.rules.map==='world');
 $('boardTools').hidden=state.rules.map!=='world';
 $('centerCode').textContent='Sala · '+state.code;
 const signature=JSON.stringify(state);
 if(lastMatch===signature){updateClock();return;}
 lastMatch=signature;
 trackBalances();drawBoard();renderSpeech();moves();renderAuction();roster();renderFeed();renderAnnouncements();syncSpecialDialog();
 maybeShowVictory();
}
setInterval(poll,850);setInterval(updateClock,250);setInterval(refreshRoomList,5000);poll();void refreshRoomList();
