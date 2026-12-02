/*
 * MECÁNICA · Seta gigante (letra M)
 *
 * Al cogerla, la jugadora crece un 50 % durante 8 segundos.
 * Ponla una sola vez en el mapa de cada nivel. Una vez cogida no vuelve.
 * El poder se acaba solo, y también al morir o al cambiar de nivel.
 * Ojo: grande no cabe por huecos de una casilla de alto.
 */
(function () {
  const DURACION = 8; // segundos que dura el poder
  const ESCALA = 1.5;

  let base = null; // tamaño normal { w, h }
  let restante = 0;

  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Aviso visible (texto, no solo color) que además lee el lector de pantalla.
  const aviso = document.createElement("div");
  aviso.setAttribute("role", "status");
  aviso.setAttribute("aria-live", "polite");
  aviso.style.cssText =
    "position:fixed;top:12px;left:50%;transform:translateX(-50%);padding:8px 16px;" +
    "background:#111;color:#fff;border:3px solid #B455E0;border-radius:8px;" +
    "font:bold 20px sans-serif;z-index:10;display:none";
  document.body.appendChild(aviso);

  // Cambia el tamaño sin mover los pies ni el centro de la jugadora.
  function cambiarTamano(j, w, h) {
    j.x += (j.w - w) / 2;
    j.y += j.h - h;
    j.w = w;
    j.h = h;
  }

  function terminar(mensaje) {
    const j = Juego.jugadora;
    if (base !== null && j && j.w !== base.w) cambiarTamano(j, base.w, base.h);
    base = null;
    restante = 0;
    aviso.style.display = "none";
    aviso.textContent = mensaje || "";
    if (mensaje) {
      aviso.style.display = "block";
      setTimeout(() => {
        if (restante === 0) aviso.style.display = "none";
      }, 1500);
    }
  }

  Juego.registrarElemento("M", {
    crear: (x, y) => ({ x: x + 4, y: y + 4, w: 24, h: 24 }),

    tocar(seta, jugadora, J) {
      seta.viva = false;
      if (base === null) {
        base = { w: jugadora.w, h: jugadora.h };
        cambiarTamano(jugadora, base.w * ESCALA, base.h * ESCALA);
      }
      restante = DURACION; // si coge otra, se reinicia el tiempo (no se acumula)
      J.sonido("moneda");
      J.particulas(seta.x + 12, seta.y + 12, "#B455E0", 14);
    },

    dibujar(ctx, seta, t) {
      const latido = reducirMovimiento.matches ? 1 : 1 + Math.sin(t * 4) * 0.08;
      ctx.translate(seta.x + 12, seta.y + 12);
      ctx.scale(latido, latido);
      // Tallo
      ctx.fillStyle = "#FFF3D6";
      ctx.fillRect(-5, 2, 10, 10);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#3B1A52"; // borde oscuro: se ve aunque no distingas colores
      ctx.strokeRect(-5, 2, 10, 10);
      // Sombrero
      ctx.beginPath();
      ctx.arc(0, 2, 12, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = "#B455E0";
      ctx.fill();
      ctx.stroke();
      // Puntos blancos
      ctx.fillStyle = "#FFFFFF";
      [-6, 0, 6].forEach((dx) => {
        ctx.beginPath();
        ctx.arc(dx, -3, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  });

  Juego.al("fotograma", (dt) => {
    if (restante <= 0) return;
    restante -= dt;
    if (restante <= 0) return terminar("Vuelves a tu tamaño");
    aviso.style.display = "block";
    aviso.textContent = "▲ Gigante · " + Math.ceil(restante) + " s";
  });

  Juego.al("nivel", () => terminar());
  Juego.al("muerte", () => terminar());
  Juego.al("meta", () => terminar());
})();
