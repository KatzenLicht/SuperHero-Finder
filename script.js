const contenedor = document.getElementById("contenedor");
const buscador = document.getElementById("buscador");
const ordenar = document.getElementById("ordenar");

// modal
const modal = document.getElementById("modal");
const cerrar = document.getElementById("cerrar");

const heroImg = document.getElementById("heroImg");
const statsModal = document.getElementById("statsModal");
const titulo = document.getElementById("titulo");
const tituloOriginal = document.getElementById("tituloOriginal");
const director = document.getElementById("director");
const anio = document.getElementById("anio");
const descripcion = document.getElementById("descripcion");
const score = document.getElementById("score");

cerrar.onclick = () => modal.style.display = "none";

window.onclick = (e) => {
  if (e.target == modal) modal.style.display = "none";
};

let peliculas = [];

let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

// cargar datos
async function cargarPeliculas() {
  try {
    const res = await fetch("https://akabab.github.io/superhero-api/api/all.json");
    peliculas = await res.json();
    mostrarPeliculas(peliculas);
  } catch (error) {
    console.error("Error:", error);
    contenedor.innerHTML = "<p>Error al cargar datos</p>";
  }
}

// mostrar tarjetas
function mostrarPeliculas(lista) {
  contenedor.innerHTML = "";

  lista.forEach((pelicula, index) => {

    const card = document.createElement("div");
    card.classList.add("card");

    const imagen = pelicula.images.lg;

    card.innerHTML = `
      <img src="${imagen}" alt="img">
      <h2>${pelicula.name}</h2>
      <button class="favorito">⭐</button>
      <p><em>${pelicula.biography.fullName}</em></p>
      <p class="descripcion">Publisher: ${pelicula.biography.publisher}</p>

      <div class="stats">
        ${crearBarra("INT", pelicula.powerstats.intelligence)}
        ${crearBarra("STR", pelicula.powerstats.strength)}
        ${crearBarra("SPD", pelicula.powerstats.speed)}
        ${crearBarra("POW", pelicula.powerstats.power)}
      </div>
    `;

    const btnFav = card.querySelector(".favorito");
    btnFav.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorito(pelicula.name);
    });

    if(favoritos.includes(pelicula.name)){
      btnFav.classList.add("activo");
    }

card.addEventListener("click", () => {
  titulo.textContent = pelicula.name;
  tituloOriginal.textContent = pelicula.biography.fullName || "Desconocido";
  director.textContent = pelicula.biography.publisher || "Desconocido";
  anio.textContent = pelicula.appearance.gender || "Desconocido";


  statsModal.innerHTML = `
    ${crearBarra("INT", pelicula.powerstats.intelligence)}
    ${crearBarra("STR", pelicula.powerstats.strength)}
    ${crearBarra("SPD", pelicula.powerstats.speed)}
    ${crearBarra("DUR", pelicula.powerstats.durability)}
    ${crearBarra("POW", pelicula.powerstats.power)}
    ${crearBarra("COM", pelicula.powerstats.combat)}
  `;

  modal.style.display = "block";

});

    contenedor.appendChild(card);
  });
}

function crearBarra(label, value) {
  if(value == null) value = 0;
  return `
    <div class="stat">
      <span>${label}</span>
      <div class="barra">
        <div class="relleno" style="width:${value}%"></div>
      </div>
      <span>${value}</span>
    </div>
  `;
}

function filtrarPublisher(publisher) {
  if (publisher == "all") {
    mostrarPeliculas(peliculas);
    return;
  }
  const filtradas = peliculas.filter(hero => hero.biography.publisher == publisher);

  mostrarPeliculas(filtradas);
}

function toggleFavorito(nombre){
  if(favoritos.includes(nombre)){
    favoritos = favoritos.filter(f => f !== nombre);
  } else {
    favoritos.push(nombre);
  }
  localStorage.setItem("favoritos", JSON.stringify(favoritos));
}

function verFavoritos(){
  const heroesFavoritos = peliculas.filter(hero =>
    favoritos.includes(hero.name)
  );
  if(heroesFavoritos.length === 0){
    contenedor.innerHTML = "<h2>No tienes favoritos aun!</h2>";
    return;
  }
  mostrarPeliculas(heroesFavoritos);

}

// buscador
buscador.addEventListener("input", () => {
  const texto = buscador.value.toLowerCase();

  const filtradas = peliculas.filter(p =>
    p.name.toLowerCase().includes(texto)
  );

  mostrarPeliculas(filtradas);
});

ordenar.addEventListener("change", () => {
  const tipo = ordenar.value;
  if(tipo === "") return;
  const ordenadas = [...peliculas].sort((a,b) =>
    (b.powerstats[tipo] || 0) - (a.powerstats[tipo] || 0)
  );
  mostrarPeliculas(ordenadas);
});

// iniciar
cargarPeliculas();