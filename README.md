# Campo Grobal

Juego de mesa web multijugador para 2 a 12 personas, con mapas de localidades latinoamericanas y mundiales. La moneda del juego son dólares virtuales ($). Incluye un frontend HTML, CSS y JavaScript, dados 3D basados en el código de `dados/` y un servidor en Node.js.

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
4. Crea una partida o elige una de «Salas activas» y escribe tu nombre en la ventana que aparece. Al crearla, selecciona el mapa: Clásico admite hasta 6 jugadores, Continental hasta 8 y Potencias Mundiales hasta 12. El anfitrión puede establecer una contraseña opcional de 4 a 64 caracteres; compártela por separado. Antes de entrar se muestran el mapa, los ajustes y las fichas; la contraseña se solicita solo si la sala está protegida. También puedes buscar una sala por código o usar su enlace.
5. En la sala de espera, abre «Elegir ficha y equipo» para cambiar la ficha asignada por una disponible. Cada imagen solo puede pertenecer a un jugador; el color de identificación se asigna automáticamente.
6. Antes de iniciar, el anfitrión puede expulsar a otro jugador desde la lista de la sala de espera. Si quedan al menos dos personas, su ficha queda libre y puede volver a entrar con el código y, si corresponde, la contraseña. No se puede expulsar durante la partida.

Para probar con dos jugadores en la misma computadora, abre una ventana normal y una privada. En la misma red, todos deben usar la dirección IP local de la computadora que ejecuta el servidor, con el puerto 3000. Crea la sala desde esa dirección para que el enlace que copies sea accesible a tus invitados. Para invitar a personas por Internet, despliega el servidor en un alojamiento Node.js con URL pública. El servidor admite la variable de entorno `PORT`.

## Guía rápida: controles y jugabilidad

### Controles

- En el menú, usa «Crear partida», introduce un código o elige una sala activa; escribe tu nombre al confirmar. En la sala de espera puedes elegir tu ficha y, si la partida es por equipos, tu equipo. El anfitrión inicia la partida y configura sus reglas.
- Durante tu turno, sigue los botones del panel central: «Tirar dados», «Comprar» o «Subastar» cuando corresponda y, al terminar, «Terminar turno». Si sacas dobles, aparecerá «Tirar de nuevo».
- Haz clic o toca una casilla del tablero para abrir su tarjeta y consultar precio, alquiler y grupo. Usa «Anterior» y «Siguiente» para recorrer sus secciones sin desplazarte. En celular también puedes abrir «Ver casillas» para seleccionar una casilla desde una lista.
- El tablero se ajusta al espacio disponible para verse completo; en Potencias Mundiales, «Vista completa» restablece el tamaño y los botones +/− permiten ampliarlo y recorrerlo. En celulares, gira el dispositivo a horizontal para jugar y usa «Acciones», «Jugadores», «Chat» y «Prop.» para cambiar de panel. En vertical, el panel elegido aparece debajo del tablero.
- Una flecha del color del jugador en turno aparece fuera del tablero y sigue su ficha.
- Usa «Mis propiedades» para revisar tus títulos y las acciones disponibles, como construir, vender o hipotecar. «Negociar» permite proponer intercambios; las ofertas pendientes aparecen en «Intercambios».
- «Registro» muestra las jugadas y «Chat global» permite conversar. El botón de sonido activa o silencia la música y los efectos; «Salir» abandona la sala.

### Cómo se juega

1. Cada jugador comienza con el efectivo inicial definido para la partida. En tu turno, tira los dos dados y avanza tu ficha por el tablero.
2. Resuelve la casilla donde caigas: compra una propiedad libre o participa en su subasta si está habilitada; si pertenece a otro jugador, paga el alquiler. Las cartas, impuestos y casillas especiales también pueden cambiar tu saldo o movimiento.
3. Reúne todos los terrenos de un mismo grupo para construir casas y, después de cuatro casas, un hotel. Las construcciones aumentan el alquiler que pagarán los demás jugadores.
4. Administra tu dinero: negocia propiedades y salvoconductos, y vende mejoras o hipoteca propiedades si necesitas cubrir una deuda. Si no puedes resolverla, puedes declararte en quiebra y quedas fuera de la partida.
5. Gana quien siga en juego cuando los demás hayan quedado en quiebra. Evita quedarte sin efectivo y aprovecha tus propiedades para cobrar alquileres.

## Partida

