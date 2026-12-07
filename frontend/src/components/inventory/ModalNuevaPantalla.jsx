import React, { useState, useEffect } from "react";
import { Laptop, X, Sparkles } from "lucide-react";

const RESOLUCIONES_PRESETS = [
  { nombre: "Full HD (1920x1080)", label: "Full HD (1920x1080) - Estándar 16:9", ancho: 1920, alto: 1080 },
  { nombre: "FHD+ (1920x1200)", label: "FHD+ (1920x1200) - 16:10", ancho: 1920, alto: 1200 },
  { nombre: "2K / QHD (2560x1440)", label: "2K / QHD (2560x1440)", ancho: 2560, alto: 1440 },
  { nombre: "2.5K / QHD+ (2560x1600)", label: "2.5K / QHD+ (2560x1600) - 16:10 / MacBook 13\"", ancho: 2560, alto: 1600 },
  { nombre: "Liquid Retina (2560x1664)", label: "Liquid Retina (2560x1664) - MacBook Air 13.6\"", ancho: 2560, alto: 1664 },
  { nombre: "Retina / 2.8K (2880x1800)", label: "Retina / 2.8K (2880x1800) - MacBook Pro 15\"", ancho: 2880, alto: 1800 },
  { nombre: "Liquid Retina (2880x1864)", label: "Liquid Retina (2880x1864) - MacBook Air 15\"", ancho: 2880, alto: 1864 },
  { nombre: "Liquid Retina XDR (3024x1964)", label: "Liquid Retina XDR (3024x1964) - MacBook Pro 14\"", ancho: 3024, alto: 1964 },
  { nombre: "Retina 3K (3072x1920)", label: "Retina 3K (3072x1920) - MacBook Pro 16\" Intel", ancho: 3072, alto: 1920 },
  { nombre: "Liquid Retina XDR (3456x2234)", label: "Liquid Retina XDR (3456x2234) - MacBook Pro 16\"", ancho: 3456, alto: 2234 },
  { nombre: "3.2K (3200x2000)", label: "3.2K (3200x2000) - 16:10", ancho: 3200, alto: 2000 },
  { nombre: "4K UHD (3840x2160)", label: "4K Ultra HD (3840x2160)", ancho: 3840, alto: 2160 },
  { nombre: "4K+ UHD+ (3840x2400)", label: "4K+ UHD+ (3840x2400) - 16:10", ancho: 3840, alto: 2400 },
  { nombre: "HD (1366x768)", label: "HD (1366x768)", ancho: 1366, alto: 768 }
];

function parseDimensiones(texto) {
  const match = String(texto || "").match(/(\d{3,4})\s*[xX×*]\s*(\d{3,4})/);
  if (!match) return null;
  return { ancho: parseInt(match[1], 10), alto: parseInt(match[2], 10) };
}

