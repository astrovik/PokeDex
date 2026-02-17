// Variable global para saber qué lista estamos viendo en la tabla
let vistaFiltroActual = 'ediciones'; 
let targetStockUpdate = null; 
let salesReportMode = 'diario'; // 'diario' o 'mensual'

function toggleAdmin() {
    isAdminMode = !isAdminMode;
    const shopView = document.getElementById('shop-view');
    const adminView = document.getElementById('admin-view');
    const title = document.getElementById('view-title'); 
    
    if(isAdminMode) {
        shopView.classList.add('hidden');
        adminView.classList.remove('hidden');
        if(title) title.innerText = "MODO ADMIN";
        
        cancelarEdicion(); 
        mostrarVistaAdmin('inventario'); 
        
        // Reset a la primera pestaña (Categorías)
        cambiarTabAdmin('cat');
        
        renderizarDatalistEdiciones();
        renderizarDatalistRarezas(); 
    } else {
        shopView.classList.remove('hidden');
        adminView.classList.add('hidden');
        if(title) title.innerText = "POKéMART";
        renderizarCategorias(); 
    }
}

// --- FUNCIÓN DE PESTAÑAS ---
function cambiarTabAdmin(tipo) {
    document.getElementById('admin-type').value = tipo;
    
    // Gestión visual de la pestaña activa
    document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
    const btnActivo = document.getElementById(`tab-btn-${tipo}`);
    if(btnActivo) btnActivo.classList.add('active');

    cambiarFormularioAdmin();
}

function mostrarVistaAdmin(vista) {
    const invForm = document.getElementById('admin-inventory-form');
    const salesControls = document.getElementById('admin-sales-controls');
    const wrapperInv = document.getElementById('inventory-view-wrapper'); 
    const logVentas = document.getElementById('log-ventas');

    if(vista === 'inventario') {
        invForm.classList.remove('hidden');
        salesControls.classList.add('hidden');
        wrapperInv.classList.remove('hidden');
        logVentas.classList.add('hidden');
    } else {
        invForm.classList.add('hidden');
        salesControls.classList.remove('hidden');
        wrapperInv.classList.add('hidden');
        logVentas.classList.remove('hidden');
        renderizarLogVentas();
    }
}

function aplicarBusqueda() {
    const type = document.getElementById('admin-type').value;
    if (type === 'cat') listarCategoriasAdmin();
    else if (type === 'prod') listarProductosAdmin();
    else if (type === 'filtros') listarFiltrosEnTabla(); 
}

// --- LOGICA DE LISTAS MAESTRAS ---
function renderizarDatalistEdiciones() {
    const dl = document.getElementById('master-edition-list');
    if(!dl) return;
    dl.innerHTML = '';
    listaEdiciones.forEach(ed => {
        const opt = document.createElement('option');
        opt.value = ed;
        dl.appendChild(opt);
    });
    if(document.getElementById('admin-type').value === 'filtros' && vistaFiltroActual === 'ediciones') {
        listarFiltrosEnTabla();
    }
}
document.addEventListener('edicionesUpdated', renderizarDatalistEdiciones);

function agregarNuevaEdicionDesdeAdmin() {
    const input = document.getElementById('new-edition-input');
    const val = input.value.trim();
    if(!val) return mostrarMensaje("Escribe un nombre", "error");
    const existe = listaEdiciones.some(e => e.toLowerCase() === val.toLowerCase());
    if(existe) return mostrarMensaje("Ya existe", "error");
    listaEdiciones.push(val);
    guardarEdicionesEnStorage();
    input.value = "";
    mostrarMensaje("Edición Agregada", "success");
}

function renderizarDatalistRarezas() {
    const dl = document.getElementById('admin-rarity-datalist');
    if(!dl) return;
    dl.innerHTML = '';
    listaRarezas.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r;
        dl.appendChild(opt);
    });
    if(document.getElementById('admin-type').value === 'filtros' && vistaFiltroActual === 'rarezas') {
        listarFiltrosEnTabla();
    }
}
document.addEventListener('rarezasUpdated', renderizarDatalistRarezas);

function agregarNuevaRarezaDesdeAdmin() {
    const input = document.getElementById('new-rarity-input');
    const val = input.value.trim();
    if(!val) return mostrarMensaje("Escribe un nombre", "error");
    const existe = listaRarezas.some(r => r.toLowerCase() === val.toLowerCase());
    if(existe) return mostrarMensaje("Ya existe", "error");
    listaRarezas.push(val);
    guardarRarezasEnStorage();
    input.value = "";
    mostrarMensaje("Rareza Agregada", "success");
}

