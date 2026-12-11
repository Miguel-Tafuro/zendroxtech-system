import React, { useState, useEffect } from "react";
import { X, DollarSign, Wallet, CheckCircle2 } from "lucide-react";

export default function ModalPagarCuota({
  isOpen,
  onClose,
  cuota,
  cuentas = [],
  loading = false,
  onConfirmarPago
}) {
  const [idCuenta, setIdCuenta] = useState("");
  const [montoPagado, setMontoPagado] = useState("");
  const [referencia, setReferencia] = useState("");
  const [notas, setNotas] = useState("");
  const [errorLocal, setErrorLocal] = useState("");

  useEffect(() => {
    if (!isOpen || !cuota) return;
    setIdCuenta(cuentas[0]?.id_cuenta ? String(cuentas[0].id_cuenta) : "");
    setMontoPagado(String(cuota.monto_esperado ?? ""));
    setReferencia("");
    setNotas("");
    setErrorLocal("");
  }, [isOpen, cuota, cuentas]);

  if (!isOpen || !cuota) return null;

  const saldoTotal = Number(cuota.saldo_contrato ?? cuota.monto_esperado ?? 0);
  const esperado = Number(cuota.monto_esperado ?? 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorLocal("");
    if (!idCuenta) return setErrorLocal("Selecciona la billetera receptora.");
    const m = parseFloat(montoPagado);
    if (!Number.isFinite(m) || m <= 0) {
      return setErrorLocal("El monto pagado debe ser mayor a $0.");
    }
    if (m > saldoTotal + 0.05) {
      return setErrorLocal(`El pago no puede superar el saldo restante ($${saldoTotal.toFixed(2)}).`);
    }
    const cuentaObj = cuentas.find((c) => String(c.id_cuenta) === String(idCuenta));
    onConfirmarPago(cuota.id_cuota, {
      id_cuenta_destino: parseInt(idCuenta, 10),
      monto_pagado: m,
      metodo_pago_nombre: cuentaObj ? cuentaObj.nombre : "Zelle",
      referencia_comprobante: referencia.trim() || null,
      notas: notas.trim() || null
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-start border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-base text-white">
              Cobrar Cuota #{cuota.numero_cuota}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {cuota.numero_contrato} • {cuota.cliente_nombre}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
          <div className="flex justify-between text-slate-400">
            <span>Equipo:</span>
            <span className="text-slate-200 font-semibold">{cuota.equipo_sku}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Vencimiento:</span>
            <span className={cuota.esta_vencida ? "text-rose-400 font-bold" : "text-slate-200"}>
              {cuota.fecha_vencimiento}
            </span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Cuota programada:</span>
            <span className="text-emerald-400 font-bold">${esperado.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-1">
            <span>Saldo restante del contrato:</span>
            <span className="text-amber-300 font-bold">${saldoTotal.toFixed(2)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-slate-300 font-medium">Monto Cobrado ($) *</label>
              {saldoTotal > esperado + 0.01 && (
                <button
                  type="button"
                  onClick={() => setMontoPagado(String(saldoTotal.toFixed(2)))}
                  className="text-[11px] text-purple-300 hover:text-purple-200 underline"
                >
                  Liquidar saldo total (${saldoTotal.toFixed(2)})
                </button>
              )}
            </div>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={montoPagado}
                onChange={(e) => setMontoPagado(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-white font-mono text-sm min-h-[44px]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">
              <Wallet className="w-3.5 h-3.5 inline mr-1 text-indigo-400" />
              Billetera Receptora *
            </label>
            <select
              value={idCuenta}
              onChange={(e) => setIdCuenta(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
              required
            >
              <option value="">-- Elige cuenta receptora --</option>
              {cuentas.map((c) => (
                <option key={c.id_cuenta} value={c.id_cuenta}>
                  {c.nombre} (${c.saldo_actual.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Referencia / Comprobante</label>
            <input
              type="text"
              placeholder="Ej: #Ref Zelle 441209"
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Nota opcional</label>
            <input
              type="text"
              placeholder="Ej: Pago completo adelantado"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[44px]"
            />
          </div>

          {errorLocal && (
            <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 p-2.5 rounded-lg">
              {errorLocal}
            </div>
          )}

          <p className="text-[11px] text-slate-400 bg-indigo-950/30 border border-indigo-500/20 rounded-lg p-2.5">
            El monto ingresado sumará a tu billetera seleccionada y se repartirá automáticamente en el Libro Diario entre <strong>Capital</strong> y <strong>Ganancia</strong>.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition min-h-[44px]"
          >
            <CheckCircle2 className="w-4 h-4" />
            {loading ? "Registrando cobro..." : "Confirmar Cobro en Libro Diario"}
          </button>
        </form>
      </div>
    </div>
  );
}