- El anfitrión configura entre $100 y $10.000 de efectivo inicial por jugador. Por defecto son $1.500 en Clásico y Continental, y $3.500 en Potencias Mundiales. También decide si se pueden iniciar intercambios fuera del turno.
- En «Configurar partida», antes de empezar, el anfitrión puede activar el cobro doble por caer en Salida y añadir impuestos y multas de Suerte al bote de Vacaciones, y ajustar la fianza de la cárcel entre $0 y $1.000 (por defecto $50, o $100 en Potencias Mundiales). Ambas opciones están desactivadas inicialmente.
- Al pasar por Salida o caer en ella se cobran $200 en Clásico y Continental, o $400 en Potencias Mundiales; la opción de Salida doble duplica ese importe al caer exactamente allí. Ir directamente a la cárcel no paga por pasar por Salida.
- Una llegada normal a «Cárcel / De visita» no tiene penalización. Si te envían preso, puedes pagar la fianza, usar un salvoconducto o intentar sacar dobles durante tres turnos. Si fallas el tercer intento, pagas la fianza y avanzas con esa tirada; si no puedes pagar, debes resolver la deuda primero. Mientras estés preso no cobras alquileres.
- Los pagos de las cartas de Arca comunal se acumulan en el bote de Vacaciones, cuyo importe aparece en la casilla. Al caer allí recibes todo el bote, que vuelve a cero, y pierdes tu siguiente turno, incluso si sacaste dobles. Si se activa la opción adicional, también se acumulan los impuestos y las multas de Suerte.
- «Suerte» y «Arca comunal» usan mazos separados y barajados con cartas originales del juego: cobros, multas, pagos, mantenimiento de casas y hoteles, movimientos y salvoconductos. Cada carta aparece durante cuatro segundos en una ventana central con la ficha del jugador y queda en el registro. Si hay una subasta, el aviso espera hasta que termine. Las cartas se devuelven al final del mazo; los salvoconductos se conservan hasta usarlos, y se pueden intercambiar.
- La subasta aparece en una ventana central para todos los jugadores y muestra la propiedad, la bandera del terreno o el avión del aeropuerto, precio y alquileres, la ficha de quien lidera y las dos últimas pujas. En celulares horizontales, la tarjeta y los botones de puja aparecen lado a lado. Cada puja aumenta el precio en $10, $50 o $100 y reinicia el reloj de 7 segundos. Al agotarse, gana la última puja; si nadie puja, la propiedad queda libre. El efectivo comprometido se reserva hasta que te superen o termine la subasta.
- El panel «Mis propiedades» agrupa tus títulos por color y ofrece botones directos para comprar o vender casas y hoteles, hipotecar o deshipotecar durante tu turno. Las acciones no disponibles están desactivadas; abre la propiedad para consultar los requisitos. Durante una deuda, «Hipotecar / vender» permite reunir dinero y «Negociar» abre los intercambios. Se muestra el saldo que quedaría tras pagar; al reunir el importe se habilita «Pagar deuda».
- El catálogo de fichas está en la sala de espera e incluye Ángel, Guerrera, Maga y Sonic. Los dados usan animaciones 3D y respetan la preferencia de movimiento reducido. Si la animación falla, se muestran dados simples con el resultado del servidor.
- Las fichas se desplazan por el tablero al cambiar de casilla; si varias coinciden, se muestran superpuestas. Al caer en «Ir a la cárcel» completan el recorrido, se detienen brevemente y después viajan a la cárcel. Allí se separan los presos de quienes están de visita. Con movimiento reducido se colocan directamente en su destino.
- Durante la partida suena a volumen bajo una melodía instrumental original en bucle (`frontend/musica-partida.wav`); el botón de sonido también silencia los efectos. Si el navegador bloquea la reproducción automática, toca el tablero para activarla.
- Las tarjetas de lugares, aeropuertos y países intentan cargar fotografías libres de Wikimedia Commons al abrirse y muestran su autor y licencia. Para los países se usa una imagen de una ciudad representativa; las empresas ficticias del mapa mundial usan fotografías ilustrativas de infraestructura. Necesitan conexión a Internet.

