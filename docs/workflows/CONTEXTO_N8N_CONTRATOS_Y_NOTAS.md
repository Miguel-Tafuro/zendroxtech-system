# Contexto del Proyecto ZendroxTech para Configuración de n8n (Notas de Entrega y Contratos)

Este documento resume el estado actual del proyecto **ZendroxTech VE** y todo lo necesario para configurar **n8n**, las plantillas en **Google Docs / Google Drive** y las notificaciones/PDFs en **Telegram**, sin necesidad de volver a explicar la arquitectura completa.

---

## 1. Situación Actual (Lo que YA está listo en Código)

El backend (FastAPI), la base de datos (PostgreSQL 16) y el panel administrativo (`/admin/`) **ya están implementados, probados y listos** en la rama `feat/treasury-financing-variants`:

* **Disparo automático al vender en el POS (`POST /api/admin/ventas`):**
  * Si la venta es de **contado**, dispara el webhook de **Nota de Entrega** (`N8N_WEBHOOK_URL`).
  * Si la venta es por **financiamiento en cuotas**, registra el contrato y sus cuotas en BD y dispara tanto la **Nota de Entrega** (`N8N_WEBHOOK_URL`) como el **Contrato de Financiamiento** (`N8N_CONTRATO_WEBHOOK_URL`).
* **Reenvío manual desde el Admin (`/admin/`):**
  * En **POS -> Historial Reciente de Ventas**: botón **"Reenviar Nota"** (`POST /api/admin/ventas/{id_venta}/reenviar-n8n`).
  * En **Crédito & Cuotas**: botón **"Enviar / Reenviar a n8n"** en cada contrato (`POST /api/admin/contratos/{id_contrato}/reenviar-n8n`).
* **Variables de entorno configuradas en `docker-compose.yml` y `.env.example`:**
  * `N8N_WEBHOOK_URL` (por defecto `http://host.docker.internal:5678/webhook/notas-entrega`)
  * `N8N_CONTRATO_WEBHOOK_URL` (por defecto `http://host.docker.internal:5678/webhook/contratos-financiamiento`)
  * El contenedor `zendrox_api` ya incluye `extra_hosts: host.docker.internal:host-gateway` para comunicarse con un n8n corriendo localmente en el puerto `5678` de este PC.

---

## 2. Qué se necesita hacer ahora con n8n

1. **Instalar y levantar n8n en este PC** (puerto `5678`) y configurar las credenciales OAuth de **Google Drive**, **Google Docs** y el **Bot de Telegram**.
2. **Importar los 2 workflows JSON ya preparados** en la carpeta `docs/workflows/`:
   * `docs/workflows/notas_de_entrega_webhook.json`
   * `docs/workflows/contratos_financiamiento_webhook.json`
3. **Convertir las plantillas PDF a Google Docs en Google Drive**, colocarles las variables `{{...}}` listadas abajo y actualizar el `fileId` en el nodo **Copy file** (para notas de entrega) y **Copy file Contrato** (para contratos). *(La plantilla anterior de Nota de Entrega con ID `1hv0yBmAuj-TrH_x7kJiFTdoy5IyKSQ09--snk_hpHoI` se perdió en Drive).*
4. **Probar extremo a extremo** usando los botones de reenvío desde `/admin/` (o haciendo una venta de prueba) verificando que Google Docs rellene todos los campos y llegue el `.pdf` a Telegram.
5. *(Opcional futuro, aún en espera)*: Cuando el cliente tenga dominio y correos corporativos, agregar un nodo SMTP/Gmail para enviar también el PDF al `{{correo}}` del cliente.

---

## 3. Detalle Técnico de los 2 Flujos y Variables Exactas

### A. Flujo 1: Notas de Entrega (`notas_de_entrega_webhook.json`)
* **Webhook path:** `POST /webhook/notas-entrega`
* **Secuencia del flujo:**
  `Webhook POS` -> `Code in JavaScript` -> en paralelo `Notificación Telegram POS` y `Copy file` (Google Drive) -> `Update a document` (Google Docs) -> `Download file` (PDF) -> `¿PDF Generado?` -> `Send a document` (PDF a Telegram) o `Alerta Error PDF Telegram`.
* **Payload JSON que envía FastAPI (`construir_payload_n8n_venta`):**
  `nombre_cliente`, `telefono_cliente`, `cedula_cliente`, `ubicacion`, `metodo_pago`, `correo`, `precio`, `modelo`, `numero_orden`, `fecha_hoy`, `garantia_meses`, `garantia_dias`, `serial_fabricante`, `ram`, `almacenamiento`, `ajuste_hardware`.