function setVistaFiltro(tipo) {
    vistaFiltroActual = tipo;
    document.getElementById('admin-search-input').value = "";
    listarFiltrosEnTabla();
}

function listarFiltrosEnTabla() {
    const thead = document.getElementById('admin-thead');
    const tbody = document.getElementById('admin-table-body');
    const searchInput = document.getElementById('admin-search-input');
    const terminoBusqueda = searchInput ? searchInput.value.toLowerCase() : "";
    const titulo = vistaFiltroActual === 'ediciones' ? 'LISTA DE EDICIONES' : 'LISTA DE RAREZAS';
    
    thead.innerHTML = `<tr><th style="text-align:left; padding-left:10px;">${titulo}</th><th style="width:60px; text-align:center;">ACCION</th></tr>`;

    const listaCompleta = vistaFiltroActual === 'ediciones' ? listaEdiciones : listaRarezas;
    const listaFiltrada = listaCompleta.filter(item => item.toLowerCase().includes(terminoBusqueda));

    let html = '';
    if (listaFiltrada.length === 0) {
        html = '<tr><td colspan="2" style="text-align:center; padding:20px;">SIN RESULTADOS</td></tr>';
    } else {
        listaFiltrada.forEach(item => {
            html += `<tr><td style="padding-left:10px; border-bottom:1px dashed #ccc;">${item}</td><td style="text-align:center; border-bottom:1px dashed #ccc;"><button class="pokebtn" style="padding:5px; width:40px; background:#d46a6a; color:#fff;" onclick="eliminarItemFiltroDirecto('${vistaFiltroActual}', '${item}')">-</button></td></tr>`;
        });
    }
    tbody.innerHTML = html;
}

function eliminarItemFiltroDirecto(tipo, valor) {
    solicitarConfirmacion(`¿BORRAR "${valor}"?`, () => {
        if(tipo === 'ediciones') {
            const index = listaEdiciones.indexOf(valor);
            if (index > -1) { listaEdiciones.splice(index, 1); guardarEdicionesEnStorage(); mostrarMensaje("Eliminado", "success"); }
        } else {
            const index = listaRarezas.indexOf(valor);
            if (index > -1) { listaRarezas.splice(index, 1); guardarRarezasEnStorage(); mostrarMensaje("Eliminado", "success"); }
        }
    });
}

