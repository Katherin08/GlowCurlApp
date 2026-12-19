document.addEventListener("DOMContentLoaded", async function () {
            await sesionLista;
            const usuario = typeof getUsuario === "function"
                ? getUsuario()
                : null;

            const enlacesCuenta = document.querySelectorAll(".enlace-cuenta");
            const accionesCuenta = document.getElementById("accionesCuenta");
            const avisoCuenta = document.getElementById("avisoCuenta");

            enlacesCuenta.forEach(enlace => {
                const destino = enlace.dataset.destino;

                if (usuario && usuario.id_usuario) {
                    enlace.href = destino;
                } else {
                    enlace.href =
                        "../auth/loginCliente.html?volver=../cliente/" + destino;
                }
            });

            const opcionLogin = document.getElementById("opcionLogin");
            const opcionRegistro = document.getElementById("opcionRegistro");

            if (usuario && usuario.id_usuario) {
                if (opcionLogin) opcionLogin.style.display = "none";
                if (opcionRegistro) opcionRegistro.style.display = "none";

                if (accionesCuenta) {
                    accionesCuenta.innerHTML = `
                        <a class="boton-principal" href="citasCliente.html">
                            Ver mis citas
                        </a>

                        <a class="boton-secundario" href="perfilCliente.html">
                            Mi perfil
                        </a>
                    `;
                }

                if (avisoCuenta) {
                    avisoCuenta.textContent =
                        "Tu sesión está activa. Puedes consultar tus citas, " +
                        "compras y perfil capilar desde esta página.";
                }
            }


        });
