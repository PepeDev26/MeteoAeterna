# MeteoAeterna de Svellia

MeteoAeterna es una aplicación web centrada en ofrecer pronósticos meteorológicos e información sobre ciclos lunares con una estética "Dark Fantasy", que nos transporta a los oscuros pergaminos celestiales de la urbe de Svellia.

## Requisitos Previos

Para ejecutar este proyecto de forma local, necesitas tener instalado:
- **Node.js**: (versión 16+ recomendada).

## Instalación y Ejecución

Este proyecto utiliza [Vite](https://vitejs.dev/) como entorno de desarrollo rápido.

1. **Instalar dependencias**:
   Abre una terminal en la raíz del proyecto y ejecuta:
   ```bash
   npm install
   ```

2. **Arrancar el servidor de desarrollo**:
   Una vez instaladas las dependencias, inicia Vite con:
   ```bash
   npm run dev
   ```

3. **Visualizar la página**:
   Vite te proporcionará un enlace en la terminal (por ejemplo, `http://localhost:5173/`). Abre ese enlace en tu navegador.

## Scripts Disponibles

En el directorio del proyecto, puedes ejecutar:

- `npm run dev`: Inicia el servidor de desarrollo local de Vite.
- `npm run build`: Construye la aplicación para producción en la carpeta `dist`.
- `npm run preview`: Previsualiza la aplicación compilada (útil tras ejecutar un build).

## Estructura y Documentación del Código

El proyecto está diseñado usando HTML, CSS puro, y módulos de JavaScript moderno. 

- `index.html`: La estructura principal del documento, marcos decorados y las pestañas en la interfaz. Llama al `main.js`.
- `main.js`: El punto de entrada principal para el código JS. Configura los flujos principales.
- `ui.js`: Controla todas las actualizaciones a la vista/DOM, incluyendo el pintado de las cartas de clima, descripciones actuales y el dinámico **Calendario de Ciclos Lunares**.
- `weather.js`: Maneja la lógica y las llamadas para consultar a Open-Meteo, AEMET, y formatea esos datos. Además, contiene los diccionarios de traducción de códigos climáticos (`mapWeatherCode`).
- `aemet.js`: Lógica particular o llamadas para solicitar parámetros a la agencia AEMET si fuera necesario.
- `icons.js`: Exporta las representaciones SVG de cada clima (sol, lluvia, luna llena...) listas para ser inyectadas en la interfaz de usuario.
- `style.css`: Contiene todas las reglas de diseño para conseguir el acabado estético de un pergamino adornado con elementos celtas/rústicos y oscuro.

## Ciclos Lunares

En la pestaña "Ciclos Lunares", se ha implementado un cálculo en tiempo real (`getMoonPhase`) tomando como base cronómetros de lunas nuevas pasadas y dibujando un calendario dinámico del mes actual (`renderMoonTab`), tiñendo la celda correspondiente al día y revelando la faceta de la luna.