function cambiarFormularioAdmin() {
    const type = document.getElementById('admin-type').value;
    const form = document.getElementById('form-content');
    const thead = document.getElementById('admin-thead');
    const filterBar = document.getElementById('admin-filter-bar');
    const filterInput = document.getElementById('admin-product-filter'); 
    const filterLabel = document.getElementById('admin-filter-label');   
    const searchInput = document.getElementById('admin-search-input');
    const datalistCats = document.getElementById('admin-cats-datalist');
    const btnSave = document.getElementById('btn-admin-save');
    const backupSection = document.getElementById('admin-backup-section');

    editTarget = null;
    if(btnSave) btnSave.innerText = "GUARDAR";

    searchInput.value = "";
    filterBar.classList.remove('hidden');
    filterInput.classList.remove('hidden');
    filterLabel.classList.remove('hidden');
    
    // Controlar visibilidad del backup section (Solo en Categorías)
    if (backupSection) {
        if (type === 'cat') backupSection.classList.remove('hidden');
        else backupSection.classList.add('hidden');
    }
    
    datalistCats.innerHTML = '';
    Object.keys(catalogo).forEach(c => {
        const opt = document.createElement('option'); opt.value = c; datalistCats.appendChild(opt);
    });

    if(type === 'cat') {
        if(btnSave) btnSave.classList.remove('hidden');
        filterInput.classList.add('hidden');
        filterLabel.classList.add('hidden');
        form.innerHTML = `<input type="text" id="cat-nombre" placeholder="Nombre Categoría (CREAR CARPETA EN MAYÚSCULAS)" class="admin-input-style"><div class="file-upload-wrapper"><label for="cat-img" class="pokebtn">ELEGIR FOTO (img/categorias/)</label><input type="file" id="cat-img" accept="image/*" class="hidden-input" onchange="actualizarNombreArchivo(this, 'cat-file-span')"><span id="cat-file-span" class="file-name-display">SIN ARCHIVO</span></div>`;
        thead.innerHTML = `<tr><th>FOTO</th><th>NOMBRE</th><th>ORDEN</th><th>ACCIONES</th></tr>`;
        listarCategoriasAdmin();
    } 
    else if(type === 'filtros') {
        if(btnSave) btnSave.classList.add('hidden'); 
        filterBar.classList.remove('hidden'); 
        filterInput.classList.add('hidden'); 
        filterLabel.classList.add('hidden'); 
        form.innerHTML = `
            <div style="background:#e0f0f0; padding:15px; border:3px solid var(--pokemon-border); border-radius:4px; margin-bottom:10px; cursor:pointer;" onclick="setVistaFiltro('ediciones')">
                <h3 style="margin-bottom:10px; border-bottom:2px dashed #555; padding-bottom:5px;">EDICIONES</h3>
                <div style="display:flex; gap:5px; margin-bottom:0;"><input type="text" id="new-edition-input" placeholder="Nueva Edición..." class="admin-input-style" style="margin-bottom:0;" onfocus="setVistaFiltro('ediciones')"><button class="pokebtn" onclick="agregarNuevaEdicionDesdeAdmin()" style="padding:5px; width:40px; background:#98cb98;">+</button></div>
            </div>
            <div style="background:#f0e0e0; padding:15px; border:3px solid var(--pokemon-border); border-radius:4px; cursor:pointer;" onclick="setVistaFiltro('rarezas')">
                <h3 style="margin-bottom:10px; border-bottom:2px dashed #555; padding-bottom:5px;">RAREZAS</h3>
                <div style="display:flex; gap:5px; margin-bottom:0;"><input type="text" id="new-rarity-input" placeholder="Nueva Rareza..." class="admin-input-style" style="margin-bottom:0;" onfocus="setVistaFiltro('rarezas')"><button class="pokebtn" onclick="agregarNuevaRarezaDesdeAdmin()" style="padding:5px; width:40px; background:#98cb98;">+</button></div>
            </div>`;
        listarFiltrosEnTabla();
    }
    else {
        if(btnSave) btnSave.classList.remove('hidden');
        filterInput.classList.remove('hidden');
        filterLabel.classList.remove('hidden');
        form.innerHTML = `<input list="admin-cats-datalist" id="prod-cat-select" class="admin-input-style" placeholder="Categoría (Seleccionar o Escribir)"><input type="text" id="prod-nombre" placeholder="Nombre Producto" class="admin-input-style"><input type="text" id="prod-codigo" placeholder="Código (ej: 001/165)" class="admin-input-style"><input list="master-edition-list" id="prod-edicion" placeholder="Edición (Seleccionar o Escribir)" class="admin-input-style"><input list="admin-rarity-datalist" id="prod-rareza" placeholder="Rareza (Seleccionar o Escribir)" class="admin-input-style"><input type="number" id="prod-precio" placeholder="Precio" class="admin-input-style"><input type="number" id="prod-stock" placeholder="Stock" class="admin-input-style"><div class="file-upload-wrapper"><label for="prod-img" class="pokebtn">ELEGIR FOTO (img/CATEGORIA/)</label><input type="file" id="prod-img" accept="image/*" class="hidden-input" onchange="actualizarNombreArchivo(this, 'prod-file-span')"><span id="prod-file-span" class="file-name-display">SIN ARCHIVO</span></div>`;
        thead.innerHTML = `<tr><th>FOTO</th><th>PROD</th><th>STOCK</th><th>ORDEN</th><th>ACCIONES</th></tr>`;
        listarProductosAdmin();
    }
}

function moverCategoria(key, direccion) {
    const keys = Object.keys(catalogo);
    const index = keys.indexOf(key);
    if (direccion === -1 && index === 0) return;
    if (direccion === 1 && index === keys.length - 1) return;
    const temp = keys[index]; keys[index] = keys[index + direccion]; keys[index + direccion] = temp;
    const nuevoCatalogo = {}; keys.forEach(k => nuevoCatalogo[k] = catalogo[k]); catalogo = nuevoCatalogo;
    guardarEnStorage(); listarCategoriasAdmin();
}

function moverProducto(catKey, index, direccion) {
    const items = catalogo[catKey].items;
    if (direccion === -1 && index === 0) return;
    if (direccion === 1 && index === items.length - 1) return;
    const temp = items[index]; items[index] = items[index + direccion]; items[index + direccion] = temp;
    guardarEnStorage(); listarProductosAdmin();
}