* **Variables `{{...}}` que el flujo reemplaza en el Google Doc de Nota de Entrega:**
  * `{{nombre_cliente}}`
  * `{{Cedula_cliente}}` / `{{cedula_cliente}}` *(el nodo JS ya quita prefijos `V-`, `E-`, `J-`, `G-`, `P-` para evitar duplicarlo si la plantilla ya dice `V-`)*
  * `{{telefono_cliente}}`
  * `{{ubicacion}}`
  * `{{metodo_pago}}` *(incluye `+ Trade-In` si aplica)*
  * `{{precio}}` *(el nodo JS quita `.00` si termina en `.00` para plantillas que usan `,00$`)*
  * `{{modelo_laptop}}` *(incluye marca, modelo, SKU y ajuste RAM/SSD si hubo cambio en la venta)*
  * `{{serial_fabricante}}`
  * `{{ram}}`
  * `{{almacenamiento}}`
  * `{{ajuste_hardware}}`
  * `{{numero_venta}}`
  * `{{Fecha}}` / `{{fecha}}`
  * `{{meses}}` y `{{dias}}`

---

### B. Flujo 2: Contratos de Financiamiento (`contratos_financiamiento_webhook.json`)
* **Webhook path:** `POST /webhook/contratos-financiamiento`
* **ID a reemplazar en el workflow:** En el nodo `Copy file Contrato`, cambiar `REEMPLAZAR_CON_GOOGLE_DOC_ID_DEL_CONTRATO` por el ID del Google Doc convertido desde el PDF del contrato.
* **Secuencia del flujo:**
  `Webhook Contrato` -> `Normalizador Contrato JS` -> en paralelo `Notificación Telegram Contrato` y `Copy file Contrato` -> `Update Contrato Google Docs` -> `Download Contrato PDF` -> `¿PDF Contrato Generado?` -> `Send Contrato PDF` (PDF a Telegram) o `Alerta Error PDF Contrato`.
* **Payload JSON que envía FastAPI (`construir_payload_n8n_contrato`):**
  `numero_contrato`, `numero_orden`, `nombre_cliente`, `cedula_cliente`, `telefono_cliente`, `correo`, `ubicacion`, `equipo`, `serial_fabricante`, `ram`, `almacenamiento`, `ajuste_hardware`, `precio_total`, `monto_inicial`, `saldo_financiado`, `cantidad_cuotas`, `cronograma_cuotas`, `cuotas_detalle` (array con `{ numero_cuota, monto_esperado, fecha_vencimiento, estado }`), `metodo_pago`, `fecha_hoy`, `garantia_meses`, `garantia_dias`.
* **Variables `{{...}}` que el flujo reemplaza en el Google Doc del Contrato:**
  * `{{numero_contrato}}`, `{{numero_orden}}`, `{{fecha_hoy}}`
  * `{{nombre_cliente}}`, `{{cedula_cliente}}` *(sin prefijo)* / `{{cedula_completa}}` *(con prefijo)*, `{{telefono_cliente}}`, `{{correo}}`, `{{ubicacion}}`
  * `{{equipo}}`, `{{serial_fabricante}}`, `{{ram}}`, `{{almacenamiento}}`, `{{ajuste_hardware}}`
  * `{{precio_total}}`, `{{monto_inicial}}`, `{{saldo_financiado}}`, `{{metodo_pago}}`
  * `{{cantidad_cuotas}}`, `{{cronograma_cuotas}}` *(texto resumido con todas las cuotas, montos y fechas)*
  * `{{garantia_meses}}`, `{{garantia_dias}}`
  * *Nota:* Si el Google Doc del contrato usa una tabla fija de cuotas individuales (por ejemplo `{{cuota_1_monto}}`, `{{cuota_1_fecha}}`, etc.), el nodo `Normalizador Contrato JS` puede leer directamente el arreglo `cuotas_detalle` que ya envía el backend sin tener que modificar FastAPI.

---

## 4. Nota de Contexto para la Sesión de n8n

* Los cambios de backend, frontend y base de datos del proyecto están en pausa/completados; durante la sesión de n8n el foco es únicamente **levantar n8n local, conectar Google Drive/Docs y Telegram, ajustar los nodos JS / `replaceAll` a las plantillas reales convertidas a Google Docs y verificar el envío de los PDFs**.
* Si al adaptar las plantillas reales hace falta enviar algún campo nuevo desde FastAPI, se anotará para ajustarlo después en `backend/app/main.py` (`construir_payload_n8n_venta` / `construir_payload_n8n_contrato`).
