# SmartCooker AI

Prototipo instalable del microondas SmartCooker SC-AI-01 de TecnoHeat Innovations. La app utiliza un equipo virtual. Sus tiempos, potencia, temporizador, sensores y alertas corresponden a escenarios de demostración.

## Abrir la app

Descomprime `SmartCooker-AI.zip` y abre `index.html`. Esta copia funciona como una página local. Para instalar la app y permitir notificaciones del navegador, abre la edición publicada por HTTPS. El dictado usa el reconocimiento de voz disponible en el navegador.

Para probar el modo instalable localmente, ejecuta `python -m http.server 8000 --directory dist` desde el proyecto y abre `http://localhost:8000`. Después de la primera carga, el navegador guarda los archivos esenciales para acceso sin conexión.

## Publicar en GitHub Pages

1. Extrae `SmartCooker-AI-GitHub-Pages.zip` en la raíz del repositorio. Conserva `index.html`, `assets/`, `.nojekyll` y los demás archivos de la carpeta extraída.
2. Sube los archivos a la rama `main`.
3. En **Settings → Pages**, selecciona **Deploy from a branch**, elige `main` y `/(root)`, y guarda.
4. Usa el enlace que muestra GitHub Pages para compartir la app.

## Preparar los ZIP

Ejecuta `python empaquetar.py`. Los ZIP se generan en `entregas/`. La copia que descarga el sitio se regenera también en `dist/`.


## Imagen del equipo

ImageGen generó la ilustración de `dist/assets/microondas.webp` con esta instrucción.

> Use case: product-mockup. Photorealistic studio product cutout of one compact modern countertop microwave for a SmartCooker app hero. Front three-quarter view, slightly above, aperture points straight ahead and slightly to the left, brushed titanium and graphite charcoal, glossy smoked window, vertical black controls with tiny blue LED clock, sleek rectangular design, subtle blue reflected light, isolated with true transparent background. Entire object centered with narrow padding, landscape composition, no captions, no logos, no countertops, no props.