function listarCategoriasAdmin() {
    const tbody = document.getElementById('admin-table-body');
    const searchInput = document.getElementById('admin-search-input');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : "";
    let html = '';
    Object.keys(catalogo).forEach(key => {
        if (searchTerm && !key.toLowerCase().includes(searchTerm)) return;
        const imgUrl = catalogo[key].img || DEFAULT_IMG;
        html += `<tr><td><img src="${imgUrl}" class="admin-img-preview" onerror="this.src='${DEFAULT_IMG}'"></td><td>${key}</td><td style="white-space:nowrap;"><button class="btn-move" onclick="moverCategoria('${key}', -1)">▲</button><button class="btn-move" onclick="moverCategoria('${key}', 1)">▼</button></td><td><span class="btn-edit" onclick="prepararEdicionElemento('cat','${key}')">EDIT</span><span class="btn-delete" onclick="borrarElemento('cat','${key}')">X</span></td></tr>`;
    });
    tbody.innerHTML = html;
}

function listarProductosAdmin() {
    const tbody = document.getElementById('admin-table-body');
    const filterEl = document.getElementById('admin-product-filter');
    const filterVal = filterEl ? filterEl.value : ''; 
    const searchInput = document.getElementById('admin-search-input');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : "";
    let html = '';
    Object.keys(catalogo).forEach(cat => {
        if(filterVal && filterVal !== '' && cat !== filterVal) return; 
        catalogo[cat].items.forEach((p, idx) => {
            const match = p.nombre.toLowerCase().includes(searchTerm) || (p.codigo && p.codigo.toLowerCase().includes(searchTerm));
            if (searchTerm && !match) return;
            const imgUrl = p.img || DEFAULT_IMG;
            // Aquí se aplica el wrapper para alinear el stock
            html += `<tr><td><img src="${imgUrl}" class="admin-img-preview" onerror="this.src='${DEFAULT_IMG}'"></td><td><div style="display:flex; flex-direction:column;"><span>${p.nombre}</span><span style="font-size:6px; opacity:0.7;">${p.codigo||''}</span></div></td><td style="white-space:nowrap; vertical-align:middle;"><div class="stock-control-wrapper"><span>${p.stock}</span><button class="btn-add-stock" onclick="sumarStockRapido('${cat}', ${idx})">+</button></div></td><td style="white-space:nowrap;"><button class="btn-move" onclick="moverProducto('${cat}', ${idx}, -1)">▲</button><button class="btn-move" onclick="moverProducto('${cat}', ${idx}, 1)">▼</button></td><td><span class="btn-edit" onclick="prepararEdicionElemento('prod','${cat}',${idx})">EDIT</span><span class="btn-delete" onclick="borrarElemento('prod','${cat}',${idx})">X</span></td></tr>`;
        });
    });
    tbody.innerHTML = html;
}

// --- MODAL DE STOCK ---
function sumarStockRapido(catKey, idx) {
    const prod = catalogo[catKey].items[idx];
    targetStockUpdate = { cat: catKey, index: idx };
    document.getElementById('stock-modal-prod-name').innerText = prod.nombre.toUpperCase();
    document.getElementById('stock-modal-current').innerText = prod.stock;
    document.getElementById('admin-stock-input').value = 1;
    document.getElementById('admin-stock-modal').classList.remove('hidden');
}
function cerrarStockModal() { document.getElementById('admin-stock-modal').classList.add('hidden'); targetStockUpdate = null; }
function ajustarInputStockAdmin(delta) { const input = document.getElementById('admin-stock-input'); let val = parseInt(input.value) || 1; val += delta; if(val<1) val=1; input.value = val; }
function confirmarStockAdmin() {
    if (!targetStockUpdate) return;
    const input = document.getElementById('admin-stock-input');
    const cantidad = parseInt(input.value);
    if (!isNaN(cantidad) && cantidad > 0) {
        const prod = catalogo[targetStockUpdate.cat].items[targetStockUpdate.index];
        prod.stock += cantidad;
        guardarEnStorage(); listarProductosAdmin(); mostrarMensaje(`¡Añadidos +${cantidad} al stock!`, "success"); cerrarStockModal();
    } else { mostrarMensaje("Cantidad inválida", "error"); }
}

