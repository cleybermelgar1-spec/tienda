from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.controllers.routes import router

app = FastAPI(title="Sistema Tienda en Línea")

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       
    allow_credentials=True,
    allow_methods=["*"],       
    allow_headers=["*"],       
)

# Incluir las rutas (clientes, productos, inventario, órdenes, detalle_orden, pagos)
app.include_router(router, prefix="/api")

@app.get("/")
def read_root():
    return {"status": "API Tienda en Línea funcionando correctamente"}
