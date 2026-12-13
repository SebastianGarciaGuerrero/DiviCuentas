import { describe, it, expect } from "vitest";
import { repartir, calcularResumen } from "./calc";

const seba = { id: "s", nombre: "Seba", ingreso: 1200000 };
const javi = { id: "j", nombre: "Javi", ingreso: 800000 };
const dos = [seba, javi];

const montos = (r) => r.map((p) => p.monto);

describe("repartir", () => {
  it("reparte en proporción al ingreso", () => {
    // 1.200.000 vs 800.000 = 60/40
    const r = repartir(100000, dos);
    expect(montos(r)).toEqual([60000, 40000]);
    expect(r.map((p) => p.porcentaje)).toEqual([60, 40]);
  });

  it("la suma da exacto el total aunque haya redondeo", () => {
    const tres = [
      { id: "a", nombre: "A", ingreso: 1 },
      { id: "b", nombre: "B", ingreso: 1 },
      { id: "c", nombre: "C", ingreso: 1 },
    ];
    const r = repartir(100, tres);
    expect(montos(r).reduce((a, b) => a + b, 0)).toBe(100);
    expect(r.map((p) => p.porcentaje)).toEqual([33.3, 33.3, 33.3]);
  });

  it("divide en partes iguales si nadie puso ingreso", () => {
    const r = repartir(30000, [
      { id: "a", nombre: "A", ingreso: 0 },
      { id: "b", nombre: "B" },
    ]);
    expect(montos(r)).toEqual([15000, 15000]);
  });

  it("quien no tiene ingreso no paga si otros sí tienen", () => {
    const r = repartir(50000, [seba, { id: "x", nombre: "X", ingreso: 0 }]);
    expect(montos(r)).toEqual([50000, 0]);
  });

  it("acepta montos e ingresos como texto", () => {
    const r = repartir("100000", [
      { id: "a", nombre: "A", ingreso: "3" },
      { id: "b", nombre: "B", ingreso: "1" },
    ]);
    expect(montos(r)).toEqual([75000, 25000]);
  });

  it("sin personas devuelve una lista vacía", () => {
    expect(repartir(1000, [])).toEqual([]);
  });

  it("con monto cero a todos les toca cero", () => {
    expect(montos(repartir(0, dos))).toEqual([0, 0]);
  });
});

describe("calcularResumen", () => {
  it("suma las cuentas y reparte el total", () => {
    const cuentas = [
      { id: "1", nombre: "Luz", monto: 30000 },
      { id: "2", nombre: "Agua", monto: 20000 },
      { id: "3", nombre: "Internet", monto: 50000 },
    ];
    const r = calcularResumen(dos, cuentas);
    expect(r.total).toBe(100000);
    expect(montos(r.porPersona)).toEqual([60000, 40000]);
  });

  it("sin cuentas el total es cero", () => {
    const r = calcularResumen(dos, []);
    expect(r.total).toBe(0);
    expect(montos(r.porPersona)).toEqual([0, 0]);
  });

  it("ignora montos vacíos o inválidos", () => {
    const r = calcularResumen(dos, [
      { id: "1", nombre: "Luz", monto: "" },
      { id: "2", nombre: "Gas", monto: 10000 },
    ]);
    expect(r.total).toBe(10000);
  });
});
