# App completa: plan

**Goal:** ampliar el diseño de canciones a una app de idiomas con las funciones de EWA y contenido, nombre y aspecto propios.
**Spec:** docs/superpowers/specs/2026-12-27-letras-ingles-design.md (canciones). Alcance ampliado el 2026-12-27: libros, lecciones, juegos, clips y repaso.
**Architecture:** React + rutas por hash (para que funcione el botón Atrás). Lógica pura en `src/lib` con pruebas; pantallas en `src/screens`. Todo se guarda en el teléfono.

## Reglas
- Ningún texto, imagen, nombre ni diseño de EWA.
- Claves solo en el teléfono; copia de seguridad de Android desactivada para que no salgan de él.
- Claude: SDK oficial. Modelo `claude-opus-5-6`, con opción económica `claude-haiku-5-5` en Ajustes.

## Partes
1. Canciones: buscar, biblioteca, letra sincronizada, tocar o arrastrar, repetir, ajuste, letra manual. Lib: `text`, `lyrics`, `youtube`, `claude`.
2. Palabras: guardar, repaso espaciado (1, 3, 7, 14, 30, 90 días), racha. Lib: `srs`, `streak`.
3. Libros: Proyecto Gutenberg, descarga al teléfono, lectura por párrafos, voz del teléfono. Lib: `books`, `speech`.
4. Lecciones por nivel (Claude) y juegos con las palabras guardadas. Lib: `lessons`.
5. Clips: buscador de escenas con subtítulos en inglés; la persona escribe la frase y se explica. YouTube no entrega los subtítulos a otras apps, así que no se pueden tocar.
6. Revisión independiente, correcciones y APK.

## Review Focus
- Letra desfasada o de otra versión: se elige por duración y se puede ajustar o buscar a mano.
- Sin clave, clave inválida, sin saldo o sin internet: mensaje claro, nunca pantalla rota.
- Token de Google vencido a la hora: se renueva solo.
- Datos guardados dañados o llenos: la app abre igual.
- Lección con respuesta que no está entre las opciones: se descarta ese ejercicio.

## Decisiones tras la revisión
- Colores sobrios: grises neutros con azul acero apagado.
- APK de versión final (no depurable) y sin registros, para proteger las claves. Requiere Android 8 o superior.
- Atrás: `@capacitor/app` cierra la hoja, vuelve o sale.
- Una palabra puede guardarse varias veces con significados distintos.
- No incluido: práctica de pronunciación.
- Lectura: página color papel, tarjeta junto a la palabra (pronunciación, "Ya la sé", "Aprender", "Ver más"), palabras y frases en aprendizaje resaltadas en todos los textos ("Ya la sé" quita la marca) y meta de 10 minutos al día.
- Biblioteca solo de misterio de dominio público: 6 fragmentos, 7 cuentos y 8 libros completos (sustituye la lista anterior). Tres frases del día propias, que se memorizan con el repaso de Palabras.
