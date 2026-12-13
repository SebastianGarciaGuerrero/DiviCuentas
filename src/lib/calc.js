// Cálculo de DiviCuentas: el total de las cuentas se reparte entre las
// personas en proporción a su ingreso. Quien gana más, paga más.
//
//  - personas: [{ id, nombre, ingreso }]
//  - cuentas:  [{ id, nombre, monto }]
//
// Todo en pesos enteros. El último se lleva el redondeo para que la suma de
// lo que paga cada uno dé exacto el total.

const num = (v) => Number(v) || 0;

// Reparte `monto` entre las personas. Devuelve [{ id, nombre, ingreso, porcentaje, monto }].
// Si nadie puso ingreso, divide en partes iguales.
export const repartir = (monto, personas) => {
  const total = Math.round(num(monto));
  const n = personas.length;
  if (n === 0) return [];

  const sumaIngresos = personas.reduce((acc, p) => acc + num(p.ingreso), 0);
  const peso = (p) => (sumaIngresos > 0 ? num(p.ingreso) / sumaIngresos : 1 / n);

  let repartido = 0;
  return personas.map((p, i) => {
    const ultimo = i === n - 1;
    const cuota = ultimo ? total - repartido : Math.round(total * peso(p));
    repartido += cuota;
    return {
      id: p.id,
      nombre: p.nombre,
      ingreso: num(p.ingreso),
      porcentaje: Math.round(peso(p) * 1000) / 10, // una decimal: 60.0
      monto: cuota,
    };
  });
};

// Total de las cuentas y cuánto le toca a cada uno.
export const calcularResumen = (personas, cuentas) => {
  const total = cuentas.reduce((acc, c) => acc + Math.round(num(c.monto)), 0);
  return { total, porPersona: repartir(total, personas) };
};