function solicitarBorrarBoleta(idBoleta) { solicitarConfirmacion("¿BORRAR BOLETA Y DEVOLVER STOCK?", () => { ejecutarBorradoBoleta(idBoleta); }); }
function ejecutarBorradoBoleta(idBoleta) {
    const index = historialVentas.findIndex(v => v.id === idBoleta);
    if (index === -1) return;
    const venta = historialVentas[index];
    venta.items.forEach(itemVenta => { if(catalogo[itemVenta.cat]) { const prod = catalogo[itemVenta.cat].items.find(p => p.nombre === itemVenta.nombre && p.codigo === itemVenta.codigo); if(prod) prod.stock += itemVenta.cantidad; }});
    historialVentas.splice(index, 1); guardarEnStorage(); guardarVentasEnStorage(); renderizarLogVentas(); mostrarMensaje("Boleta eliminada.", "success");
}
function solicitarBorrarHistorial() { solicitarConfirmacion("¿BORRAR TODO EL HISTORIAL Y RESTAURAR STOCK?", () => { ejecutarBorradoHistorial(); }); }
function ejecutarBorradoHistorial() {
    historialVentas.forEach(venta => { venta.items.forEach(itemVenta => { if(catalogo[itemVenta.cat]) { const prod = catalogo[itemVenta.cat].items.find(p => p.nombre === itemVenta.nombre && p.codigo === itemVenta.codigo); if(prod) prod.stock += itemVenta.cantidad; }});});
    historialVentas = []; guardarEnStorage(); guardarVentasEnStorage(); renderizarLogVentas(); mostrarMensaje("Historial borrado.", "success");
}

// --- GESTIÓN DE VENTAS Y REPORTES ---
function initSalesSelectors() {
    // Llenar selector de años
    const yearSelect = document.getElementById('filter-year');
    if(!yearSelect) return;
    const currentYear = new Date().getFullYear();
    yearSelect.innerHTML = '';
    for(let y = currentYear; y >= currentYear - 5; y--) {
        const opt = document.createElement('option');
        opt.value = y;
        opt.innerText = y;
        yearSelect.appendChild(opt);
    }
}

function toggleSalesMode(mode) {
    salesReportMode = mode;
    
    // UI Botones
    document.getElementById('btn-mode-daily').classList.toggle('active', mode === 'diario');
    document.getElementById('btn-mode-monthly').classList.toggle('active', mode === 'mensual');

    // UI Inputs
    const dailyDiv = document.getElementById('sales-inputs-daily');
    const monthlyDiv = document.getElementById('sales-inputs-monthly');

    if(mode === 'diario') {
        dailyDiv.classList.remove('hidden');
        monthlyDiv.classList.add('hidden');
    } else {
        dailyDiv.classList.add('hidden');
        monthlyDiv.classList.remove('hidden');
    }

    renderizarLogVentas();
}

function filtrarVentasPorPeriodo() {
    let fechaBase = "";
    
    if (salesReportMode === 'diario') {
        fechaBase = document.getElementById('admin-date-filter').value;
    } else {
        const y = document.getElementById('filter-year').value;
        const m = document.getElementById('filter-month').value;
        if(y && m) fechaBase = `${y}-${m}`;
    }

    if (!fechaBase) return [];
    
    if (salesReportMode === 'diario') {
        return historialVentas.filter(v => v.fechaISO === fechaBase);
    } else { 
        // Modo Mensual: startsWith 'YYYY-MM'
        return historialVentas.filter(v => v.fechaISO.startsWith(fechaBase)); 
    }
}

