from pydantic import BaseModel
from typing import Optional

# ------------------- CLIENTE -------------------
class ClienteSchema(BaseModel):
    nombre: str
    correo: str
    telefono: Optional[str] = None
    direccion: Optional[str] = None

# ------------------- PRODUCTO -------------------
class ProductoSchema(BaseModel):
    nombre: str
    categoria: Optional[str] = None
    precio: float
    descripcion: Optional[str] = None
    imagen_url: Optional[str] = None

# ------------------- INVENTARIO -------------------
class InventarioSchema(BaseModel):
    id_producto: int
    stock_actual: int
    stock_minimo: Optional[int] = 0

# ------------------- ORDEN -------------------
class OrdenSchema(BaseModel):
    id_cliente: int
    estado: Optional[str] = "pendiente"

# ------------------- DETALLE ORDEN -------------------
class DetalleOrdenSchema(BaseModel):
    id_orden: int
    id_producto: int
    cantidad: int
    subtotal: float   # añadido para que coincida con el frontend

# ------------------- PAGO -------------------
class PagoSchema(BaseModel):
    id_orden: int
    monto: float
    metodo: str   # tarjeta, transferencia, efectivo
