# Civil Medellín

Web estudiantil de Ingeniería Civil, UNAL sede Medellín. Hermana de las webs de Sistemas, Eléctrica y Minas. No es un sitio oficial de la Universidad.

## Correrla

```sh
npm install
npm run dev      # desarrollo
npm run build    # deja la web en dist/
npm test         # pruebas (necesita dist/ y Google Chrome instalado)
npm run marca    # vuelve a generar el logo y sus versiones
```

Es un sitio estático de Astro. Cada cambio en `main` se publica solo en GitHub Pages (`.github/workflows/pages.yml`); en Settings → Pages, la fuente debe ser «GitHub Actions». También funciona en Vercel sin configurar nada.

La dirección de la web sale sola en los dos casos. Para compilarla con otra: `SITIO=https://ejemplo.com/carpeta npm run build`.

## Qué cambiar y dónde

| Para cambiar | Archivo |
|---|---|
| Drive de recursos, representantes, Instagram, WhatsApp, grupos | `src/data/sitio.js` |
| Materias, prerrequisitos, semestres y créditos | `src/data/malla/` |
| Horarios de los buses | `src/data/intercampus.json` y las láminas `public/img/l-*.webp` |
| Convenios | `src/data/convenios/` |
| Guías, calendario, preguntas y glosario | `src/data/info.json` |
| Fotos y sus créditos | `src/data/fotos.js` y `public/img/fotos/` |
| Colores, letras, espacios y tiempos | `src/styles/tokens.css` |

**El drive:** el enlace está en `src/data/sitio.js` (`drive`). Sale en el inicio, en la malla y en las respuestas de Viga; con `null`, la web avisa que viene pronto.

**Cada semestre:** actualiza `intercampus.json` (horarios, `semestre` y `finPeriodo`) y el calendario de `info.json`.

## Privacidad

No hay cuentas, servidor ni analítica. La historia académica, las notas y los PDF se procesan en el navegador; lo que se recuerda queda ahí, y `src/scripts/memoria.js` es el único archivo que lo toca.

## Pruebas

| Archivo | Revisa |
|---|---|
| `01-marca` | Logo, paleta, contraste e íconos |
| `02-estilo` | Tokens, espaciado, letra, movimiento, CSS sin uso o repetido |
| `03-arquitectura` | Estructura, tamaño de archivos, código duplicado, datos en un solo lugar |
| `04-malla`, `05-calculos` | Plan 3530 y lógica |
| `06-paginas` | Contenido, enlaces, SEO |
| `07-visual` | Celular, tableta y computador en Chrome |
| `08-funciones` | Lo que una persona hace en cada sección |
| `10-carpeta` | Que la web funcione dentro de una carpeta, como en GitHub Pages |
| `09-rediseno` | Fotos reales, sin mascota ni animaciones de adorno, malla e información como en Sistemas |

Las pruebas se escribieron antes que la web y no se cambian para que pasen. La única excepción es el color principal en `01-marca`, que pasó de naranja a amarillo por decisión de diseño.

## Autoría

Creación y desarrollo: Santiago Escobar Arias. Ver [LICENSE](LICENSE) y [MARCA.md](MARCA.md).
