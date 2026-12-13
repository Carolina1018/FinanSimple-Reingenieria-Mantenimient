import { useEffect, useState } from "react";
import "./App.css";

const STORAGE_INGRESOS = "finansimple_ingresos";
const STORAGE_META = "finansimple_meta";
const GASTOS_FIJOS = 350000;
const META_POR_DEFECTO = 1000000;

const INGRESOS_INICIALES = [
  { id: 1, concepto: "Salario", valor: 500000 },
];

function formatearMoneda(valor) {
  return `$${Number(valor || 0).toLocaleString("es-CO")}`;
}

function bloquearTeclasNoNumericas(e) {
  if (["e", "E", "+", "-"].includes(e.key)) {
    e.preventDefault();
  }
}

function leerIngresosGuardados() {
  try {
    const guardado = localStorage.getItem(STORAGE_INGRESOS);
    if (!guardado) return INGRESOS_INICIALES;
    const parsed = JSON.parse(guardado);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INGRESOS_INICIALES;
  } catch {
    return INGRESOS_INICIALES;
  }
}

function leerMetaGuardada() {
  try {
    const metaGuardada = localStorage.getItem(STORAGE_META);
    const numero = Number(metaGuardada);
    return numero > 0 ? numero : META_POR_DEFECTO;
  } catch {
    return META_POR_DEFECTO;
  }
}

function TarjetasResumen({ saldo, totalIngresos, gastos }) {
  return (
    <div className="cards">
      <div className="card saldo">
        <h3>Saldo Disponible</h3>
        <p>{formatearMoneda(saldo)}</p>
      </div>

      <div className="card ingreso">
        <h3>Ingresos</h3>
        <p>{formatearMoneda(totalIngresos)}</p>
      </div>

      <div className="card gasto">
        <h3>Gastos</h3>
        <p>{formatearMoneda(gastos)}</p>
      </div>
    </div>
  );
}

function MetaAhorro({ meta, porcentaje, onCambiarMeta }) {
  const anchoBarra = Math.min(Math.max(porcentaje, 0), 100);
  const textoPorcentaje = Math.max(porcentaje, 0).toFixed(0);

  return (
    <div className="ahorro">
      <h2>Meta de Ahorro</h2>
      <p>{formatearMoneda(meta)}</p>

      <input
        type="number"
        min="1"
        placeholder="Meta en COP"
        value={meta || ""}
        onKeyDown={bloquearTeclasNoNumericas}
        onChange={(e) => {
          const val = Number(e.target.value);
          onCambiarMeta(val > 0 ? val : 0);
        }}
      />

      <div className="barra">
        <div
          className="progreso"
          style={{ width: `${anchoBarra}%` }}
        ></div>
      </div>

      <span>{textoPorcentaje}% completado</span>
    </div>
  );
}

export default function App() {
  const [concepto, setConcepto] = useState("");
  const [valor, setValor] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [ingresos, setIngresos] = useState(leerIngresosGuardados);
  const [meta, setMeta] = useState(leerMetaGuardada);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INGRESOS, JSON.stringify(ingresos));
    } catch {
      // Ignorar si el almacenamiento no está disponible
    }
  }, [ingresos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_META, String(meta));
    } catch {
      // Ignorar si el almacenamiento no está disponible
    }
  }, [meta]);

  const limpiarFormulario = () => {
    setConcepto("");
    setValor("");
    setEditandoId(null);
    setError("");
  };

  const guardarIngreso = () => {
    const conceptoLimpio = concepto.trim();
    const montoNumerico = Number(valor);

    if (!conceptoLimpio || !Number.isFinite(montoNumerico) || montoNumerico <= 0) {
      setError("Ingresa un concepto válido y un valor mayor que 0.");
      return;
    }

    if (editandoId !== null) {
      setIngresos((prev) =>
        prev.map((ingreso) =>
          ingreso.id === editandoId
            ? { ...ingreso, concepto: conceptoLimpio, valor: montoNumerico }
            : ingreso
        )
      );
    } else {
      const nuevoIngreso = {
        id: Date.now(),
        concepto: conceptoLimpio,
        valor: montoNumerico,
      };
      setIngresos((prev) => [...prev, nuevoIngreso]);
    }

    limpiarFormulario();
  };

  const manejarTeclaEnter = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      guardarIngreso();
    }
  };

  const editarIngreso = (ingreso) => {
    setConcepto(ingreso.concepto);
    setValor(String(ingreso.valor));
    setEditandoId(ingreso.id);
    setError("");
  };

  const eliminarIngreso = (id) => {
    setIngresos((prev) => prev.filter((ingreso) => ingreso.id !== id));
    if (editandoId === id) {
      limpiarFormulario();
    }
  };

  const restablecerDatos = () => {
    setIngresos(INGRESOS_INICIALES);
    setMeta(META_POR_DEFECTO);
    limpiarFormulario();
    try {
      localStorage.removeItem(STORAGE_INGRESOS);
      localStorage.removeItem(STORAGE_META);
    } catch {
      // Ignorar si el almacenamiento no está disponible
    }
  };

  const totalIngresos = ingresos.reduce(
    (total, ingreso) => total + Number(ingreso.valor || 0),
    0
  );
  const saldo = totalIngresos - GASTOS_FIJOS;
  const porcentaje = meta > 0 ? (saldo / meta) * 100 : 0;

  return (
    <div className="app">
      <h1>FinanSimple</h1>
      <p>Gestion de Finanzas Personales</p>

      <TarjetasResumen
        saldo={saldo}
        totalIngresos={totalIngresos}
        gastos={GASTOS_FIJOS}
      />

      <div className="crud">
        <h2>Modulo de Gestion de Ingresos</h2>
        <p>
          Permite registrar, actualizar y eliminar ingresos del usuario.
        </p>

        <input
          type="text"
          placeholder="Concepto"
          value={concepto}
          onKeyDown={manejarTeclaEnter}
          onChange={(e) => setConcepto(e.target.value)}
        />

        <input
          type="number"
          min="1"
          placeholder="Valor"
          value={valor}
          onKeyDown={bloquearTeclasNoNumericas}
          onChange={(e) => setValor(e.target.value)}
        />

        <button type="button" onClick={guardarIngreso}>
          {editandoId !== null ? "Actualizar Ingreso" : "Agregar Ingreso"}
        </button>

        {editandoId !== null && (
          <button
            type="button"
            className="cancelar"
            onClick={limpiarFormulario}
          >
            Cancelar
          </button>
        )}

        <button
          type="button"
          className="restablecer"
          onClick={restablecerDatos}
        >
          Restablecer datos
        </button>

        {error && <p className="error">{error}</p>}

        <table>
          <thead>
            <tr>
              <th>Concepto</th>
              <th>Valor</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {ingresos.map((ingreso) => (
              <tr key={ingreso.id}>
                <td>{ingreso.concepto}</td>
                <td>{formatearMoneda(ingreso.valor)}</td>
                <td>
                  <button
                    type="button"
                    className="editar"
                    onClick={() => editarIngreso(ingreso)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="eliminar"
                    onClick={() => eliminarIngreso(ingreso.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <MetaAhorro
        meta={meta}
        porcentaje={porcentaje}
        onCambiarMeta={setMeta}
      />

      <div className="resumen">
        <h2>Resumen General</h2>
        <p>
          FinanSimple permite visualizar de forma rápida la situación financiera
          del usuario mediante el control de ingresos, gastos y metas de ahorro.
        </p>
      </div>
    </div>
  );
}