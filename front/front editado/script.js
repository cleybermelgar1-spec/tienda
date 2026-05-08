const API_BASE_URL = "http://34.205.66.104/api";

// Imagen seleccionada en el modal de producto (base64 o URL)
let imagenProductoFinal = '';

// ── TABS ───────────────────────────────────────────────────
const tabConfig = {
  clientes:   { title: 'Clientes',      modal: 'cliente',    btnLabel: 'Nuevo Cliente' },
  productos:  { title: 'Productos',     modal: 'producto',   btnLabel: 'Nuevo Producto' },
  ordenes:    { title: 'Órdenes',       modal: 'orden',      btnLabel: 'Nueva Orden' },
  detalle:    { title: 'Detalle Orden', modal: 'detalle',    btnLabel: 'Nuevo Detalle' },
  inventario: { title: 'Inventario',    modal: 'inventario', btnLabel: 'Actualizar Inventario' },
  pagos:      { title: 'Pagos',         modal: 'pago',       btnLabel: 'Registrar Pago' },
};

function showTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById(`${tabName}-tab`).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.getAttribute('onclick') === `showTab('${tabName}')`);
  });
  const cfg = tabConfig[tabName];
  document.getElementById('page-title').textContent = cfg.title;
  const btn = document.getElementById('btn-new-main');
  btn.innerHTML = `<i class="fas fa-plus"></i> ${cfg.btnLabel}`;
  btn.setAttribute('onclick', `openModal('${cfg.modal}')`);
}

// ── MODALES ────────────────────────────────────────────────
function openModal(entity) {
  document.getElementById(`${entity}-modal`).classList.add('open');
}

function closeModal(entity) {
  document.getElementById(`${entity}-modal`).classList.remove('open');
  if (entity === 'producto') resetImagenProducto();
}

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal')) e.target.classList.remove('open');
});

// ── TOAST ──────────────────────────────────────────────────
function showToast(message, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = message;
  t.className = `show ${type}`;
  setTimeout(() => t.className = '', 3200);
}

// ── HELPERS ────────────────────────────────────────────────
function emptyRow(cols, msg = 'Sin registros') {
  return `<tr class="empty-row"><td colspan="${cols}">${msg}</td></tr>`;
}

function thumbImg(url) {
  if (!url) return `<div class="thumb-placeholder"><i class="fas fa-image"></i></div>`;
  return `<img class="product-thumb" src="${url}" alt="producto"
    onerror="this.outerHTML='<div class=\\'thumb-placeholder\\'><i class=\\'fas fa-image\\'></i></div>'">`;
}

// ── IMAGEN PRODUCTO ────────────────────────────────────────
// Previsualizar desde archivo local
function previewImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('La imagen supera 5 MB', 'error'); return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    imagenProductoFinal = e.target.result; // base64 data URL
    mostrarPreview(imagenProductoFinal);
    document.getElementById('prod_imagen_url').value = '';
  };
  reader.readAsDataURL(file);
}

// Previsualizar desde URL
function previewUrl(url) {
  if (!url.trim()) { resetImagenProducto(); return; }
  imagenProductoFinal = url.trim();
  mostrarPreview(imagenProductoFinal);
}

function mostrarPreview(src) {
  const preview = document.getElementById('img-preview');
  const placeholder = document.getElementById('img-placeholder');
  preview.src = src;
  preview.style.display = 'block';
  placeholder.style.display = 'none';
}

function resetImagenProducto() {
  imagenProductoFinal = '';
  const preview = document.getElementById('img-preview');
  const placeholder = document.getElementById('img-placeholder');
  preview.src = '';
  preview.style.display = 'none';
  placeholder.style.display = 'flex';
  document.getElementById('prod_imagen_url').value = '';
  document.getElementById('prod_imagen_file').value = '';
}

// Drag & drop en zona de imagen
document.addEventListener('DOMContentLoaded', () => {
  const area = document.getElementById('img-upload-area');
  area.addEventListener('dragover', e => { e.preventDefault(); area.style.borderColor = 'var(--gold)'; });
  area.addEventListener('dragleave', () => { area.style.borderColor = ''; });
  area.addEventListener('drop', e => {
    e.preventDefault();
    area.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const fakeEvent = { target: { files: [file] } };
      document.getElementById('prod_imagen_file').files = e.dataTransfer.files;
      previewImage(fakeEvent);
    }
  });
});

