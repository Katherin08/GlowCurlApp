function toggleMenuInicio() {
        const navegacion = document.getElementById("navegacionInicio");
        const boton = document.querySelector(".menu-inicio-toggle");

        const abierto = navegacion.classList.toggle("activo");

        boton.setAttribute("aria-expanded", abierto);
        boton.setAttribute(
            "aria-label",
            abierto ? "Cerrar menú" : "Abrir menú"
        );

        boton.textContent = abierto ? "×" : "☰";
    }