function renderizarLogVentas() {
    const container = document.getElementById('log-ventas');
    const ventasFiltradas = filtrarVentasPorPeriodo();
    
    let fechaLabel = "";
    if (salesReportMode === 'diario') fechaLabel = document.getElementById('admin-date-filter').value;
    else fechaLabel = `${document.getElementById('filter-year').value}-${document.getElementById('filter-month').value}`;

    if (!fechaLabel) { container.innerHTML = `<p style="text-align:center; margin-top:20px;">SELECCIONA UNA FECHA</p>`; return; }
    
    if(ventasFiltradas.length === 0) { container.innerHTML = `<p style="text-align:center; margin-top:20px;">NO HAY VENTAS</p>`; return; }
    
    const totalPeriodo = ventasFiltradas.reduce((sum, v) => sum + v.total, 0);
    
    let htmlContent = ventasFiltradas.map((v) => {
        const itemsHtml = v.items.map(i => `<div class="log-item"><div style="display:flex; flex-direction:column;"><span>${i.cantidad} x ${i.nombre}</span><span style="font-size:7px; opacity:0.7;">${i.codigo ? '('+i.codigo+')' : ''}</span></div><span>${i.precio * i.cantidad}</span></div>`).join('');
        return `<div class="log-entry"><div class="log-header"><span>BOL #${v.id}</span><div style="display:flex; align-items:center;"><span>${v.fechaISO}</span><span class="btn-delete-log" onclick="solicitarBorrarBoleta('${v.id}')">[X]</span></div></div><div class="log-body">${itemsHtml}</div><div class="log-total">TOTAL: ${v.total} ¥</div></div>`;
    }).join('');
    
    const labelPeriodo = salesReportMode === 'diario' ? 'DÍA' : 'MES';
    htmlContent += `<div class="daily-total-display"><p>TOTAL (${labelPeriodo}):</p><p style="font-size:14px; font-weight:bold; color:#e0f8cf;">${totalPeriodo} ¥</p></div>`;
    container.innerHTML = htmlContent;
}

