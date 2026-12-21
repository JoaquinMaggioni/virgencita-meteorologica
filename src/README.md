# Mi Virgencita

Aplicación React + Vite + TypeScript que consulta Open-Meteo y cambia la tonalidad de la virgencita según la mayor probabilidad de precipitación de las próximas 6 horas.

## Ejecutar localmente

Desde la carpeta raíz del proyecto:

```bash
npm install
npm run dev
```

## Compilar

```bash
npm run build
```

El sitio listo para publicar queda en `dist/`.

## Fuentes de datos

- Pronóstico: `https://api.open-meteo.com/v1/forecast`
- Búsqueda de ciudades: `https://geocoding-api.open-meteo.com/v1/search`
- Ubicación inversa: `https://geocoding-api.open-meteo.com/v1/reverse`

Esta versión no incluye alertas meteorológicas ni requiere un Cloudflare Worker. La integración con el SMN queda para una etapa futura de investigación.
