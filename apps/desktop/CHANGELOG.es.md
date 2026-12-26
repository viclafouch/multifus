# Notas del parche

## Unreleased

### Correcciones

- En Mac, cuando Multifus se abría al arrancar el ordenador, le quitaba el teclado a la ventana en la que estabas. Ahora arranca sin molestarte.

## 0.4.2 - 2026-12-23

### Correcciones

- Desde macOS 27.3, el botón «Pedir la autorización» no hacía nada. Ahora abre la página correcta de los ajustes, y Multifus te dice qué elegir.
- Un Mac que solo autorizaba Dofus hacía parpadear Multifus entre «autorizado» y «denegado». Ahora un aviso te dice qué falta.

## 0.4.1 - 2026-12-03

### Correcciones

- Desde la actualización 1.50 de Dofus, el AutoFocus ya no traía ninguna ventana al frente. Tu turno en combate, un intercambio o un mensaje privado vuelven a traer al personaje correcto.
- En Windows, la Puesta en marcha y las Preguntas frecuentes te mandaban a buscar «Dofus 1» en Configuración. Desde la 1.50, el juego aparece ahí como «DOFUS Retro», y Multifus lo llama así.
- Un mensaje privado que hablaba de jugar pasaba por tu turno en combate, y no llegaba al teléfono. Ahora se trata como un mensaje privado.

## 0.4.0 - 2026-10-25

### Novedades

- Las notas: una pequeña ventana sobre el juego para guardar un precio del mercadillo, una receta o el nombre con el que te cruzaste antes, compartida por todos tus personajes. Se abre lista para escribir con Ctrl+Mayús+N o desde el menú del icono, conserva la negrita y las listas, y recupera tu texto y su sitio en el siguiente arranque. Mientras escribes, el AutoFocus y tus atajos cambian de personaje sin cortarte la frase.

### Mejoras

- Multifus ya no instala sus actualizaciones solo. Cuando sale una versión, un aviso te lleva a la página de descarga del sitio, y tus ajustes se quedan.
- Los Textos rápidos desaparecen: Ankama considera la escritura automática en el chat de Dofus como una macro. Tus frases y sus atajos se borran.
- El menú del icono dice ahora «Activar los mensajes privados en el teléfono» y «Desactivar los mensajes privados en el teléfono», en lugar de un «Dejar de recibirlos» que no se entendía. El interruptor de la pantalla Mensajes privados lleva el mismo nombre.
- La puesta en marcha describe ahora el Movimiento rápido tal como funciona: un clic por personaje, y luego la ventana de Dofus del personaje siguiente pasa delante.

### Correcciones

- Las franjas de aviso tapaban el título de la pantalla de inicio. Ahora se colocan arriba del todo en Multifus.

## 0.3.0 - 2026-09-27

### Novedades

- Una actualización lista aparece en una franja arriba de Multifus, y la primera en el menú del icono con un punto naranja. Una vez instalada, Multifus te lleva a sus notas del parche.

### Mejoras

- Las pantallas aparecen ahora de golpe al elegir un menú, sin animación de entrada.
- En la pantalla de inicio, las cabezas de tus personajes ya no vuelven a colocarse en cada regreso, solo cuando llega un personaje nuevo.
- La puesta en marcha hace aparecer sus textos con un fundido, sin deslizarlos.

### Correcciones

- Los textos de Multifus se movían un píxel solos en Windows, al cambiar de pantalla o al pasar el ratón por un botón. Ahora se quedan en su sitio.

## 0.2.0 - 2026-09-25

### Mejoras

- La tabla de runas sigue la ventana de Dofus a 60 FPS cuando la mueves. Mucho más fluido.
- El menú del icono pone en gris los botones que no funcionan sin un personaje conectado.
- Por defecto, el cartel del Movimiento rápido se coloca ahora arriba a la izquierda de la pantalla.
- «¿Funciona todo?» ya no está en el menú del icono ni en los atajos. Lo encuentras en los Ajustes.
- Multifus se abre 1,5 veces más rápido cuando lo lanzas. Ahora solo carga la pantalla de inicio antes de mostrarse.

### Correcciones

- La tabla de runas solo aparecía si la ventana de Dofus estaba delante. Ahora se queda visible.
- Cerrar Dofus también cierra su tabla de runas.
- Corrige la posición inicial de la tabla de runas, arriba a la derecha. Ahora se abre en el centro de la ventana de Dofus.
- En Windows, el paso de las notificaciones te pedía marcar Multifus en una lista donde nunca aparece. Ahora muestra el interruptor correcto.
- La ventana de Multifus podía pasar a pantalla completa, donde no pinta nada. El botón para maximizarla ahora está desactivado.
- Un clic derecho en Multifus abría el menú de un navegador web, y F5 recargaba la ventana. Ahora ninguno de los dos hace nada.
- Al abrirse, Multifus mostraba un instante «Falta la autorización» en una pantalla sin decorado. Ahora se abre directamente en la pantalla correcta.

## 0.1.0 - 2026-09-23

### La primera versión

- Multifus pone delante de ti la ventana del personaje que juega en Dofus Retro. Gratis, sin cuenta, sin publicidad, y el código es público.
- Mac y Windows desde el primer día, en francés, inglés y español.
- Las próximas actualizaciones se instalan desde la aplicación, con un clic.

### AutoFocus

- La ventana del personaje que juega pasa al frente al empezar su turno.
- Intercambio, grupo, gremio, mensaje privado, desafío, fabricación, recaudador atacado: tú eliges los activadores.
- Un personaje guardado en el Dock o en la barra de tareas vuelve delante de ti.

### Rueda de personajes

- Mantienes un atajo, la rueda se abre en el centro de la pantalla, apuntas a una cabeza y sueltas.

### Movimiento rápido

- Enciendes el Movimiento rápido, haces clic donde quieres ir, y el siguiente personaje aparece delante de ti.

### Tabla de runas

- La tabla de pesos de runas se pone sobre la ventana del juego, con la tecla que hayas elegido.

### Mensajes privados

- Tus mensajes privados de Dofus Retro llegan a tu teléfono por Telegram, en un segundo. También sabes qué personaje acaba de desconectarse.

### Textos rápidos

- Guardas una frase en una combinación de teclas. En el juego, la pulsas, y la frase se escribe en tu campo de chat.

### Mac y Windows

- En Mac, una aplicación verificada por Apple, sin clic derecho ni ajuste de seguridad que sortear, tanto en Mac Intel como en Apple Silicon.
- En Windows 10 y 11, cada personaje tiene su botón en la barra de tareas, con su apodo y su cabeza de clase.
