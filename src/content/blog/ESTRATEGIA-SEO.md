# Estrategia SEO del blog de Pegazo

> **Objetivo del blog (`pegazo.co/blog`):** atraer a **dueños de negocio** que buscan en Google cómo controlar su negocio y vender más, posicionarnos con sus palabras clave, y llevarlos a la **página de solución** correspondiente para convertirlos en clientes de Pegazo. No confundir con el **blog por tienda** (cada cliente escribe para SUS clientes, tabla `BlogPost`).

## Modelo de contenido: pilar + clúster (por etapa del embudo)

| Capa | Para qué | Keyword típica | Enlaza a |
|---|---|---|---|
| **Pilares** (cross-cutting) | tráfico amplio de intención media | "software punto de venta Colombia", "facturación electrónica DIAN" | varias soluciones |
| **Verticales** ("software para X") | intención de compra alta, long-tail | "software para restaurantes" | su landing de solución |
| **Dolores / cómo-hacer** | TOFU→MOFU, resuelve un problema | "cómo controlar el inventario" | pilar + vertical |

## Reglas de cada artículo (para rankear y convertir, sin canibalizar)

1. **Un solo intent por artículo** y una **keyword principal** + 3-5 secundarias (variantes y long-tail). No dos artículos compitiendo por la misma keyword.
2. **Enlaza a 2-3 landings de solución** (`solutions: [...]`) — una principal (la del vertical) + 1-2 relacionadas (p. ej. `software-de-inventario`, `software-punto-de-venta`).
3. **Tono Pegazo:** cercano, claro, sin tecnicismos; hablando al dueño colombiano (fiado, caja, por peso, multi-sede, tienda online). Ejemplos concretos del día a día.
4. **Estructura:** `intro` + 4-6 secciones `h2` (con `list` donde aporte) + `faq` de 3 preguntas (genera `FAQPage` schema).
5. **CTA** natural al final: invitar a probar/registrarse o ver la solución.
6. **Slug del blog distinto al de la solución** (evita duplicado): el de solución es comercial, el del blog es informativo.
7. El motor ya añade metadata, JSON-LD (BlogPosting + Breadcrumb + FAQPage), enlaces internos y sitemap. Solo hay que llenar bien el objeto en `posts.js`.

## Esquema del objeto (en `src/content/blog/posts.js`)

```js
{
  slug, solutions: ['slug-solucion-principal', ...],
  title, description, keywords: [5],
  date: 'YYYY-MM-DD', updated: 'YYYY-MM-DD', readingMinutes,
  cover: '/images/logo_pegazo.png',
  excerpt, intro,
  sections: [{ h2, body: [..], list?: [..] }],
  faq: [{ q, a }],
}
```

## Mapa de pipeline (vertical → keyword principal → landing destino → slug del blog)

### Ya publicados (8)
- POS (pilar) · `software-punto-de-venta` · software-pos-punto-de-venta-colombia
- Fiado/cartera (dolor) · — · controlar-fiado-cartera-tienda
- Barberías · `software-para-barberias-y-peluquerias` · software-para-barberias-peluquerias
- Contable pymes (pilar) · `software-contable` · software-contable-pymes-colombia
- CRM (pilar) · `crm-para-negocios` · crm-para-pequenos-negocios
- Facturación DIAN (pilar) · `software-de-facturacion` · facturacion-electronica-dian-guia
- Inmobiliarias · `software-para-inmobiliarias` · software-para-inmobiliarias-gestion-inmuebles
- Accesorios · `software-para-tiendas-de-accesorios` · software-para-tienda-de-accesorios-coleccionables

### Pendientes — verticales sin artículo (28)

| Vertical | Keyword principal | Landing destino | Slug del blog |
|---|---|---|---|
| Supermercados | software para supermercados | software-para-supermercados | software-para-supermercados-colombia |
| Restaurantes y bares | software para restaurantes | software-para-restaurantes-y-bares | software-para-restaurantes-y-bares-colombia |
| Ropa y calzado | software para tienda de ropa | software-para-ropa-y-calzado | software-para-tienda-de-ropa-y-calzado |
| Distribuidoras | software para distribuidoras | software-para-distribuidoras | software-para-distribuidoras-mayoristas |
| Droguerías | software para droguerías | software-para-droguerias | software-para-droguerias-y-farmacias |
| Parqueaderos | software para parqueaderos | software-para-parqueaderos | software-para-parqueaderos-control-de-ingresos |
| Veterinarias | software para veterinarias | software-para-veterinarias | software-para-veterinarias-y-clinicas |
| Gimnasios | software para gimnasios | software-para-gimnasios | software-para-gimnasios-membresias |
| Lavaderos de autos | software para lavaderos de autos | software-para-lavaderos-de-autos | software-para-lavaderos-de-autos-turnos |
| Lavanderías | software para lavanderías | software-para-lavanderias | software-para-lavanderias-ordenes |
| Talleres mecánicos | software para talleres mecánicos | software-para-talleres-mecanicos | software-para-talleres-mecanicos-ordenes |
| Canchas sintéticas | software para canchas sintéticas | software-para-canchas-sinteticas | software-para-canchas-sinteticas-reservas |
| Panaderías | software para panaderías | software-para-panaderias | software-para-panaderias-produccion |
| Cafeterías | software para cafeterías | software-para-cafeterias | software-para-cafeterias |
| Pizzerías | software para pizzerías | software-para-pizzerias | software-para-pizzerias |
| Comidas rápidas | software para comidas rápidas | software-para-comidas-rapidas | software-para-comidas-rapidas |
| Carnicerías | software para carnicerías | software-para-carnicerias | software-para-carnicerias-venta-por-peso |
| Pescaderías | software para pescaderías | software-para-pescaderias | software-para-pescaderias-venta-por-peso |
| Fruver | software para fruver | software-para-fruver | software-para-fruver-y-verduras |
| Licoreras | software para licoreras | software-para-licoreras | software-para-licoreras |
| Pañalería | software para pañaleras | software-para-panaleria | software-para-panaleria-y-productos-de-bebe |
| Ferreterías | software para ferreterías | software-para-ferreterias | software-para-ferreterias |
| Floristerías | software para floristerías | software-para-floristerias | software-para-floristerias |
| Papelerías | software para papelerías | software-para-papelerias | software-para-papelerias |
| Tiendas de mascotas | software para tienda de mascotas | software-para-tiendas-de-mascotas | software-para-tiendas-de-mascotas-petshop |
| Tiendas de tecnología | software para tienda de tecnología | software-para-tiendas-de-tecnologia | software-para-tiendas-de-tecnologia-y-celulares |
| Prestamistas / financieras | software para prestamistas | software-para-prestamistas-y-financieras | software-para-prestamistas-y-creditos |
| Tienda online (tema pilar) | cómo crear una tienda online | software-para-tienda-online | como-crear-una-tienda-online-para-tu-negocio |

## Cómo mantener este plan
- Al publicar un artículo pendiente, muévelo a "Ya publicados".
- Al añadir un vertical nuevo, agrega su fila (keyword + landing + slug) antes de escribir.
- Mantener enlazada cada landing de solución desde al menos un artículo (el motor usa `solutions[]`).