- El anfitrión puede cambiar de mapa en «Configurar partida» antes de iniciar, siempre que entren todos los jugadores presentes. Clásico tiene 40 casillas y 22 terrenos; Continental, 48 casillas y 28 terrenos; Potencias Mundiales, 64 casillas y 40 terrenos. El mapa no se puede cambiar después de iniciar. Los grupos determinan la construcción y los alquileres. En equipos, cada participante asigna su equipo desde «Elegir ficha y equipo».
- En Continental y Potencias Mundiales, el anfitrión puede reemplazar Bolivia por Venezuela y Perú por Israel en «Configurar partida». Cambian los lugares, banderas y fotografías asociadas, pero se conservan precios y grupos; Clásico no cambia.
- Inicio está en la esquina superior izquierda y el recorrido continúa por el borde superior hacia la derecha. Al terminar aparece una celebración con las fichas ganadoras animadas, un sonido de victoria y una lista desplazable de eliminaciones, incluidas las salidas; «Ver resultado» permite volver a abrirla. El sonido respeta el silencio y las fichas respetan la preferencia de movimiento reducido.
- Cuando un jugador se declara en bancarrota, aparece su ficha llorando y desvaneciéndose; si es la última eliminación, el resultado se muestra después del aviso. La animación respeta la preferencia de movimiento reducido.
- La sala de espera muestra una vista previa del mapa con banderas para los terrenos y aviones para los aeropuertos; selecciona una casilla para ver su nombre y país en el centro. También muestra los jugadores conectados y las reglas actuales. La contraseña se define al crear la sala y no aparece en el enlace ni en los ajustes públicos.
- Los terrenos de un mismo país comparten color y grupo de juego; ningún grupo de terrenos mezcla países. En el tablero normal hay ocho grupos: Bolivia y Argentina tienen dos terrenos cada uno; Perú, Chile, Colombia, Ecuador, México y Brasil tienen tres. El tablero internacional tiene diez grupos de dos a cuatro localidades de un mismo país. Los terrenos muestran la bandera del país y los aeropuertos un avión. Los aeropuertos y las empresas forman grupos separados. La marca circular rayada del color del jugador y una imagen tenue de su ficha identifican al propietario actual. En celulares gira la pantalla horizontalmente: junto al tablero, los botones «Acciones», «Jugadores», «Chat» y «Prop.» cambian el panel visible. «Ver casillas» permite abrir sus tarjetas con botones más grandes.
- En Clásico y Continental el alquiler de una empresa es cuatro veces la tirada si su titular posee una empresa, o diez veces si posee dos o más. Continental incluye electricidad, gas y agua.
- Potencias Mundiales tiene doce grupos de tres o cuatro localidades, cuatro aeropuertos de $350 y cuatro empresas de $250. Los aeropuertos cobran $50, $100, $200 o $400 según cuántos posea el titular; las empresas cobran 4, 8, 12 o 16 veces la tirada. La fianza inicial es $100 y el impuesto patrimonial es $200. En este mapa siempre están habilitadas las subastas, hipotecas y construcción uniforme.
- Al caer en «Préstamo bancario» se abre una ventana para rechazarlo o pedir $100, $500 o $1.000 sin intereses. Si la cierras, puedes volver a abrirla desde las acciones. Solo puedes tener uno pendiente. Se admiten abonos parciales o totales desde «Panel financiero» durante tu turno. Vence al tercer paso o llegada a Salida posterior a su contratación: primero se cobra el salario y después se exige el saldo, antes de resolver la casilla de llegada. Si no alcanza, la deuda detiene el turno hasta pagar o declarar quiebra.
- Al caer en «Robo estratégico» se abre una ventana para no robar o elegir $200 o $500 y un jugador con suficiente efectivo. Si la cierras, puedes volver a abrirla desde las acciones. Un dado especial par roba el importe; uno impar envía a la cárcel. Si se intentaron $500, también se debe una multa de $200 al banco. El resultado no modifica los dados de movimiento ni concede un turno adicional.
- El panel financiero de Potencias Mundiales muestra propiedades, construcciones, hipotecas, préstamos, patrimonio neto y las últimas operaciones. El patrimonio suma efectivo y valor de propiedades descontando hipotecas, añade el valor de venta de las mejoras y resta los préstamos y otras deudas vencidas. La vista completa y los botones de zoom permiten recorrer el tablero ampliado.
- Al comprar o ganar una propiedad, y al completar individualmente un grupo de color, aparece un aviso animado de cuatro segundos con la ficha del jugador. Los grupos completados mediante intercambio también generan el aviso.
- Los cambios de saldo aparecen junto a cada jugador como una ganancia o pérdida animada. Si llegan varias operaciones entre actualizaciones, se muestra la variación neta. El logo del juego aparece en el inicio y en el encabezado; las animaciones respetan la preferencia de movimiento reducido.
- Abre las tarjetas del tablero para ver alquileres, precios y el progreso del grupo. Las casillas muestran un indicador con el número de casas o un hotel; en celulares también aparece en «Ver casillas». Para comprar casas u hoteles debes poseer personalmente todos los terrenos del país, incluso en equipos, y ninguno puede estar hipotecado. Con construcción uniforme, primero se mejoran los terrenos con menos edificios; tras cuatro casas se puede comprar un hotel. En tu turno también puedes vender o hipotecar propiedades según las reglas.
- Usa «Negociar» para ofrecer efectivo, propiedades y salvoconductos. Cada ficha aparece junto a lo que entrega su jugador; las propiedades muestran su nombre y la bandera del terreno o el avión del aeropuerto. Todos los jugadores pueden consultar las ofertas pendientes en «Intercambios», pero solo el destinatario puede aceptar, rechazar o enviar una contraoferta, y solo quien la envió puede retirarla.
- Los mensajes del chat global admiten hasta 80 caracteres y aparecen durante cuatro segundos en una burbuja sobre la ficha del remitente. El chat de equipo conserva su límite de 300 caracteres y no muestra burbujas públicas.
- Si te falta dinero para pagar una deuda, debes vender mejoras, hipotecar, negociar o declarar quiebra antes de continuar. Si le debes a otro jugador, puedes ofrecerle propiedades para que perdone toda la deuda; solo el acreedor puede aceptar y no se transfiere efectivo. Los demás jugadores pueden observar la propuesta. Como en los intercambios normales, los grupos con edificios no se pueden transferir y las hipotecas conservan su plazo. Si la deuda se paga o deja de estar activa, sus propuestas pendientes dejan de servir. El reloj se pausa mientras resuelves la deuda. En Clásico y Continental, al declararte en quiebra tus propiedades vuelven al banco. En Potencias Mundiales, si la deuda es con otro jugador, tus activos restantes pasan al acreedor; si es con el banco, los títulos vuelven a quedar disponibles para compra o subasta al caer en ellos.
- Una hipoteca vence cuando su propietario pasa o cae en Inicio por quinta vez después de hipotecar. Si no la levanta antes, el banco recupera la propiedad y vuelve a ponerla en venta. El plazo restante aparece en la propiedad y se conserva si se intercambia; a partir de entonces se cuentan las vueltas de su nuevo dueño.
- El reloj se aplica en el servidor. Cada jugador empieza con 30 segundos de reserva, hasta un máximo de 60. Cada otro jugador puede regalar un minuto por turno.
- Los datos de juego y los perfiles se conservan en memoria. Reiniciar el servidor los borra. La amistad y el bloqueo funcionan dentro de cada sala. Al recargar la misma pestaña dentro del plazo de reconexión, el jugador recupera su sesión.
- Tras 12 segundos sin comunicación se indica que el jugador está reconectando y se pausa su reloj de turno. Tiene tres minutos desde su última conexión para regresar; después abandona la sala. Las subastas siguen su reloj normal.
- La contraseña de sala se almacena como hash y limita los intentos fallidos; no sustituye una cuenta de usuario ni cifra la conexión. Para jugar por Internet, publica el servidor detrás de HTTPS y comparte el enlace y la contraseña de forma segura.
- La lista pública muestra salas activas, sus códigos, anfitriones, fichas, participantes y ajustes, incluso cuando están protegidas; nunca muestra la contraseña. Las partidas empezadas o salas llenas se pueden consultar, pero no admiten nuevas entradas.
- Al salir, o tras tres minutos sin reconectarse, el jugador abandona la sala. Si sale el anfitrión, el siguiente participante toma su lugar. Una sala se elimina cuando queda vacía o, en espera, si ya tuvo varios jugadores y solo queda uno; una sala recién creada puede esperar con su anfitrión. Tras iniciar, el último participante puede consultar el resultado hasta salir. Durante una partida, las propiedades de quien abandona vuelven al banco.

Ejecuta `npm test` para comprobar la comunicación entre dos clientes y las reglas cubiertas por las pruebas.

## Referencias históricas

- UNESCO, [Tiwanaku](https://whc.unesco.org/en/list/567/), [Qhapaq Ñan](https://whc.unesco.org/en/list/1459/) y [Quebrada de Humahuaca](https://whc.unesco.org/en/list/1116/).
- Instituto Nacional Sanmartiniano, [cronología de las campañas de independencia](https://sanmartiniano.cultura.gob.ar/noticia/cronologia-sanmartiniana/).
