# Marca de Civil Medellín

## Idea

CIVIL es un puente: las dos **I** son las torres, la **V** es la curva del cable y la cinta de abajo es la vía, con sus rayas amarillas. Las letras gruesas, el borde blanco y el contorno oscuro son los de Sistemas y Minas; lo propio es el puente, el amarillo de casco y el petróleo del agua profunda.

Carácter: cercano, claro, con oficio. No somos solemnes, ni infantiles, ni una página oficial.

## Versiones

| Archivo | Uso |
|---|---|
| `public/img/marca.svg` | Principal, sobre fondos claros |
| `public/img/marca-barra.svg` | Sin cinta: barra de navegación y portada, donde el espacio es bajo |
| `public/img/marca-negativo.svg` | Sobre petróleo, tinta o asfalto |
| `public/img/marca-mono.svg` | Una tinta: sellos, impresos, bordados |
| `public/img/simbolo.svg` | IVI, para espacios muy pequeños |
| `public/img/sello.svg` | Redondo, para foto de perfil |
| `public/img/app/icono-*.png`, `public/favicon.svg` | Aplicación instalada y pestaña |

Todas salen de `tools/marca.mjs` con `npm run marca`. Los colores los lee de `src/styles/tokens.css`, así que la marca y la web no se separan. No edites los SVG a mano.

- **Zona de respeto:** el ancho de una I por cada lado.
- **Tamaño mínimo:** 96 px de ancho con cinta, 60 px sin cinta. Por debajo, el símbolo.
- **No:** girarla, estirarla, cambiarle colores, ponerle sombra ni usarla junto al escudo de la Universidad como si fuera oficial.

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
| Civil Perfil | Títulos, cifras grandes y el logo. Es propia: trazos rectos con patines y esquinas en chaflán, como un perfil de acero. La dibuja `tools/letra.py` |
| Alfa Slab One | Respaldo de Civil Perfil mientras carga |
| Graduate | Navegación, rótulos cortos y cinta del logo, como en las webs hermanas |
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
