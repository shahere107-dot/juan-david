/**
 * PROYECTO: LEYENDAS Y CUENTOS DE BOLIVIA
 * ARCHIVO: script.js
 * DESCRIPCIÓN: Lógica funcional para Login, Navegación, Lectura y Saludos Dinámicos.
 */

// --- VARIABLES GLOBALES ---
window.libroActual = null;
let historialLectura = new Set(); // Evita duplicados en el historial

// ==========================================
// 1. INICIAR SESIÓN
// ==========================================
function iniciarSesion() {
    const nombre = document.getElementById('login-nombre').value;
    const correo = document.getElementById('login-correo').value;

    if (nombre.trim() !== "") {
        // Actualizamos el perfil en el menú lateral
        document.getElementById('perfil-nombre').innerText = nombre;
        if(correo) document.getElementById('perfil-correo').innerText = correo;

        // Efecto de desvanecimiento (Fade Out) del Login
        const login = document.getElementById('pantalla-login');
        login.style.transition = "opacity 0.5s ease";
        login.style.opacity = "0";
        
        setTimeout(() => {
            login.style.display = 'none';
            // Al entrar, actualizamos saludo por si pasó mucho tiempo en el login
            actualizarSaludoYFecha(); 
        }, 500);
    } else {
        alert("Por favor, ingresa al menos tu nombre para continuar.");
    }
}

// ==========================================
// 2. NAVEGACIÓN (GALERÍA -> LIBROS)
// ==========================================
function abrirLibro(region) {
    window.libroActual = region;
    
    // Ocultar galería principal y mostrar contenedor de leyendas
    document.getElementById('contenedor-portadas').style.display = 'none';
    document.getElementById('contenidoLibro').style.display = 'block';

    // Resetear visibilidad de grupos
    document.querySelectorAll('.seccion-leyendas').forEach(sec => {
        sec.style.display = 'none';
    });
    
    // Mostrar el departamento seleccionado
    const grupo = document.getElementById('grupo-' + region);
    if(grupo) {
        grupo.style.display = 'grid'; 
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cerrarLibro() {
    window.libroActual = null; 
    document.getElementById('contenidoLibro').style.display = 'none';
    document.getElementById('contenedor-portadas').style.display = 'grid';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 3. SISTEMA DE LECTURA Y CENTRADO
// ==========================================
function toggleLeyenda(id) {
    const modalLectura = document.getElementById(id);
    
    if (modalLectura.style.display === "flex") {
        modalLectura.style.display = "none";
        document.body.style.overflow = "auto"; // Habilita scroll fondo
    } else {
        // Cerrar otras lecturas por seguridad
        document.querySelectorAll('.contenido-interno').forEach(m => m.style.display = 'none');
        
        // Abrir historia centrada (Usamos flex para el centrado del CSS)
        modalLectura.style.display = "flex";
        document.body.style.overflow = "hidden"; // Bloquea scroll fondo
        modalLectura.scrollTop = 0;

        // Registrar en el historial
        const titulo = modalLectura.querySelector('h2').innerText;
        registrarEnHistorial(titulo);
    }
}

function registrarEnHistorial(titulo) {
    historialLectura.add(titulo);
    const lista = document.getElementById('lista-historial');
    
    if (lista) {
        lista.innerHTML = ""; // Limpiar lista visual
        historialLectura.forEach(leyenda => {
            const li = document.createElement('li');
            li.style.padding = "10px 0";
            li.style.borderBottom = "1px solid #eee";
            li.innerHTML = `📖 <strong>${leyenda}</strong>`;
            lista.appendChild(li);
        });
    }
}

// ==========================================
// 4. BUSCADOR DINÁMICO
// ==========================================
function buscarLeyenda() {
    const inputBusqueda = document.querySelector('.buscador input');
    const filtro = inputBusqueda.value.toLowerCase();
    
    // Si estamos dentro de un departamento busca leyendas, sino busca departamentos
    const selector = window.libroActual ? `.seccion-leyendas .leyenda-vertical` : '.libro-card';
    
    document.querySelectorAll(selector).forEach(card => {
        const titulo = card.querySelector('h2, h3').innerText.toLowerCase();
        if (titulo.includes(filtro)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
}

// ==========================================
// 5. SALUDO INTELIGENTE Y FECHA
// ==========================================
function actualizarSaludoYFecha() {
    const ahora = new Date();
    const hora = ahora.getHours();
    
    const txtSaludo = document.getElementById('txt-saludo');
    const txtFecha = document.getElementById('txt-fecha');
    
    // Lógica de Saludo
    let mensaje = "";
    if (hora >= 6 && hora < 12) mensaje = "¡BUENOS DÍAS!";
    else if (hora >= 12 && hora < 19) mensaje = "¡BUENAS TARDES!";
    else mensaje = "¡BUENAS NOCHES!";
    
    // Lógica de Fecha (Formato: 9 DE MARZO DE 2026)
    const opciones = { day: 'numeric', month: 'long', year: 'numeric' };
    const fechaHoy = ahora.toLocaleDateString('es-ES', opciones).toUpperCase();
    
    if(txtSaludo) txtSaludo.innerText = mensaje;
    if(txtFecha) txtFecha.innerText = fechaHoy;
}

// ==========================================
// 6. MENÚ Y EVENTOS GLOBALES
// ==========================================
function toggleMenu() {
    document.getElementById('menu-lateral').classList.toggle('active');
}

function cerrarSesion() {
    if(confirm("¿Estás seguro de que quieres salir?")) {
        location.reload();
    }
}

// Evento para el Buscador (tecleo en tiempo real)
document.querySelector('.buscador input').addEventListener('input', buscarLeyenda);

// Tecla Escape para cerrar la lectura rápidamente
document.addEventListener('keydown', (e) => {
    if (e.key === "Escape") {
        const modalActivo = document.querySelector('.contenido-interno[style*="display: flex"]');
        if (modalActivo) toggleLeyenda(modalActivo.id);
    }
});

// Inicialización al cargar
window.onload = function() {
    actualizarSaludoYFecha();
    // Actualizar saludo cada minuto por si cambia de mañana a tarde mientras el usuario navega
    setInterval(actualizarSaludoYFecha, 60000);
};