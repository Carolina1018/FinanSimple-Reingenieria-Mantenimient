import { useState } from "react";
import "./App.css";

function App() {
  const [concepto, setConcepto] = useState("");
  const [valor, setValor] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  const [ingresos, setIngresos] = useState([
    {
      id: 1,
      concepto: "Salario",
      valor: 500000,
    },
  ]);

  const agregarIngreso = () => {
    if (!concepto || !valor) return;

    if (editandoId) {
      setIngresos(
        ingresos.map((ingreso) =>
          ingreso.id === editandoId
            ? {
                ...ingreso,
                concepto,
                valor: Number(valor),
              }
            : ingreso
        )
      );

      setEditandoId(null);
    } else {
      const nuevoIngreso = {
        id: Date.now(),
        concepto,
        valor: Number(valor),
      };

      setIngresos([...ingresos, nuevoIngreso]);
    }

    setConcepto("");
    setValor("");
  };

  const editarIngreso = (ingreso) => {
    setConcepto(ingreso.concepto);
    setValor(ingreso.valor);
    setEditandoId(ingreso.id);
  };

  const eliminarIngreso = (id) => {
    setIngresos(
      ingresos.filter((ingreso) => ingreso.id !== id)
    );
  };

  const totalIngresos = ingresos.reduce(
    (total, ingreso) => total + ingreso.valor,
    0
  );

  const gastos = 350000;
  const saldo = totalIngresos - gastos;
  const [meta, setMeta] = useState(1000000);
  const porcentaje = (saldo / meta) * 100;

  return (
    <div className="app">
      <h1>FinanSimple</h1>

      <p>Gestion de Finanzas Personales</p>

      <div className="cards">
        <div className="card saldo">
          <h3>Saldo Disponible</h3>
          <p>${saldo.toLocaleString("es-CO")}</p>
        </div>

        <div className="card ingreso">
          <h3>Ingresos</h3>
          <p>${totalIngresos.toLocaleString("es-CO")}</p>
        </div>

        <div className="card gasto">
          <h3>Gastos</h3>
          <p>${gastos.toLocaleString("es-CO")}</p>
        </div>
      </div>

      <div className="crud">
        <h2>Modulo de Gestion de Ingresos</h2>

        <p>
          Permite registrar, actualizar y eliminar
          ingresos del usuario.
        </p>

        <input
          type="text"
          placeholder="Concepto"
          value={concepto}
          onChange={(e) =>
            setConcepto(e.target.value)
          }
        />

        <input
          type="number"
          placeholder="Valor"
          value={valor}
          onChange={(e) =>
            setValor(e.target.value)
          }
        />

        <button onClick={agregarIngreso}>
          {editandoId
            ? "Actualizar Ingreso"
            : "Agregar Ingreso"}
        </button>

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

                <td>
                  $
                  {ingreso.valor.toLocaleString(
                    "es-CO"
                  )}
                </td>

                <td>
                  <button
                    className="editar"
                    onClick={() =>
                      editarIngreso(ingreso)
                    }
                  >
                    Editar
                  </button>

                  <button
                    className="eliminar"
                    onClick={() =>
                      eliminarIngreso(
                        ingreso.id
                      )
                    }
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ahorro">
        <h2>Meta de Ahorro</h2>

        <p>
          $
          {meta.toLocaleString("es-CO")}
        </p>
        <input
          type="text"
          value={meta}
          onChange={(e) =>
            setMeta(Number(e.target.value) || 0)
          }
        />

        <div className="barra">
          <div
            className="progreso"
            style={{
              width: `${Math.min(
                Math.max(porcentaje, 0),
                100
              )}%`,
            }}
          ></div>
        </div>

        <span>
          {Math.max(
            porcentaje,
            0
          ).toFixed(0)}
          % completado
        </span>
      </div>

      <div className="resumen">
        <h2>Resumen General</h2>

        <p>
          FinanSimple permite visualizar de
          forma rápida la situación financiera
          del usuario mediante el control de
          ingresos, gastos y metas de ahorro.
        </p>
      </div>

      
    </div>
  );
}

export default App;