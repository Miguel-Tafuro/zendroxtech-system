from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date

# -----------------------------------------------------------------------------
# 1. ESQUEMAS DE HARDWARE Y CATÁLOGOS
# -----------------------------------------------------------------------------

class MarcaSchema(BaseModel):
    id_marca: int
    nombre_marca: str
    class Config:
        from_attributes = True

class LineaSchema(BaseModel):
    id_linea: int
    id_marca: int
    nombre_linea: str
    class Config:
        from_attributes = True

class ProcesadorSchema(BaseModel):
    id_procesador: int
    nombre_procesador: str
    grafica_integrada: Optional[str] = None
    class Config:
        from_attributes = True

class GraficaDedicadaSchema(BaseModel):
    id_grafica_dedicada: int
    nombre_grafica_dedicada: str
    class Config:
        from_attributes = True

class ModeloCreateSchema(BaseModel):
    nombre_modelo: str
    nombre_marca: str
    nombre_linea: str
    nombre_procesador: str
    nombre_grafica: Optional[str] = None

class PantallaCreateSchema(BaseModel):
    valor_pulgadas: float
    nombre_resolucion: str
    ancho_px: Optional[int] = 1920
    alto_px: Optional[int] = 1080
    nombre_tipo_pantalla: str = "IPS"
    numero_hzs: int = 60
    tactil: bool = False

class PantallaInfoSchema(BaseModel):
    id_pantalla: int
    pulgadas: float
    resolucion: str
    hzs: int
    tipo: str
    tactil: bool
    class Config:
        from_attributes = True

# -----------------------------------------------------------------------------
# 2. ESQUEMAS DE INVENTARIO (EQUIPOS)
# -----------------------------------------------------------------------------

class MultimediaSchema(BaseModel):
    id_multimedia: int
    url: str
    tipo: str
    es_portada: bool
    orden: int
    class Config:
        from_attributes = True

class PagoCuentaItem(BaseModel):
    id_cuenta: int
    monto: float
    referencia_pago: Optional[str] = None


class OpcionHardwareItem(BaseModel):
    tipo: str  # 'ram' | 'almacenamiento'
    capacidad_gb: int
    etiqueta: str
    diferencia_precio: float = 0.0
    es_base: bool = False


class OpcionHardwareResponse(BaseModel):
    id_opcion: int
    tipo: str
    capacidad_gb: int
    etiqueta: str
    diferencia_precio: float
    es_base: bool

    class Config:
        from_attributes = True


class EquipoCreate(BaseModel):
    codigo_interno: str
    serial_fabricante: Optional[str] = None
    id_modelo: int
    id_pantalla: int
    ram_gb: int
    ram_detalles: Optional[str] = None
    almacenamiento_gb: int
    almacenamiento_detalles: Optional[str] = None
    condicion: str # 'nuevo', 'exhibicion', 'usado'
    grado_estetico: Optional[str] = None
    salud_bateria_porcentaje: Optional[int] = None
    ciclos_bateria: Optional[int] = None
    detalles_observaciones: Optional[str] = None
    caja: bool = False
    cargador: bool = True
    garantia_meses: int = 2
    precio_compra: float
    precio_venta: float
    precio_oferta: Optional[float] = None
    categorias: Optional[str] = None
    ideal_software: Optional[str] = None
    publicado_tienda: bool = True
    origen_registro: str = "inventario_inicial" # 'compra_tesoreria' | 'inventario_inicial' | 'parte_de_pago'
    pagos_compra: List[PagoCuentaItem] = []
    opciones_hardware: List[OpcionHardwareItem] = []

class EquipoUpdate(BaseModel):
    codigo_interno: Optional[str] = None
    serial_fabricante: Optional[str] = None
    id_modelo: Optional[int] = None
    id_pantalla: Optional[int] = None
    ram_gb: Optional[int] = None
    ram_detalles: Optional[str] = None
    almacenamiento_gb: Optional[int] = None
    almacenamiento_detalles: Optional[str] = None
    condicion: Optional[str] = None
    grado_estetico: Optional[str] = None
    salud_bateria_porcentaje: Optional[int] = None
    ciclos_bateria: Optional[int] = None
    detalles_observaciones: Optional[str] = None
    caja: Optional[bool] = None
    cargador: Optional[bool] = None
    garantia_meses: Optional[int] = None
    precio_compra: Optional[float] = None
    precio_venta: Optional[float] = None
    precio_oferta: Optional[float] = None
    estado: Optional[str] = None
    publicado_tienda: Optional[bool] = None
    categorias: Optional[str] = None
    ideal_software: Optional[str] = None
    id_cuenta_ajuste: Optional[int] = None
    referencia_ajuste: Optional[str] = None
    opciones_hardware: Optional[List[OpcionHardwareItem]] = None


class EquipoDeleteRequest(BaseModel):
    devolver_dinero: bool = True
    reembolsos: List[PagoCuentaItem] = []
    comision_retenida: float = 0.0
    notas: Optional[str] = None


class EquipoVisibilidadUpdate(BaseModel):
    publicado_tienda: bool


