# De Torrijos a Santiago

App web para preparar, planificar y contar un Camino de Santiago que sale de casa: Caminos de Levante y del Sureste, Vía de la Plata y Camino Francés.

**Web:** https://camino-de-santiago-64149.web.app

- **Entrenar:** objetivos por semanas hasta la salida, con la Marcha del Mamut como meta intermedia, progreso y ajuste automático a los viajes.
- **Comer:** menús, lista de la compra, antojos y peso.
- **Ruta:** pueblos, albergues, mapa, desniveles, diseñador de etapas y dónde dormir.
- **Guía:** lecturas y fichas de historia, arquitectura y fe, por etapas, por provincias y por temas, con mapa.
- **Mochila:** qué comprar, cuándo, cuánto pesa y cuánto cuesta.
- **Diario:** etapa del día, fotos, gastos y página para la familia.

## Cómo está hecha

HTML, CSS y JavaScript sin compilación, en `app/`. Los contenidos se editan en `app/data/`. Los datos se guardan en Firestore y en el propio dispositivo, así que funciona sin cobertura.

Publicar cambios: `firebase deploy`

## Acceso

Inicio, Ruta, Guía y Mochila son públicos; un visitante puede diseñar su propia ruta y se guarda en su dispositivo. Entrenamiento, comida, diario y fechas piden entrar con Google, y solo funcionan para las cuentas con ficha en `acceso/{correo}` de Firestore. Lo garantiza `firestore.rules`, no la interfaz.

## Fuentes

- Pueblos, distancias y albergues: Federación Española de Asociaciones de Amigos del Camino de Santiago (CC BY 4.0).
- Camino de Levante, información y trazado: Asociación de Amigos del Camino de Santiago de la Comunidad Valenciana (vieiragrino.com).
- Tramo por Cadalso de los Vidrios: GPX del Camino del Sureste, Turismo de la Comunidad de Madrid.
- Guía: textos propios contrastados con Wikipedia; fotos de Wikimedia Commons, con autor y licencia en cada una (`app/data/guia.js`).
- Resto del trazado y alojamientos: © colaboradores de OpenStreetMap (ODbL).
- Mapas: Instituto Geográfico Nacional. Altitudes: AWS Terrain Tiles.
