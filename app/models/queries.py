from app.db.database import get_db_connection

# ------------------- CLIENTE -------------------
class ClienteModel:
    @staticmethod
    def crear(cliente):
        conn = get_db_connection()
        cursor = conn.cursor()
        query = "INSERT INTO cliente (nombre, correo, telefono, direccion) VALUES (%s, %s, %s, %s)"
        cursor.execute(query, (cliente.nombre, cliente.correo, cliente.telefono, cliente.direccion))
        conn.commit()
        last_id = cursor.lastrowid
        conn.close()
        return last_id

    @staticmethod
    def listar_todos():
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM cliente")
        res = cursor.fetchall()
        conn.close()
        return res

    @staticmethod
    def eliminar(cliente_id: int):
        conn = get_db_connection()
        cursor = conn.cursor()
        # Eliminar registros relacionados para evitar error de foreign key
        cursor.execute("SELECT id_orden FROM orden WHERE id_cliente = %s", (cliente_id,))
        ordenes = [r[0] for r in cursor.fetchall()]
        for id_orden in ordenes:
            cursor.execute("DELETE FROM detalle_orden WHERE id_orden = %s", (id_orden,))
            cursor.execute("DELETE FROM pago WHERE id_orden = %s", (id_orden,))
        cursor.execute("DELETE FROM orden WHERE id_cliente = %s", (cliente_id,))
        cursor.execute("DELETE FROM cliente WHERE id_cliente = %s", (cliente_id,))
        conn.commit()
        filas_afectadas = cursor.rowcount
        conn.close()
        return filas_afectadas > 0


# ------------------- PRODUCTO -------------------
class ProductoModel:
    @staticmethod
    def crear(producto):
        conn = get_db_connection()
        cursor = conn.cursor()
        query = "INSERT INTO producto (nombre, categoria, precio, descripcion, imagen_url) VALUES (%s, %s, %s, %s, %s)"
        cursor.execute(query, (producto.nombre, producto.categoria, producto.precio, producto.descripcion, producto.imagen_url))
        conn.commit()
        last_id = cursor.lastrowid
        conn.close()
        return last_id

    @staticmethod
    def listar_todos():
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM producto")
        res = cursor.fetchall()
        conn.close()
        return res

    @staticmethod
    def eliminar(producto_id: int):
        conn = get_db_connection()
        cursor = conn.cursor()
        query = "DELETE FROM producto WHERE id_producto = %s"
        cursor.execute(query, (producto_id,))
        conn.commit()
        filas_afectadas = cursor.rowcount
        conn.close()
        return filas_afectadas > 0


# ------------------- INVENTARIO -------------------
class InventarioModel:
    @staticmethod
    def actualizar(inventario):
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
            INSERT INTO inventario (id_producto, stock_actual, stock_minimo)
            VALUES (%s, %s, %s)
            ON DUPLICATE KEY UPDATE stock_actual=%s, stock_minimo=%s
        """
        cursor.execute(
            query,
            (
                inventario.id_producto,
                inventario.stock_actual,
                inventario.stock_minimo,
                inventario.stock_actual,
                inventario.stock_minimo,
            )
        )
        conn.commit()
        conn.close()
        return True

    @staticmethod
    def listar_todos():
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id_inventario, id_producto, stock_actual, stock_minimo FROM inventario")
        res = cursor.fetchall()
        conn.close()
        return res

    @staticmethod
    def eliminar(id_producto: int):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM inventario WHERE id_producto = %s", (id_producto,))
        conn.commit()
        filas = cursor.rowcount
        conn.close()
        return filas > 0


# ------------------- ORDEN -------------------
class OrdenModel:
    @staticmethod
    def crear(orden):
        conn = get_db_connection()
        cursor = conn.cursor()
        query = "INSERT INTO orden (id_cliente, fecha, estado) VALUES (%s, CURDATE(), %s)"
        cursor.execute(query, (orden.id_cliente, orden.estado))
        conn.commit()
        last_id = cursor.lastrowid
        conn.close()
        return last_id


    @staticmethod
    def listar_todos():
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM orden")
        res = cursor.fetchall()
        conn.close()
        return res

    @staticmethod
    def eliminar(orden_id: int):
        conn = get_db_connection()
        # Usar cursor separado para verificar existencia
        cur_check = conn.cursor()
        cur_check.execute("SELECT id_orden FROM orden WHERE id_orden = %s", (orden_id,))
        existe = cur_check.fetchone()
        cur_check.close()
        if not existe:
            conn.close()
            return False
        # Cursor nuevo para los deletes
        cursor = conn.cursor()
        cursor.execute("DELETE FROM detalle_orden WHERE id_orden = %s", (orden_id,))
        cursor.execute("DELETE FROM pago WHERE id_orden = %s", (orden_id,))
        cursor.execute("DELETE FROM orden WHERE id_orden = %s", (orden_id,))
        conn.commit()
        cursor.close()
        conn.close()
        return True


# ------------------- DETALLE ORDEN -------------------
class DetalleOrdenModel:
    @staticmethod
    def crear(detalle):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO detalle_orden (id_orden, id_producto, cantidad, subtotal) VALUES (%s, %s, %s, %s)",
            (detalle.id_orden, detalle.id_producto, detalle.cantidad, detalle.subtotal)
        )
        conn.commit()
        detalle_id = cursor.lastrowid
        conn.close()
        return detalle_id

    @staticmethod
    def listar_todos():
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)  # 👈 aquí es donde va tu código
        cursor.execute("SELECT id_detalle, id_orden, id_producto, cantidad, subtotal FROM detalle_orden")
        rows = cursor.fetchall()
        conn.close()
        return rows

    @staticmethod
    def listar_por_orden(id_orden: int):
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id_detalle, id_orden, id_producto, cantidad, subtotal FROM detalle_orden WHERE id_orden = %s", (id_orden,))
        rows = cursor.fetchall()
        conn.close()
        return rows

    @staticmethod
    def eliminar(detalle_id: int):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM detalle_orden WHERE id_detalle = %s", (detalle_id,))
        conn.commit()
        filas = cursor.rowcount
        conn.close()
        return filas > 0


# ------------------- PAGO -------------------
class PagoModel:
    @staticmethod
    def crear(pago):
        conn = get_db_connection()
        cursor = conn.cursor()
        query = "INSERT INTO pago (id_orden, monto, fecha_pago, metodo) VALUES (%s, %s, CURDATE(), %s)"
        cursor.execute(query, (pago.id_orden, pago.monto, pago.metodo))
        conn.commit()
        last_id = cursor.lastrowid
        conn.close()
        return last_id

    @staticmethod
    def listar_todos():
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id_pago, id_orden, monto, metodo, fecha_pago FROM pago")
        res = cursor.fetchall()
        conn.close()
        return res

    @staticmethod
    def eliminar(pago_id: int):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM pago WHERE id_pago = %s", (pago_id,))
        conn.commit()
        filas = cursor.rowcount
        conn.close()
        return filas > 0
