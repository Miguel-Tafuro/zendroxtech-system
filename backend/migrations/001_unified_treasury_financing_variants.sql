-- ==============================================================================
-- Migración Unificada v3 (Niveles 2, 3 y 4)
-- Tesorería, Compras Mixtas, Trade-In, Visibilidad, Financiamiento y Variantes RAM/SSD
-- Script idempotente y no destructivo.
-- ==============================================================================

-- 1. EQUIPO: visibilidad pública, origen de registro y estado 'financiado'
ALTER TABLE equipo
    ADD COLUMN IF NOT EXISTS publicado_tienda BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE equipo
    ADD COLUMN IF NOT EXISTS origen_registro VARCHAR(25) NOT NULL DEFAULT 'inventario_inicial';

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'equipo'::regclass
          AND contype = 'c'
          AND (conname = 'equipo_estado_check' OR pg_get_constraintdef(oid) LIKE '%estado%')
    ) LOOP
        EXECUTE 'ALTER TABLE equipo DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
    END LOOP;

    FOR r IN (
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'equipo'::regclass
          AND contype = 'c'
          AND (conname = 'equipo_origen_registro_check' OR pg_get_constraintdef(oid) LIKE '%origen_registro%')
    ) LOOP
        EXECUTE 'ALTER TABLE equipo DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
    END LOOP;
END $$;

ALTER TABLE equipo
    ADD CONSTRAINT equipo_estado_check
    CHECK (estado IN ('disponible', 'reservado', 'financiado', 'vendido', 'servicio_tecnico', 'devolucion'));

ALTER TABLE equipo
    ADD CONSTRAINT equipo_origen_registro_check
    CHECK (origen_registro IN ('compra_tesoreria', 'inventario_inicial', 'parte_de_pago'));

-- 2. VENTA: tipo_venta, ajuste hardware, trade-in y cuenta nullable para pagos mixtos / 100% trade-in
ALTER TABLE venta
    ADD COLUMN IF NOT EXISTS tipo_venta VARCHAR(20) NOT NULL DEFAULT 'contado';

ALTER TABLE venta
    ADD COLUMN IF NOT EXISTS ajuste_hardware_nota VARCHAR(255) NULL;

ALTER TABLE venta
    ADD COLUMN IF NOT EXISTS monto_trade_in NUMERIC(12,2) NOT NULL DEFAULT 0.00;

ALTER TABLE venta
    ADD COLUMN IF NOT EXISTS id_equipo_trade_in INT NULL REFERENCES equipo(id_equipo) ON DELETE SET NULL;

ALTER TABLE venta
    ALTER COLUMN id_cuenta_destino DROP NOT NULL;

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'venta'::regclass
          AND contype = 'c'
          AND (conname = 'venta_tipo_venta_check' OR pg_get_constraintdef(oid) LIKE '%tipo_venta%')
    ) LOOP
        EXECUTE 'ALTER TABLE venta DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
    END LOOP;
END $$;

ALTER TABLE venta
    ADD CONSTRAINT venta_tipo_venta_check
    CHECK (tipo_venta IN ('contado', 'financiamiento'));

-- 3. TRANSACCION_LIBRO_DIARIO: trazabilidad por equipo/venta, comisiones y nuevos tipos
ALTER TABLE transaccion_libro_diario
    ADD COLUMN IF NOT EXISTS id_equipo INT NULL REFERENCES equipo(id_equipo) ON DELETE SET NULL;

ALTER TABLE transaccion_libro_diario
    ADD COLUMN IF NOT EXISTS id_venta INT NULL REFERENCES venta(id_venta) ON DELETE SET NULL;

ALTER TABLE transaccion_libro_diario
    ADD COLUMN IF NOT EXISTS comision_monto NUMERIC(12,2) NOT NULL DEFAULT 0.00;

CREATE INDEX IF NOT EXISTS idx_transaccion_equipo ON transaccion_libro_diario(id_equipo);
CREATE INDEX IF NOT EXISTS idx_transaccion_venta ON transaccion_libro_diario(id_venta);

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'transaccion_libro_diario'::regclass
          AND contype = 'c'
          AND (conname = 'transaccion_libro_diario_tipo_movimiento_check' OR pg_get_constraintdef(oid) LIKE '%tipo_movimiento%')
    ) LOOP
        EXECUTE 'ALTER TABLE transaccion_libro_diario DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
    END LOOP;
END $$;

ALTER TABLE transaccion_libro_diario
    ADD CONSTRAINT transaccion_libro_diario_tipo_movimiento_check
    CHECK (tipo_movimiento IN (
        'venta_equipo',
        'compra_equipo',
        'reembolso_compra',
        'ajuste_compra',
        'comision_cambio',
        'cuota_financiamiento',
        'trade_in_equipo',
        'reinversion_ganancia',
        'retiro_ganancia',
        'retiro_capital',
        'inyeccion_capital',
        'gasto_operativo',
        'transferencia_cuentas'
    ));

