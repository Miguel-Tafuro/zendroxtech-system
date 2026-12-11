import React from "react";
import { X, PlusCircle, Wallet, Trash2, Eye, EyeOff, Plus, AlertTriangle, Cpu, HardDrive } from "lucide-react";

export default function ModalLaptopForm({
  isOpen,
  onClose,
  equipoAEditar,
  formLaptop,
  setFormLaptop,
  handleGuardarLaptop,
  loading,
  catalogoHardware,
  filtroMarcaModal,
  setFiltroMarcaModal,
  categoriasTienda,
  onOpenNuevoModelo,
  onOpenNuevaPantalla,
  cuentas = []
}) {
  if (!isOpen) return null;

  const pagosCompra = Array.isArray(formLaptop.pagos_compra) ? formLaptop.pagos_compra : [];
  const precioCompraNum = parseFloat(formLaptop.precio_compra) || 0;
  const totalPagosAsignado = pagosCompra.reduce((acc, p) => acc + (parseFloat(p.monto) || 0), 0);
  const diffPago = +(precioCompraNum - totalPagosAsignado).toFixed(2);
  const costoOriginalEdit = equipoAEditar ? Number(equipoAEditar.precio_compra || 0) : 0;
  const costoCambioEnEdit =
    Boolean(equipoAEditar) &&
    equipoAEditar.origen_registro === "compra_tesoreria" &&
    Math.abs(precioCompraNum - costoOriginalEdit) > 0.009;

  const handleAgregarPago = () => {
    const restante = Math.max(0, +(precioCompraNum - totalPagosAsignado).toFixed(2));
    setFormLaptop({
      ...formLaptop,
      pagos_compra: [
        ...pagosCompra,
        {
          id_cuenta: cuentas[0]?.id_cuenta ? String(cuentas[0].id_cuenta) : "",
          monto: restante > 0 ? String(restante) : "",
          referencia_pago: ""
        }
      ]
    });
  };

  const handleEliminarPago = (idx) => {
    setFormLaptop({
      ...formLaptop,
      pagos_compra: pagosCompra.filter((_, i) => i !== idx)
    });
  };

  const handleCambioPago = (idx, campo, valor) => {
    setFormLaptop({
      ...formLaptop,
      pagos_compra: pagosCompra.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    });
  };

  const handleUsarCuentaUnica = () => {
    const primeraCuenta = pagosCompra[0]?.id_cuenta || (cuentas[0]?.id_cuenta ? String(cuentas[0].id_cuenta) : "");
    setFormLaptop({
      ...formLaptop,
      pagos_compra: [
        {
          id_cuenta: primeraCuenta,
          monto: precioCompraNum > 0 ? String(precioCompraNum) : "",
          referencia_pago: pagosCompra[0]?.referencia_pago || ""
        }
      ]
    });
  };

  const opcionesHardware = Array.isArray(formLaptop.opciones_hardware) ? formLaptop.opciones_hardware : [];

  const handleAgregarOpcionHardware = (tipo = "ram", diffInicial = "50") => {
    const esRam = tipo === "ram";
    setFormLaptop({
      ...formLaptop,
      opciones_hardware: [
        ...opcionesHardware,
        {
          tipo,
          capacidad_gb: esRam ? String((parseInt(formLaptop.ram_gb, 10) || 16) * 2) : "1024",
          etiqueta: esRam
            ? `${(parseInt(formLaptop.ram_gb, 10) || 16) * 2} GB RAM DDR4/DDR5`
            : "1 TB SSD NVMe",
          diferencia_precio: diffInicial,
          es_base: false
        }
      ]
    });
  };

  const handleCopiarBaseComoOpciones = () => {
    const baseRamGb = parseInt(formLaptop.ram_gb, 10) || 16;
    const baseStoGb = parseInt(formLaptop.almacenamiento_gb, 10) || 512;
    const baseRamLabel = (formLaptop.ram_detalles || `${baseRamGb} GB RAM`).trim();
    const baseStoLabel = (formLaptop.almacenamiento_detalles || `${baseStoGb} GB SSD`).trim();
    setFormLaptop({
      ...formLaptop,
      opciones_hardware: [
        { tipo: "ram", capacidad_gb: String(baseRamGb), etiqueta: `${baseRamLabel} (Base)`, diferencia_precio: "0", es_base: true },
        { tipo: "almacenamiento", capacidad_gb: String(baseStoGb), etiqueta: `${baseStoLabel} (Base)`, diferencia_precio: "0", es_base: true },
        ...opcionesHardware.filter((op) => !op.es_base)
      ]
    });
  };

  const handleCambioOpcionHardware = (idx, campo, valor) => {
    setFormLaptop({
      ...formLaptop,
      opciones_hardware: opcionesHardware.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    });
  };

  const handleEliminarOpcionHardware = (idx) => {
    setFormLaptop({
      ...formLaptop,
      opciones_hardware: opcionesHardware.filter((_, i) => i !== idx)
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="font-bold text-white">
            {equipoAEditar ? `Editar Laptop [${equipoAEditar.codigo_interno}]` : "Agregar Laptop al Inventario"}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleGuardarLaptop} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Código SKU *</label>
              <input
                type="text"
                value={formLaptop.codigo_interno}
                onChange={(e) => setFormLaptop({ ...formLaptop, codigo_interno: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Serial Fabricante (Opcional)</label>
              <input
                type="text"
                value={formLaptop.serial_fabricante}
                onChange={(e) => setFormLaptop({ ...formLaptop, serial_fabricante: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          {/* Modelo de Laptop con Filtro de Marca */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-slate-400">Modelo de Laptop *</label>
              <button
                type="button"
                onClick={onOpenNuevoModelo}
                className="text-indigo-400 hover:text-indigo-300 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" /> + Crear Nuevo Modelo (3FN)
              </button>
            </div>

            {/* Filtro rápido por Marca */}
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 mb-1.5">
              <button
                type="button"
                onClick={() => setFiltroMarcaModal("")}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 transition ${
                  !filtroMarcaModal ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                Todas
              </button>
              {catalogoHardware.marcas.map((m) => (
                <button
                  key={m.id_marca}
                  type="button"
                  onClick={() => setFiltroMarcaModal(m.nombre)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 transition ${
                    filtroMarcaModal.toLowerCase() === m.nombre.toLowerCase()
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {m.nombre}
                </button>
              ))}
            </div>

            <select
              value={formLaptop.id_modelo}
              onChange={(e) => setFormLaptop({ ...formLaptop, id_modelo: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              required
            >
              <option value="">-- Elige Modelo --</option>
              {(filtroMarcaModal
                ? catalogoHardware.modelos.filter((m) => m.marca?.toLowerCase() === filtroMarcaModal.toLowerCase())
                : catalogoHardware.modelos
              ).map((m) => (
                <option key={m.id_modelo} value={m.id_modelo}>
                  {m.nombre_completo || m.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Especificación de Pantalla con Botón Nueva Pantalla */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-slate-400">Especificación de Pantalla *</label>
              <button
                type="button"
                onClick={onOpenNuevaPantalla}
                className="text-indigo-400 hover:text-indigo-300 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" /> + Crear Nueva Pantalla (3FN)
              </button>
            </div>
            <select
              value={formLaptop.id_pantalla}
              onChange={(e) => setFormLaptop({ ...formLaptop, id_pantalla: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              required
            >
              <option value="">-- Elige Pantalla --</option>
              {catalogoHardware.pantallas.map((p) => (
                <option key={p.id_pantalla} value={p.id_pantalla}>
                  {p.descripcion}
                </option>
              ))}
            </select>
          </div>

          {/* RAM y Disco Duro */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-slate-400 mb-1">RAM (GB) y Tipo *</label>
              <div className="flex gap-2 min-w-0">
                <input
                  type="number"
                  value={formLaptop.ram_gb}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setFormLaptop({ ...formLaptop, ram_gb: val, ram_detalles: `${val} GB DDR5` });
                  }}
                  className="w-20 sm:w-24 shrink-0 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                  required
                />
                <input
                  type="text"
                  placeholder="Ej: 16 GB DDR5"
                  value={formLaptop.ram_detalles}
                  onChange={(e) => setFormLaptop({ ...formLaptop, ram_detalles: e.target.value })}
                  className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>
            </div>
            <div className="min-w-0">
              <label className="block text-slate-400 mb-1">Disco (GB) y Tipo *</label>
              <div className="flex gap-2 min-w-0">
                <input
                  type="number"
                  value={formLaptop.almacenamiento_gb}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setFormLaptop({ ...formLaptop, almacenamiento_gb: val, almacenamiento_detalles: `${val} GB SSD NVMe M.2` });
                  }}
                  className="w-20 sm:w-24 shrink-0 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                  required
                />
                <input
                  type="text"
                  placeholder="Ej: 512 GB SSD NVMe M.2"
                  value={formLaptop.almacenamiento_detalles}
                  onChange={(e) => setFormLaptop({ ...formLaptop, almacenamiento_detalles: e.target.value })}
                  className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 mb-1">Condición *</label>
              <select
                value={formLaptop.condicion}
                onChange={(e) => setFormLaptop({ ...formLaptop, condicion: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="nuevo">Nuevo</option>
                <option value="exhibicion">Exhibición (Open Box)</option>
                <option value="usado">Usado</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Grado Estético</label>
              <input
                type="text"
                value={formLaptop.grado_estetico}
                onChange={(e) => setFormLaptop({ ...formLaptop, grado_estetico: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Batería (%)</label>
              <input
                type="number"
                value={formLaptop.salud_bateria_porcentaje}
                onChange={(e) => setFormLaptop({ ...formLaptop, salud_bateria_porcentaje: parseInt(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          {/* Precios Compra, Venta y Oferta */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-slate-400 mb-1">Precio Compra ($) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="500.00"
                value={formLaptop.precio_compra}
                onChange={(e) => {
                  const val = e.target.value;
                  if (
                    !equipoAEditar &&
                    formLaptop.origen_registro === "compra_tesoreria" &&
                    pagosCompra.length === 1
                  ) {
                    setFormLaptop({
                      ...formLaptop,
                      precio_compra: val,
                      pagos_compra: [{ ...pagosCompra[0], monto: val }]
                    });
                  } else {
                    setFormLaptop({ ...formLaptop, precio_compra: val });
                  }
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Precio Venta ($) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="695.00"
                value={formLaptop.precio_venta}
                onChange={(e) => setFormLaptop({ ...formLaptop, precio_venta: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-emerald-400"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Precio Antes ($)</label>
              <input
                type="number"
                step="0.01"
                placeholder="1150.00"
                value={formLaptop.precio_oferta}
                onChange={(e) => setFormLaptop({ ...formLaptop, precio_oferta: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-300 font-mono"
              />
            </div>
          </div>

          {/* Origen de Inventario y Pago desde Tesorería */}
          {!equipoAEditar ? (
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Origen Contable del Equipo *
                </label>
                <select
                  value={formLaptop.origen_registro || "compra_tesoreria"}
                  onChange={(e) => setFormLaptop({ ...formLaptop, origen_registro: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white min-h-[40px]"
                >
                  <option value="compra_tesoreria">Compra con Tesorería (Descuenta de billeteras)</option>
                  <option value="inventario_inicial">Inventario Inicial / Stock Previo (Sin movimiento)</option>
                  <option value="parte_de_pago">Recibida en Parte de Pago / Trade-In</option>
                </select>
              </div>

              {(formLaptop.origen_registro || "compra_tesoreria") === "compra_tesoreria" && (
                <div className="space-y-2.5 pt-2 border-t border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5" /> Pago desde Billeteras
                    </span>
                    <div className="flex gap-1.5">
                      {precioCompraNum > 0 && (
                        <button
                          type="button"
                          onClick={handleUsarCuentaUnica}
                          className="text-[11px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                        >
                          100% en 1 cuenta
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleAgregarPago}
                        className="text-[11px] px-2 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border border-purple-500/40 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Dividir pago
                      </button>
                    </div>
                  </div>

                  {pagosCompra.map((pago, idx) => {
                    const cuentaObj = cuentas.find((c) => String(c.id_cuenta) === String(pago.id_cuenta));
                    const montoRow = parseFloat(pago.monto) || 0;
                    const saldoInsuficiente = cuentaObj && montoRow > Number(cuentaObj.saldo_actual);

                    return (
                      <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-6">
                            <select
                              required
                              value={pago.id_cuenta}
                              onChange={(e) => handleCambioPago(idx, "id_cuenta", e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white min-h-[38px]"
                            >
                              <option value="">-- Elige billetera --</option>
                              {cuentas.map((c) => (
                                <option key={c.id_cuenta} value={c.id_cuenta}>
                                  {c.nombre} (${c.saldo_actual.toFixed(2)})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-5">
                            <input
                              required
                              type="number"
                              step="0.01"
                              min="0.01"
                              placeholder="Monto $"
                              value={pago.monto}
                              onChange={(e) => handleCambioPago(idx, "monto", e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white font-mono min-h-[38px]"
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            {pagosCompra.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleEliminarPago(idx)}
                                className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg"
                                title="Quitar billetera"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          type="text"
                          placeholder="Referencia pago / nota (opcional)"
                          value={pago.referencia_pago || ""}
                          onChange={(e) => handleCambioPago(idx, "referencia_pago", e.target.value)}
                          className="w-full bg-slate-800/70 border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300"
                        />
                        {saldoInsuficiente && (
                          <p className="text-[11px] text-rose-400 font-medium">
                            Saldo insuficiente en {cuentaObj.nombre} (Disponible: ${cuentaObj.saldo_actual.toFixed(2)}).
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <div
                    className={`flex justify-between items-center text-[11px] px-2.5 py-1.5 rounded-lg border ${
                      Math.abs(diffPago) <= 0.01 && precioCompraNum > 0
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    }`}
                  >
                    <span>Asignado: <strong>${totalPagosAsignado.toFixed(2)}</strong> / Costo: <strong>${precioCompraNum.toFixed(2)}</strong></span>
                    <span>
                      {Math.abs(diffPago) <= 0.01 && precioCompraNum > 0
                        ? "Cuadrado"
                        : diffPago > 0
                        ? `Falta $${diffPago.toFixed(2)}`
                        : `Excede $${Math.abs(diffPago).toFixed(2)}`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Origen del registro:</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-indigo-300 font-semibold">
                  {equipoAEditar.origen_registro === "compra_tesoreria"
                    ? "Compra con Tesorería"
                    : equipoAEditar.origen_registro === "parte_de_pago"
                    ? "Parte de Pago / Trade-In"
                    : "Inventario Inicial"}
                </span>
              </div>

              {costoCambioEnEdit && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5 space-y-2">
                  <div className="flex items-start gap-2 text-[11px] text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      El costo cambió de <strong>${costoOriginalEdit.toFixed(2)}</strong> a{" "}
                      <strong>${precioCompraNum.toFixed(2)}</strong>. Elige la billetera para reajustar la diferencia en Tesorería:
                    </span>
                  </div>
                  <select
                    required={!(equipoAEditar.pagos_compra && equipoAEditar.pagos_compra.length === 1)}
                    value={formLaptop.id_cuenta_ajuste || ""}
                    onChange={(e) => setFormLaptop({ ...formLaptop, id_cuenta_ajuste: e.target.value })}
                    className="w-full bg-slate-800 border border-amber-500/40 rounded-lg px-2.5 py-2 text-xs text-white min-h-[38px]"
                  >
                    <option value="">-- Elige billetera de reajuste --</option>
                    {cuentas.map((c) => (
                      <option key={c.id_cuenta} value={c.id_cuenta}>
                        {c.nombre} (${c.saldo_actual.toFixed(2)})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Referencia del ajuste (opcional)"
                    value={formLaptop.referencia_ajuste || ""}
                    onChange={(e) => setFormLaptop({ ...formLaptop, referencia_ajuste: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                  />
                </div>
              )}
            </div>
          )}

          {/* Switch de Visibilidad en Tienda Online */}
          <label className="flex items-center justify-between gap-3 bg-slate-800/60 border border-slate-700/80 rounded-xl px-3.5 py-2.5 cursor-pointer min-h-[44px]">
            <div className="flex items-center gap-2.5">
              {formLaptop.publicado_tienda !== false ? (
                <Eye className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <EyeOff className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div>
                <span className="text-xs font-semibold text-white block">
                  Visible en Tienda Pública
                </span>
                <span className="text-[11px] text-slate-400">
                  Desactívalo si el equipo está en tránsito o en revisión técnica.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={formLaptop.publicado_tienda !== false}
              onChange={(e) => setFormLaptop({ ...formLaptop, publicado_tienda: e.target.checked })}
              className="w-4 h-4 rounded accent-emerald-500"
            />
          </label>

          {/* Opciones Configurables de RAM y Almacenamiento en Tienda */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> Opciones RAM / SSD en Tienda Online
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={handleCopiarBaseComoOpciones}
                  className="text-[11px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                >
                  + Base actual
                </button>
                <button
                  type="button"
                  onClick={() => handleAgregarOpcionHardware("ram", "50")}
                  className="text-[11px] px-2 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 border border-indigo-500/40"
                >
                  + RAM
                </button>
                <button
                  type="button"
                  onClick={() => handleAgregarOpcionHardware("almacenamiento", "80")}
                  className="text-[11px] px-2 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border border-purple-500/40 flex items-center gap-1"
                >
                  <HardDrive className="w-3 h-3" /> + SSD
                </button>
              </div>
            </div>

            {opcionesHardware.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                Opcional: agrega variantes (ej. 32 GB RAM +$100 o 1 TB SSD +$80) para que el cliente elija en la tienda.
              </p>
            ) : (
              <div className="space-y-2">
                {opcionesHardware.map((op, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="col-span-3">
                      <select
                        value={op.tipo}
                        onChange={(e) => handleCambioOpcionHardware(idx, "tipo", e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1.5 text-[11px] text-white"
                      >
                        <option value="ram">RAM</option>
                        <option value="almacenamiento">SSD</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min="1"
                        placeholder="GB"
                        value={op.capacidad_gb}
                        onChange={(e) => handleCambioOpcionHardware(idx, "capacidad_gb", e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1.5 text-[11px] text-white font-mono"
                        title="Capacidad en GB"
                        required
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="text"
                        placeholder="Etiqueta (ej. 32 GB)"
                        value={op.etiqueta}
                        onChange={(e) => handleCambioOpcionHardware(idx, "etiqueta", e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                        required
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="+$"
                        value={op.diferencia_precio}
                        onChange={(e) => handleCambioOpcionHardware(idx, "diferencia_precio", e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1.5 text-[11px] text-emerald-300 font-mono"
                        title="Diferencia de precio (+/- $)"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleEliminarOpcionHardware(idx)}
                        className="p-1 text-rose-400 hover:bg-rose-500/15 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Categorías en Tienda (Pills Interactivas) */}
          <div>
            <label className="block text-slate-400 mb-1.5 font-medium">
              Categorías en Tienda Online (Selecciona las que apliquen)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categoriasTienda.map((cat) => {
                const selectedList = (formLaptop.categorias || "")
                  .split(",")
                  .map((c) => c.trim().toLowerCase())
                  .filter(Boolean);
                const isSelected = selectedList.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      let next;
                      if (isSelected) {
                        next = selectedList.filter((c) => c !== cat.id);
                      } else {
                        next = [...selectedList, cat.id];
                      }
                      setFormLaptop({ ...formLaptop, categorias: next.join(",") });
                    }}
                    className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition border ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-sm shadow-indigo-600/30"
                        : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detalles y Observaciones Especiales */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">
              Detalles / Características Especiales{" "}
              <span className="text-indigo-400 font-normal">(Visible al cliente en la tienda)</span>
            </label>
            <input
              type="text"
              placeholder="Ej: Impecable, cargador original, detalle mínimo en tapa, función 2 en 1 (360°)"
              value={formLaptop.detalles_observaciones}
              onChange={(e) => setFormLaptop({ ...formLaptop, detalles_observaciones: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition mt-4 shadow-lg shadow-indigo-600/30"
          >
            {loading ? "Guardando..." : equipoAEditar ? "Guardar Cambios" : "Guardar Laptop en Inventario"}
          </button>
        </form>
      </div>
    </div>
  );
}
