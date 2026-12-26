# De Torrijos a Santiago

App web para preparar, planificar y contar un Camino de Santiago que sale de casa: Camino de Levante, Vía de la Plata y Camino Francés.

**Web:** https://camino-de-santiago-64149.web.app

- **Entrenar:** plan semanal hasta la salida, con la Marcha del Mamut como meta intermedia.
- **Comer:** menús, lista de la compra, antojos y peso.
- **Ruta:** pueblos, albergues, mapa, desniveles y planificador de etapas.
- **Mochila:** qué comprar, cuándo, cuánto pesa y cuánto cuesta.
- **Diario:** etapa del día, fotos, gastos y página para la familia.

## Cómo está hecha

HTML, CSS y JavaScript sin compilación, en `app/`. Los contenidos se editan en `app/data/`. Los datos se guardan en Firestore y en el propio dispositivo, así que funciona sin cobertura.

Publicar cambios: `firebase deploy`

## Estado

Fase abierta: todavía no hay inicio de sesión y las reglas de `firestore.rules` permiten leer y escribir a cualquiera.

## Fuentes

- Pueblos, distancias y albergues: Federación Española de Asociaciones de Amigos del Camino de Santiago (CC BY 4.0).
- Camino de Levante, información y trazado: Asociación de Amigos del Camino de Santiago de la Comunidad Valenciana (vieiragrino.com).
- Resto del trazado: © colaboradores de OpenStreetMap (ODbL).
- Mapas: Instituto Geográfico Nacional. Altitudes: AWS Terrain Tiles.
