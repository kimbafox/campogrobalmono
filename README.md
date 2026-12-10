# Campo Grobal

Juego de mesa web multijugador para 2 a 8 personas, ambientado en sitios históricos latinoamericanos. La moneda del juego son dólares ($). Incluye un frontend HTML, CSS y JavaScript, dados 3D basados en el código de `dados/` y un servidor en Node.js.

Las banderas proceden de [flag-icons](https://github.com/lipis/flag-icons), de Panayiotis Lipiridis, bajo licencia MIT incluida en el paquete.

## Estructura del ZIP

- `frontend/index.html` contiene el menú, la sala y el tablero.
- `frontend/style.css` contiene el diseño cómic de toda la interfaz.
- `frontend/app.js` conecta la interfaz con la API multijugador.
- `frontend/jugadores/` contiene las imágenes del catálogo de fichas.
- `backend/server.js` sirve el frontend y recibe las acciones de las salas.
- `backend/game.js` aplica las reglas de juego y la economía en dólares.
- `backend/board.js` contiene los tableros y las fichas históricas.
- `tests/game.test.js` verifica los archivos web, la API y las reglas de juego.

## Iniciar

1. Descomprime el ZIP.
2. Abre una terminal en la carpeta extraída. Necesitas Node.js 18 o posterior.
3. Desde la carpeta que contiene `package.json`, ejecuta `npm install` y luego `npm start`. El inicio compila los dados 3D; abre `http://localhost:3000`.
4. Escribe tu nombre y crea una partida o elige una de «Salas activas». El anfitrión puede establecer una contraseña opcional de 4 a 64 caracteres al crearla; compártela por separado. Antes de entrar se muestran el mapa, los ajustes y las fichas; la contraseña se solicita solo si la sala está protegida. También puedes buscar una sala por código o usar su enlace.
5. En la sala de espera, abre «Elegir ficha y equipo» para cambiar la ficha asignada por una disponible. Cada imagen solo puede pertenecer a un jugador; el color de identificación se asigna automáticamente.
6. Antes de iniciar, el anfitrión puede expulsar a otro jugador desde la lista de la sala de espera. Si quedan al menos dos personas, su ficha queda libre y puede volver a entrar con el código y, si corresponde, la contraseña. No se puede expulsar durante la partida.

Para probar con dos jugadores en la misma computadora, abre una ventana normal y una privada. En la misma red, todos deben usar la dirección IP local de la computadora que ejecuta el servidor, con el puerto 3000. Crea la sala desde esa dirección para que el enlace que copies sea accesible a tus invitados. Para invitar a personas por Internet, despliega el servidor en un alojamiento Node.js con URL pública. El servidor admite la variable de entorno `PORT`.

## Partida

- El anfitrión configura entre $100 y $10.000 de efectivo inicial por jugador. Por defecto son $1.500. También decide si se pueden iniciar intercambios fuera del turno.
- En «Configurar partida», antes de empezar, el anfitrión puede activar el cobro doble por caer en Salida y el bote de Vacaciones, y ajustar la fianza de la cárcel entre $0 y $1.000 (por defecto $50). Ambas opciones de Salida doble y bote están desactivadas inicialmente.
- Al pasar por Salida o caer en ella se cobran $200; si está activada la opción de Salida doble, caer exactamente allí paga $400 en total. Ir directamente a la cárcel no paga por pasar por Salida.
- Una llegada normal a «Cárcel / De visita» no tiene penalización. Si te envían preso, puedes pagar la fianza, usar un salvoconducto o intentar sacar dobles durante tres turnos. Si fallas el tercer intento, pagas la fianza y avanzas con esa tirada; si no puedes pagar, debes resolver la deuda primero. Mientras estés preso no cobras alquileres.
- Al caer en Vacaciones recibes $150 y pierdes tu siguiente turno, incluso si sacaste dobles. Si está activado el bote, también recibes los impuestos y multas acumulados.
- «Suerte» y «Arca comunal» usan mazos separados y barajados con cartas originales del juego: cobros, multas, pagos, mantenimiento de casas y hoteles, movimientos y salvoconductos. Cada carta aparece durante cuatro segundos en una ventana central con la ficha del jugador y queda en el registro. Si hay una subasta, el aviso espera hasta que termine. Las cartas se devuelven al final del mazo; los salvoconductos se conservan hasta usarlos, y se pueden intercambiar.
- La subasta aparece en una ventana central para todos los jugadores y muestra la propiedad, su bandera cuando tiene país, precio y alquileres, además de la ficha de quien lidera. En celulares horizontales, la tarjeta y los botones de puja aparecen lado a lado. Cada puja aumenta el precio en $1, $50 o $100 y reinicia el reloj de 7 segundos. Al agotarse, gana la última puja; si nadie puja, la propiedad queda libre. El efectivo comprometido se reserva hasta que te superen o termine la subasta.
- El panel «Mis propiedades» agrupa tus títulos por color. Durante una deuda, «Hipotecar / vender» permite gestionar los títulos directamente y «Negociar» abre los intercambios. Se muestra el saldo que quedaría tras pagar; al reunir el importe se habilita «Pagar deuda».
- El catálogo de fichas está en la sala de espera. Los dados usan animaciones 3D y respetan la preferencia de movimiento reducido.
- Las fichas se desplazan por el tablero al cambiar de casilla; si varias coinciden, se muestran superpuestas. Con movimiento reducido se colocan directamente en su destino.
- Las tarjetas de lugares, aeropuertos y países intentan cargar fotografías libres de Wikimedia Commons al abrirse y muestran su autor y licencia. Para los países se usa una imagen de una ciudad representativa. Necesitan conexión a Internet; las empresas ficticias no tienen fotografía.

- En la sala de espera, el anfitrión elige en «Configurar partida» el tablero normal de 40 casillas o el internacional de 48 casillas con localidades latinoamericanas. El mapa no se puede cambiar después de iniciar. Los grupos determinan la construcción y los alquileres. En equipos, cada participante asigna su equipo desde «Elegir ficha y equipo».
- La sala de espera muestra una vista previa del mapa, los jugadores conectados y las reglas actuales. La contraseña se define al crear la sala y no aparece en el enlace ni en los ajustes públicos.
- Los terrenos de un mismo país comparten color y grupo de juego; ningún grupo de terrenos mezcla países. En el tablero normal hay ocho grupos: Bolivia y Argentina tienen dos terrenos cada uno; Perú, Chile, Colombia, Ecuador, México y Brasil tienen tres. El tablero internacional tiene diez grupos de dos a cuatro localidades de un mismo país. Cada tarjeta muestra la bandera del país. Los aeropuertos y las empresas forman grupos separados. La franja exterior identifica al propietario. En celulares gira la pantalla horizontalmente: junto al tablero, los botones «Acciones», «Jugadores», «Chat» y «Prop.» cambian el panel visible. «Ver casillas» permite abrir sus tarjetas con botones más grandes.
- En ambos tableros el alquiler de una empresa es cuatro veces la tirada si su titular posee una empresa, o diez veces si posee dos o más. El tablero internacional incluye electricidad, gas y agua.
- Al comprar o ganar una propiedad, y al completar individualmente un grupo de color, aparece un aviso animado de cuatro segundos con la ficha del jugador. Los grupos completados mediante intercambio también generan el aviso.
- Los cambios de saldo aparecen junto a cada jugador como una ganancia o pérdida animada. Si llegan varias operaciones entre actualizaciones, se muestra la variación neta. El logo del juego aparece en el inicio y en el encabezado; las animaciones respetan la preferencia de movimiento reducido.
- Abre las tarjetas del tablero para ver alquileres, precios y el progreso del grupo. Para comprar casas u hoteles debes poseer personalmente todos los terrenos del país, incluso en equipos, y ninguno puede estar hipotecado. Con construcción uniforme, primero se mejoran los terrenos con menos edificios; tras cuatro casas se puede comprar un hotel. En tu turno también puedes vender o hipotecar propiedades según las reglas.
- Usa «Negociar» para ofrecer efectivo, propiedades y salvoconductos. Cada ficha aparece junto a lo que entrega su jugador; las propiedades muestran su nombre y bandera cuando tienen país. Todos los jugadores pueden consultar las ofertas pendientes en «Intercambios», pero solo el destinatario puede aceptar, rechazar o enviar una contraoferta, y solo quien la envió puede retirarla.
- Los mensajes del chat global admiten hasta 80 caracteres y aparecen durante cuatro segundos en una burbuja sobre la ficha del remitente. El chat de equipo conserva su límite de 300 caracteres y no muestra burbujas públicas.
- Si te falta dinero para pagar una deuda, debes vender mejoras, hipotecar, negociar o declarar quiebra antes de continuar. El reloj se pausa mientras resuelves la deuda. Al declararte en quiebra, todas tus propiedades vuelven al banco sin hipotecas ni edificios y quedan disponibles para comprar.
- Una hipoteca vence cuando su propietario pasa o cae en Inicio por quinta vez después de hipotecar. Si no la levanta antes, el banco recupera la propiedad y vuelve a ponerla en venta. El plazo restante aparece en la propiedad y se conserva si se intercambia; a partir de entonces se cuentan las vueltas de su nuevo dueño.
- El reloj se aplica en el servidor. Cada jugador empieza con 30 segundos de reserva, hasta un máximo de 60. Cada otro jugador puede regalar un minuto por turno.
- Los datos de juego y los perfiles se conservan en memoria. Reiniciar el servidor los borra. La amistad y el bloqueo funcionan dentro de cada sala. Al recargar la misma pestaña dentro del plazo de reconexión, el jugador recupera su sesión.
- Tras 12 segundos sin comunicación se indica que el jugador está reconectando y se pausa su reloj de turno. Tiene tres minutos desde su última conexión para regresar; después abandona la sala. Las subastas siguen su reloj normal.
- La contraseña de sala se almacena como hash y limita los intentos fallidos; no sustituye una cuenta de usuario ni cifra la conexión. Para jugar por Internet, publica el servidor detrás de HTTPS y comparte el enlace y la contraseña de forma segura.
- La lista pública muestra salas activas, sus códigos, anfitriones, fichas, participantes y ajustes, incluso cuando están protegidas; nunca muestra la contraseña. Las partidas empezadas o salas llenas se pueden consultar, pero no admiten nuevas entradas.
- Al salir, o tras tres minutos sin reconectarse, el jugador abandona la sala. Si sale el anfitrión, el siguiente participante toma su lugar. Una sala se elimina cuando queda vacía o, si ya tuvo varios jugadores, cuando solo queda uno; una sala recién creada puede esperar con su anfitrión. Durante una partida, las propiedades de quien abandona vuelven al banco.

Ejecuta `npm test` para comprobar la comunicación entre dos clientes y las reglas cubiertas por las pruebas.

## Referencias históricas

- UNESCO, [Tiwanaku](https://whc.unesco.org/en/list/567/), [Qhapaq Ñan](https://whc.unesco.org/en/list/1459/) y [Quebrada de Humahuaca](https://whc.unesco.org/en/list/1116/).
- Instituto Nacional Sanmartiniano, [cronología de las campañas de independencia](https://sanmartiniano.cultura.gob.ar/noticia/cronologia-sanmartiniana/).
