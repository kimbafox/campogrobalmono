const special = (name, type, amount = 0) => ({name, type, amount});
const place = (name, country, price, history) => ({name, country, price, history, era:'Historia latinoamericana', type:'city'});
const hub = (name, country) => ({name, country, group:8, price:200, type:'hub'});
const service = name => ({name, group:9, price:150, type:'service'});
const start = special('Inicio de ruta','start');
const jail = special('Cárcel / De visita','jail');
const rest = special('Vacaciones','rest');
const arrest = special('Ir a la cárcel','arrest');
const news = special('Suerte','news');
const fund = special('Arca comunal','fund');
const classic = [
 start,
 place('Tiwanaku','Bolivia',60,'Centro político y espiritual de la cultura tiwanaku, cerca del lago Titicaca.'),
 fund,
 place('Sucre','Bolivia',60,'En la entonces Chuquisaca se proclamó la independencia boliviana en 1825.'),
 special('Impuesto municipal','tax',150),
 hub('El Alto','Bolivia'),
 place('Cusco','Perú',100,'Fue la capital del Imperio inca y punto de partida de caminos hacia distintas regiones andinas.'),
 news,
 place('Arequipa','Perú',100,'Su centro histórico conserva construcciones de sillar volcánico.'),
 place('Lima','Perú',120,'Su centro histórico reúne edificios de la época virreinal y republicana.'),
 jail,
 place('Putre','Chile',140,'En su entorno se conservan tramos del sistema vial andino.'),
 service('Energía de los Andes'),
 place('Valparaíso','Chile',140,'Su puerto fue una escala importante de las rutas marítimas del Pacífico.'),
 place('Maipú','Chile',160,'La batalla de Maipú, en 1818, consolidó la independencia chilena.'),
 hub('El Dorado','Colombia'),
 place('Santa Marta','Colombia',180,'Su puerto conecta la costa caribeña con el interior de la región.'),
 fund,
 place('Cartagena','Colombia',180,'Sus fortificaciones protegían un puerto estratégico del Caribe colonial.'),
 place('Bogotá','Colombia',200,'Fue capital de la Gran Colombia y es capital de Colombia.'),
 rest,
 place('Quito','Ecuador',220,'Su centro histórico conserva iglesias y plazas de la época colonial.'),
 news,
 place('Cuenca','Ecuador',220,'Su centro histórico reúne arquitectura y espacios urbanos tradicionales andinos.'),
 place('Guayaquil','Ecuador',240,'Su puerto ha sido un punto importante de comercio en la costa del Pacífico.'),
 hub('Santiago','Chile'),
 place('Oaxaca','México',260,'Su centro histórico conserva arquitectura y tradiciones culturales del sur de México.'),
 place('Guanajuato','México',260,'Su historia está vinculada con la minería y la independencia mexicana.'),
 service('Agua del Altiplano'),
 place('Ciudad de México','México',280,'Su centro histórico se asienta sobre la antigua ciudad de México-Tenochtitlan.'),
 arrest,
 place('Salvador de Bahía','Brasil',300,'Fue la primera capital del Brasil colonial y conserva un centro histórico reconocido.'),
 place('Río de Janeiro','Brasil',300,'Fue capital de Brasil y es conocida por su puerto y sus paisajes.'),
 fund,
 place('Brasilia','Brasil',320,'La capital brasileña fue inaugurada en 1960 con un plan urbano moderno.'),
 hub('Ezeiza','Argentina'),
 news,
 place('Córdoba','Argentina',350,'La Manzana Jesuítica reúne edificios históricos vinculados con la educación colonial.'),
 special('Impuesto patrimonial','tax',100),
 place('Buenos Aires','Argentina',400,'Fue capital del Virreinato del Río de la Plata y escenario de la Revolución de Mayo.'),
];
function repriced(name,price) {
 const tile=classic.find(t=>t.type==='city'&&t.name===name);
 if(!tile)throw new Error('Terreno desconocido: '+name);
 return {...tile,price};
}
const global = [
 start,
 repriced('Tiwanaku',60), fund, repriced('Sucre',60),
 special('Impuesto municipal','tax',150), repriced('Cusco',80), hub('El Alto','Bolivia'),
 repriced('Arequipa',100), repriced('Lima',100), news, repriced('Quito',120), repriced('Cuenca',120),
 jail,
 repriced('Putre',140), repriced('Valparaíso',140), service('Energía de los Andes'),
 repriced('Maipú',160), place('Antofagasta','Chile',160,'Su puerto estuvo ligado a la industria salitrera del norte.'),
 hub('Santiago','Chile'), repriced('Santa Marta',180), fund, repriced('Cartagena',180),
 service('Gas del Pacífico'), repriced('Bogotá',200),
 rest,
 place('Montevideo','Uruguay',220,'La capital uruguaya conserva un casco histórico junto a su puerto.'),
 news,
 place('Colonia del Sacramento','Uruguay',220,'Su barrio histórico conserva vestigios de la época colonial.'),
 fund,
 place('Punta del Este','Uruguay',240,'La ciudad costera se encuentra en la península entre el Río de la Plata y el Atlántico.'),
 hub('El Dorado','Colombia'),
 place('Asunción','Paraguay',260,'La capital paraguaya se encuentra a orillas del río Paraguay.'),
 place('Encarnación','Paraguay',260,'La ciudad se sitúa junto al río Paraná, cerca de las misiones jesuíticas.'),
 service('Agua del Altiplano'), repriced('Oaxaca',280), repriced('Ciudad de México',280),
 arrest,
 {...repriced('Salvador de Bahía',300),name:'Salvador'}, repriced('Río de Janeiro',300), fund,
 repriced('Brasilia',320), place('Recife','Brasil',320,'La ciudad portuaria es conocida por sus ríos, puentes y patrimonio histórico.'),
 hub('Ezeiza','Argentina'), repriced('Córdoba',350), news,
 place('Mendoza','Argentina',350,'Fue la base desde la que se preparó el Ejército de los Andes.'),
 special('Impuesto patrimonial','tax',100), repriced('Buenos Aires',400),
];
const worldPlace = (name,country,price) => ({name,country,price,type:'city',era:'Potencias Mundiales',
 baseRent:Math.max(4,Math.floor(price/12)),buildingCost:Math.ceil(price/2),mortgageValue:Math.floor(price/2),
 rents:[1,2,5,15,35,60,90].map(multiplier=>Math.max(4,Math.floor(price/12))*multiplier)});
