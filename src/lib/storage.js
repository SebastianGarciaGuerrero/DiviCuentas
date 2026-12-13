// Guarda personas y cuentas en el navegador (localStorage). Sin backend.

const KEY = "divicuentas:v2";
// Datos de la versión anterior (con meses, historial, etc.). Solo se leen
// para no perder lo que la gente ya tenía; nunca se borran.
const KEY_ANTERIOR = "divicuentas:v1";

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const estadoInicial = () => ({
  version: 2,
  personas: [
    { id: uid(), nombre: "", ingreso: 0 },
    { id: uid(), nombre: "", ingreso: 0 },
  ],
  cuentas: [],
});

const persona = (p) => ({
  id: p.id ?? uid(),
  nombre: String(p.nombre ?? ""),
  ingreso: Number(p.ingreso) || 0,
});

const cuenta = (c) => ({
  id: c.id ?? uid(),
  nombre: String(c.nombre ?? ""),
  monto: Number(c.monto) || 0,
});

// Toma lo que sirve del formato anterior: las personas y las cuentas del
// mes que estaba abierto. El resto (historial, pagado, quién pagó) se descarta.
export const desdeAnterior = (viejo) => {
  const mes = viejo?.meses?.[viejo?.mesActivo];
  const personas = (viejo?.participantes ?? []).map(persona);
  return {
    version: 2,
    personas: personas.length ? personas : estadoInicial().personas,
    cuentas: (mes?.gastos ?? []).map(cuenta),
  };
};

const leer = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; // dato corrupto
  }
};

export const cargar = () => {
  const actual = leer(KEY);
  if (actual) {
    return {
      version: 2,
      personas: (actual.personas ?? []).map(persona),
      cuentas: (actual.cuentas ?? []).map(cuenta),
    };
  }
  const anterior = leer(KEY_ANTERIOR);
  if (anterior) return desdeAnterior(anterior);
  return estadoInicial();
};

export const guardar = (estado) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(estado));
  } catch {
    /* almacenamiento lleno o bloqueado */
  }
};
