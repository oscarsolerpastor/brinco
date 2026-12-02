/*
 * MECÁNICA · Enemigo patrullero (letra E)
 *
 * Camina por el suelo de un lado a otro. Da la vuelta al llegar a una pared
 * o al borde de un hueco. Si lo tocas de lado, pierdes una vida; si le saltas
 * encima desde arriba, desaparece y rebotas un poco.
 *
 * Accesibilidad: se distingue por su forma (cuerpo con pinchos y cejas
 * enfadadas) y por un borde oscuro, no solo por el color.
 */
(function () {
  const VELOCIDAD = 60; // píxeles por segundo: más lento que la jugadora
  const ANCHO = 26;
  const ALTO = 24;
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  function esSuelo(letra) {
    return letra === "#" || letra === "=";
  }

  Juego.registrarElemento("E", {
    // Nace apoyado en el suelo de su casilla, mirando a la izquierda
    crear: (x, y) => ({ x: x + 3, y: y + 32 - ALTO, w: ANCHO, h: ALTO, dir: -1, paso: 0 }),

    actualizar(e, dt, J) {
      e.paso += dt;
      const T = J.T;
      e.x += e.dir * VELOCIDAD * dt;

      // Casilla justo delante: ¿pared a la altura del cuerpo? ¿suelo bajo los pies?
      const delante = e.dir > 0 ? e.x + e.w + 1 : e.x - 1;
      const columna = Math.floor(delante / T);
      const filaCuerpo = Math.floor((e.y + e.h - 4) / T);
      const filaPies = Math.floor((e.y + e.h + 2) / T);
      const pared = J.casilla(columna, filaCuerpo) === "#";
      const sinSuelo = !esSuelo(J.casilla(columna, filaPies));
      if (pared || sinSuelo) {
        e.dir = -e.dir;
        e.x += e.dir * VELOCIDAD * dt; // retrocede para no quedarse pegado
      }
    },

    tocar(e, jugadora, J) {
      // Salto encima: cae y sus pies están por encima de la mitad del enemigo
      const pies = jugadora.y + jugadora.h;
      if (jugadora.vy > 0 && pies < e.y + e.h * 0.6) {
        e.viva = false;
        J.saltar(J.ajustes.salto * 0.75); // rebote
        J.sonido("golpe");
        J.particulas(e.x + e.w / 2, e.y + e.h / 2, "#6B3FA0", 14);
      } else {
        J.morir();
      }
    },

    dibujar(ctx, e) {
      const balanceo = reducirMovimiento.matches ? 0 : Math.sin(e.paso * 10) * 1.5;
      const x = e.x;
      const y = e.y;
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#1A1026"; // borde oscuro
      // Pinchos en la cabeza
      ctx.fillStyle = "#3D2466";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 2 + i * 9, y + 8);
        ctx.lineTo(x + 6.5 + i * 9, y - 2);
        ctx.lineTo(x + 11 + i * 9, y + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Cuerpo
      ctx.fillStyle = "#6B3FA0";
      ctx.beginPath();
      ctx.roundRect(x, y + 6, e.w, e.h - 6, 7);
      ctx.fill();
      ctx.stroke();
      // Patitas que se mueven
      ctx.fillStyle = "#1A1026";
      ctx.fillRect(x + 4 + balanceo, y + e.h - 3, 7, 3);
      ctx.fillRect(x + e.w - 11 - balanceo, y + e.h - 3, 7, 3);
      // Ojos y cejas enfadadas, mirando hacia donde camina
      [7, 19].forEach((dx) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(x + dx, y + 14, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1A1026";
        ctx.beginPath();
        ctx.arc(x + dx + e.dir * 1.5, y + 14.5, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = "#1A1026";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 8);
      ctx.lineTo(x + 11, y + 11);
      ctx.moveTo(x + 23, y + 8);
      ctx.lineTo(x + 15, y + 11);
      ctx.stroke();
    },
  });
})();
