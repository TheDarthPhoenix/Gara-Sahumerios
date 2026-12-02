const STORAGE_KEY = "Gara_carrito";

let carrito = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const BotonCarrito = document.getElementById('BotonCarrito');
const CarritoModal = document.getElementById('CarritoModal');
const CerrarCarrito = document.getElementById('CerrarCarrito');
const BotonLimpiarCarrito = document.getElementById('BotonLimpiarCarrito');
const CantidadCarrito = document.getElementById('CantidadCarrito');
const ListaCarrito = document.getElementById('ListaCarrito');
const TotalCarrito = document.getElementById('TotalCarrito');
const MensajeCarrito = document.getElementById('MensajeCarrito');
const BotonFinalizarCompra = document.getElementById('BotonFinalizarCompra');

// Convierte textos como "$3.200" o "2 x $6.000" en el número 3200 o 6000
function convertirPrecioANumero(precioTexto) {
    const coincidencia = precioTexto.match(/\$?\s*([\d.]+)/);
    if (!coincidencia) return 0;
    return parseInt(coincidencia[1].replace(/\./g, ''), 10) || 0;
}

function guardarCarrito() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function agregarProducto(nombre, precio) {
    const productoExistente = carrito.find(producto => producto.nombre === nombre);

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({
            nombre: nombre,
            precio: precio,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarCarrito();

    if (MensajeCarrito) {
        MensajeCarrito.textContent = `Se agregó "${nombre}" al carrito.`;
    }
}

// Todo el renderizado del contador, la lista y el total vive DENTRO de esta función
function actualizarCarrito() {
    const cantidadTotal = carrito.reduce((total, producto) => total + producto.cantidad, 0);
    if (CantidadCarrito) {
        CantidadCarrito.textContent = cantidadTotal;
    }

    if (!ListaCarrito || !TotalCarrito) return;

    ListaCarrito.innerHTML = "";
    let total = 0;

    if (carrito.length === 0) {
        ListaCarrito.innerHTML = `<li>El carrito está vacío.</li>`;
        TotalCarrito.textContent = "0";
        return;
    }

    carrito.forEach((producto, index) => {
        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;

        const li = document.createElement("li");
        li.innerHTML = `
            <span>${producto.nombre} (x${producto.cantidad}) - $${subtotal.toLocaleString('es-AR')}</span>
            <div>
                <button type="button" class="BotonRestar" data-index="${index}" aria-label="Restar producto">-</button>
                <button type="button" class="BotonSumar" data-index="${index}" aria-label="Sumar producto">+</button>
                <button type="button" class="BotonEliminar" data-index="${index}" aria-label="Eliminar producto">🗑️</button>
            </div>
        `;
        ListaCarrito.appendChild(li);
    });

    TotalCarrito.textContent = total.toLocaleString('es-AR');
}

// Escuchar clics en los botones "Comprar" de las tarjetas
const botonesComprar = document.querySelectorAll('.card .btn');
botonesComprar.forEach(boton => {
    boton.addEventListener('click', (evento) => {
        const card = evento.target.closest('.card');
        if (!card) return;

        const nombre = card.querySelector('h3').textContent.trim();
        const precioElemento = card.querySelector('.precio');
        const precio = precioElemento ? convertirPrecioANumero(precioElemento.textContent) : 0;

        agregarProducto(nombre, precio);
    });
});

// Editar cantidades o eliminar desde la lista del carrito
if (ListaCarrito) {
    ListaCarrito.addEventListener('click', (evento) => {
        const index = evento.target.dataset.index;
        if (index === undefined) return;
        const idx = Number(index);

        if (evento.target.classList.contains('BotonSumar')) {
            carrito[idx].cantidad += 1;
        } else if (evento.target.classList.contains('BotonRestar')) {
            carrito[idx].cantidad -= 1;
            if (carrito[idx].cantidad <= 0) {
                carrito.splice(idx, 1);
            }
        } else if (evento.target.classList.contains('BotonEliminar')) {
            carrito.splice(idx, 1);
        }

        guardarCarrito();
        actualizarCarrito();
    });
}

// Abrir y cerrar modal del carrito
if (BotonCarrito && CarritoModal) {
    BotonCarrito.addEventListener('click', () => {
        CarritoModal.classList.remove('hidden');
        if (MensajeCarrito) MensajeCarrito.textContent = "";
    });
}

if (CerrarCarrito && CarritoModal) {
    CerrarCarrito.addEventListener('click', () => {
        CarritoModal.classList.add('hidden');
    });
}

// Vaciar carrito
if (BotonLimpiarCarrito) {
    BotonLimpiarCarrito.addEventListener('click', () => {
        carrito = [];
        guardarCarrito();
        actualizarCarrito();
        if (MensajeCarrito) MensajeCarrito.textContent = "El carrito está vacío.";
    });
}

// Simular compra
if (BotonFinalizarCompra) {
    BotonFinalizarCompra.addEventListener('click', () => {
        if (carrito.length === 0) {
            if (MensajeCarrito) MensajeCarrito.textContent = "Agrega productos para finalizar la compra.";
            return;
        }
        carrito = [];
        guardarCarrito();
        actualizarCarrito();
        if (MensajeCarrito) {
            MensajeCarrito.textContent = "Compra finalizada. ¡Gracias por su compra!";
        }
    });
}

// Cargar carrito guardado al entrar
actualizarCarrito();