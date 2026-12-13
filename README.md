# DiviCuentas

Divide las cuentas de la casa según lo que gana cada uno.

1. Anotas quiénes pagan y cuánto gana cada uno.
2. Anotas las cuentas del mes y su monto.
3. La app te dice cuánto le toca pagar a cada uno, en proporción a su ingreso.
   Si nadie puso ingreso, se divide en partes iguales.

Todo queda guardado en el navegador de ese dispositivo (`localStorage`). No hay
cuentas de usuario ni servidor.

En vivo: [divicuentas.vercel.app](https://divicuentas.vercel.app)

## Correr el proyecto

```bash
npm install
npm run dev      # http://localhost:5199
npm run build
npm run lint
npm test         # vitest
```

## Estructura

```
src/
├── App.jsx                 # la pantalla: personas, cuentas y resultado
├── components/
│   └── MoneyInput.jsx      # input de pesos con puntos de miles
└── lib/
    ├── calc.js             # reparto proporcional al ingreso
    ├── format.js           # formato de moneda CLP
    └── storage.js          # guardar/cargar en localStorage
```

Los montos son pesos enteros. Al repartir, el último se lleva el redondeo para
que la suma dé exacto el total.
