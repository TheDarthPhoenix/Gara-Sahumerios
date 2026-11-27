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
        MensajeCarrito.textContent = "Producto agregado al carrito.";
    }
}

function actualizarCarrito() {
    const cantidadTotal = carrito.reduce((total, producto) => total + producto.cantidad, 0);
    if (CantidadCarrito) {
        CantidadCarrito.textContent = cantidadTotal;
    }
}

if (!ListaCarrito || !TotalCarrito) return;

ListaCarrito.innerHTML = "";
let total = 0;

if (carrito.length === 0) {
    ListaCarrito.innerHTML = `<li>El carrito está vacío.</li>`;
    TotalCarrito.textContent = "0.00";
    return;
}

carrito.forEach((producto, index) => {
    const subtotal = producto.precio * producto.cantidad;
    total += subtotal;

    const li = document.createElement("li");
    li.innerHTML = `
        <span>${producto.nombre} (x${producto.cantidad}) - $${subtotal.toLocaleString(`es-AR`)}</span>)}
        <div>
            <button type="button" class="BotonRestar" data-index="${index}" aria-label="Restar producto">-</button>
            <button type="button" class="BotonSumar" data-index="${index}" aria-label="Sumar producto">+</button>
            <button type="button" class="BotonEliminar" data-index="${index}" aria-label="Eliminar producto">🗑️</button>
        </div>
    `;
    ListaCarrito.appendChild(li);
});

TotalCarrito.textContent = total.toLocaleString(`es-AR`);


const botonesComprar = document.querySelectorAll(`.card .btn`);
botonesComprar.forEach(boton => {
    boton.addEventListener(`click`, (evento) => {
        const card = evento.target.closest(`.card`);
        if (!card) return;

        const nombre = card.querySelector(`h3`).textContent.trim();
        const precioTexto = card.querySelector(`.precio`).textContent;

        agregarProducto(nombre, precio);
    });
});

