// script.js - Funcionalidad del Carrito de Compras

document.addEventListener('DOMContentLoaded', function() {
    // Variables globales
    let carrito = JSON.parse(localStorage.getItem('carritoLisCafe')) || [];
    
    // Elementos del DOM
    const carritoIcono = document.getElementById('carritoIcono');
    const contadorCarrito = document.getElementById('contadorCarrito');
    const botonesAgregar = document.querySelectorAll('.add-cart');
    
    // Inicializar la aplicación
    inicializarApp();
    
    function inicializarApp() {
        // Actualizar contador al cargar
        actualizarContadorCarrito();
        
        // Crear modal del carrito
        crearModalCarrito();
        
        // Configurar event listeners
        configurarEventListeners();
    }
    
    function configurarEventListeners() {
        // Agregar productos al carrito
        botonesAgregar.forEach(boton => {
            boton.addEventListener('click', function() {
                agregarAlCarrito(this);
            });
        });
        
        // Event listener para abrir modal del carrito
        carritoIcono.addEventListener('click', mostrarModalCarrito);
        
        // Event listener para cerrar modal
        document.addEventListener('click', function(e) {
            if (e.target.id === 'cerrarModal' || e.target.classList.contains('modal-carrito')) {
                cerrarModalCarrito();
            }
        });
        
        // Event listener para tecla Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                cerrarModalCarrito();
            }
        });
    }
    
    // Crear modal del carrito
    function crearModalCarrito() {
        // Verificar si el modal ya existe
        if (document.getElementById('modalCarrito')) return;
        
        const modalHTML = `
            <div class="modal-carrito" id="modalCarrito">
                <div class="modal-contenido">
                    <div class="modal-header">
                        <h2>Tu Carrito de Compras</h2>
                        <span class="cerrar-modal" id="cerrarModal">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div id="listaCarrito" class="lista-carrito">
                            <!-- Aquí se mostrarán los productos del carrito -->
                        </div>
                        <div class="total-carrito">
                            <p>Total: $<span id="totalCarrito">0.00</span></p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button id="vaciarCarrito" class="btn-vaciar">Vaciar Carrito</button>
                        <button id="comprarCarrito" class="btn-comprar">Proceder al Pago</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Configurar event listeners para los botones del modal
        setTimeout(() => {
            const btnVaciar = document.getElementById('vaciarCarrito');
            const btnComprar = document.getElementById('comprarCarrito');
            
            if (btnVaciar) {
                btnVaciar.addEventListener('click', vaciarCarrito);
            }
            
            if (btnComprar) {
                btnComprar.addEventListener('click', procesarCompra);
            }
        }, 100);
    }
    
    // Obtener información del producto
    function obtenerInfoProducto(boton) {
        const cardProducto = boton.closest('.card-product');
        const productoId = cardProducto.getAttribute('data-id') || Date.now();
        const nombre = cardProducto.querySelector('h3').textContent;
        const precioTexto = cardProducto.querySelector('.price').textContent;
        const descuentoElemento = cardProducto.querySelector('.discount');
        const tieneDescuento = descuentoElemento !== null;
        
        // Extraer precio actual
        let precioActual = 0;
        const precioMatch = precioTexto.match(/\$([\d.]+)/);
        if (precioMatch) {
            precioActual = parseFloat(precioMatch[1]);
        }
        
        // Extraer precio original si hay descuento
        let precioOriginal = precioActual;
        const precioOriginalSpan = cardProducto.querySelector('.price span');
        if (precioOriginalSpan) {
            const precioOriginalMatch = precioOriginalSpan.textContent.match(/\$([\d.]+)/);
            if (precioOriginalMatch) {
                precioOriginal = parseFloat(precioOriginalMatch[1]);
            }
        }
        
        return {
            id: productoId,
            nombre: nombre,
            precio: precioActual,
            precioOriginal: precioOriginal,
            descuento: tieneDescuento,
            cantidad: 1
        };
    }
    
    // Agregar producto al carrito
    function agregarAlCarrito(boton) {
        const producto = obtenerInfoProducto(boton);
        
        // Verificar si el producto ya está en el carrito
        const productoExistenteIndex = carrito.findIndex(item => item.id === producto.id);
        
        if (productoExistenteIndex !== -1) {
            // Si ya existe, aumentar la cantidad
            carrito[productoExistenteIndex].cantidad++;
        } else {
            // Si no existe, agregarlo al carrito
            carrito.push(producto);
        }
        
        // Guardar en localStorage
        guardarCarrito();
        
        // Actualizar contador
        actualizarContadorCarrito();
        
        // Mostrar mensaje de confirmación
        mostrarMensaje(`¡${producto.nombre} agregado al carrito!`);
        
        // Animación del botón
        animarBotonAgregar(boton);
    }
    
    // Animación del botón agregar
    function animarBotonAgregar(boton) {
        boton.style.transform = 'scale(1.2)';
        setTimeout(() => {
            boton.style.transform = 'scale(1)';
        }, 300);
    }
    
    // Mostrar mensaje temporal
    function mostrarMensaje(mensaje) {
        // Crear elemento para el mensaje
        const mensajeDiv = document.createElement('div');
        mensajeDiv.textContent = mensaje;
        mensajeDiv.className = 'mensaje-flotante';
        
        document.body.appendChild(mensajeDiv);
        
        // Remover el mensaje después de 3 segundos
        setTimeout(() => {
            mensajeDiv.remove();
        }, 3000);
    }
    
    // Actualizar contador del carrito
    function actualizarContadorCarrito() {
        const totalItems = carrito.reduce((total, producto) => total + producto.cantidad, 0);
        contadorCarrito.textContent = totalItems;
        
        // Animación del contador
        if (totalItems > 0) {
            contadorCarrito.style.transform = 'scale(1.2)';
            setTimeout(() => {
                contadorCarrito.style.transform = 'scale(1)';
            }, 300);
        }
    }
    
    // Guardar carrito en localStorage
    function guardarCarrito() {
        localStorage.setItem('carritoLisCafe', JSON.stringify(carrito));
    }
    
    // Mostrar modal del carrito
    function mostrarModalCarrito() {
        const modal = document.getElementById('modalCarrito');
        if (modal) {
            modal.style.display = 'flex';
            renderizarCarrito();
        }
    }
    
    // Cerrar modal del carrito
    function cerrarModalCarrito() {
        const modal = document.getElementById('modalCarrito');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    // Renderizar carrito en el modal
    function renderizarCarrito() {
        const listaCarrito = document.getElementById('listaCarrito');
        const totalCarrito = document.getElementById('totalCarrito');
        
        if (!listaCarrito) return;
        
        listaCarrito.innerHTML = '';
        
        if (carrito.length === 0) {
            listaCarrito.innerHTML = '<div class="carrito-vacio"><p>Tu carrito está vacío</p></div>';
            totalCarrito.textContent = '0.00';
            return;
        }
        
        let total = 0;
        
        carrito.forEach((producto, index) => {
            const subtotal = producto.precio * producto.cantidad;
            total += subtotal;
            
            const itemCarrito = document.createElement('div');
            itemCarrito.className = 'item-carrito';
            itemCarrito.innerHTML = `
                <div class="item-info">
                    <h4>${producto.nombre}</h4>
                    <p>$${producto.precio.toFixed(2)} c/u</p>
                    ${producto.descuento ? '<span style="color:#c7a17a; font-size:1.2rem;">¡Oferta especial!</span>' : ''}
                </div>
                <div class="item-cantidad">
                    <button class="btn-restar" data-index="${index}">-</button>
                    <span>${producto.cantidad}</span>
                    <button class="btn-sumar" data-index="${index}">+</button>
                    <span class="item-subtotal">$${subtotal.toFixed(2)}</span>
                    <button class="btn-eliminar" data-index="${index}">Eliminar</button>
                </div>
            `;
            
            listaCarrito.appendChild(itemCarrito);
        });
        
        totalCarrito.textContent = total.toFixed(2);
        
        // Agregar event listeners a los botones del carrito
        document.querySelectorAll('.btn-restar').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                restarCantidad(index);
            });
        });
        
        document.querySelectorAll('.btn-sumar').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                sumarCantidad(index);
            });
        });
        
        document.querySelectorAll('.btn-eliminar').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                eliminarProducto(index);
            });
        });
    }
    
    // Restar cantidad de un producto
    function restarCantidad(index) {
        if (carrito[index].cantidad > 1) {
            carrito[index].cantidad--;
        } else {
            carrito.splice(index, 1);
        }
        
        guardarCarrito();
        actualizarContadorCarrito();
        renderizarCarrito();
    }
    
    // Sumar cantidad de un producto
    function sumarCantidad(index) {
        carrito[index].cantidad++;
        guardarCarrito();
        actualizarContadorCarrito();
        renderizarCarrito();
    }
    
    // Eliminar producto del carrito
    function eliminarProducto(index) {
        const productoNombre = carrito[index].nombre;
        carrito.splice(index, 1);
        guardarCarrito();
        actualizarContadorCarrito();
        renderizarCarrito();
        mostrarMensaje(`${productoNombre} eliminado del carrito`);
    }
    
    // Vaciar carrito
    function vaciarCarrito() {
        if (carrito.length === 0) {
            mostrarMensaje('El carrito ya está vacío');
            return;
        }
        
        carrito = [];
        guardarCarrito();
        actualizarContadorCarrito();
        renderizarCarrito();
        mostrarMensaje('Carrito vaciado correctamente');
    }
    
    // Procesar compra
    function procesarCompra() {
        if (carrito.length === 0) {
            mostrarMensaje('Tu carrito está vacío');
            return;
        }
        
        const total = carrito.reduce((sum, producto) => sum + (producto.precio * producto.cantidad), 0);
        
        // Crear mensaje de confirmación
        let mensaje = `¡Compra exitosa!\n\n`;
        mensaje += `Total: $${total.toFixed(2)}\n\n`;
        mensaje += `Productos:\n`;
        
        carrito.forEach(producto => {
            mensaje += `• ${producto.nombre} x${producto.cantidad} - $${(producto.precio * producto.cantidad).toFixed(2)}\n`;
        });
        
        mensaje += `\nGracias por tu compra. ¡Disfruta tu café!`;
        
        // Mostrar alerta con la confirmación
        alert(mensaje);
        
        // Vaciar carrito después de la compra
        vaciarCarrito();
        cerrarModalCarrito();
        
        // Mostrar mensaje de agradecimiento
        setTimeout(() => {
            mostrarMensaje('¡Gracias por tu compra! Tu pedido está en proceso.');
        }, 500);
    }
});