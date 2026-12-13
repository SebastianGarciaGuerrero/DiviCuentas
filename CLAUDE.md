# DiviCuentas

## La idea (leer antes de tocar nada)

DiviCuentas es **un lugar simple para dividir las cuentas de la casa según lo
que gana cada uno**.

1. Anoto quiénes viven en la casa y cuánto gana cada uno.
2. Anoto las cuentas del mes y su monto (luz, agua, internet, arriendo…).
3. La app me dice **cuánto le toca pagar a cada uno**, en proporción a su
   ingreso. Quien gana más, paga más.

Eso es todo. Si una persona tarda más de un minuto en entender la pantalla, algo
sobra.

## Por qué existe este archivo

La primera versión era exactamente eso: un formulario con participantes,
ingresos y un monto total, y un resultado con el porcentaje y el monto de cada
uno. En las últimas actualizaciones (commits `6714873`, `959b65f`, `50f86d9`) se
le agregó mucho encima: categorías, emojis, quién pagó qué, liquidación de
transferencias, estado de pagado, historial con gráficos, importar desde Excel,
compartir por WhatsApp, respaldo/CSV, PWA, cierre del mes… La app se
desvirtuó, y en diciembre de 2026 se volvió a lo simple. **Que siga así.**

## Qué es el núcleo (se queda)

- **Personas**: nombre + ingreso mensual.
- **Cuentas**: nombre + monto. Se pueden agregar, editar y borrar.
- **Resultado**: total del mes y, por persona, su porcentaje y el monto que le
  toca. El reparto es proporcional al ingreso; si nadie puso ingreso, se divide
  en partes iguales.
- **Guardar en el navegador** (`localStorage`) para que al volver estén las
  mismas personas y cuentas. Nada de login ni backend.
- Montos en **pesos chilenos enteros**, con formato CLP. El redondeo se ajusta en
  el último para que la suma cuadre exacto.

## Qué NO es (no agregar)

- No es una app de finanzas personales ni un presupuesto.
- No es un "Splitwise": no lleva la cuenta de **quién pagó qué** ni calcula
  transferencias entre personas.
- No necesita historial con gráficos, comparaciones entre meses ni categorías.
- No necesita importar desde Excel, exportar CSV, respaldos, compartir por
  WhatsApp, marcar cuentas como pagadas ni barras de avance.
- No necesita onboarding de varias pantallas.

Si algo de esto se quiere volver a agregar, tiene que pedirlo el usuario
explícitamente. Ante la duda, **no se agrega**.

## Reglas para trabajar en este repo

- **Menos es más.** Antes de agregar una pantalla, un modal o una opción,
  preguntarse si sirve para "poner el monto y ver cuánto paga cada uno". Si no,
  no va.
- Preferir **una sola pantalla**: personas arriba, cuentas al medio, resultado
  abajo (o al lado en escritorio). Sin modales salvo que sea imprescindible.
- No agregar dependencias nuevas sin necesidad. El stack basta: React 18 + Vite
  + Tailwind + react-icons.
- La lógica de cálculo vive separada de la UI (`src/lib/calc.js`) y tiene tests.
  Si se cambia el cálculo, se actualizan los tests.
- Al simplificar, no romper los datos guardados de quien ya usa la app: si
  cambia la forma del estado en `localStorage`, migrar (o leer lo que sirva y
  descartar el resto) en vez de borrar.
- Todo el texto de la app y del código va en **español de Chile**, tono cercano.

## Estado actual del código

Ya se simplificó a una sola pantalla:

- `src/App.jsx` — toda la pantalla y su estado: personas, cuentas y resultado.
  Se edita directo en la lista, sin modales.
- `src/lib/calc.js` — `repartir(monto, personas)` y `calcularResumen`.
- `src/lib/storage.js` — guarda `{ personas, cuentas }` en `localStorage` con la
  clave `divicuentas:v2`. Si no existe, lee `divicuentas:v1` (formato de la
  versión con chaya) y rescata las personas y las cuentas del mes que estaba
  abierto. La clave vieja no se borra.
- `src/components/MoneyInput.jsx` y `src/lib/format.js` — input y formato CLP.
- `public/sw.js` — solo da de baja el service worker de la versión anterior
  (que era instalable). Se puede borrar cuando ya nadie lo tenga, en unos meses.
- La versión con chaya quedó en el historial de git (commit `50f86d9`) por si
  hay que rescatar algo.

## Comandos

```bash
npm install
npm run dev      # http://localhost:5199
npm run build
npm run lint
npm test         # vitest
```

En producción: https://divicuentas.vercel.app
