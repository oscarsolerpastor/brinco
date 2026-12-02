/*
 * MECÁNICA · Estrella de velocidad (letra *)
 *
 * Al cogerla, la jugadora corre el doble de rápido durante unos segundos.
 * Ponla una sola vez en el mapa de cada nivel. Una vez cogida no vuelve.
 * El poder se acaba solo, y también al morir o al cambiar de nivel.
 */
(function () {
  const DURACION = 8; // segundos que dura el poder
  const MULTIPLICADOR = 2;

  let velocidadBase = null; // la velocidad de antes de coger la estrella
  let restante = 0;

  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Aviso visible (texto, no solo color) que además lee el lector de pantalla.
  const aviso = document.createElement("div");
  aviso.setAttribute("role", "status");
  aviso.setAttribute("aria-live", "polite");
  aviso.style.cssText =
    "position:fixed;top:12px;left:50%;transform:translateX(-50%);padding:8px 16px;" +
    "background:#111;color:#fff;border:3px solid #FFD23F;border-radius:8px;" +
    "font:bold 20px sans-serif;z-index:10;display:none";
  document.body.appendChild(aviso);

  function terminar(mensaje) {
    if (velocidadBase !== null) Juego.ajustes.velocidad = velocidadBase;
    velocidadBase = null;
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

  Juego.registrarElemento("*", {
    crear: (x, y) => ({ x: x + 4, y: y + 4, w: 24, h: 24 }),

    tocar(estrella, jugadora, J) {
      estrella.viva = false;
      if (velocidadBase === null) velocidadBase = J.ajustes.velocidad; // no se acumula
      J.ajustes.velocidad = velocidadBase * MULTIPLICADOR;
      restante = DURACION;
      J.sonido("moneda");
      J.particulas(estrella.x + 12, estrella.y + 12, "#FFD23F", 14);
    },

    dibujar(ctx, estrella, t) {
      const latido = reducirMovimiento.matches ? 1 : 1 + Math.sin(t * 4) * 0.08;
      ctx.translate(estrella.x + 12, estrella.y + 12);
      ctx.scale(latido, latido);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radio = i % 2 === 0 ? 12 : 5;
        const ang = (Math.PI / 5) * i - Math.PI / 2;
        ctx.lineTo(Math.cos(ang) * radio, Math.sin(ang) * radio);
      }
      ctx.closePath();
      ctx.fillStyle = "#FFD23F";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#7A4B00"; // borde oscuro: se ve aunque no distingas colores
      ctx.stroke();
    },
  });

  Juego.al("fotograma", (dt) => {
    if (restante <= 0) return;
    restante -= dt;
    if (restante <= 0) return terminar("La estrella se ha acabado");
    aviso.style.display = "block";
    aviso.textContent = "★ Velocidad x2 · " + Math.ceil(restante) + " s";
  });

  // Aviso al empezar (se lee una vez, sin actualizarse cada segundo)
  Juego.al("nivel", () => terminar());
  Juego.al("muerte", () => terminar());
  Juego.al("meta", () => terminar());
})();
