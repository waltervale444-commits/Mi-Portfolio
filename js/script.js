const botonMenu = document.getElementById("boton-menu");
const menuPrincipal = document.getElementById("menu-principal");
const botonTema = document.getElementById("boton-tema");

function desplazarSuavemente(elemento, duracion = 1300) {
    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const altoEncabezado = document.querySelector("header")?.getBoundingClientRect().height || 0;
    const destino = window.scrollY + elemento.getBoundingClientRect().top - altoEncabezado - 16;

    if (movimientoReducido) {
        window.scrollTo(0, destino);
        return;
    }

    const inicio = window.scrollY;
    const distancia = destino - inicio;
    let tiempoInicial;

    function animar(tiempoActual) {
        if (tiempoInicial === undefined) tiempoInicial = tiempoActual;

        const progreso = Math.min((tiempoActual - tiempoInicial) / duracion, 1);
        const avance = progreso < 0.5
            ? 4 * progreso ** 3
            : 1 - ((-2 * progreso + 2) ** 3) / 2;

        window.scrollTo(0, inicio + distancia * avance);

        if (progreso < 1) requestAnimationFrame(animar);
    }

    requestAnimationFrame(animar);
}

if (botonMenu && menuPrincipal) {
    botonMenu.addEventListener("click", () => {
        const menuAbierto = menuPrincipal.classList.toggle("menu-abierto");
        botonMenu.setAttribute("aria-expanded", String(menuAbierto));
        botonMenu.setAttribute("aria-label", menuAbierto ? "Cerrar menú" : "Abrir menú");
    });

    menuPrincipal.querySelectorAll("a").forEach((enlace) => {
        enlace.addEventListener("click", (evento) => {
            const destino = document.querySelector(enlace.getAttribute("href"));

            if (destino) {
                evento.preventDefault();
                history.pushState(null, "", enlace.getAttribute("href"));
            }

            menuPrincipal.classList.remove("menu-abierto");
            botonMenu.setAttribute("aria-expanded", "false");
            botonMenu.setAttribute("aria-label", "Abrir menú");

            if (destino) requestAnimationFrame(() => desplazarSuavemente(destino));
        });
    });
}

function aplicarTema(tema) {
    document.body.dataset.theme = tema;

    if (botonTema) {
        const modoOscuro = tema === "dark";
        botonTema.setAttribute("aria-pressed", String(modoOscuro));
        botonTema.setAttribute(
            "aria-label",
            modoOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
        );
        botonTema.innerHTML = modoOscuro
            ? '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Modo claro</span>'
            : '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Modo oscuro</span>';
    }
}

const temaGuardado = localStorage.getItem("tema-portfolio") || "dark";
aplicarTema(temaGuardado);

if (botonTema) {
    botonTema.addEventListener("click", () => {
        const nuevoTema = document.body.dataset.theme === "dark" ? "light" : "dark";
        localStorage.setItem("tema-portfolio", nuevoTema);
        aplicarTema(nuevoTema);
    });
}
// Verificamos si el navegador admite Service Workers
if ("serviceWorker" in navigator) {
    
    // Esperamos a que la pagina termine de cargar
    window.addEventListener("load", () => {

        // Registramos el Service Worker
        navigator.serviceWorker.register("./sw.js")

        // Si se registra correctamente
        .then((registro) => {
            console.log("Service Worker registrado correctamente");
            console.log(registro);
        })
    })
}