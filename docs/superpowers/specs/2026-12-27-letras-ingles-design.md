# Letras Inglés: diseño

**Estado:** borrador, pendiente de tu aprobación.

## Para qué es
App Android (APK) de uso personal para practicar inglés con canciones: suena la música, sigues la letra y tocas lo que no entiendes para ver qué significa **en esa canción**.

## Lo que pediste
- Que funcione en el teléfono, al estilo de YouTube Music.
- Usarla con la pantalla encendida, leyendo la letra.
- Tocar una palabra, o seleccionar varias, y ver su significado según la canción.
- Solo música.
- Iniciar sesión con tu cuenta de YouTube.
- Instalarla como APK.

## Pantallas

### 1. Buscar
- Cuadro de búsqueda. Resultados con carátula, título y artista.
- Filtra por la categoría Música y da prioridad a versiones oficiales.

### 2. Canción

    +--------------------------+
    |   video de YouTube       |
    +--------------------------+
    |  línea anterior          |
    |  LÍNEA ACTUAL            |
    |  línea siguiente         |
    +--------------------------+
    |  repetir   pausa   -/+   |
    +--------------------------+
    |  "palabra tocada"        |
    |  Aquí significa: ...     |
    |  Por qué: ...   Guardar  |
    +--------------------------+

- La letra avanza sola. Tocar una palabra o arrastrar sobre varias pausa la canción y abre el significado.
- **Repetir** vuelve al inicio de la línea.
- **-/+** adelanta o atrasa la letra cuando el video no coincide con ella. El ajuste se recuerda por canción.

### 3. Mi biblioteca (opcional, con Google)
- Tus listas, también las privadas, y tus videos con "Me gusta".
- Solo permiso de lectura. La app funciona sin iniciar sesión.

### 4. Mis palabras
- Palabras guardadas con su línea, canción y significado. Se pueden borrar.

### 5. Ajustes
- Clave de Claude y clave de YouTube. Se guardan solo en el teléfono.

## Qué pasa cuando algo falla
| Caso | La app |
|---|---|
| No hay letra sincronizada | Muestra la letra fija, y lo avisa |
| No hay ninguna letra | Lo avisa; la canción suena igual |
| El dueño bloquea el video | Lo avisa y ofrece otras versiones |
| Falta una clave o no es válida | Explica cuál y lleva a Ajustes |
| Sin internet | Lo avisa; Mis palabras sigue disponible |

## Fuera de esta versión
- Sonar con la pantalla apagada o descargar música (YouTube no lo permite).
- Historial y recomendaciones de YouTube Music.
- Garantizar que no haya anuncios.
- iPhone, Play Store y sincronizar entre teléfonos.
- Pronunciación, exámenes y juegos.

## Formas de construirla
| Opción | Ventaja | Desventaja |
|---|---|---|
| **A. Web empaquetada como APK (Capacitor + React)**, mi recomendación | Más simple; el reproductor oficial de YouTube es web | El inicio de sesión de Google necesita una pieza nativa |
| B. App nativa (Kotlin) | Mejor integración con Android | Más trabajo; el reproductor sigue siendo web por dentro |
| C. Atajo a una página web | La más rápida | Necesita un sitio publicado y depende de él |

## Decisiones técnicas (mías, puedes cambiarlas)
- **Música:** reproductor oficial de YouTube, siempre visible.
- **Búsqueda y biblioteca:** API oficial de YouTube. Tiene un límite diario gratuito de búsquedas.
- **Letras:** LRCLIB, servicio gratuito de letras sincronizadas. Se elige la que mejor coincide en título, artista y duración.
- **Traducción:** Claude recibe lo seleccionado, su línea, la letra, el título y el artista. Responde en español con el significado y una explicación corta.
- **Ahorro:** cada traducción se guarda y no se vuelve a pagar.
- **APK:** lo genera GitHub, siempre con la misma firma, para poder actualizar encima sin perder datos.

## Lo primero que hay que comprobar
Antes de construir todo, un APK mínimo que pruebe en tu teléfono:
1. Que el video de YouTube suena dentro de la app.
2. Que el inicio de sesión de Google funciona.
3. Que tus "Me gusta" de YouTube Music aparecen.
4. Que LRCLIB tiene letras de las canciones que escuchas.

## Estará bien cuando
En tu teléfono puedas buscar una canción, seguir la letra, tocar una palabra, entender qué significa ahí y guardarla.

## Lo que necesitaré de ti
- El repositorio `letras-ingles` accesible.
- Una clave de Claude (de pago por uso).
- Una configuración gratuita en Google, paso a paso conmigo.
