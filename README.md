# Mi Virgencita 🌦️

Aplicación web responsive que consulta Open-Meteo y cambia la tonalidad de la virgencita según la mayor probabilidad de precipitación de las próximas 6 horas. Esta versión no incluye integración de alertas meteorológicas.

## Requisitos
- Node.js 20.19+ o 22.12+
- npm

## Ejecutar en tu computadora
1. Descomprimí el proyecto.
2. Abrí la carpeta `virgencita-meteorologica` en Visual Studio Code.
3. Abrí la terminal integrada: **Terminal → New Terminal**.
4. Ejecutá `npm install` y esperá a que termine.
5. Ejecutá `npm run dev`.
6. Abrí en el navegador la dirección que muestra Vite, normalmente `http://localhost:5173`.

Para detener el servidor: `Ctrl + C` en la terminal.

## Cómo probar la ubicación
- El proyecto arranca mostrando Rosario como ubicación inicial de demostración.
- Tocá el nombre de la ciudad para buscar otra.
- También podés usar **Detectar mi ubicación**. El navegador solicitará permiso; la geolocalización funciona en `localhost` o en un sitio publicado con HTTPS.

## Compilar para publicar
Ejecutá `npm run build`. El sitio listo para publicar queda en `dist/`.

## Lógica del color
La app toma el mayor porcentaje de precipitación previsto en las próximas 6 horas:
- 0–20%: azul
- 21–40%: amarillo
- 41–60%: lila
- 61–80%: rosa
- 81–100%: rojo

Los umbrales son configurables en `src/App.tsx`, en el arreglo `moods`.

## API
- Pronóstico: https://api.open-meteo.com/v1/forecast
- Búsqueda de ciudades: https://geocoding-api.open-meteo.com/v1/search
- Ubicación inversa: https://geocoding-api.open-meteo.com/v1/reverse

La integración de alertas del SMN y su Cloudflare Worker se dejaron fuera de esta versión. Se podrán investigar e incorporar en una versión futura.

No requiere API key para uso no comercial. Revisá las condiciones de Open-Meteo antes de darle un uso comercial.
