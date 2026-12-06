# Canal · motor de videos (arquitectura B)

Kit de arranque: Remotion (animación) + Kokoro (voz) + Whisper (marcas por palabra) + FFmpeg,
todo corriendo gratis en GitHub Actions. Claude (en el chat) escribe los guiones y revisa las imágenes.

- `brand/` marca: paleta, grosor de línea y componentes SVG.
- `src/` composiciones de Remotion (video 16:9, Shorts 9:16, miniatura).
- `scripts/` validador, voz, marcas por palabra, props y hojas de revisión.
- `videos/<nombre>/script.json` un guion por video (`demo` y `catalogo` son de prueba).
- `public/sfx` y `public/music` efectos y música (los ponés vos).
- `.github/workflows/video.yml` el workflow: Actions → Video → Run workflow.
