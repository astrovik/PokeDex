function renderizarCategorias() {
    document.getElementById('btn-back').classList.add('hidden');
    document.getElementById('welcome-msg').innerText = "¡Bienvenido! Categorías:";
    const container = document.getElementById('item-grid-container');
    container.innerHTML = '';
    Object.keys(catalogo).forEach(catKey => {
        const btn = document.createElement('button');
        btn.className = 'pokebtn';
        btn.onclick = () => mostrarProductos(catKey);
        btn.innerHTML = `<img src="${catalogo[catKey].img}"><span>${catKey}</span>`;
        container.appendChild(btn);
    });
}

function mostrarProductos(catKey) {
    document.getElementById('btn-back').classList.remove('hidden');
    // CAMBIO: Ahora solo muestra el nombre de la categoría, sin "Cat:"
    document.getElementById('welcome-msg').innerText = catKey;
    
    const container = document.getElementById('item-grid-container');
    container.innerHTML = '';
    catalogo[catKey].items.forEach(p => {
        const btn = document.createElement('button');
        const sinStock = p.stock <= 0;
        btn.className = `pokebtn ${sinStock ? 'out-of-stock' : ''}`;
        if(!sinStock) btn.onclick = () => abrirModalCantidad(p, catKey);
        
        // --- LOGICA VISUAL EDICION ---
        const edicionRaw = p.edicion || '';
        const matchParens = edicionRaw.match(/\(([^)]+)\)/);
        const edicionMostrar = matchParens ? matchParens[1] : edicionRaw;
        // -----------------------------

        const metaInfo = `<div class="prod-meta-row"><span>${edicionMostrar}</span><span>${p.codigo || ''}</span></div>`;
        btn.innerHTML = `<img src="${p.img}"><span>${p.nombre.toUpperCase()}</span>${metaInfo}<small>${p.precio} ¥</small><div class="stock-label">STOCK: ${p.stock}</div>`;
        container.appendChild(btn);
    });
}

// --- BÚSQUEDA ---
function abrirBuscador() {
    if(isAdminMode) return; 
    const msg = document.getElementById('welcome-msg').innerText;
    
    // NUEVA LOGICA DE DETECCION: Si no es el mensaje de bienvenida, estamos en una categoría
    const isCategoryView = msg !== "¡Bienvenido! Categorías:";
    
    const homeModeDiv = document.getElementById('search-mode-home');
    const catModeDiv = document.getElementById('search-mode-category');

    document.querySelectorAll('.search-box input').forEach(i => i.value = '');

    if (isCategoryView) {
        // Extraemos nombre quitando posible "(Filtrado)" si ya se buscó antes
        const currentCat = msg.split(' (')[0].trim();
        document.getElementById('search-current-cat-label').innerText = `EN: ${currentCat}`;
        homeModeDiv.classList.add('hidden');
        catModeDiv.classList.remove('hidden');

        const dlItems = document.getElementById('search-cat-items-datalist');
        dlItems.innerHTML = '';

        if(catalogo[currentCat] && catalogo[currentCat].items) {
            const nombresUnicos = new Set();
            catalogo[currentCat].items.forEach(item => {
                nombresUnicos.add(item.nombre);
            });

            nombresUnicos.forEach(nombre => {
                const opt = document.createElement('option');
                opt.value = nombre;
                dlItems.appendChild(opt);
            });
        }

        setTimeout(() => document.getElementById('filter-name').focus(), 100);
    } else {
        homeModeDiv.classList.remove('hidden');
        catModeDiv.classList.add('hidden');
        const dataList = document.getElementById('cat-datalist');
        dataList.innerHTML = '';
        Object.keys(catalogo).forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            dataList.appendChild(option);
        });
        setTimeout(() => document.getElementById('search-home-cat-input').focus(), 100);
    }
    document.getElementById('search-modal').classList.remove('hidden');
}

function cerrarBuscador() {
    document.getElementById('search-modal').classList.add('hidden');
}

