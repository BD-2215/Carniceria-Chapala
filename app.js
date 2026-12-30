const telefonoNegocio = "5216871207591";

const catalogo = [
    { id: 1, nombre: "Yupi de Cerdo", categoria: "Carnicería", precio: 167 },
    { id: 2, nombre: "Prepucio Res (1 Kg)", categoria: "Carnicería", precio: 250},
    { id: 3, nombre: "Carne De Rata (1 Kg)", categoria: "Carnicería", precio: 175 },                                                                  
    { id: 3, nombre: "Carne De Gato (1 Kg)", categoria: "carnicería", precio: 200},
    { id: 5, nombre: "Chorizo De Ranchero (500g)", categoria: "Carnicería", precio: 40 },
    { id: 6, nombre: "Leche De Burra (1lt)", categoria: "Cremería", precio: 60 },
    { id: 7, nombre: "Leche de humano  (1lt)", categoria: "Cremería", precio: 75 },
    { id: 8, nombre: "Queso Badon (500g)", categoria: "Cremería", precio: 75 },
    { id: 9, nombre: "Pepino de toro (1 Kg)", categoria: "Frutería", precio: 52 }
];

let carrito = {};

const grid = document.getElementById("grid-productos");
const barra = document.getElementById("barra-carrito");
const modal = document.getElementById("modal-checkout");
const selectEnvio = document.getElementById("zona-envio");

function renderProductos(lista) {
    grid.innerHTML = "";
    lista.forEach(p => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <div>
                <small>${p.categoria}</small>
                <h3>${p.nombre}</h3>
            </div>
            <div class="card-pie">
                <span class="precio">$${p.precio} MXN</span>
                <button class="btn-add">+ Agregar</button>
            </div>
        `;
        div.querySelector(".btn-add").addEventListener("click", () => {
            if (!carrito[p.id]) carrito[p.id] = { ...p, cantidad: 0 };
            carrito[p.id].cantidad++;
            actualizarBarra();
        });
        grid.appendChild(div);
    });
}

function obtenerTotales() {
    const items = Object.values(carrito);
    const cantidadTotal = items.reduce((acc, i) => acc + i.cantidad, 0);
    const subtotal = items.reduce((acc, i) => acc + (i.precio * i.cantidad), 0);
    const envio = Number(selectEnvio.value);
    return { items, cantidadTotal, subtotal, envio, total: subtotal + envio };
}

function actualizarBarra() {
    const { cantidadTotal, subtotal } = obtenerTotales();
    if (cantidadTotal === 0) {
        barra.classList.add("oculto");
        return;
    }
    barra.classList.remove("oculto");
    document.getElementById("resumen-items").textContent = `${cantidadTotal} artículos`;
    document.getElementById("resumen-total").textContent = `Subtotal: $${subtotal} MXN`;
}

function actualizarModal() {
    const { items, subtotal, envio, total } = obtenerTotales();
    const listaHtml = items.map(i => `<div>• ${i.cantidad}x ${i.nombre} — <strong>$${i.precio * i.cantidad}</strong></div>`).join("");
    document.getElementById("lista-resumen-modal").innerHTML = `${listaHtml}<hr><div>Envío: $${envio} MXN</div>`;
    document.getElementById("total-final-texto").textContent = `Total a pagar: $${total} MXN`;
}

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(t => t.classList.remove("activo"));
        tab.classList.add("activo");
        const cat = tab.dataset.cat;
        renderProductos(cat === "Todos" ? catalogo : catalogo.filter(p => p.categoria === cat));
    });
});

document.getElementById("btn-abrir-checkout").addEventListener("click", () => {
    actualizarModal();
    modal.classList.remove("oculto");
});

document.getElementById("btn-cerrar-modal").addEventListener("click", () => modal.classList.add("oculto"));
selectEnvio.addEventListener("change", actualizarModal);

document.getElementById("form-envio").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("cliente-nombre").value.trim();
    const direccion = document.getElementById("cliente-direccion").value.trim();
    const referencias = document.getElementById("cliente-referencias").value.trim();
    const metodoPago = document.getElementById("metodo-pago").value;
    const { items, envio, total } = obtenerTotales();

    let texto = `*NUEVO PEDIDO A DOMICILIO*\n\n`;
    texto += `*Cliente:* ${nombre}\n*Dirección:* ${direccion}\n*Referencias:* ${referencias}\n*Pago:* ${metodoPago}\n\n*Pedido:*\n`;
    items.forEach(i => texto += `• ${i.cantidad}x ${i.nombre} ($${i.precio * i.cantidad})\n`);
    texto += `\n*Envío:* $${envio} MXN\n*TOTAL A PAGAR:* $${total} MXN`;

    const url = "https://wa.me/" + telefonoNegocio + "?text=" + encodeURIComponent(texto);
    window.open(url, "_blank");
});

renderProductos(catalogo);
