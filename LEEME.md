# KiraKira 2002

Planeador de outfits. Funciona en celular y computador, sin instalar programas, sin pagos. Tus fotos no salen de tu dispositivo, salvo cuando tocas **Simular**: ahí se envían a tu propio servidor de Cloudflare para crear la imagen.

## Abrirla en tu computador
Haz doble clic en `index.html`. Se abre en Chrome o Edge.

## Publicarla gratis en GitHub Pages
1. Entra a https://github.com e inicia sesión.
2. Arriba a la derecha toca **+** y luego **New repository**.
3. En **Repository name** escribe `kirakira`. Deja marcado **Public** y toca **Create repository**.
4. En la página que aparece toca el enlace **uploading an existing file**.
5. Descomprime el .zip, abre la carpeta, selecciona **todo lo que hay adentro** (Ctrl+E o Ctrl+A) y arrástralo a la página. Debes ver `index.html` en la lista, no una carpeta que lo contenga.
6. Baja y toca **Commit changes**. Espera a que termine.
7. Toca **Settings** (arriba) y luego **Pages** (menú izquierdo).
8. En **Branch** elige `main`, deja `/ (root)` y toca **Save**.
9. Espera uno o dos minutos y recarga. Aparece tu dirección: `https://TU-USUARIO.github.io/kirakira/`.

El código queda público. Tus prendas y fotos no: viven solo en tu navegador.

## Conectar el simulador con IA (gratis, una sola vez)
Antes, publica la app en GitHub Pages (arriba). No agregues una tarjeta ni pases a un plan de pago: así, al acabarse el cupo diario, solo da error y no cobra.

1. En la app abre **Ajustes**, ventana **Simulador con IA**, y toca **Crear clave**. Queda copiada.
2. Crea una cuenta en https://dash.cloudflare.com/sign-up y confirma tu correo.
3. En el menú izquierdo entra a **Workers & Pages** y crea un Worker con la plantilla **Hello World**. Ponle de nombre `kirakira` y toca **Deploy**.
4. Toca **Edit code**. Borra todo lo que aparece.
5. Abre `servidor/worker.js` con el Bloc de notas, copia todo, pégalo allá y toca **Deploy**.
6. Vuelve al Worker y entra a **Settings**. En **Bindings** agrega **Workers AI** con el nombre `AI`.
7. En **Variables and Secrets** toca **Add**, tipo **Secret**, nombre `CLAVE`, y pega tu clave como valor. Toca **Deploy**.
8. Copia la dirección del Worker (termina en `.workers.dev`).
9. En la app, pégala en **Dirección del servidor** y toca **Guardar y probar**. Debe decir "Conectado".
10. En el probador arma un look y toca **Simular**.

En el celular repite solo el paso 9, con la misma dirección y la misma clave. No subas la clave a GitHub ni la publiques.

## Instalarla como app
- **Android (Chrome):** menú de tres puntos, **Agregar a la pantalla principal**, **Instalar**.
- **iPhone (Safari):** botón Compartir, **Agregar a inicio**. Hazlo: Safari puede borrar los datos de páginas que no están instaladas.
- **Computador (Chrome o Edge):** ícono de instalar al final de la barra de direcciones.

## Pasar tus cosas de un dispositivo a otro
Ajustes, **Guardar respaldo**. Lleva el archivo al otro equipo (Drive, correo, cable) y allá Ajustes, **Abrir respaldo**. Se combina, no borra.

## Cambiar algo del código
Cada archivo de `js/` empieza explicando qué hace. Si cambias alguno, sube el número de `VERSION` en `sw.js`.

| Quiero cambiar | Archivo |
|---|---|
| Categorías, estilos, ocasiones, temas | `js/05-datos.js` |
| Íconos | `js/03-iconos.js` |
| Muñeca y ropa de muestra | `js/04-muestras.js` |
| Reglas de recomendación | `js/09-recomendador.js` |
| Simulador | `js/12b-simulador.js` y `servidor/worker.js` |
| Aspecto general | `css/estilo.css` |

Fuentes incluidas: DotGothic16 y M PLUS Rounded 1c, ambas con licencia libre SIL OFL 1.1.
