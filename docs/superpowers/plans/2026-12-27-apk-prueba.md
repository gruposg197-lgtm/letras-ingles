# APK de prueba: plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** un APK mínimo que compruebe en el teléfono los 4 riesgos del diseño, antes de construir la app.
**Architecture:** una sola pantalla React empaquetada con Capacitor. El acceso a Google es un plugin nativo propio y pequeño (AuthorizationClient), porque Google bloquea el inicio de sesión dentro de un WebView. GitHub Actions genera el APK.
**Tech Stack:** React, Vite, Vitest, Capacitor 9, Java 21.
**Spec:** docs/superpowers/specs/2026-12-27-letras-ingles-design.md

## Global Constraints
- Id de la app: `com.gruposg.letrasingles`. No cambiarlo: Google y las actualizaciones dependen de él.
- Textos en español. Permiso de Google: solo `youtube.readonly`.
- Siempre la misma firma (`android/app/prueba.keystore`, solo para pruebas).
- Fuera: traducción, letra sincronizada, búsqueda y guardar palabras.

## Review Focus
- Enlace de YouTube Music con `&list=`/`&si=`: se obtiene el id correcto.
- Texto que no es un enlace: aviso, no pantalla rota.
- Video bloqueado por el dueño (101/150) o error 153: mensaje claro con el código.
- Canción sin letra: "no encontrada", no un error.
- Token vencido o API sin activar: se muestra el motivo que da Google.

### Task 1: lógica con pruebas
Files: `src/lib/youtube.js`, `src/lib/lyrics.js` y sus `.test.js`.
Produces: `parseVideoId(text): string|null`, `playerErrorText(code): string`, `fetchLikedMusic(token, fetchFn?): {total, music: [{id,title,channel}]}`, `findLyrics({artist,title}, fetchFn?): {status: 'synced'|'plain'|'none', artist, title, text}`.
- [ ] Pruebas primero, verlas fallar, implementar, `npm test` en verde, commit.

### Task 2: pantalla y APK
Files: `src/App.jsx`, `src/Player.jsx`, `src/lib/googleAuth.js`, `android/**`, `GoogleAuthPlugin.java`.
Produces: `signIn(): Promise<string>` (token de acceso).
- [ ] Cuatro bloques: Video, Letra, Google, Me gusta. Tocar un "Me gusta" lo reproduce.
- [ ] Comprobar la pantalla en Chromium con tamaño de teléfono.

### Task 3: generar y entregar
Files: `.github/workflows/apk.yml`.
- [ ] Cada push ejecuta pruebas, compila y publica el APK en la versión `prueba`.
- [ ] Verificar que el APK descargado lleva el id y la firma esperados.
- [ ] La persona hace las 4 comprobaciones en su teléfono.
