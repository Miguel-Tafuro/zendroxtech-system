import React from "react";
import {
  CreditCard, Calendar, AlertTriangle, CheckCircle2, Clock,
  Send, DollarSign, Phone, FileText
} from "lucide-react";

export default function TabCreditoContratos({
  creditoData,
  loading = false,
  onAbrirPagarCuota,
  onReenviarContratoN8n
}) {
  const resumen = creditoData?.resumen || {
    total_credito_por_cobrar: 0,
    contratos_activos: 0,
    cuotas_vencidas_count: 0,
    cuotas_pendientes_count: 0
  };
  const proximas = creditoData?.proximas_cuotas || [];
  const contratos = creditoData?.contratos || [];

  return (
    <div className="space-y-6">
      {/* KPIs de Crédito y Financiamiento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase">
            <span>Crédito Total por Cobrar</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white mt-1">
            ${Number(resumen.total_credito_por_cobrar || 0).toFixed(2)}
          </p>
          <span className="text-[11px] text-slate-400">Saldo pendiente en calle</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-300 uppercase">
            <span>Contratos Activos</span>
            <FileText className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-indigo-200 mt-1">
            {resumen.contratos_activos || 0}
          </p>
          <span className="text-[11px] text-slate-400">Planes en curso</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-400 uppercase">
            <span>Cuotas Vencidas</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-rose-300 mt-1">
            {resumen.cuotas_vencidas_count || 0}
          </p>
          <span className="text-[11px] text-slate-400">Requieren seguimiento</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 uppercase">
            <span>Cuotas por Cobrar</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-300 mt-1">
            {resumen.cuotas_pendientes_count || 0}
          </p>
          <span className="text-[11px] text-slate-400">Pendientes programadas</span>
        </div>
      </div>

      {/* Próximas Cuotas a Cobrar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm text-white">Próximas Cuotas a Cobrar</h3>
          </div>
          <span className="text-xs text-slate-400">
            Ordenadas por fecha de vencimiento
          </span>
        </div>

        {proximas.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 bg-slate-950/50 rounded-xl border border-slate-800">
            No tienes cuotas pendientes por cobrar. Crea un contrato desde la pestaña <strong>Venta POS</strong> seleccionando la modalidad <strong>Financiamiento</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-2.5">Vencimiento</th>
                  <th className="p-2.5">Cliente</th>
                  <th className="p-2.5">Contrato / Equipo</th>
                  <th className="p-2.5">Cuota</th>
                  <th className="p-2.5">Monto</th>
                  <th className="p-2.5 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {proximas.map((q) => {
                  const telDigits = String(q.cliente_telefono || "").replace(/\D/g, "");
                  const esHoy = q.dias_restantes === 0;
                  const pronto = q.dias_restantes > 0 && q.dias_restantes <= 5;
                  return (
                    <tr key={q.id_cuota} className="hover:bg-slate-800/40">
                      <td className="p-2.5 whitespace-nowrap">
                        <span
                          className={`font-bold px-2 py-1 rounded-md text-[11px] inline-block ${
                            q.esta_vencida
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                              : esHoy
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                              : pronto
                              ? "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {q.fecha_vencimiento}{" "}
                          {q.esta_vencida
                            ? `(Vencida ${Math.abs(q.dias_restantes)}d)`
                            : esHoy
                            ? "(HOY)"
                            : `(${q.dias_restantes}d)`}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <p className="font-bold text-white">{q.cliente_nombre}</p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span>{q.cliente_cedula}</span>
                          {telDigits && (
                            <a
                              href={`https://wa.me/${telDigits.startsWith("0") ? "58" + telDigits.slice(1) : telDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-400 hover:underline inline-flex items-center gap-0.5"
                            >
                              <Phone className="w-3 h-3" /> {q.cliente_telefono}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="p-2.5">
                        <span className="font-mono text-indigo-300 font-semibold block">{q.numero_contrato}</span>
                        <span className="text-[11px] text-slate-400 line-clamp-1">{q.equipo_nombre}</span>
                      </td>
                      <td className="p-2.5 font-semibold text-slate-200 whitespace-nowrap">
                        Cuota {q.numero_cuota} / {q.total_cuotas}
                      </td>
                      <td className="p-2.5 font-black text-emerald-400 whitespace-nowrap text-sm">
                        ${Number(q.monto_esperado).toFixed(2)}
                      </td>
                      <td className="p-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onAbrirPagarCuota(q)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition min-h-[38px]"
                        >
                          <DollarSign className="w-3.5 h-3.5" /> Cobrar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Historial y Cronogramas de Contratos */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-sm text-white">Contratos de Financiamiento ({contratos.length})</h3>
        </div>

        {contratos.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
            No se han generado contratos todavía.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {contratos.map((cto) => {
              const pagadoTotal = Math.max(0, cto.monto_total - cto.saldo_pendiente);
              const pct = cto.monto_total > 0 ? Math.min(100, Math.round((pagadoTotal / cto.monto_total) * 100)) : 100;
              return (
                <div
                  key={cto.id_contrato}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-lg"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                          {cto.numero_contrato}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            cto.estado_contrato === "pagado"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : cto.estado_contrato === "activo"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {cto.estado_contrato}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white mt-1.5">
                        {cto.cliente_nombre} <span className="text-slate-400 font-normal text-xs">({cto.cliente_cedula})</span>
                      </h4>
                      <p className="text-xs text-slate-400">{cto.equipo_nombre}</p>
                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => onReenviarContratoN8n(cto.id_contrato)}
                      className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1.5 transition min-h-[36px] ${
                        cto.n8n_procesado
                          ? "bg-emerald-950/40 border-emerald-700/50 text-emerald-300 hover:bg-emerald-900/40"
                          : "bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700"
                      }`}
                      title="Enviar / reenviar datos del contrato al webhook de n8n"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {cto.n8n_procesado ? "Contrato n8n OK" : "Enviar a n8n"}
                    </button>
                  </div>

                  {/* Barra de progreso financiera */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Cobrado: <strong className="text-emerald-400">${pagadoTotal.toFixed(2)}</strong> de <strong>${cto.monto_total.toFixed(2)}</strong></span>
                      <span className="font-bold text-amber-300">Resta: ${cto.saldo_pendiente.toFixed(2)}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Inicial: ${cto.monto_inicial.toFixed(2)}</span>
                      <span>Capital recuperado: ${cto.capital_recuperado.toFixed(2)} / ${cto.precio_compra.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Lista de cuotas del contrato */}
                  <div className="space-y-1.5 pt-1">
                    {cto.cuotas.map((q) => (
                      <div
                        key={q.id_cuota}
                        className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          {q.estado === "pagada" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : q.estado === "vencida" ? (
                            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                          )}
                          <div>
                            <span className="font-semibold text-white">Cuota #{q.numero_cuota}</span>
                            <span className="text-slate-400 ml-2">Vence: {q.fecha_vencimiento}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`font-mono font-bold ${q.estado === "pagada" ? "text-emerald-400" : "text-slate-200"}`}>
                            ${(q.estado === "pagada" ? (q.monto_pagado ?? q.monto_esperado) : q.monto_esperado).toFixed(2)}
                          </span>
                          {q.estado === "pagada" ? (
                            <span className="text-[10px] text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded">
                              {q.cuenta_destino || "Pagada"}
                            </span>
                          ) : cto.estado_contrato === "activo" ? (
                            <button
                              type="button"
                              onClick={() =>
                                onAbrirPagarCuota({
                                  ...q,
                                  id_contrato: cto.id_contrato,
                                  numero_contrato: cto.numero_contrato,
                                  cliente_nombre: cto.cliente_nombre,
                                  equipo_sku: cto.equipo_sku,
                                  saldo_contrato: cto.saldo_pendiente
                                })
                              }
                              className="text-[11px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg min-h-[32px]"
                            >
                              Cobrar
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