-- 4. NUEVA TABLA: Opciones configurables de RAM y Almacenamiento por equipo (Nivel 4)
CREATE TABLE IF NOT EXISTS equipo_opcion_hardware (
    id_opcion SERIAL PRIMARY KEY,
    id_equipo INT NOT NULL REFERENCES equipo(id_equipo) ON DELETE CASCADE,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ram', 'almacenamiento')),
    capacidad_gb INT NOT NULL,
    etiqueta VARCHAR(100) NOT NULL,
    diferencia_precio NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    es_base BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_opcion_hardware_equipo ON equipo_opcion_hardware(id_equipo);

-- 5. NUEVAS TABLAS: Contratos y Cuotas de Financiamiento (Nivel 3 & 4)
CREATE TABLE IF NOT EXISTS contrato_financiamiento (
    id_contrato SERIAL PRIMARY KEY,
    id_venta INT NOT NULL UNIQUE REFERENCES venta(id_venta) ON DELETE RESTRICT,
    numero_contrato VARCHAR(50) NOT NULL UNIQUE,
    monto_total NUMERIC(12,2) NOT NULL,
    monto_inicial NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    saldo_pendiente NUMERIC(12,2) NOT NULL,
    capital_recuperado NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    estado_contrato VARCHAR(20) NOT NULL DEFAULT 'activo'
        CHECK (estado_contrato IN ('activo', 'pagado', 'incumplido', 'cancelado')),
    n8n_procesado BOOLEAN NOT NULL DEFAULT FALSE,
    n8n_fecha_envio TIMESTAMP WITH TIME ZONE NULL,
    n8n_pdf_url TEXT NULL,
    notas TEXT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cuota_financiamiento (
    id_cuota SERIAL PRIMARY KEY,
    id_contrato INT NOT NULL REFERENCES contrato_financiamiento(id_contrato) ON DELETE CASCADE,
    numero_cuota INT NOT NULL,
    monto_esperado NUMERIC(12,2) NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'pagada', 'vencida')),
    monto_pagado NUMERIC(12,2) NULL,
    fecha_pago TIMESTAMP WITH TIME ZONE NULL,
    id_cuenta_destino INT NULL REFERENCES cuenta_financiera(id_cuenta) ON DELETE RESTRICT,
    metodo_pago_nombre VARCHAR(50) NULL,
    referencia_comprobante VARCHAR(100) NULL,
    id_transaccion_contable INT NULL REFERENCES transaccion_libro_diario(id_transaccion) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_cuota_contrato ON cuota_financiamiento(id_contrato);
CREATE INDEX IF NOT EXISTS idx_cuota_estado_venc ON cuota_financiamiento(estado, fecha_vencimiento);

-- 6. VISTA PÚBLICA: filtrar equipos ocultos (en camino)
CREATE OR REPLACE VIEW vista_laptops_catalogo_web AS
SELECT 
    e.id_equipo,
    e.codigo_interno AS sku,
    m.nombre_marca AS marca,
    l.nombre_linea AS linea,
    mo.nombre_modelo AS modelo,
    CONCAT(m.nombre_marca, ' ', mo.nombre_modelo, ' ', p.valor_pulgadas, '" ', res.nombre_resolucion, ' ', hz.numero_hzs, 'Hz') AS titulo_comercial,
    e.precio_venta AS precio,
    e.precio_oferta AS precio_anterior,
    e.condicion,
    e.grado_estetico,
    CONCAT(e.garantia_meses, ' Meses de Garantía') AS garantia,
    e.ram_gb,
    e.ram_detalles,
    e.almacenamiento_gb,
    e.almacenamiento_detalles,
    proc.nombre_procesador AS cpu,
    COALESCE(graf.nombre_grafica_dedicada, proc.grafica_integrada) AS gpu,
    CONCAT(p.valor_pulgadas, '" ', res.nombre_resolucion, ' ', tp.nombre_tipo_pantalla, ' ', hz.numero_hzs, 'Hz') AS pantalla,
    e.salud_bateria_porcentaje,
    e.detalles_observaciones,
    e.caja,
    e.cargador,
    e.estado,
    (
        SELECT url FROM multimedia 
        WHERE (id_equipo = e.id_equipo OR id_modelo = mo.id_modelo) 
          AND es_portada = TRUE 
        LIMIT 1
    ) AS imagen_portada
FROM equipo e
JOIN modelo mo ON e.id_modelo = mo.id_modelo
JOIN linea l ON mo.id_linea = l.id_linea
JOIN marca m ON l.id_marca = m.id_marca
JOIN procesador proc ON mo.id_procesador = proc.id_procesador
LEFT JOIN grafica_dedicada graf ON mo.id_grafica_dedicada = graf.id_grafica_dedicada
JOIN pantalla pan ON e.id_pantalla = pan.id_pantalla
JOIN pulgada p ON pan.id_pulgada = p.id_pulgada
JOIN resolucion res ON pan.id_resolucion = res.id_resolucion
JOIN hzs hz ON pan.id_hzs = hz.id_hzs
JOIN tipo_pantalla tp ON pan.id_tipo_pantalla = tp.id_tipo_pantalla
WHERE e.estado = 'disponible' AND e.publicado_tienda = TRUE;
