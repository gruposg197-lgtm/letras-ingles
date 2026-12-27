# Letras Inglés

App Android para aprender inglés con canciones, clips, libros, lecciones y tarjetas de repaso.

```
npm install
npm run dev     # ver en el navegador (sin inicio de sesión de Google)
npm test
```

Cada push compila el APK y lo publica en la versión `prueba` de este repositorio.

- `src/lib`: lógica con pruebas. `src/screens`: pantallas. `src/ui`: piezas comunes.
- `android/app/prueba.keystore`: firma fija del APK. No la cambies: Google y las actualizaciones dependen de ella. Mantén privado este repositorio.
