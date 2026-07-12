// ==========================================
// 1. CONFIGURACIÓN, ESTADO Y ELEMENTOS DEL DOM
// ==========================================
const VERSION_MENU_ACTUAL = "1.2"; 

let menu = JSON.parse(localStorage.getItem('menuCompleto'));
let versionGuardada = localStorage.getItem('menuVersion');
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// Elementos de la interfaz del carrito lateral
const sidebarCarrito = document.getElementById('carrito-lateral');
const btnAbrir = document.getElementById('btn-abrir-carrito');
const btnCerrar = document.getElementById('btn-cerrar-carrito');
const contenedorItems = document.getElementById('carrito-items');
const txtTotal = document.getElementById('carrito-total');
const txtContador = document.getElementById('contador-carrito');
const btnVaciar = document.getElementById('btn-vaciar');

// Elementos del cartel flotante de aviso
const modalAnime = document.getElementById('modal-anime');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const btnPagar = document.getElementById('btn-pagar');


// ==========================================
// 2. GESTIÓN DE CANTIDADES DENTRO DEL CARRITO
// ==========================================
function modificarCantidad(id, cambio) {
    const producto = carrito.find(item => item.id === id);
    if (!producto) return;

    producto.cantidad += cambio;

    // Si la cantidad es menor a 1, el producto se elimina de la lista
    if (producto.cantidad < 1) {
        carrito = carrito.filter(item => item.id !== id);
    }

    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarVistaCarrito();
}

function configurarBotonesModificarCantidad() {
    if (!contenedorItems) return;
    const botonesRestar = contenedorItems.querySelectorAll('.btn-restar');
    const botonesSumar = contenedorItems.querySelectorAll('.btn-sumar');

    botonesRestar.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const idProducto = e.target.getAttribute('data-id');
            modificarCantidad(idProducto, -1);
        });
    });

    botonesSumar.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const idProducto = e.target.getAttribute('data-id');
            modificarCantidad(idProducto, 1);
        });
    });
}


// ==========================================
// 3. ACTUALIZACIÓN VISUAL DEL CARRITO
// ==========================================
function actualizarVistaCarrito() {
    if (!contenedorItems) return; 
    contenedorItems.innerHTML = '';
    
    let totalAcumulado = 0;
    let totalProductos = 0;

    if (carrito.length === 0) {
        contenedorItems.innerHTML = '<p style="text-align:center; color:#999;">Tu carrito está vacío.</p>';
    } else {
        carrito.forEach(producto => {
            const subtotalProducto = producto.precio * producto.cantidad;
            totalAcumulado += subtotalProducto;
            totalProductos += producto.cantidad;

            const itemHTML = `
                <div class="item-carrito">
                    <img src="${producto.imagen}" alt="${producto.nombre}">
                    <div class="item-detalles">
                        <h5>${producto.nombre}</h5>
                        <p>$${producto.precio.toFixed(2)}</p>
                        
                        <div class="controles-cantidad">
                            <button class="btn-cantidad btn-restar" data-id="${producto.id}">-</button>
                            <span>${producto.cantidad}</span>
                            <button class="btn-cantidad btn-sumar" data-id="${producto.id}">+</button>
                        </div>
                    </div>
                    <span class="item-subtotal">$${subtotalProducto.toFixed(2)}</span>
                </div>
            `;
            contenedorItems.innerHTML += itemHTML;
        });
    }

    if (txtTotal) txtTotal.innerText = `$${totalAcumulado.toFixed(2)}`;
    if (txtContador) txtContador.innerText = totalProductos;

    // Vinculamos los eventos a los botones + y - recién creados
    configurarBotonesModificarCantidad();
}


// ==========================================
// 4. AGREGAR PRODUCTOS DESDE LAS TARJETAS
// ==========================================
function configurarBotonesContenedor(contenedor) {
    const botones = contenedor.querySelectorAll('.btn-agregar');
    botones.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const idProducto = e.target.getAttribute('data-id');
            agregarAlCarrito(idProducto);
        });
    });
}

