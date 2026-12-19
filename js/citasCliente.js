document.addEventListener("DOMContentLoaded", async function () {
            await sesionLista;
            const usuario = getUsuario();

            if (!usuario || !usuario.id_usuario) {
                window.location.href = "../auth/loginCliente.html";
                return;
            }

            const totalCitas = document.getElementById("totalCitas");
            const fechaProxima = document.getElementById("fechaProxima");

            try {
                const resultado = await solicitar(
                    `/citas/cliente/${usuario.id_usuario}`
                );

                const citas = resultado.citas || [];

                const activas = citas.filter(cita =>
                    cita.estado !== "Cancelada"
                );

                totalCitas.textContent = activas.length;

                const ahora = new Date();

                const futuras = activas
                    .filter(cita => {
                        const fechaHora = new Date(
                            `${String(cita.fecha).slice(0, 10)}T${String(cita.hora).slice(0, 5)}`
                        );

                        return fechaHora >= ahora &&
                            ["Pendiente", "Reprogramada"].includes(cita.estado);
                    })
                    .sort((a, b) => {
                        const fechaA = new Date(
                            `${String(a.fecha).slice(0, 10)}T${String(a.hora).slice(0, 5)}`
                        );

                        const fechaB = new Date(
                            `${String(b.fecha).slice(0, 10)}T${String(b.hora).slice(0, 5)}`
                        );

                        return fechaA - fechaB;
                    });

                fechaProxima.textContent = futuras.length
                    ? String(futuras[0].fecha).slice(0, 10)
                    : "Sin citas";

            } catch (error) {
                console.error("Error al cargar el resumen:", error);
                totalCitas.textContent = "—";
                fechaProxima.textContent = "No disponible";
            }
        });
