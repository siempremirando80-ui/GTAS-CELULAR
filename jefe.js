const imgJefe = new Image();
imgJefe.src = "jefe.png";

const jefe = {
    activo: false,
    x: 2420,
    y: 300,
    w: 110,
    h: 120,
    vx: -2.6,
    vy: 0,
    vida: 5,
    maxVida: 5,
    invulnerable: 0,
    timerSalto: 0,
    timerDisparo: 0
};

const bolasFuego = new Array();

function reiniciarJefe() {
    bolasFuego.length = 0;
    if (nivelActual === 3) {
        jefe.activo = true;
        jefe.x = 2420;
        jefe.y = 300;
        jefe.vx = -2.6;
        jefe.vy = 0;
        jefe.vida = 5;
        jefe.invulnerable = 0;
        jefe.timerSalto = 0;
        jefe.timerDisparo = 0;
    } else {
        jefe.activo = false;
    }
}

function actualizarJefe() {
    if (!jefe.activo) return;

    if (jefe.invulnerable > 0) jefe.invulnerable--;

    // Patrulla en la plataforma final del Nivel 3 (entre x=2230 y x=2550)
    jefe.x += jefe.vx;
    if (jefe.x <= 2230) { jefe.x = 2230; jefe.vx = Math.abs(jefe.vx); }
    if (jefe.x + jefe.w >= 2560) { jefe.x = 2560 - jefe.w; jefe.vx = -Math.abs(jefe.vx); }

    // Saltos periódicos
    jefe.timerSalto++;
    if (jefe.timerSalto >= 110 && jefe.y >= 300) {
        jefe.vy = -13;
        jefe.timerSalto = 0;
        tocarTono("square", 120, 60, 0.2, 0.14);
    }

    jefe.vy += 0.6;
    jefe.y += jefe.vy;
    if (jefe.y >= 300) { jefe.y = 300; jefe.vy = 0; }

    // Disparar bolas de fuego cuando el jugador está cerca
    if (Math.abs(jugador.x - jefe.x) < 650) {
        jefe.timerDisparo++;
        if (jefe.timerDisparo >= 95) {
            jefe.timerDisparo = 0;
            const dir = jugador.x < jefe.x ? -5.5 : 5.5;
            bolasFuego.push({ x: jefe.x + jefe.w / 2, y: jefe.y + 65, w: 22, h: 22, vx: dir });
            tocarTono("sawtooth", 480, 180, 0.15, 0.10);
        }
    }

    // Colisión jugador vs Jefe
    if (choca(jugador, jefe)) {
        if (jugador.vy > 0 && (jugador.y + jugador.h - jugador.vy) <= jefe.y + 28) {
            jugador.vy = -14; // Rebote alto
            if (jefe.invulnerable === 0) {
                jefe.vida--;
                jefe.invulnerable = 55;
                sndAplastar();
                agregarTextoFlotante(jefe.x + 55, jefe.y - 10, "¡GOLPE! (" + jefe.vida + "/5)", "#fb923c");

                if (jefe.vida <= 0) {
                    jefe.activo = false;
                    bolasFuego.length = 0;
                    jugador.puntos += 3000;
                    sndNivel();
                    agregarTextoFlotante(jefe.x + 55, jefe.y - 20, "¡JEFE DERROTADO! +3000", "#22c55e");
                }
            }
        } else if (jefe.invulnerable === 0) {
            perderVida(false);
        }
    }

    // Actualizar bolas de fuego
    for (let i = bolasFuego.length - 1; i >= 0; i--) {
        const b = bolasFuego.at(i);
        b.x += b.vx;
        if (choca(jugador, b)) {
            bolasFuego.splice(i, 1);
            perderVida(false);
        } else if (b.x < 2000 || b.x > 2800) {
            bolasFuego.splice(i, 1);
        }
    }
}

function dibujarJefe(ctx) {
    if (!jefe.activo) return;

    const parpadeo = jefe.invulnerable > 0 && (Math.floor(jefe.invulnerable / 5) % 2 === 0);
    if (!parpadeo) {
        if (imgJefe.complete && imgJefe.naturalWidth > 0) {
            ctx.drawImage(imgJefe, jefe.x, jefe.y, jefe.w, jefe.h);
        } else {
            ctx.fillStyle = "#7f1d1d"; ctx.fillRect(jefe.x, jefe.y + 20, jefe.w, jefe.h - 20);
            ctx.fillStyle = "#facc15"; ctx.fillRect(jefe.x + 25, jefe.y, 60, 20); // Corona
            ctx.fillStyle = "#fff"; ctx.fillRect(jefe.x + 20, jefe.y + 45, 18, 18); ctx.fillRect(jefe.x + 65, jefe.y + 45, 18, 18);
        }
    }

    // Barra de vida flotante del Jefe
    ctx.fillStyle = "#000"; ctx.fillRect(jefe.x, jefe.y - 18, jefe.w, 10);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(jefe.x + 2, jefe.y - 16, (jefe.w - 4) * (jefe.vida / jefe.maxVida), 6);

    // Bolas de fuego
    for (let i = 0; i < bolasFuego.length; i++) {
        const b = bolasFuego.at(i);
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.arc(b.x + 11, b.y + 11, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(b.x + 11, b.y + 11, 5, 0, Math.PI * 2); ctx.fill();
    }
}
