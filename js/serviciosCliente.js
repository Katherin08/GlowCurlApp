document.addEventListener("DOMContentLoaded", async function () {
            await sesionLista;
            const contenedor = document.getElementById("contenedorServicios");

            const hoy = new Date();
            const fechaLocal = new Date(
                hoy.getTime() - hoy.getTimezoneOffset() * 60000
            ).toISOString().split("T")[0];

            const horarios = [
                ["08:00", "8:00 a. m."],
                ["09:00", "9:00 a. m."],
                ["10:00", "10:00 a. m."],
                ["11:00", "11:00 a. m."],
                ["14:00", "2:00 p. m."],
                ["15:00", "3:00 p. m."],
                ["16:00", "4:00 p. m."]
            ];

            function crearCampoFecha(id) {
                const campo = document.createElement("div");
                campo.className = "campo";

                const etiqueta = document.createElement("label");
                etiqueta.htmlFor = id;
                etiqueta.textContent = "Fecha de la cita";

                const fecha = document.createElement("input");
                fecha.type = "date";
                fecha.id = id;
                fecha.min = fechaLocal;
                fecha.required = true;

                campo.append(etiqueta, fecha);
                return campo;
            }

            function crearCampoHora(id) {
                const campo = document.createElement("div");
                campo.className = "campo";

                const etiqueta = document.createElement("label");
                etiqueta.htmlFor = id;
                etiqueta.textContent = "Hora";

                const select = document.createElement("select");
                select.id = id;
                select.required = true;

                const inicial = document.createElement("option");
                inicial.value = "";
                inicial.textContent = "Selecciona una hora";
                select.appendChild(inicial);

                horarios.forEach(function (horario) {
                    const opcion = document.createElement("option");
                    opcion.value = horario[0];
                    opcion.textContent = horario[1];
                    select.appendChild(opcion);
                });

                campo.append(etiqueta, select);
                return campo;
            }

            try {
                const resultado = await solicitar("/servicios");
                const servicios = resultado.servicios || [];

                contenedor.innerHTML = "";

                if (servicios.length === 0) {
                    contenedor.innerHTML =
                        '<div class="mensaje-servicios">No hay servicios disponibles.</div>';
                    return;
                }

                servicios.forEach(function (servicio, indice) {
                    const tarjeta = document.createElement("article");
                    tarjeta.className = "servicio-card";

                    const encabezado = document.createElement("div");
                    encabezado.className = "servicio-header";

                    const nombre = document.createElement("h2");
                    nombre.textContent = servicio.nombre;

                    encabezado.appendChild(nombre);

                    const descripcion = document.createElement("p");
                    descripcion.textContent =
                        servicio.descripcion || "Servicio especializado para el cuidado de tu cabello.";

                    const precio = document.createElement("div");
                    precio.className = "precio";
                    precio.textContent = Number(servicio.precio).toLocaleString(
                        "es-CO",
                        {
                            style: "currency",
                            currency: "COP",
                            maximumFractionDigits: 0
                        }
                    );

                    const fechaId = "fechaServicio" + indice;
                    const horaId = "horaServicio" + indice;

                    const campoFecha = crearCampoFecha(fechaId);
                    const campoHora = crearCampoHora(horaId);

                    const boton = document.createElement("button");
                    boton.className = "btn-reservar";
                    boton.type = "button";
                    boton.textContent = "Reservar cita";

                    boton.addEventListener("click", function () {
                        reservar(servicio.nombre, fechaId, horaId);
                    });

                    tarjeta.append(
                        encabezado,
                        descripcion,
                        precio,
                        campoFecha,
                        campoHora,
                        boton
                    );

                    contenedor.appendChild(tarjeta);
                });

            } catch (error) {
                console.error("Error al cargar servicios:", error);
                contenedor.innerHTML = "";

                const mensaje = document.createElement("div");
                mensaje.className = "mensaje-servicios";
                mensaje.textContent =
                    "No fue posible cargar los servicios. " + error.message;

                contenedor.appendChild(mensaje);
            }
        });