function ejecutarBusquedaContextual() {
    const msg = document.getElementById('welcome-msg').innerText;
    const isCategoryView = msg !== "¡Bienvenido! Categorías:";

    if (!isCategoryView) {
        // --- MODO HOME (Busca Categoría) ---
        const catInput = document.getElementById('search-home-cat-input').value.trim().toUpperCase();
        
        if (!catalogo[catInput]) {
            mostrarMensaje("Debes seleccionar una categoría válida de la lista.", "error");
            return;
        }
        
        mostrarProductos(catInput);
        cerrarBuscador();

    } else {
        // --- MODO CATEGORÍA (Filtros) ---
        const currentCat = msg.split(' (')[0].trim();
        if(!catalogo[currentCat]) return cerrarBuscador();
        
        const itemsCategoria = catalogo[currentCat].items;

        const fName = document.getElementById('filter-name').value.trim();
        const fCode = document.getElementById('filter-code').value.trim().toLowerCase();
        const fEdicion = document.getElementById('filter-edition').value.trim();
        const fRareza = document.getElementById('filter-rarity').value.trim().toLowerCase();

        // 1. VALIDACIÓN STRICTA (Nombre)
        if (fName !== "") {
            const existeNombre = itemsCategoria.some(i => i.nombre.toLowerCase() === fName.toLowerCase());
            if (!existeNombre) {
                mostrarMensaje("El nombre ingresado no existe en esta categoría.", "error");
                return;
            }
        }

        // 2. VALIDACIÓN STRICTA (Edición)
        if (fEdicion !== "") {
            const existeEdicion = itemsCategoria.some(i => (i.edicion || '').toLowerCase() === fEdicion.toLowerCase());
            if (!existeEdicion) {
                mostrarMensaje("La edición ingresada no existe en esta categoría.", "error");
                return;
            }
        }

        // 3. VALIDACIÓN STRICTA (Rareza)
        if (fRareza !== "") {
            const existeRareza = itemsCategoria.some(i => (i.rareza || '').toLowerCase() === fRareza);
            if (!existeRareza) {
                mostrarMensaje("La rareza ingresada no existe en esta categoría.", "error");
                return;
            }
        }

        // --- FILTRADO ---
        const resultados = itemsCategoria.filter(item => {
            const matchName = !fName || item.nombre.toLowerCase() === fName.toLowerCase();
            const matchCode = !fCode || (item.codigo || '').toLowerCase().includes(fCode);
            const matchEdicion = !fEdicion || (item.edicion || '').toLowerCase() === fEdicion.toLowerCase();
            const matchRareza = !fRareza || (item.rareza || '').toLowerCase() === fRareza;
            
            return matchName && matchCode && matchEdicion && matchRareza;
        });

        const resultadosConCat = resultados.map(i => ({...i, catReal: currentCat}));
        cerrarBuscador();
        // CAMBIO: Título sin "Cat:"
        renderizarResultadosBusqueda(resultadosConCat, `${currentCat} (Filtrado)`);
    }
}

function renderizarResultadosBusqueda(listaItems, titulo) {
    document.getElementById('btn-back').classList.remove('hidden');
    document.getElementById('welcome-msg').innerText = titulo;
    const container = document.getElementById('item-grid-container');
    container.innerHTML = '';
    if(listaItems.length === 0) {
        container.innerHTML = '<p style="text-align:center; width:100%; margin-top:20px; font-size:10px;">NO SE ENCONTRARON DATOS</p>';
        return;
    }
    listaItems.forEach(p => {
        const btn = document.createElement('button');
        const sinStock = p.stock <= 0;
        btn.className = `pokebtn ${sinStock ? 'out-of-stock' : ''}`;
        if(!sinStock) btn.onclick = () => abrirModalCantidad(p, p.catReal);
        
        const edicionRaw = p.edicion || '';
        const matchParens = edicionRaw.match(/\(([^)]+)\)/);
        const edicionMostrar = matchParens ? matchParens[1] : edicionRaw;

        const metaInfo = `<div class="prod-meta-row"><span>${edicionMostrar}</span><span>${p.codigo || ''}</span></div>`;
        btn.innerHTML = `<img src="${p.img}"><span>${p.nombre.toUpperCase()}</span>${metaInfo}<small>${p.precio} ¥</small><div class="stock-label">STOCK: ${p.stock}</div>`;
        container.appendChild(btn);
    });
}

