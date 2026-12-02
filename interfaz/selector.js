/*
 * Selector de nivel: botones en la pantalla de título para elegir por dónde
 * empezar. También se puede con las teclas 1, 2, 3… en la pantalla de título.
 * No toca el motor: solo usa Juego.niveles y Juego.cargarNivel.
 */
(function () {
  const caja = document.getElementById("selector-niveles");

  function jugarNivel(indice) {
    // Igual que "Jugar", pero empezando en el nivel elegido
    Juego.monedas = 0;
    Juego.muertes = 0;
    Juego.tiempo = 0;
    Juego.cargarNivel(indice);
    document.getElementById("lienzo").focus();
  }

  const arrancarAntes = Juego.arrancar;
  Juego.arrancar = function () {
    caja.textContent = "";
    Juego.niveles.forEach((nivel, i) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "boton-nivel";
      boton.innerHTML = "<b></b><span></span>";
      boton.firstChild.textContent = i + 1;
      boton.lastChild.textContent = nivel.nombre;
      boton.setAttribute("aria-label", `Nivel ${i + 1}: ${nivel.nombre}`);
      boton.addEventListener("click", () => jugarNivel(i));
      caja.appendChild(boton);
    });

    addEventListener("keydown", (e) => {
      if (Juego.estado !== "titulo") return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= Juego.niveles.length) jugarNivel(n - 1);
    });

    arrancarAntes();
  };
})();
