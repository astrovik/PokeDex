function mostrarMensaje(texto, tipo) {
    const box = document.getElementById('retro-alert');
    if(!box) return;
    box.innerText = texto;
    box.className = ''; 
    if (tipo === 'success') box.classList.add('alert-success');
    else box.classList.add('alert-error');
    box.classList.remove('hidden');
    setTimeout(() => { box.classList.add('hidden'); }, 2500);
}

function solicitarConfirmacion(texto, callback) {
    document.getElementById('confirm-text').innerText = texto;
    accionPendiente = callback;
    document.getElementById('retro-confirm-modal').classList.remove('hidden');
}

function cerrarConfirmacion() {
    document.getElementById('retro-confirm-modal').classList.add('hidden');
    accionPendiente = null;
}

function confirmarAccion() {
    if (accionPendiente) accionPendiente();
    cerrarConfirmacion();
}

// --- MODAL CANTIDAD ---
function abrirModalCantidad(producto, catKey) {
    itemSeleccionadoParaCarrito = { ...producto, catKey };
    
    // Check de stock basado en nombre Y CODIGO para diferenciar variantes
    const yaEnCarrito = carritoItems.find(i => i.nombre === producto.nombre && i.codigo === producto.codigo);
    const cantidadEnCarrito = yaEnCarrito ? yaEnCarrito.cantidad : 0;
    const stockDisponible = producto.stock - cantidadEnCarrito;

    if(stockDisponible <= 0) return mostrarMensaje("¡Sin stock disponible!", "error");

    document.getElementById('qty-prod-name').innerText = producto.nombre.toUpperCase();
    document.getElementById('qty-prod-img').src = producto.img;
    document.getElementById('qty-stock-avail').innerText = stockDisponible;
    
    const input = document.getElementById('qty-input');
    input.value = 1; 
    input.max = stockDisponible; 
    
    actualizarEstadoBotones(1, stockDisponible);
    document.getElementById('quantity-modal').classList.remove('hidden');
}

function cerrarModalCantidad() {
    document.getElementById('quantity-modal').classList.add('hidden');
    itemSeleccionadoParaCarrito = null;
}

function ajustarCantidadModal(delta) {
    const input = document.getElementById('qty-input');
    let val = parseInt(input.value) || 1;
    const max = parseInt(input.max) || 999;
    
    val += delta;
    if (val < 1) val = 1;
    if (val > max) val = max;
    
    input.value = val;
    actualizarEstadoBotones(val, max);
}

function actualizarEstadoBotones(valor, max) {
    const botones = document.querySelectorAll('#quantity-modal .qty-btn-adjust');
    const btnMenos = botones[0]; 
    const btnMas = botones[1];   

    if (valor <= 1) btnMenos.classList.add('disabled');
    else btnMenos.classList.remove('disabled');

    if (valor >= max) btnMas.classList.add('disabled');
    else btnMas.classList.remove('disabled');
}

function confirmarAgregarCarrito() {
    if (!itemSeleccionadoParaCarrito) return;
    const qtyInput = document.getElementById('qty-input');
    let cantidadSolicitada = parseInt(qtyInput.value);
    const maxAvailable = parseInt(qtyInput.max);

    if (isNaN(cantidadSolicitada) || cantidadSolicitada <= 0) return mostrarMensaje("Cantidad inválida", "error");
    
    if (cantidadSolicitada > maxAvailable) {
         mostrarMensaje(`Solo quedan ${maxAvailable} disponibles`, "error");
         qtyInput.value = maxAvailable;
         return;
    }

    agregarItemAlCarrito(itemSeleccionadoParaCarrito, cantidadSolicitada);
    cerrarModalCantidad();
}