export default function ModalNuevaPantalla({
  isOpen,
  onClose,
  formNuevaPantalla,
  setFormNuevaPantalla,
  catalogoHardware,
  handleCrearNuevaPantalla,
  loading
}) {
  const [esResPersonalizada, setEsResPersonalizada] = useState(false);

  const resolucionesDb = catalogoHardware?.opciones_pantalla?.resoluciones || [];
  const resolucionesDisponibles = [...RESOLUCIONES_PRESETS];
  for (const r of resolucionesDb) {
    const nombre = (r.nombre || "").trim();
    if (!nombre) continue;
    const yaExiste = resolucionesDisponibles.some(
      (p) => p.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (!yaExiste) {
      const tieneDims = r.ancho && r.alto && !nombre.includes(String(r.ancho));
      resolucionesDisponibles.push({
        nombre,
        label: tieneDims ? `${nombre} (${r.ancho}x${r.alto})` : nombre,
        ancho: r.ancho || 1920,
        alto: r.alto || 1080
      });
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    if (!formNuevaPantalla.nombre_resolucion) {
      setFormNuevaPantalla((prev) => ({
        ...prev,
        nombre_resolucion: RESOLUCIONES_PRESETS[0].nombre,
        ancho_px: RESOLUCIONES_PRESETS[0].ancho,
        alto_px: RESOLUCIONES_PRESETS[0].alto
      }));
      setEsResPersonalizada(false);
      return;
    }
    const enLista = resolucionesDisponibles.some(
      (r) => r.nombre === formNuevaPantalla.nombre_resolucion
    );
    setEsResPersonalizada(!enLista);
  }, [isOpen]);

  const handleDimensionChange = (campo, rawValue) => {
    const numVal = rawValue ? parseInt(rawValue, 10) : "";
    const siguienteAncho = campo === "ancho_px" ? numVal : formNuevaPantalla.ancho_px;
    const siguienteAlto = campo === "alto_px" ? numVal : formNuevaPantalla.alto_px;
    const nombreActual = (formNuevaPantalla.nombre_resolucion || "").trim();
    const esAutoNombre = !nombreActual || /^\d{3,4}x\d{3,4}$/.test(nombreActual);

    setFormNuevaPantalla({
      ...formNuevaPantalla,
      [campo]: numVal,
      ...(esAutoNombre && siguienteAncho && siguienteAlto
        ? { nombre_resolucion: `${siguienteAncho}x${siguienteAlto}` }
        : {})
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[60] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Laptop className="w-5 h-5 text-indigo-400" />
              Crear Nueva Pantalla (3FN)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Componentes: Pulgadas &rarr; Resolución &rarr; Panel &rarr; Hz &rarr; Táctil
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCrearNuevaPantalla} className="space-y-3.5 text-xs">
          {/* Tamaño en Pulgadas */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Tamaño en Pulgadas * <span className="text-slate-500 font-normal">(Ej: 14.2, 15.6, 16.2)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                placeholder="16.1"
                value={formNuevaPantalla.valor_pulgadas}
                onChange={(e) => setFormNuevaPantalla({ ...formNuevaPantalla, valor_pulgadas: e.target.value })}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                required
              />
            </div>
            {/* Accesos rápidos */}
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              {[13.3, 14.0, 14.2, 15.6, 16.0, 16.1, 16.2, 17.3].map((pulg) => (
                <button
                  key={pulg}
                  type="button"
                  onClick={() => setFormNuevaPantalla({ ...formNuevaPantalla, valor_pulgadas: pulg })}
                  className={`px-2 py-0.5 rounded text-[11px] border ${
                    parseFloat(formNuevaPantalla.valor_pulgadas) === pulg
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white"
                  }`}
                >
                  {pulg}"
                </button>
              ))}
            </div>
          </div>

          {/* Resolución */}
          <div className="space-y-2">
            <label className="block text-slate-300 font-semibold">Resolución *</label>
            <select
              value={esResPersonalizada ? "__OTRA__" : formNuevaPantalla.nombre_resolucion}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "__OTRA__") {
                  setEsResPersonalizada(true);
                  setFormNuevaPantalla({
                    ...formNuevaPantalla,
                    nombre_resolucion: "",
                    ancho_px: "",
                    alto_px: ""
                  });
                  return;
                }
                setEsResPersonalizada(false);
                const encontrada = resolucionesDisponibles.find((r) => r.nombre === val);
                const dims = parseDimensiones(val);
                setFormNuevaPantalla({
                  ...formNuevaPantalla,
                  nombre_resolucion: val,
                  ancho_px: encontrada?.ancho || dims?.ancho || 1920,
                  alto_px: encontrada?.alto || dims?.alto || 1080
                });
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              required={!esResPersonalizada}
            >
              {resolucionesDisponibles.map((r) => (
                <option key={r.nombre} value={r.nombre}>
                  {r.label}
                </option>
              ))}
              <option value="__OTRA__">+ Otra resolución (Personalizada)...</option>
            </select>

            {esResPersonalizada && (
              <div className="p-3 bg-slate-950/70 border border-indigo-500/40 rounded-xl space-y-2.5">
                <div>
                  <label className="block text-[11px] text-indigo-300 font-semibold mb-1">
                    Nombre de la resolución * <span className="text-slate-500 font-normal">(máx. 50 caracteres)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    placeholder="Ej: Retina XDR (3024x1964)"
                    value={formNuevaPantalla.nombre_resolucion}
                    onChange={(e) => {
                      const val = e.target.value;
                      const dims = parseDimensiones(val);
                      setFormNuevaPantalla({
                        ...formNuevaPantalla,
                        nombre_resolucion: val,
                        ...(dims ? { ancho_px: dims.ancho, alto_px: dims.alto } : {})
                      });
                    }}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Ancho (px) *</label>
                    <input
                      type="number"
                      min={320}
                      max={15360}
                      placeholder="3024"
                      value={formNuevaPantalla.ancho_px}
                      onChange={(e) => handleDimensionChange("ancho_px", e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Alto (px) *</label>
                    <input
                      type="number"
                      min={240}
                      max={8640}
                      placeholder="1964"
                      value={formNuevaPantalla.alto_px}
                      onChange={(e) => handleDimensionChange("alto_px", e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                      required
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Tipo de Panel y Tasa de Refresco */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tipo de Panel *</label>
              <select
                value={formNuevaPantalla.nombre_tipo_pantalla}
                onChange={(e) => setFormNuevaPantalla({ ...formNuevaPantalla, nombre_tipo_pantalla: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="IPS">IPS (Ángulo amplio)</option>
                <option value="OLED">OLED (Negros puros)</option>
                <option value="AMOLED">AMOLED</option>
                <option value="WVA">WVA</option>
                <option value="TN">TN</option>
                <option value="VA">VA</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tasa de Refresco *</label>
              <select
                value={formNuevaPantalla.numero_hzs}
                onChange={(e) => setFormNuevaPantalla({ ...formNuevaPantalla, numero_hzs: parseInt(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
              >
                <option value="60">60 Hz (Oficina / General)</option>
                <option value="120">120 Hz</option>
                <option value="144">144 Hz (Gaming)</option>
                <option value="165">165 Hz</option>
                <option value="240">240 Hz</option>
                <option value="360">360 Hz</option>
              </select>
            </div>
          </div>

          {/* Switch Táctil */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-xs flex items-center gap-1.5">
                <span>¿Es Pantalla Táctil? (Touchscreen / 360°)</span>
              </p>
              <p className="text-[11px] text-slate-400">Para laptops 2 en 1 convertibles o con panel táctil</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formNuevaPantalla.tactil}
                onChange={(e) => setFormNuevaPantalla({ ...formNuevaPantalla, tactil: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Vista previa en tiempo real */}
          <div className="bg-indigo-950/30 border border-indigo-800/40 p-2.5 rounded-xl text-[11px] text-indigo-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>
              Vista previa:{" "}
              <strong>
                {formNuevaPantalla.valor_pulgadas}" {formNuevaPantalla.nombre_resolucion || "Resolución personalizada"}{" "}
                {formNuevaPantalla.nombre_tipo_pantalla} {formNuevaPantalla.numero_hzs}Hz{" "}
                {formNuevaPantalla.tactil ? "(Táctil)" : ""}
              </strong>
            </span>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl transition shadow-lg shadow-indigo-600/30"
            >
              Guardar Pantalla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
