// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { cargar, guardar } from "./storage";

beforeEach(() => localStorage.clear());

describe("cargar", () => {
  it("la primera vez parte con dos personas vacías y sin cuentas", () => {
    const s = cargar();
    expect(s.personas).toHaveLength(2);
    expect(s.personas.every((p) => p.nombre === "" && p.ingreso === 0)).toBe(true);
    expect(s.cuentas).toEqual([]);
  });

  it("devuelve lo guardado", () => {
    guardar({
      version: 2,
      personas: [{ id: "a", nombre: "Ana", ingreso: 500000 }],
      cuentas: [{ id: "1", nombre: "Luz", monto: 30000 }],
    });
    const s = cargar();
    expect(s.personas[0].nombre).toBe("Ana");
    expect(s.cuentas[0].monto).toBe(30000);
  });

  it("si el dato está corrupto parte de cero", () => {
    localStorage.setItem("divicuentas:v2", "{no es json");
    expect(cargar().cuentas).toEqual([]);
  });
});

describe("datos de la versión anterior", () => {
  const viejo = {
    version: 1,
    configurado: true,
    hogar: { nombre: "Casa" },
    participantes: [
      { id: "s", nombre: "Seba", ingreso: 1200000 },
      { id: "j", nombre: "Javi", ingreso: 800000 },
    ],
    mesActivo: "2026-12",
    meses: {
      "2026-11": { gastos: [{ id: "x", nombre: "Viejo", monto: 1 }] },
      "2026-12": {
        gastos: [
          {
            id: "g1",
            nombre: "Luz",
            monto: 30000,
            emoji: "💡",
            pagadoPor: "s",
            reparto: "iguales",
            pagado: true,
          },
        ],
      },
    },
  };

  it("trae las personas y las cuentas del mes abierto", () => {
    localStorage.setItem("divicuentas:v1", JSON.stringify(viejo));
    const s = cargar();
    expect(s.personas.map((p) => p.nombre)).toEqual(["Seba", "Javi"]);
    expect(s.cuentas).toEqual([{ id: "g1", nombre: "Luz", monto: 30000 }]);
  });

  it("no borra los datos viejos", () => {
    localStorage.setItem("divicuentas:v1", JSON.stringify(viejo));
    cargar();
    expect(localStorage.getItem("divicuentas:v1")).not.toBeNull();
  });

  it("si ya hay datos nuevos, ignora los viejos", () => {
    localStorage.setItem("divicuentas:v1", JSON.stringify(viejo));
    guardar({ version: 2, personas: [{ id: "a", nombre: "Ana", ingreso: 1 }], cuentas: [] });
    expect(cargar().personas.map((p) => p.nombre)).toEqual(["Ana"]);
  });

  it("si el dato viejo no tenía personas, deja dos vacías", () => {
    localStorage.setItem(
      "divicuentas:v1",
      JSON.stringify({ ...viejo, participantes: [] })
    );
    expect(cargar().personas).toHaveLength(2);
  });
});
