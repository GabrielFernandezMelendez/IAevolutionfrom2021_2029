# La evolución y el futuro de la IA

Historia interactiva de la inteligencia artificial, de GPT-1 (2018) a las predicciones para 2030. En español e inglés.

Al bajar, la Tierra gira hasta el lugar de cada hito, se acerca y se deshace en una malla de alambre que se pliega en una figura distinta. A la izquierda, el texto se enciende palabra a palabra con el scroll. Arriba, un marcador sigue el número de centros de datos y su consumo. Abajo, un espectrograma por meses avanza a la vez que el texto: cada hito empieza en su fecha y termina en la del siguiente. Incluye un capítulo de robótica, de 1961 a 2030.

## Verla en local

Usa módulos de JavaScript, así que necesita un servidor (abrir `index.html` con doble clic no funciona):

```bash
npx serve .
```

## Publicarla en GitHub Pages

Settings > Pages > Source: *Deploy from a branch* > `main` y `/ (root)`. No necesita compilar ni Firebase.

## Estructura

Arquitectura hexagonal ligera y atomic design, sin dependencias ni paso de compilación.

| Carpeta | Qué contiene |
| --- | --- |
| `src/dominio` | Hitos, empresas, robótica, predicciones, series anuales, tiempo y geometría de las figuras. No depende del navegador. |
| `src/aplicacion` | `recorrido.js` convierte el scroll en estado; `idioma.js` guarda los textos de la interfaz. |
| `src/adaptadores` | WebGL, lienzo del espectrograma y preferencias del navegador. |
| `src/ui` | Átomos, moléculas y organismos. |
| `src/main.js` | Une todas las piezas. |

- Para añadir un hito: un objeto más en `src/dominio/hitos.js`, con textos `[español, inglés]`. La línea de tiempo y el ritmo se recalculan solos.
- Para cambiar el ritmo de la animación: `src/aplicacion/recorrido.js`.
- Pruebas: `npm test`.

## Datos

- **Centros de datos:** centros a gran escala según Synergy Research Group (390 a finales de 2017, 1.360 a finales de 2025). No son todos los que existen. 2019, 2021 y 2022 se interpolan. Desde 2026 es una previsión propia que reparte hasta 2030 los 915 proyectos en cartera.
- **Energía:** serie de la Agencia Internacional de la Energía, 2020 a 2030. De 2017 a 2019 se calcula hacia atrás con el 12 % anual que da la propia agencia.
- **Robótica:** robots industriales de la Federación Internacional de Robótica (World Robotics 2026). Humanoides de Omdia y de estimaciones del primer semestre de 2026, que varían entre 19.000 y 25.000. Previsión de 2030 de Goldman Sachs.
- **Empresas:** usuarios e ingresos del tercer trimestre de 2026, estimación de Counterpoint Research. Son estimaciones de una consultora, no cuentas auditadas. Para actualizar el capítulo: `src/dominio/empresas.js`.
- **Predicciones:** estimaciones de Claude a 22 de diciembre de 2026.
- **Espectrograma:** ilustración, no una medición.

Texturas de la Tierra: NASA, a través del paquete `three-globe`.
