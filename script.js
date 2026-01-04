// script.js
// Archivo base para el laboratorio.
// NO deben modificar el HTML ni el CSS, solo trabajar aquí.

// API pública: JSONPlaceholder
// Documentación: https://jsonplaceholder.typicode.com/ (solo lectura)
// Ejemplo de endpoint que usaremos:
//   https://jsonplaceholder.typicode.com/posts?userId=1

// Paso 1: Referencias a elementos del DOM (ya tienes los IDs definidos en index.html).
const formularioPost = document.getElementById("postForm");
const inputIdUsuario = document.getElementById("userIdInput");
const checkboxRecordarUsuario = document.getElementById("rememberUser");
const areaEstado = document.getElementById("statusArea");
const listaPublicaciones = document.getElementById("postsList");
const botonLimpiarResultados = document.getElementById("clearResultsBtn");

// Claves para localStorage
const claveUltimoIdUsuario = "lab_fetch_last_user_id";
const claveDatosPublicaciones = "lab_fetch_posts_data";

// TODO 1:
// Al cargar la página:
// - Leer de localStorage el último userId usado (si existe) y colocarlo en el input.
//   Si hay valor, marcar el checkbox "rememberUser".
// - Leer de localStorage los posts guardados (si existen) y mostrarlos en la lista.
//   Si hay posts guardados, actualizar el área de estado indicando que se cargaron desde localStorage.
// Pista: window.addEventListener("DOMContentLoaded", ...)
window.addEventListener("DOMContentLoaded", () => {
  const ultimoIdUsuario = localStorage.getItem(claveUltimoIdUsuario);
  if (ultimoIdUsuario) {
    inputIdUsuario.value = ultimoIdUsuario;
    checkboxRecordarUsuario.checked = true;
  }

  const publicacionesGuardadas = localStorage.getItem(claveDatosPublicaciones);
  if (publicacionesGuardadas) {
    try {
      const publicaciones = JSON.parse(publicacionesGuardadas);
      mostrarPublicaciones(publicaciones);
      areaEstado.innerHTML = '<p class="status-message">Datos cargados desde localStorage.</p>';
    } catch (error) {
      console.error(error);
      localStorage.removeItem(claveDatosPublicaciones);
    }
  }
});

// TODO 2:
// Manejar el evento "submit" del formulario.
// - Prevenir el comportamiento por defecto.
// - Leer el valor de userId.
// - Validar que esté entre 1 y 10 (o mostrar mensaje de error).
// - Actualizar el área de estado a "Cargando..." con una clase de loading.
// - Llamar a una función que haga la petición fetch a la API.
formularioPost.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const idUsuario = parseInt(inputIdUsuario.value);

  if (isNaN(idUsuario) || idUsuario < 1 || idUsuario > 10) {
    areaEstado.innerHTML = '<p class="status-message status-message--error">Error: Ingresa un ID válido entre 1 y 10.</p>';
    return;
  }

  areaEstado.innerHTML = '<p class="status-message status-message--loading">Cargando...</p>';

  obtenerPublicacionesPorUsuario(idUsuario);
});

// TODO 3:
// Implementar una función async que reciba el userId y:
// - Arme la URL: https://jsonplaceholder.typicode.com/posts?userId=VALOR
// - Use fetch para hacer la petición GET.
// - Valide que la respuesta sea ok (response.ok).
// - Convierta la respuesta a JSON.
// - Actualice el área de estado a "Éxito" o similar.
// - Muestre los resultados en la lista usando otra función (ver TODO 4).
// - Maneje errores (try/catch) y muestre mensaje de error en statusArea.
async function obtenerPublicacionesPorUsuario(idUsuario) {
  const url = `https://jsonplaceholder.typicode.com/posts?userId=${idUsuario}`;

  try {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error("Error en la respuesta de la red");
    }

    const datos = await respuesta.json();

    areaEstado.innerHTML = '<p class="status-message status-message--success">Publicaciones cargadas con éxito.</p>';

    mostrarPublicaciones(datos);
    guardarPreferenciasUsuario(idUsuario);

  } catch (error) {
    console.error(error);
    areaEstado.innerHTML = `<p class="status-message status-message--error">Error: No se pudieron cargar los datos.</p>`;
  }
}

// TODO 4:
// Crear una función que reciba un arreglo de publicaciones y:
// - Limpie cualquier resultado previo en postsList.
// - Para cada post, cree un <li> con clase "post-item".
// - Dentro agregue un título (h3 o p con clase "post-title") y el cuerpo (p con clase "post-body").
// - Inserte los elementos en el DOM.
// - IMPORTANTE: Después de mostrar los posts, guardarlos en localStorage usando la clave POSTS_DATA_KEY.
//   Recuerda que localStorage solo guarda strings, así que usa JSON.stringify() para convertir el arreglo.
function mostrarPublicaciones(publicaciones) {
  listaPublicaciones.innerHTML = "";

  publicaciones.forEach((publicacion) => {
    const itemLista = document.createElement("li");
    itemLista.className = "post-item";

    const titulo = document.createElement("p");
    titulo.className = "post-title";
    titulo.textContent = publicacion.title;

    const cuerpo = document.createElement("p");
    cuerpo.className = "post-body";
    cuerpo.textContent = publicacion.body;

    itemLista.appendChild(titulo);
    itemLista.appendChild(cuerpo);

    listaPublicaciones.appendChild(itemLista);
  });

  localStorage.setItem(claveDatosPublicaciones, JSON.stringify(publicaciones));
}

// TODO 5:
// Si el checkbox "rememberUser" está marcado cuando se hace una consulta
// exitosa, guardar el userId en localStorage. Si no, limpiar ese valor.
function guardarPreferenciasUsuario(idUsuario) {
  if (checkboxRecordarUsuario.checked) {
    localStorage.setItem(claveUltimoIdUsuario, idUsuario);
  } else {
    localStorage.removeItem(claveUltimoIdUsuario);
  }
}

// TODO 6:
// Agregar un evento al botón "Limpiar resultados" que:
// - Vacíe la lista de publicaciones.
// - Restablezca el mensaje de estado a "Aún no se ha hecho ninguna petición."
// - Elimine los posts guardados en localStorage (usando la clave POSTS_DATA_KEY).
botonLimpiarResultados.addEventListener("click", () => {
  listaPublicaciones.innerHTML = "";
  localStorage.removeItem(claveDatosPublicaciones);

  areaEstado.innerHTML = '<p class="status-message">Aún no se ha hecho ninguna petición.</p>';
});