class EquipoResponse(BaseModel):
    id_equipo: int
    codigo_interno: str
    serial_fabricante: Optional[str]
    id_modelo: Optional[int] = None
    id_pantalla: Optional[int] = None
    marca: str
    linea: str
    modelo: str
    cpu: str
    gpu: str
    pantalla_desc: str
    ram_gb: int
    ram_detalles: Optional[str]
    almacenamiento_gb: int
    almacenamiento_detalles: Optional[str]
    condicion: str
    grado_estetico: Optional[str]
    salud_bateria_porcentaje: Optional[int]
    ciclos_bateria: Optional[int]
    detalles_observaciones: Optional[str]
    caja: bool
    cargador: bool
    garantia_meses: int
    precio_compra: float
    precio_venta: float
    precio_oferta: Optional[float]
    estado: str
    publicado_tienda: bool = True
    origen_registro: str = "inventario_inicial"
    fecha_ingreso: datetime
    imagenes: List[str] = []
    categorias: Optional[str] = None
    ideal_software: Optional[str] = None

    class Config:
        from_attributes = True

# Esquema idéntico al objeto productsDB de la Landing Page
class PublicLaptopCatalogSchema(BaseModel):
    id: str
    sku: str
    brand: str
    name: str
    price: float
    oldPrice: Optional[float] = None
    condition: str
    warranty: str
    ram: int
    ramText: str
    storage: str
    cpu: str
    gpu: str
    screen: str
    extra: str
    categories: List[str] = []
    idealSoftware: str = ""
    rating: float = 0.0
    reviews: int = 0
    badge: str = ""
    image: str = ""
    images: List[str] = []
    status: str = "disponible"
    ramOptions: List[OpcionHardwareResponse] = []
    storageOptions: List[OpcionHardwareResponse] = []

# -----------------------------------------------------------------------------
# 3. ESQUEMAS DE CLIENTE, VENTA Y N8N
# -----------------------------------------------------------------------------

class CuotaContratoInput(BaseModel):
    numero_cuota: int
    monto_esperado: float
    fecha_vencimiento: date


class PagarCuotaRequest(BaseModel):
    id_cuenta_destino: int
    monto_pagado: Optional[float] = None
    metodo_pago_nombre: str = "Zelle"
    referencia_comprobante: Optional[str] = None
    notas: Optional[str] = None


class VentaCreate(BaseModel):
    id_equipo: int
    nombre_cliente: str
    cedula_cliente: str
    telefono_cliente: str
    correo_cliente: Optional[str] = ""
    ubicacion_cliente: str
    tipo_venta: str = "contado"  # 'contado' | 'financiamiento'
    precio_venta_final: Optional[float] = None
    ajuste_precio_venta: float = 0.0
    ajuste_hardware_nota: Optional[str] = None
    id_cuenta_destino: Optional[int] = None
    metodo_pago_nombre: str = "Zelle"
    referencia_comprobante: Optional[str] = None
    monto_trade_in: float = 0.0
    id_equipo_trade_in: Optional[int] = None
    trade_in_nota: Optional[str] = None
    monto_inicial: float = 0.0
    cuotas: List[CuotaContratoInput] = []
    notas_contrato: Optional[str] = None

class VentaResponse(BaseModel):
    id_venta: int
    numero_orden: str
    nombre_cliente: str
    cedula_cliente: str
    laptop_vendida: str
    precio_venta: float
    costo_equipo: float
    ganancia_neta: float
    metodo_pago: str
    cuenta_receptora: str
    fecha_venta: datetime
    n8n_procesado: bool

# Payload que se envía a n8n
class N8nPayload(BaseModel):
    nombre_cliente: str
    telefono_cliente: str
    cedula_cliente: str
    ubicacion: str
    metodo_pago: str
    correo: str
    precio: str
    modelo: str
    numero_orden: str
    fecha_hoy: str

# -----------------------------------------------------------------------------
# 4. ESQUEMAS DE CONTABILIDAD Y TESORERÍA
# -----------------------------------------------------------------------------

class CuentaFinancieraCreate(BaseModel):
    nombre: str
    moneda: str = "USD"
    saldo_actual: float = 0.00

class CuentaFinancieraResponse(BaseModel):
    id_cuenta: int
    nombre: str
    moneda: str
    saldo_actual: float
    activa: bool
    class Config:
        from_attributes = True

class MovimientoTesoreriaCreate(BaseModel):
    tipo_movimiento: str # 'reinversion_ganancia', 'retiro_ganancia', 'retiro_capital', 'inyeccion_capital', 'gasto_operativo', 'transferencia_cuentas'
    id_cuenta_origen: Optional[int] = None
    id_cuenta_destino: Optional[int] = None
    monto: float
    monto_destino: Optional[float] = None # Para transferencias con spread / comisión (ej: 100 USDT -> 98 o 102 Zinli)
    afecta_a: Optional[str] = "capital" # 'capital' o 'ganancia'
    concepto: str
    referencia_pago: Optional[str] = None
    notas: Optional[str] = None

class BalancePatrimonioResponse(BaseModel):
    saldo_total_billeteras: float
    capital_trabajo: float
    ganancia_acumulada: float
    capital_en_inventario: float = 0.0
    valor_venta_inventario: float = 0.0
    credito_por_cobrar: float = 0.0
    patrimonio_real_costo: float = 0.0
    patrimonio_proyectado_venta: float = 0.0
    cuentas: List[CuentaFinancieraResponse]
