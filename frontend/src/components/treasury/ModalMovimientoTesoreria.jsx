import React from "react";
import { X, ArrowRightLeft, Info } from "lucide-react";

const TITULOS_MOVIMIENTO = {
  reinversion_ganancia: "Reinversión (Ganancia → Capital)",
  retiro_ganancia: "Retiro de Ganancias",
  retiro_capital: "Retiro de Capital de Trabajo",
  inyeccion_capital: "Inyección / Aporte de Capital",
  gasto_operativo: "Gasto Operativo",
  transferencia_cuentas: "Transferencia entre Billeteras"
};

export default function ModalMovimientoTesoreria({
  isOpen,
  onClose,
  tipoMovimientoModal,
  formTesoreria,
  setFormTesoreria,
  tesoreria,
  handleMovimientoTesoreria,
  loading
}) {
  if (!isOpen) return null;

  const montoNum = parseFloat(formTesoreria.monto) || 0;
  const montoDestNum =
    formTesoreria.monto_destino !== "" && formTesoreria.monto_destino !== undefined
      ? parseFloat(formTesoreria.monto_destino)
      : montoNum;
  const diffCambio = +(montoDestNum - montoNum).toFixed(2);

  const requiereOrigen = [
    "retiro_ganancia",
    "retiro_capital",
    "gasto_operativo",
    "transferencia_cuentas"
  ].includes(tipoMovimientoModal);

  const requiereDestino = [
    "transferencia_cuentas",
    "inyeccion_capital"
  ].includes(tipoMovimientoModal);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="font-bold text-white">
            {TITULOS_MOVIMIENTO[tipoMovimientoModal] || tipoMovimientoModal.replace(/_/g, " ")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleMovimientoTesoreria} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">
              {tipoMovimientoModal === "transferencia_cuentas"
                ? "Monto Enviado desde Origen ($) *"
                : "Monto en Dólares ($) *"}
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={formTesoreria.monto}
              onChange={(e) => setFormTesoreria({ ...formTesoreria, monto: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-sm min-h-[44px]"
              required
            />
          </div>

          {requiereOrigen && (
            <div>
              <label className="block text-slate-400 mb-1">Cuenta de Origen *</label>
              <select
                value={formTesoreria.id_cuenta_origen}
                onChange={(e) => setFormTesoreria({ ...formTesoreria, id_cuenta_origen: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
                required
              >
                <option value="">-- Elige cuenta --</option>
                {tesoreria.cuentas.map((c) => (
                  <option key={c.id_cuenta} value={c.id_cuenta}>
                    {c.nombre} (${c.saldo_actual.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {requiereDestino && (
            <div>
              <label className="block text-slate-400 mb-1">Cuenta Destino *</label>
              <select
                value={formTesoreria.id_cuenta_destino}
                onChange={(e) => setFormTesoreria({ ...formTesoreria, id_cuenta_destino: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
                required
              >
                <option value="">-- Elige cuenta destino --</option>
                {tesoreria.cuentas.map((c) => (
                  <option key={c.id_cuenta} value={c.id_cuenta}>
                    {c.nombre} (${c.saldo_actual.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {tipoMovimientoModal === "transferencia_cuentas" && (
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-purple-400" />
                  Monto Recibido en Destino ($)
                </label>
                <span className="text-[10px] text-slate-400">Vacío = mismo monto (1:1)</span>
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder={formTesoreria.monto ? String(formTesoreria.monto) : "Ej: 98.00 o 102.00"}
                value={formTesoreria.monto_destino ?? ""}
                onChange={(e) => setFormTesoreria({ ...formTesoreria, monto_destino: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-sm min-h-[44px]"
              />
              {montoNum > 0 && (
                <div
                  className={`text-[11px] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 ${
                    diffCambio < -0.009
                      ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                      : diffCambio > 0.009
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-slate-800/80 text-slate-400"
                  }`}
                >
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  {diffCambio < -0.009 ? (
                    <span>
                      Comisión de cambio: <strong>-${Math.abs(diffCambio).toFixed(2)}</strong> (se descuenta del Capital)
                    </span>
                  ) : diffCambio > 0.009 ? (
                    <span>
                      Spread positivo: <strong>+${diffCambio.toFixed(2)}</strong> (se suma al Capital)
                    </span>
                  ) : (
                    <span>Traspaso 1:1 sin diferencia ni comisión.</span>
                  )}
                </div>
              )}
            </div>
          )}

          {tipoMovimientoModal === "gasto_operativo" && (
            <div>
              <label className="block text-slate-400 mb-1">Afecta Contablemente a *</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormTesoreria({ ...formTesoreria, afecta_a: "capital" })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold min-h-[40px] ${
                    formTesoreria.afecta_a !== "ganancia"
                      ? "bg-blue-600/25 border-blue-500 text-blue-200"
                      : "bg-slate-800 border-slate-700 text-slate-400"
                  }`}
                >
                  Capital de Trabajo
                </button>
                <button
                  type="button"
                  onClick={() => setFormTesoreria({ ...formTesoreria, afecta_a: "ganancia" })}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold min-h-[40px] ${
                    formTesoreria.afecta_a === "ganancia"
                      ? "bg-emerald-600/25 border-emerald-500 text-emerald-200"
                      : "bg-slate-800 border-slate-700 text-slate-400"
                  }`}
                >
                  Ganancia Acumulada
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-400 mb-1">Concepto / Motivo *</label>
            <input
              type="text"
              placeholder="Ej: Pago de delivery / Cambio USDT a Zinli"
              value={formTesoreria.concepto}
              onChange={(e) => setFormTesoreria({ ...formTesoreria, concepto: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
              required
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Referencia / Comprobante (Opcional)</label>
            <input
              type="text"
              placeholder="Ej: #Ref 448120"
              value={formTesoreria.referencia_pago || ""}
              onChange={(e) => setFormTesoreria({ ...formTesoreria, referencia_pago: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition mt-4 min-h-[44px]"
          >
            {loading ? "Procesando..." : "Confirmar Operación"}
          </button>
        </form>
      </div>
    </div>
  );
}