function agregarAlCarrito(id) {
    const todosLosProductos = [...menu.combos, ...menu.bebidas, ...menu.postres];
    const productoEncontrado = todosLosProductos.find(p => p.id === id);

    if (!productoEncontrado) return;

    const productoEnCarrito = carrito.find(item => item.id === id);

    if (productoEnCarrito) {
        productoEnCarrito.cantidad += 1;
    } else {
        carrito.push({
            id: productoEncontrado.id,
            nombre: productoEncontrado.nombre,
            precio: productoEncontrado.precio,
            imagen: productoEncontrado.imagen,
            cantidad: 1
        });
    }

    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarVistaCarrito(); 
}


// ==========================================
// 5. RENDERIZADO DEL MENÚ PRINCIPAL (CARDS)
// ==========================================
function renderizarCategoria(listaProductos, idContenedor) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;
    
    contenedor.innerHTML = '';

    listaProductos.forEach(producto => {
        const tarjetaHTML = `
            <div class="card" data-id="${producto.id}">
                <img src="${producto.imagen}" alt="${producto.alt}">
                <div class="card-info">
                    <h4>${producto.nombre}</h4>
                    <p>${producto.descripcion}</p>
                    <span class="precio">$${producto.precio.toFixed(2)}</span>
                    <button class="btn-agregar" data-id="${producto.id}">Agregar</button>
                </div>
            </div>
        `;
        contenedor.innerHTML += tarjetaHTML;
    });

    configurarBotonesContenedor(contenedor);
}


// ==========================================
// 6. CARGA INICIAL Y CONTROL DE INTERFACES
// ==========================================
async function cargarMenu() {
    if (!menu || versionGuardada !== VERSION_MENU_ACTUAL) {
        try {
            console.log("Cargando versión actualizada del menú desde el archivo JSON...");
            const response = await fetch('menu.json');
            menu = await response.json();
            
            localStorage.setItem('menuCompleto', JSON.stringify(menu));
            localStorage.setItem('menuVersion', VERSION_MENU_ACTUAL);
        } catch (error) {
            console.error("Error al cargar el archivo JSON:", error);
            return;
        }
    } else {
        console.log("Menú cargado desde localStorage.");
    }

    // Dibujamos las categorías de las comidas en el HTML principal
    renderizarCategoria(menu.combos, 'contenedor-combos');
    renderizarCategoria(menu.bebidas, 'contenedor-bebidas');
    renderizarCategoria(menu.postres, 'contenedor-postres');

    // Inicializamos el estado del carrito
    actualizarVistaCarrito();
}

// Interacciones para abrir y cerrar el carrito lateral
if (btnAbrir) btnAbrir.addEventListener('click', () => sidebarCarrito.classList.add('activo'));
if (btnCerrar) btnCerrar.addEventListener('click', () => sidebarCarrito.classList.remove('activo'));

// Interacción para vaciar por completo el carrito
if (btnVaciar) {
    btnVaciar.addEventListener('click', () => {
        carrito = [];
        localStorage.removeItem('carrito');
        actualizarVistaCarrito();
    });
}

// Interacciones del cartel flotante (Modal de Aviso)
if (btnPagar && modalAnime) {
    btnPagar.addEventListener('click', () => {
        modalAnime.classList.add('mostrar');
    });
}

if (btnCerrarModal && modalAnime) {
    btnCerrarModal.addEventListener('click', () => {
        modalAnime.classList.remove('mostrar');
    });
}

if (modalAnime) {
    modalAnime.addEventListener('click', (e) => {
        if (e.target === modalAnime) {
            modalAnime.classList.remove('mostrar');
        }
    });
}

// Ejecutamos todo el flujo del sitio una vez cargada la página
document.addEventListener('DOMContentLoaded', cargarMenu);