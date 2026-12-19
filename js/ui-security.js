// Eventos fijos, sin ejecutar código tomado de atributos HTML.
document.addEventListener("DOMContentLoaded", () => {
    const actions = {
        menuInicio: () => toggleMenuInicio(),
        menu: () => toggleMenu(),
        cerrarMenu: () => cerrarMenu(),
        logout: () => cerrarSesion(),
        comprar: () => finalizarCompra(),
        limpiar: () => limpiarCliente(),
        vaciar: () => vaciarCarrito(),
        password: () => mostrarPasswordCliente(),
        perfil: () => actualizarPerfil(),
        login: () => ingresarCliente(),
        registro: () => registrarCliente()
    };
    for (const event of ["click","submit","change"]) {
        document.querySelectorAll("[data-glow-" + event + "]").forEach(element => {
            const action = element.getAttribute("data-glow-" + event);
            if (!Object.hasOwn(actions, action)) return;
            element.addEventListener(event, async e => {
                if (event === "submit" || element.tagName === "A") e.preventDefault();
                if (typeof sesionLista !== "undefined") await sesionLista;
                actions[action]();
            });
        });
    }

    // Aviso informativo: no hay cookies opcionales ni rastreadores activados por la app.
    const key = "glow_aviso_cookies_v1";
    const panel = document.createElement("section");
    panel.className = "glow-cookie-panel";
    panel.setAttribute("aria-labelledby", "glow-cookie-title");
    const title = document.createElement("h2");
    title.id = "glow-cookie-title";
    title.textContent = "Cookies y privacidad";
    const desc = document.createElement("p");
    desc.textContent = "Usamos una cookie esencial para mantener tu sesión segura durante un máximo de 8 horas. Guardamos tu carrito, configuración y este aviso en tu navegador. Glow Curl no utiliza cookies publicitarias ni de analítica.";
    const details = document.createElement("p");
    details.className = "glow-cookie-details";
    details.textContent = "La cookie de sesión no contiene tu contraseña y se elimina al cerrar sesión correctamente. Puedes eliminar el almacenamiento local desde los ajustes de tu navegador.";
    const ok = document.createElement("button");
    ok.type = "button";
    ok.className = "glow-cookie-ok";
    ok.textContent = "Entendido";
    const reopen = document.createElement("button");
    reopen.className = "glow-cookie-link";
    reopen.type = "button";
    reopen.textContent = "Cookies";
    const show = () => { panel.hidden = false; reopen.hidden = true; };
    const close = () => { panel.hidden = true; reopen.hidden = false; };
    ok.addEventListener("click", () => { try { localStorage.setItem(key,"1"); } catch {} close(); reopen.focus(); });
    reopen.addEventListener("click", () => { show(); ok.focus(); });
    const links = document.createElement("p");
    for (const [url,label] of [["/pages/legal/privacidad.html","Privacidad"],["/pages/legal/terminos.html","Términos de uso"]]) {
        const a=document.createElement("a"); a.href=url; a.textContent=label; a.style.marginRight="16px"; links.append(a);
    }
    panel.append(title,desc,details,links,ok);
    document.body.append(panel);
    const authBox=document.querySelector(".registro-box,.login-box");
    if(authBox){reopen.classList.add("glow-cookie-link-inline");authBox.append(reopen);} else document.body.append(reopen);
    try { localStorage.getItem(key)==="1" ? close() : show(); } catch { show(); }
});
