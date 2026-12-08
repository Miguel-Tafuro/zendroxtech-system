import React, { useState, useEffect } from "react";
import { Trash2, X, Wallet, AlertTriangle, Plus, Info } from "lucide-react";

export default function ModalEliminarLaptop({
  isOpen,
  onClose,
  laptop,
  cuentas = [],
  loading = false,
  onConfirmarEliminar
}) {
  const [devolverDinero, setDevolverDinero] = useState(false);
  const [reembolsos, setReembolsos] = useState([]);
  const [comisionRetenida, setComisionRetenida] = useState("0");
  const [comisionManual, setComisionManual] = useState(false);
  const [notas, setNotas] = useState("");
  const [errorLocal, setErrorLocal] = useState("");

  useEffect(() => {
    if (!isOpen || !laptop) return;
    const esCompraTesoreria =
      laptop.origen_registro === "compra_tesoreria" ||
      (Array.isArray(laptop.pagos_compra) && laptop.pagos_compra.length > 0);

    setDevolverDinero(esCompraTesoreria);
    setComisionManual(false);
    setComisionRetenida("0");
    setNotas("");
    setErrorLocal("");

    if (esCompraTesoreria) {
      if (Array.isArray(laptop.pagos_compra) && laptop.pagos_compra.length > 0) {
        setReembolsos(
          laptop.pagos_compra.map((p) => ({
            id_cuenta: String(p.id_cuenta),
            monto: String(p.monto),
            referencia_pago: ""
          }))
        );
      } else {
        setReembolsos([
          {
            id_cuenta: cuentas[0]?.id_cuenta ? String(cuentas[0].id_cuenta) : "",
            monto: String(laptop.precio_compra || 0),
            referencia_pago: ""
          }
        ]);
      }
    } else {
      setReembolsos([]);
    }
  }, [isOpen, laptop, cuentas]);

  const costoCompra = Number(laptop?.precio_compra || 0);
  const totalReembolso = devolverDinero
    ? reembolsos.reduce((acc, r) => acc + (parseFloat(r.monto) || 0), 0)
    : 0;

  useEffect(() => {
    if (!isOpen || !laptop || comisionManual) return;
    if (!devolverDinero) {
      setComisionRetenida("0");
      return;
    }
    const diff = Math.max(0, +(costoCompra - totalReembolso).toFixed(2));
    setComisionRetenida(String(diff));
  }, [isOpen, laptop, devolverDinero, totalReembolso, costoCompra, comisionManual]);

  if (!isOpen || !laptop) return null;

  const esCompraTesoreria =
    laptop.origen_registro === "compra_tesoreria" ||
    (Array.isArray(laptop.pagos_compra) && laptop.pagos_compra.length > 0);

  const handleAgregarFila = () => {
    setReembolsos((prev) => [
      ...prev,
      {
        id_cuenta: cuentas[0]?.id_cuenta ? String(cuentas[0].id_cuenta) : "",
        monto: "",
        referencia_pago: ""
      }
    ]);
  };

  const handleEliminarFila = (idx) => {
    setReembolsos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCambioFila = (idx, campo, valor) => {
    setReembolsos((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorLocal("");

    if (esCompraTesoreria && devolverDinero) {
      if (reembolsos.length === 0) {
        return setErrorLocal("Agrega al menos una billetera para reintegrar el dinero o desmarca el reintegro.");
      }
      for (const r of reembolsos) {
        if (!r.id_cuenta) {
          return setErrorLocal("Selecciona la billetera de destino en todas las filas.");
        }
        const m = parseFloat(r.monto);
        if (!Number.isFinite(m) || m <= 0) {
          return setErrorLocal("Todos los montos a reintegrar deben ser mayores a 0.");
        }
      }
      const comisionNum = parseFloat(comisionRetenida || 0);
      if (!Number.isFinite(comisionNum) || comisionNum < 0) {
        return setErrorLocal("La comisión retenida no puede ser negativa.");
      }
    }

    const payload =
      esCompraTesoreria && devolverDinero
        ? {
            devolver_dinero: true,
            reembolsos: reembolsos.map((r) => ({
              id_cuenta: parseInt(r.id_cuenta, 10),
              monto: parseFloat(r.monto),
              referencia_pago: r.referencia_pago?.trim() || null
            })),
            comision_retenida: parseFloat(comisionRetenida || 0),
            notas: notas.trim() || null
          }
        : {
            devolver_dinero: false,
            reembolsos: [],
            comision_retenida: 0,
            notas: notas.trim() || null
          };

    onConfirmarEliminar(laptop.id_equipo, payload);
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
        <div className="flex justify-between items-start gap-3 border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white leading-tight">
                Eliminar Equipo [{laptop.codigo_interno}]
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {laptop.marca} {laptop.modelo} • Costo registrado:{" "}
                <span className="text-slate-200 font-semibold">${costoCompra.toFixed(2)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {esCompraTesoreria ? (
            <>
              <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-3.5 text-xs text-indigo-200 flex gap-2.5">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-indigo-100">
                    Este equipo fue pagado desde Tesorería
                  </p>
                  {Array.isArray(laptop.pagos_compra) && laptop.pagos_compra.length > 0 ? (
                    <p className="mt-1 text-indigo-300/90">
                      Pago original:{" "}
                      {laptop.pagos_compra
                        .map((p) => `${p.nombre_cuenta || `Cuenta #${p.id_cuenta}`}: $${Number(p.monto).toFixed(2)}`)
                        .join(" + ")}
                    </p>
                  ) : (
                    <p className="mt-1 text-indigo-300/90">
                      Puedes elegir a qué billetera(s) regresa el dinero y declarar comisiones por cancelación.
                    </p>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-3 bg-slate-800/70 border border-slate-700 rounded-xl px-4 py-3 cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={devolverDinero}
                  onChange={(e) => setDevolverDinero(e.target.checked)}
                  className="w-4 h-4 rounded accent-purple-500"
                />
                <div>
                  <span className="text-sm font-semibold text-white block">
                    Devolver dinero a billetera(s) de Tesorería
                  </span>
                  <span className="text-xs text-slate-400">
                    Desmárcalo solo si deseas borrar la unidad sin mover el saldo de tus cuentas.
                  </span>
                </div>
              </label>

              {devolverDinero && (
                <div className="space-y-3 bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Wallet className="w-4 h-4 text-emerald-400" /> Billeteras receptoras del reintegro
                    </span>
                    <button
                      type="button"
                      onClick={handleAgregarFila}
                      className="text-xs font-semibold text-purple-300 hover:text-purple-200 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-500/15 border border-purple-500/30 min-h-[36px]"
                    >
                      <Plus className="w-3.5 h-3.5" /> Dividir billetera
                    </button>
                  </div>

                  {reembolsos.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-900/90 p-2.5 rounded-lg border border-slate-800"
                    >
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] text-slate-400 mb-1">Cuenta destino</label>
                        <select
                          required
                          value={row.id_cuenta}
                          onChange={(e) => handleCambioFila(idx, "id_cuenta", e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white min-h-[40px]"
                        >
                          <option value="">Seleccionar...</option>
                          {cuentas.map((c) => (
                            <option key={c.id_cuenta} value={c.id_cuenta}>
                              {c.nombre} (${Number(c.saldo_actual).toFixed(2)})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-slate-400 mb-1">Monto recibido $</label>
                        <input
                          required
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={row.monto}
                          onChange={(e) => handleCambioFila(idx, "monto", e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white font-semibold min-h-[40px]"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-slate-400 mb-1">Referencia</label>
                        <input
                          type="text"
                          placeholder="Opcional"
                          value={row.referencia_pago}
                          onChange={(e) => handleCambioFila(idx, "referencia_pago", e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white min-h-[40px]"
                        />
                      </div>

                      <div className="sm:col-span-1 flex justify-end pt-4 sm:pt-5">
                        {reembolsos.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleEliminarFila(idx)}
                            className="p-2 text-red-400 hover:bg-red-500/15 rounded-lg"
                            title="Quitar billetera"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Comisión / pérdida retenida ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={comisionRetenida}
                        onChange={(e) => {
                          setComisionManual(true);
                          setComisionRetenida(e.target.value);
                        }}
                        className="w-full bg-slate-800 border border-amber-500/40 rounded-lg px-3 py-2 text-sm text-amber-300 font-bold min-h-[44px]"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Se descuenta del Capital de Trabajo como comisión de reembolso.
                      </p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs space-y-1 flex flex-col justify-center">
                      <div className="flex justify-between text-slate-400">
                        <span>Costo compra:</span>
                        <span>${costoCompra.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-400 font-semibold">
                        <span>Reintegro a billeteras:</span>
                        <span>+${totalReembolso.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-amber-400 font-semibold">
                        <span>Comisión declarada:</span>
                        <span>${Number(comisionRetenida || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex gap-3 text-xs text-amber-200">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="font-semibold text-amber-100">
                  Equipo de origen: {laptop.origen_registro || "inventario_inicial"}
                </p>
                <p className="mt-1 text-amber-200/80">
                  Este registro no descontó saldo líquido al crearse. Al eliminarlo se borrará del inventario y multimedia sin modificar tus billeteras.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Motivo / nota de auditoría (opcional)
            </label>
            <input
              type="text"
              placeholder="Ej. Compra cancelada en Amazon / Fee devolución Zinli"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white min-h-[44px]"
            />
          </div>

          {errorLocal && (
            <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs rounded-lg p-3">
              {errorLocal}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Trash2 className="w-4 h-4" />
              {loading ? "Eliminando..." : esCompraTesoreria && devolverDinero ? "Reintegrar y Eliminar" : "Confirmar Eliminación"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