// --- CARRITO ---
function agregarItemAlCarrito(itemDatos, cantidad) {
    totalPokedollars += (itemDatos.precio * cantidad);
    
    const uniqueId = `${itemDatos.nombre}-${itemDatos.catKey}-${itemDatos.codigo}`;

    const existingItemIndex = carritoItems.findIndex(i => i.uniqueId === uniqueId);

    if (existingItemIndex > -1) {
        carritoItems[existingItemIndex].cantidad += cantidad;
        const domItem = document.querySelector(`.receipt-item[data-uid="${uniqueId}"]`);
        if(domItem) {
             domItem.querySelector('.receipt-qty').innerText = `${carritoItems[existingItemIndex].cantidad} x `;
             domItem.querySelector('.receipt-subtotal').innerText = `${carritoItems[existingItemIndex].cantidad * itemDatos.precio} ¥`;
        }
    } else {
        carritoItems.push({ 
            nombre: itemDatos.nombre, 
            precio: itemDatos.precio, 
            cat: itemDatos.catKey, 
            cantidad: cantidad,
            codigo: itemDatos.codigo,
            edicion: itemDatos.edicion,
            rareza: itemDatos.rareza,
            uniqueId: uniqueId
        });
        
        const lista = document.getElementById('lista-venta');
        const itemDiv = document.createElement('div');
        itemDiv.className = 'receipt-item';
        itemDiv.dataset.uid = uniqueId; 
        
        let extraInfo = [];
        if(itemDatos.codigo) extraInfo.push(itemDatos.codigo);
        if(itemDatos.edicion) extraInfo.push(itemDatos.edicion);
        if(itemDatos.rareza) extraInfo.push(itemDatos.rareza);
        const extraString = extraInfo.join(' | ');

        itemDiv.innerHTML = `
            <div style="display:flex;align-items:flex-start;gap:5px; overflow:hidden; width:100%;">
                <span class="btn-remove" onclick="eliminarDelCarrito(this, '${uniqueId}')">[X]</span>
                <div style="display:flex; flex-direction:column; overflow:hidden; width:100%;">
                    <div style="display:flex; justify-content:space-between; width:100%;">
                        <span class="receipt-qty" style="font-size:8px; white-space:nowrap;">${cantidad} x ${itemDatos.nombre}</span>
                        <span class="receipt-subtotal">${cantidad * itemDatos.precio} ¥</span>
                    </div>
                    ${extraString ? `<span class="receipt-details">${extraString}</span>` : ''}
                </div>
            </div>
        `;
        lista.appendChild(itemDiv);
    }
    document.getElementById('total-value').innerText = totalPokedollars;
}

function eliminarDelCarrito(el, uniqueId) {
    const index = carritoItems.findIndex(i => i.uniqueId === uniqueId);
    if (index > -1) {
        const item = carritoItems[index];
        totalPokedollars -= (item.precio * item.cantidad);
        document.getElementById('total-value').innerText = totalPokedollars;
        el.closest('.receipt-item').remove();
        carritoItems.splice(index, 1);
    }
}

function completarCompra() {
    if (totalPokedollars === 0) return;
    carritoItems.forEach(itemCarrito => {
        const categoria = catalogo[itemCarrito.cat];
        if(categoria) {
            const productoReal = categoria.items.find(p => p.nombre === itemCarrito.nombre && p.codigo === itemCarrito.codigo);
            if(productoReal) productoReal.stock -= itemCarrito.cantidad;
        }
    });
    guardarEnStorage();
    const fechaObj = new Date();
    const offset = fechaObj.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(fechaObj - offset)).toISOString().slice(0, -1);
    const fechaISO = localISOTime.split('T')[0]; 
    
    const numBoleta = String(historialVentas.length + 1).padStart(4, '0');
    const venta = { id: numBoleta, fechaISO: fechaISO, fechaLegible: fechaObj.toLocaleString(), items: [...carritoItems], total: totalPokedollars };
    historialVentas.unshift(venta);
    guardarVentasEnStorage();
    mostrarMensaje(`¡Compra exitosa! #${numBoleta}`, "success");
    totalPokedollars = 0;
    carritoItems = [];
    document.getElementById('total-value').innerText = "0";
    document.getElementById('lista-venta').innerHTML = "";
    
    const headerMsg = document.getElementById('welcome-msg').innerText;
    // Si no es el mensaje de bienvenida, asumimos que es una categoría y recargamos
    if(headerMsg !== "¡Bienvenido! Categorías:") {
        const currentCat = headerMsg.split(' (')[0]; 
        if(catalogo[currentCat]) mostrarProductos(currentCat);
        else renderizarCategorias();
    } else renderizarCategorias();
}