const worldHub = (name,country) => ({name,country,price:350,type:'hub'});
const worldService = name => ({name,price:250,type:'service'});
const robbery = special('Robo estratégico','robbery');
const loan = special('Préstamo bancario','loan');
const world = [
 start,worldPlace('Tiwanaku','Bolivia',60),fund,worldPlace('Sucre','Bolivia',80),worldPlace('La Paz','Bolivia',100),
 special('Impuesto municipal','tax',150),worldPlace('Cusco','Perú',120),worldPlace('Arequipa','Perú',140),
 worldHub('El Alto','Bolivia'),worldPlace('Lima','Perú',160),news,
 worldPlace('Santa Marta','Colombia',180),worldPlace('Cartagena','Colombia',200),worldService('Empresa de electricidad'),
 worldPlace('Bogotá','Colombia',220),worldPlace('Medellín','Colombia',240),
 jail,worldPlace('Putre','Chile',260),news,worldPlace('Valparaíso','Chile',280),worldPlace('Maipú','Chile',300),
 worldService('Empresa de agua'),worldPlace('Córdoba','Argentina',320),worldPlace('Mendoza','Argentina',340),
 worldHub('Santiago','Chile'),worldPlace('Buenos Aires','Argentina',360),loan,
 worldPlace('Oaxaca','México',380),worldPlace('Guanajuato','México',400),robbery,
 worldPlace('Ciudad de México','México',420),worldPlace('Mérida','México',440),
 rest,worldPlace('Salvador','Brasil',460),fund,worldPlace('Río de Janeiro','Brasil',480),worldPlace('Brasilia','Brasil',500),
 worldService('Empresa de gas'),worldPlace('Madrid','España',520),worldPlace('Barcelona','España',540),
 worldHub('Barajas','España'),worldPlace('Sevilla','España',560),news,
 worldPlace('Berlín','Alemania',580),worldPlace('Múnich','Alemania',600),robbery,
 worldPlace('Hamburgo','Alemania',620),worldPlace('Colonia','Alemania',640),
 arrest,worldPlace('Moscú','Rusia',660),loan,worldPlace('San Petersburgo','Rusia',680),worldPlace('Kazán','Rusia',700),
 worldService('Empresa de telecomunicaciones'),worldPlace('Pekín','China',720),worldPlace('Shanghái','China',740),
 worldHub('Pekín Capital','China'),worldPlace('Cantón','China',760),worldPlace('Chengdu','China',780),news,
 worldPlace('Nueva York','Estados Unidos',800),special('Impuesto patrimonial','tax',200),
 worldPlace('Chicago','Estados Unidos',850),worldPlace('Los Ángeles','Estados Unidos',900)
];
function countryGroups(board) {
 const countries=[...new Set(board.filter(tile=>tile.type==='city').map(tile=>tile.country))];
 const groups=new Map(countries.map((name,index)=>[name,index]));
 return board.map(tile=>{
  if(tile.type==='city')return {...tile,group:groups.get(tile.country)};
  if(tile.type==='hub')return {...tile,group:countries.length};
  if(tile.type==='service')return {...tile,group:countries.length+1};
  return {...tile};
 });
}
const alternatives = {
 Bolivia: {
  Tiwanaku:['Coro','Su centro histórico conserva arquitectura colonial.'],
  Sucre:['Caracas','La capital venezolana se encuentra en un valle al pie del Ávila.'],
  'La Paz':['Mérida de Venezuela','Ciudad andina cercana a la Sierra Nevada de Mérida.'],
  'El Alto':['Maiquetía','Aeropuerto internacional que sirve a Caracas.']
 },
 Perú: {
  Cusco:['Jerusalén','Ciudad histórica situada en las montañas de Judea.'],
  Arequipa:['Haifa','Ciudad portuaria situada junto al monte Carmelo.'],
  Lima:['Tel Aviv','Ciudad situada en la costa mediterránea.']
 }
};
function variant(map,choices={}) {
 return module.exports[map].map(tile=>{
  const replacement=map!=='classic'&&choices[tile.country]&&alternatives[tile.country]?.[tile.name];
  if(!replacement)return {...tile};
  const country=tile.country==='Bolivia'?'Venezuela':'Israel';
  return {...tile,name:replacement[0],country,history:replacement[1],era:'Lugares del mundo'};
 });
}
module.exports = {
 classic:countryGroups(classic),
 global:countryGroups(global),
 world:countryGroups(world)
};
Object.defineProperty(module.exports,'variant',{value:variant});
