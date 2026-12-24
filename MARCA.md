# Marca de Civil Medellín

## Idea

Un puente de celosía que dibuja una **M** (de Minas y de Medellín), con sus pernos a la vista, sobre tres ondas de agua: lo que Civil diseña, calcula y construye. Va en un sello redondo, amarillo y pizarra, con «Ingeniería Civil» arriba y «Facultad de Minas» abajo.

Carácter: cercano, claro, con oficio. No somos solemnes, ni infantiles, ni una página oficial.

## Versiones

| Archivo | Uso |
|---|---|
| `public/img/sello.svg`, `public/img/marca.svg` | El sello completo: la versión principal |
| `public/img/marca-negativo.svg` | El sello con filo blanco, sobre petróleo, tinta o asfalto |
| `public/img/marca-mono.svg` | Una tinta: impresos, bordados |
| `public/img/simbolo.svg` | El puente sin letras, para espacios pequeños |
| `public/img/marca-barra.svg` | El puente y la palabra CIVIL: la barra de navegación |
| `public/img/app/icono-*.png`, `public/favicon.svg` | Aplicación instalada y pestaña |

Todas salen de `tools/marca.mjs` con `npm run marca`. Los colores los lee de `src/styles/tokens.css` (los del sello son los `--sello-*`), así que la marca y la web no se separan. No edites los SVG a mano.

- **Zona de respeto:** un octavo del diámetro por cada lado.
- **Tamaño mínimo:** 120 px de diámetro con letras. Por debajo, el puente sin letras.
- **No:** girarlo, estirarlo, cambiarle colores, ponerle sombra ni usarlo junto al escudo de la Universidad como si fuera oficial.

## Color

| Nombre | HEX | Papel |
|---|---|---|
| Casco | `#FFC61A` | Relleno de letras, botones y pestaña activa. Con texto encima, siempre tinta |
| Petróleo | `#11343B` | Contorno, encabezados y pie |
| Señal | `#FFDF70` | Rayas de vía, enlaces y avisos sobre oscuro |
| Concreto | `#F1F4F2` | Fondo de la web |
| Cal | `#FFFFFF` | Superficies |
| Tinta | `#0C252A` | Texto |
| Ladrillo | `#745000` | Amarillo oscuro para enlaces y texto sobre claro |
| Morado, Verde | `#7F51AB`, `#14776D` | Fundamentación y disciplinar en la malla, como en Sistemas |
| Asfalto, Agua, Suelo | `#363C40`, `#0F6F80`, `#8A4F27` | Los materiales de cada área: vías, hidráulica y geotecnia |

Contraste calculado (WCAG): tinta sobre concreto 14.4, tinta sobre casco 10.2, blanco sobre petróleo 13.3, ladrillo sobre concreto 6.6. El casco sobre concreto no alcanza para texto: se usa solo con borde blanco y contorno, o en formas.

## Letra

| Familia | Uso |
|---|---|
| Civil Perfil | Títulos, cifras grandes y la palabra CIVIL del logo. Es propia: trazos rectos con patines y esquinas en chaflán, como un perfil de acero. La dibuja `tools/letra.py` |
| Alfa Slab One | Respaldo de Civil Perfil mientras carga |
| Graduate | Navegación, rótulos cortos y letras del sello, como en las webs hermanas |
| Barlow | Texto. Su forma viene de las señales de carretera |
| Barlow Condensed | Cifras en espacios angostos |

Todas menos Civil Perfil son de terceros con licencia libre (OFL); todas van incluidas en la web.

## Fotos

Solo fotos reales de la Facultad, del campus y de obras de Antioquia: nada de ilustraciones ni imágenes generadas. Cada una lleva autor en `src/data/fotos.js` y sale en «Créditos de las fotos», al pie. Se recortan, pero no se retocan las personas.

El vidrio (`.vidrio`, `.vidrio-osc`) va solo donde hay algo detrás que ver: barra, portada, tarjetas sobre fotos y encabezados.

## Voz

La ayuda de la web se llama **Viga**. Es un nombre, no un dibujo: orienta con los datos del sitio y no se presenta como fuente oficial.

Tuteo, frases cortas, datos concretos. «Toca una materia y mira qué te abre», no «Sistema de consulta curricular». Un error dice qué pasó y qué hacer.

Antes de registrar el nombre o el logo hace falta una búsqueda de antecedentes de marca; no se ha hecho.