function descargarReporteAvanzado() {
    const ventasFiltradas = filtrarVentasPorPeriodo();
    let fechaLabel = "";
    if (salesReportMode === 'diario') fechaLabel = document.getElementById('admin-date-filter').value;
    else fechaLabel = `${document.getElementById('filter-year').value}-${document.getElementById('filter-month').value}`;

    if(ventasFiltradas.length === 0) return mostrarMensaje("No hay datos.", "error");
    
    let titulo = `REPORTE (${salesReportMode.toUpperCase()}) - ${fechaLabel}`;
    let contenidoTxt = `${titulo}\n==============================================\n\n`;
    let granTotal = 0;
    ventasFiltradas.forEach(v => {
        contenidoTxt += `FECHA: ${v.fechaISO} | BOL #${v.id} | TOTAL: ${v.total} ¥\n`;
        v.items.forEach(i => { contenidoTxt += `   - ${i.cantidad} x ${i.nombre} [${i.codigo||'SN'}] (${i.precio*i.cantidad} ¥)\n`; });
        contenidoTxt += `----------------------------------------------\n`;
        granTotal += v.total;
    });
    contenidoTxt += `\n==============================================\nVENTA TOTAL: ${granTotal} ¥\n`;
    const blob = new Blob([contenidoTxt], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `Reporte_${salesReportMode}_${fechaLabel}.txt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
}

function actualizarNombreArchivo(input, spanId) { const span = document.getElementById(spanId); if(input.files && input.files.length > 0) span.innerText = input.files[0].name.toUpperCase(); else span.innerText = "SIN ARCHIVO"; }
function guardarAdmin() {
    const type = document.getElementById('admin-type').value;
    const getRutaImagen = (fileInputId, categoriaNombre) => {
        const fileInput = document.getElementById(fileInputId);
        if (fileInput && fileInput.files && fileInput.files.length > 0) {
            const nombreArchivo = fileInput.files[0].name;
            return type === 'cat' ? `img/categorias/${nombreArchivo}` : `img/${categoriaNombre}/${nombreArchivo}`;
        }
        return null;
    };

    if(type === 'cat') {
        const nom = document.getElementById('cat-nombre').value.toUpperCase();
        if(!nom) return mostrarMensaje("Falta nombre", "error");
        let finalImg = getRutaImagen('cat-img', null);
        if (!finalImg) { if (editTarget && catalogo[editTarget.key]) finalImg = catalogo[editTarget.key].img; else finalImg = DEFAULT_IMG; }
        if(editTarget) { const oldKey = editTarget.key; const data = catalogo[oldKey]; delete catalogo[oldKey]; catalogo[nom] = { img: finalImg, items: data.items }; } 
        else { if(catalogo[nom]) return mostrarMensaje("Ya existe", "error"); catalogo[nom] = { img: finalImg, items: [] }; }
    } else {
        const cat = document.getElementById('prod-cat-select').value;
        const nom = document.getElementById('prod-nombre').value;
        const cod = document.getElementById('prod-codigo').value;
        const ed = document.getElementById('prod-edicion').value;
        const rar = document.getElementById('prod-rareza').value;
        const pre = parseInt(document.getElementById('prod-precio').value) || 0;
        const stk = parseInt(document.getElementById('prod-stock').value) || 0;
        if(!cat || !catalogo[cat]) return mostrarMensaje("Categoría inválida", "error");
        if(!nom || pre <= 0) return mostrarMensaje("Datos faltantes", "error");
        let finalImg = getRutaImagen('prod-img', cat);
        if(!finalImg) { if(editTarget && catalogo[editTarget.key]) finalImg = catalogo[editTarget.key].items[editTarget.index].img; else finalImg = DEFAULT_IMG; }
        const nuevoItem = { nombre: nom, precio: pre, stock: stk, img: finalImg, codigo: cod, edicion: ed, rareza: rar };
        if(editTarget) {
            if (editTarget.key !== cat) { catalogo[editTarget.key].items.splice(editTarget.index, 1); catalogo[cat].items.push(nuevoItem); } else { catalogo[editTarget.key].items[editTarget.index] = nuevoItem; }
        } else { catalogo[cat].items.push(nuevoItem); }
    }
    guardarEnStorage(); cancelarEdicion(); cambiarFormularioAdmin(); mostrarMensaje("Guardado (Mover foto a carpeta)", "success");
}
function prepararEdicionElemento(type, key, idx = null) {
    // Al editar, debemos setear la pestaña correcta manualmente en el input
    // pero la UI de pestañas no cambia sola si no llamamos cambiarTabAdmin.
    // Sin embargo, cambiarTabAdmin resetea el formulario. 
    // Solución simple: forzamos el tab antes de llenar datos.
    cambiarTabAdmin(type === 'cat' ? 'cat' : 'prod');
    
    document.getElementById('admin-type').value = type;
    cambiarFormularioAdmin(); // Refrescar para asegurar campos
    editTarget = { type, key, index: idx };
    // Botón en modo actualizar
    document.getElementById('btn-admin-save').innerText = "ACTUALIZAR";
    
    if(type === 'cat') {
        document.getElementById('cat-nombre').value = key;
    } else {
        const p = catalogo[key].items[idx];
        document.getElementById('prod-cat-select').value = key;
        document.getElementById('prod-nombre').value = p.nombre;
        document.getElementById('prod-codigo').value = p.codigo || '';
        document.getElementById('prod-edicion').value = p.edicion || '';
        document.getElementById('prod-rareza').value = p.rareza || '';
        document.getElementById('prod-precio').value = p.precio;
        document.getElementById('prod-stock').value = p.stock;
    }
}
function cancelarEdicion() {
    editTarget = null; 
    document.getElementById('btn-admin-save').innerText = "GUARDAR";
    const inputs = document.querySelectorAll('.admin-input-style');
    inputs.forEach(i => { if(i.id !== 'admin-type' && i.id !== 'admin-product-filter' && i.id !== 'admin-search-input') i.value = ""; });
    const spans = document.querySelectorAll('.file-name-display'); spans.forEach(s => s.innerText = "SIN ARCHIVO");
}
function borrarElemento(type, key, idx) { solicitarConfirmacion("¿BORRAR?", () => { if(type === 'cat') delete catalogo[key]; else catalogo[key].items.splice(idx, 1); guardarEnStorage(); cambiarFormularioAdmin(); mostrarMensaje("Eliminado", "success"); }); }
function exportarCatalogo() {
    if (Object.keys(catalogo).length === 0) return mostrarMensaje("Vacío", "error");
    const dataStr = JSON.stringify(catalogo, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `PokeMart_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    mostrarMensaje("Exportado", "success");
}
function activarImportar() { document.getElementById('input-import-json').click(); }
function ejecutarImportacion(input) {
    const archivo = input.files[0]; if (!archivo) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const jsonImportado = JSON.parse(e.target.result);
            if (typeof jsonImportado !== 'object' || jsonImportado === null) throw new Error();
            solicitarConfirmacion("ESTO REEMPLAZARÁ TODO. ¿SEGUIR?", () => {
                catalogo = jsonImportado;
                Object.keys(catalogo).forEach(cat => { if(!catalogo[cat].img) catalogo[cat].img = DEFAULT_IMG; catalogo[cat].items.forEach(item => { if(item.stock === undefined) item.stock = 10; if(!item.img) item.img = DEFAULT_IMG; }); });
                guardarEnStorage(); cancelarEdicion(); cambiarFormularioAdmin(); renderizarCategorias(); mostrarMensaje("Cargado", "success");
            });
        } catch (error) { mostrarMensaje("Archivo inválido", "error"); }
        input.value = ''; 
    };
    reader.readAsText(archivo);
}