// ── ELIMINAR (confirmación) ────────────────────────────────
function confirmDelete(entity, id, label, reloadFn) {
  const modal = document.getElementById('confirm-delete-modal');
  document.getElementById('confirm-delete-msg').textContent =
    `¿Seguro que deseas eliminar ${label}? Esta acción no se puede deshacer.`;

  // Guardar datos del delete pendiente en el modal
  modal.dataset.entity   = entity;
  modal.dataset.id       = id;
  modal.dataset.reloadFn = reloadFn.name;

  // Evitar que el fondo del modal lo cierre solo (stopPropagation en modal-box)
  modal.querySelector('.modal-box').onclick = e => e.stopPropagation();

  modal.classList.add('open');

  const btnOk  = document.getElementById('confirm-delete-ok');
  const btnCan = document.getElementById('confirm-delete-cancel');

  // Clonar para limpiar listeners anteriores
  const newOk  = btnOk.cloneNode(true);
  const newCan = btnCan.cloneNode(true);
  btnOk.parentNode.replaceChild(newOk, btnOk);
  btnCan.parentNode.replaceChild(newCan, btnCan);

  newCan.addEventListener('click', e => {
    e.stopPropagation();
    modal.classList.remove('open');
  });

  newOk.addEventListener('click', async e => {
    e.stopPropagation();
    modal.classList.remove('open');
    try {
      const res = await fetch(`${API_BASE_URL}/${entity}/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt);
      }
      showToast('✓ Eliminado exitosamente');
      reloadFn();
    } catch (err) {
      showToast('Error al eliminar: ' + err.message, 'error');
    }
  });
}

// ── CLIENTES ──────────────────────────────────────────────
async function loadClientes() {
  try {
    const res = await fetch(`${API_BASE_URL}/clientes`);
    const data = await res.json();
    document.getElementById('stat-clientes').textContent = data.length;
    document.getElementById('clientes-list').innerHTML = data.length === 0
      ? emptyRow(6, 'No hay clientes registrados')
      : data.map(c => `<tr>
          <td>${c.id_cliente}</td>
          <td style="color:var(--text-primary);font-weight:500">${c.nombre}</td>
          <td>${c.correo}</td>
          <td>${c.telefono ?? '—'}</td>
          <td>${c.direccion ?? '—'}</td>
          <td><button class="btn-delete" onclick="confirmDelete('clientes',${c.id_cliente},'al cliente #${c.id_cliente}',loadClientes)"><i class="fas fa-trash-alt"></i></button></td>
        </tr>`).join('');
  } catch (err) { showToast('Error al cargar clientes: ' + err.message, 'error'); }
}

async function createCliente(e) {
  e.preventDefault();
  const data = {
    nombre: document.getElementById('cli_nombre').value,
    correo: document.getElementById('cli_correo').value,
    telefono: document.getElementById('cli_telefono').value,
    direccion: document.getElementById('cli_direccion').value
  };
  try {
    const res = await fetch(`${API_BASE_URL}/clientes`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    showToast('✓ Cliente creado exitosamente');
    closeModal('cliente'); document.getElementById('cliente-form').reset(); loadClientes();
  } catch (err) { showToast('Error: ' + err.message, 'error'); }
}

// ── PRODUCTOS ─────────────────────────────────────────────
async function loadProductos() {
  try {
    const res = await fetch(`${API_BASE_URL}/productos`);
    const data = await res.json();
    document.getElementById('stat-productos').textContent = data.length;

    // Tabla
    document.getElementById('productos-list').innerHTML = data.length === 0
      ? emptyRow(7, 'No hay productos registrados')
      : data.map(p => `<tr>
          <td>${p.id_producto}</td>
          <td class="thumb-cell">${thumbImg(p.imagen_url)}</td>
          <td style="color:var(--text-primary);font-weight:500">${p.nombre}</td>
          <td>${p.categoria ?? '—'}</td>
          <td style="color:var(--gold-bright);font-family:'Playfair Display',serif">$${parseFloat(p.precio).toFixed(2)}</td>
          <td>${p.descripcion ?? '—'}</td>
          <td><button class="btn-delete" onclick="confirmDelete('productos',${p.id_producto},'el producto #${p.id_producto}',loadProductos)"><i class="fas fa-trash-alt"></i></button></td>
        </tr>`).join('');

    // Catálogo de tarjetas
    document.getElementById('productos-catalogo').innerHTML = data.length === 0 ? '' :
      data.map(p => `
        <div class="producto-card">
          <img src="${p.imagen_url || ''}" alt="${p.nombre}"
            onerror="this.src=''; this.style.background='var(--bg-raised)'; this.style.minHeight='130px'"
            style="min-height:${p.imagen_url ? '0' : '130px'}; background:var(--bg-raised)">
          <div class="producto-card-body">
            <h3>${p.nombre}</h3>
            <p>${p.descripcion ?? 'Sin descripción'}</p>
            <span class="price">$${parseFloat(p.precio).toFixed(2)}</span>
          </div>
        </div>`).join('');
  } catch (err) { showToast('Error al cargar productos: ' + err.message, 'error'); }
}

async function createProducto(e) {
  e.preventDefault();

  // Usar imagen subida (base64) o URL escrita, lo que haya
  const urlCampo = document.getElementById('prod_imagen_url').value.trim();
  const imagenFinal = imagenProductoFinal || urlCampo;

  const data = {
    nombre:      document.getElementById('prod_nombre').value,
    categoria:   document.getElementById('prod_categoria').value,
    precio:      parseFloat(document.getElementById('prod_precio').value),
    descripcion: document.getElementById('prod_descripcion').value,
    imagen_url:  imagenFinal
  };
  try {
    const res = await fetch(`${API_BASE_URL}/productos`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    showToast('✓ Producto creado exitosamente');
    closeModal('producto'); document.getElementById('producto-form').reset(); loadProductos();
  } catch (err) { showToast('Error: ' + err.message, 'error'); }
}

// ── ÓRDENES ───────────────────────────────────────────────
async function loadOrdenes() {
  try {
    const res = await fetch(`${API_BASE_URL}/ordenes`);
    const data = await res.json();
    document.getElementById('stat-ordenes').textContent = data.length;
    document.getElementById('ordenes-list').innerHTML = data.length === 0
      ? emptyRow(5, 'No hay órdenes registradas')
      : data.map(o => `<tr>
          <td>${o.id_orden}</td>
          <td>${o.id_cliente}</td>
          <td>${o.fecha}</td>
          <td><span class="badge badge-${o.estado}">${o.estado}</span></td>
          <td><button class="btn-delete" onclick="confirmDelete('ordenes',${o.id_orden},'la orden #${o.id_orden}',loadOrdenes)"><i class="fas fa-trash-alt"></i></button></td>
        </tr>`).join('');
  } catch (err) { showToast('Error al cargar órdenes: ' + err.message, 'error'); }
}

async function createOrden(e) {
  e.preventDefault();
  const data = {
    id_cliente: parseInt(document.getElementById('ord_id_cliente').value),
    estado:     document.getElementById('ord_estado').value
  };
  try {
    const res = await fetch(`${API_BASE_URL}/ordenes`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    showToast('✓ Orden creada exitosamente');
    closeModal('orden'); document.getElementById('orden-form').reset(); loadOrdenes();
  } catch (err) { showToast('Error: ' + err.message, 'error'); }
}

// ── DETALLE ORDEN ─────────────────────────────────────────
// Cache de productos para mostrar nombre+imagen en detalle
let productosCache = {};

async function loadDetalleOrden() {
  try {
    // Cargar cache de productos si hace falta
    if (Object.keys(productosCache).length === 0) {
      const rp = await fetch(`${API_BASE_URL}/productos`);
      const prods = await rp.json();
      prods.forEach(p => { productosCache[p.id_producto] = p; });
    }

    const res = await fetch(`${API_BASE_URL}/detalle_orden`);
    const data = await res.json();

    document.getElementById('detalle-list').innerHTML = data.length === 0
      ? emptyRow(6, 'No hay detalles registrados')
      : data.map(d => {
          const prod = productosCache[d.id_producto];
          const prodCell = prod
            ? `<div class="det-product-cell">
                 ${prod.imagen_url ? `<img class="det-thumb" src="${prod.imagen_url}" alt="${prod.nombre}" onerror="this.style.display='none'">` : ''}
                 <span style="color:var(--text-primary)">${prod.nombre}</span>
               </div>`
            : `#${d.id_producto}`;
          return `<tr>
            <td>${d.id_detalle}</td>
            <td>${d.id_orden}</td>
            <td>${prodCell}</td>
            <td>${d.cantidad}</td>
            <td style="color:var(--gold-bright);font-family:'Playfair Display',serif">$${parseFloat(d.subtotal).toFixed(2)}</td>
          <td><button class="btn-delete" onclick="confirmDelete('detalle_orden',${d.id_detalle},'el detalle #${d.id_detalle}',loadDetalleOrden)"><i class="fas fa-trash-alt"></i></button></td>
          </tr>`;
        }).join('');
  } catch (err) { showToast('Error al cargar detalles: ' + err.message, 'error'); }
}

async function createDetalleOrden(e) {
  e.preventDefault();
  const data = {
    id_orden:    parseInt(document.getElementById('det_id_orden').value),
    id_producto: parseInt(document.getElementById('det_id_producto').value),
    cantidad:    parseInt(document.getElementById('det_cantidad').value),
    subtotal:    parseFloat(document.getElementById('det_subtotal').value)
  };
  try {
    const res = await fetch(`${API_BASE_URL}/detalle_orden`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    showToast('✓ Detalle agregado exitosamente');
    closeModal('detalle'); document.getElementById('detalle-form').reset();
    productosCache = {}; // refrescar cache
    loadDetalleOrden();
  } catch (err) { showToast('Error: ' + err.message, 'error'); }
}

// ── INVENTARIO ────────────────────────────────────────────
async function loadInventario() {
  try {
    const res = await fetch(`${API_BASE_URL}/inventario`);
    const data = await res.json();
    document.getElementById('inventario-list').innerHTML = data.length === 0
      ? emptyRow(4, 'No hay inventario registrado')
      : data.map(i => `<tr>
          <td>${i.id_producto}</td>
          <td style="color:${i.stock_actual <= i.stock_minimo ? 'var(--error)' : 'var(--text-primary)'};font-weight:500">
            ${i.stock_actual} ${i.stock_actual <= i.stock_minimo ? '<i class="fas fa-exclamation-triangle" style="font-size:11px;margin-left:4px" title="Stock bajo"></i>' : ''}
          </td>
          <td>${i.stock_minimo}</td>
          <td><button class="btn-delete" onclick="confirmDelete('inventario',${i.id_producto},'el inventario del producto #${i.id_producto}',loadInventario)"><i class="fas fa-trash-alt"></i></button></td>
        </tr>`).join('');
  } catch (err) { showToast('Error al cargar inventario: ' + err.message, 'error'); }
}

async function createInventario(e) {
  e.preventDefault();
  const data = {
    id_producto:  parseInt(document.getElementById('inv_id_producto').value),
    stock_actual: parseInt(document.getElementById('inv_stock_actual').value),
    stock_minimo: parseInt(document.getElementById('inv_stock_minimo').value) || 0
  };
  try {
    const res = await fetch(`${API_BASE_URL}/inventario`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    showToast('✓ Inventario actualizado exitosamente');
    closeModal('inventario'); document.getElementById('inventario-form').reset(); loadInventario();
  } catch (err) { showToast('Error: ' + err.message, 'error'); }
}

// ── PAGOS ─────────────────────────────────────────────────
async function loadPagos() {
  try {
    const res = await fetch(`${API_BASE_URL}/pagos`);
    const data = await res.json();
    document.getElementById('stat-pagos').textContent = data.length;
    document.getElementById('pagos-list').innerHTML = data.length === 0
      ? emptyRow(6, 'No hay pagos registrados')
      : data.map(p => `<tr>
          <td>${p.id_pago}</td>
          <td>${p.id_orden}</td>
          <td style="color:var(--gold-bright);font-family:'Playfair Display',serif">$${parseFloat(p.monto).toFixed(2)}</td>
          <td>${p.fecha_pago}</td>
          <td><span class="badge badge-pendiente">${p.metodo}</span></td>
          <td><button class="btn-delete" onclick="confirmDelete('pagos',${p.id_pago},'el pago #${p.id_pago}',loadPagos)"><i class="fas fa-trash-alt"></i></button></td>
        </tr>`).join('');
  } catch (err) { showToast('Error al cargar pagos: ' + err.message, 'error'); }
}

async function createPago(e) {
  e.preventDefault();
  const data = {
    id_orden: parseInt(document.getElementById('pag_id_orden').value),
    monto:    parseFloat(document.getElementById('pag_monto').value),
    metodo:   document.getElementById('pag_metodo').value
  };
  try {
    const res = await fetch(`${API_BASE_URL}/pagos`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    showToast('✓ Pago registrado exitosamente');
    closeModal('pago'); document.getElementById('pago-form').reset(); loadPagos();
  } catch (err) { showToast('Error: ' + err.message, 'error'); }
}

// ── INICIALIZACIÓN ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadClientes();
  loadProductos();
  loadOrdenes();
  loadDetalleOrden();
  loadInventario();
  loadPagos();

  document.getElementById('cliente-form').addEventListener('submit', createCliente);
  document.getElementById('producto-form').addEventListener('submit', createProducto);
  document.getElementById('orden-form').addEventListener('submit', createOrden);
  document.getElementById('detalle-form').addEventListener('submit', createDetalleOrden);
  document.getElementById('inventario-form').addEventListener('submit', createInventario);
  document.getElementById('pago-form').addEventListener('submit', createPago);
});
