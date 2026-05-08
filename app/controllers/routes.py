from fastapi import APIRouter, HTTPException
from app.schemas.schemas import ClienteSchema, ProductoSchema, InventarioSchema, OrdenSchema, DetalleOrdenSchema, PagoSchema
from app.models.queries import ClienteModel, ProductoModel, InventarioModel, OrdenModel, DetalleOrdenModel, PagoModel

router = APIRouter()

# ------------------- CLIENTES -------------------
@router.post("/clientes")
def crear_cliente(cliente: ClienteSchema):
    cliente_id = ClienteModel.crear(cliente)
    return {"message": "Cliente creado", "id": cliente_id}

@router.get("/clientes")
def obtener_clientes():
    return ClienteModel.listar_todos()

@router.delete("/clientes/{cliente_id}")
def eliminar_cliente(cliente_id: int):
    eliminado = ClienteModel.eliminar(cliente_id)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return {"message": "Cliente eliminado", "id": cliente_id}

# ------------------- PRODUCTOS -------------------
@router.post("/productos")
def crear_producto(producto: ProductoSchema):
    producto_id = ProductoModel.crear(producto)
    return {"message": "Producto creado", "id": producto_id}

@router.get("/productos")
def obtener_productos():
    return ProductoModel.listar_todos()

@router.delete("/productos/{producto_id}")
def eliminar_producto(producto_id: int):
    eliminado = ProductoModel.eliminar(producto_id)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"message": "Producto eliminado", "id": producto_id}

# ------------------- INVENTARIO -------------------
@router.post("/inventario")
def actualizar_inventario(inventario: InventarioSchema):
    actualizado = InventarioModel.actualizar(inventario)
    return {"message": "Inventario actualizado", "id_producto": inventario.id_producto}

@router.get("/inventario")
def obtener_inventario():
    return InventarioModel.listar_todos()

@router.delete("/inventario/{id_producto}")
def eliminar_inventario(id_producto: int):
    eliminado = InventarioModel.eliminar(id_producto)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Inventario no encontrado")
    return {"message": "Inventario eliminado", "id_producto": id_producto}

# ------------------- ÓRDENES -------------------
@router.post("/ordenes")
def crear_orden(orden: OrdenSchema):
    orden_id = OrdenModel.crear(orden)
    return {"message": "Orden creada", "id": orden_id}

@router.get("/ordenes")
def obtener_ordenes():
    return OrdenModel.listar_todos()

@router.delete("/ordenes/{orden_id}")
def eliminar_orden(orden_id: int):
    eliminado = OrdenModel.eliminar(orden_id)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return {"message": "Orden eliminada", "id": orden_id}

# ------------------- DETALLE ORDEN -------------------
@router.post("/detalle_orden")
def agregar_detalle(detalle: DetalleOrdenSchema):
    detalle_id = DetalleOrdenModel.crear(detalle)
    return {"message": "Detalle agregado", "id": detalle_id}

@router.get("/detalle_orden")
def listar_detalles():
    return DetalleOrdenModel.listar_todos()

@router.get("/detalle_orden/{id_orden}")
def obtener_detalles(id_orden: int):
    return DetalleOrdenModel.listar_por_orden(id_orden)

@router.delete("/detalle_orden/{detalle_id}")
def eliminar_detalle(detalle_id: int):
    eliminado = DetalleOrdenModel.eliminar(detalle_id)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Detalle no encontrado")
    return {"message": "Detalle eliminado", "id": detalle_id}

# ------------------- PAGOS -------------------
@router.post("/pagos")
def registrar_pago(pago: PagoSchema):
    pago_id = PagoModel.crear(pago)
    return {"message": "Pago registrado", "id": pago_id}

@router.get("/pagos")
def obtener_pagos():
    return PagoModel.listar_todos()

@router.delete("/pagos/{pago_id}")
def eliminar_pago(pago_id: int):
    eliminado = PagoModel.eliminar(pago_id)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Pago no encontrado")
    return {"message": "Pago eliminado", "id": pago_id}
