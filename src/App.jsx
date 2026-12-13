import { useEffect, useMemo, useState } from "react";
import { IoAdd, IoTrashOutline } from "react-icons/io5";
import MoneyInput from "./components/MoneyInput";
import { calcularResumen } from "./lib/calc";
import { formatearCLP } from "./lib/format";
import { cargar, guardar, uid } from "./lib/storage";

// Una sola pantalla: personas e ingresos, cuentas del mes y cuánto paga cada uno.

const inputTexto =
  "w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-secondary";

const Tarjeta = ({ titulo, children }) => (
  <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
    <h2 className="font-semibold text-lg mb-4">{titulo}</h2>
    {children}
  </section>
);

const BotonQuitar = ({ onClick, label, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:hover:text-gray-400"
  >
    <IoTrashOutline size={20} />
  </button>
);

const BotonAgregar = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="mt-3 flex items-center gap-1 text-primary font-semibold hover:underline"
  >
    <IoAdd size={20} /> {children}
  </button>
);

const App = () => {
  const [estado, setEstado] = useState(cargar);
  const { personas, cuentas } = estado;

  useEffect(() => guardar(estado), [estado]);

  const resumen = useMemo(
    () => calcularResumen(personas, cuentas),
    [personas, cuentas]
  );

  // Cambia un campo de un elemento de la lista `lista` ("personas" | "cuentas")
  const cambiar = (lista, id, campo, valor) =>
    setEstado((s) => ({
      ...s,
      [lista]: s[lista].map((x) => (x.id === id ? { ...x, [campo]: valor } : x)),
    }));

  const agregar = (lista, nuevo) =>
    setEstado((s) => ({ ...s, [lista]: [...s[lista], { id: uid(), ...nuevo }] }));

  const quitar = (lista, id) =>
    setEstado((s) => ({ ...s, [lista]: s[lista].filter((x) => x.id !== id) }));

  const nombrePersona = (p, i) => p.nombre.trim() || `Persona ${i + 1}`;

  return (
    <div className="min-h-screen">
      <header className="max-w-xl mx-auto px-4 pt-8 pb-4 text-center">
        <h1 className="text-3xl font-bold tracking-tight">DiviCuentas</h1>
        <p className="text-gray-500">
          Divide las cuentas de la casa según lo que gana cada uno.
        </p>
      </header>

      <main className="max-w-xl mx-auto px-4 pb-12 space-y-4">
        <Tarjeta titulo="1. ¿Quiénes pagan y cuánto ganan?">
          <div className="space-y-3">
            {personas.map((p, i) => (
              <div key={p.id} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={p.nombre}
                  onChange={(e) => cambiar("personas", p.id, "nombre", e.target.value)}
                  placeholder={`Persona ${i + 1}`}
                  aria-label={`Nombre de la persona ${i + 1}`}
                  className={`${inputTexto} flex-1 min-w-0`}
                />
                <div className="w-36 sm:w-44 shrink-0">
                  <MoneyInput
                    value={p.ingreso}
                    onChange={(v) => cambiar("personas", p.id, "ingreso", v)}
                    placeholder="Ingreso"
                    aria-label={`Ingreso de ${nombrePersona(p, i)}`}
                  />
                </div>
                <BotonQuitar
                  onClick={() => quitar("personas", p.id)}
                  label={`Quitar a ${nombrePersona(p, i)}`}
                  disabled={personas.length <= 1}
                />
              </div>
            ))}
          </div>
          <BotonAgregar onClick={() => agregar("personas", { nombre: "", ingreso: 0 })}>
            Agregar persona
          </BotonAgregar>
        </Tarjeta>

        <Tarjeta titulo="2. Cuentas del mes">
          {cuentas.length === 0 && (
            <p className="text-gray-400 text-sm">
              Agrega las cuentas: luz, agua, internet, arriendo…
            </p>
          )}
          <div className="space-y-3">
            {cuentas.map((c, i) => (
              <div key={c.id} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={c.nombre}
                  onChange={(e) => cambiar("cuentas", c.id, "nombre", e.target.value)}
                  placeholder="Ej: Luz"
                  aria-label={`Nombre de la cuenta ${i + 1}`}
                  className={`${inputTexto} flex-1 min-w-0`}
                />
                <div className="w-36 sm:w-44 shrink-0">
                  <MoneyInput
                    value={c.monto}
                    onChange={(v) => cambiar("cuentas", c.id, "monto", v)}
                    placeholder="Monto"
                    aria-label={`Monto de ${c.nombre || `la cuenta ${i + 1}`}`}
                  />
                </div>
                <BotonQuitar
                  onClick={() => quitar("cuentas", c.id)}
                  label={`Quitar ${c.nombre || "cuenta"}`}
                />
              </div>
            ))}
          </div>
          <BotonAgregar onClick={() => agregar("cuentas", { nombre: "", monto: 0 })}>
            Agregar cuenta
          </BotonAgregar>
        </Tarjeta>

        <section className="bg-secondary text-white rounded-2xl shadow-sm p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-semibold text-lg">3. A cada uno le toca</h2>
            <p className="text-sm text-accent">
              Total <span className="font-bold text-white">{formatearCLP(resumen.total)}</span>
            </p>
          </div>
          <ul className="divide-y divide-white/10">
            {resumen.porPersona.map((p, i) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <span>
                  {nombrePersona(personas[i], i)}{" "}
                  <span className="text-accent/70 text-sm">{p.porcentaje}%</span>
                </span>
                <span className="text-xl font-bold">{formatearCLP(p.monto)}</span>
              </li>
            ))}
          </ul>
          {resumen.porPersona.every((p) => p.ingreso === 0) && personas.length > 1 && (
            <p className="text-xs text-accent/70 mt-3">
              Sin ingresos se divide en partes iguales.
            </p>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
