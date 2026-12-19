document.addEventListener("DOMContentLoaded", async function () {
            await sesionLista;
        if (typeof getUsuario !== "function") {
            console.error("No se encontró la función getUsuario.");
            return;
        }

        const usuario = getUsuario();

        if (!usuario) {
            window.location.href = "../auth/loginCliente.html";
            return;
        }

        const tabla = document.getElementById("listaHistorial");
        const totalHistorial = document.getElementById("totalHistorial");
        const totalCanceladas = document.getElementById("totalCanceladas");

        try {
            const resultado = await solicitar(
                `/citas/cliente/${usuario.id_usuario}`
            );

            const citas = resultado.citas || [];

            // Contar todas las citas registradas
            totalHistorial.textContent = citas.length;

            // Contar únicamente las citas canceladas
            const canceladas = citas.filter(cita =>
                String(cita.estado || "").trim().toLowerCase() === "cancelada"
            );

            totalCanceladas.textContent = canceladas.length;

            // Mostrar las citas en la tabla
            tabla.innerHTML = "";

            if (citas.length === 0) {
                tabla.innerHTML = `
                    <tr>
                        <td colspan="4" class="mensaje">
                            No tienes citas registradas.
                        </td>
                    </tr>
                `;
                return;
            }

            citas.forEach(cita => {
                const fila = document.createElement("tr");

                const datos = [
                    cita.servicio || "Servicio no disponible",
                    String(cita.fecha || "").slice(0, 10),
                    cita.hora || "",
                    cita.estado || "Pendiente"
                ];

                datos.forEach(valor => {
                    const celda = document.createElement("td");
                    celda.textContent = valor;
                    fila.appendChild(celda);
                });

                tabla.appendChild(fila);
            });

        } catch (error) {
            console.error("Error al cargar el historial:", error);

            tabla.innerHTML = `
                <tr>
                    <td colspan="4" class="mensaje">
                        No se pudo cargar el historial.
                    </td>
                </tr>
            `;
        }
    });
