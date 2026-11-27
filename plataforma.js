const canvas = document.getElementById("juego");
const ctx = canvas.getContext("2d");

// --- FÍSICA Y JUGADOR ---
const GRAVEDAD = 0.6;
const jugador = {
    x: 80, y: 300, w: 32, h: 40,
    vx: 0, vy: 0,
    vel: 5, salto: -12.5,
    enSuelo: false,
    puntos: 0, monedas: 0,
    vivo: true, gano: false
};

let camaraX = 0;
let kIzq = false, kDer = false;

// --- NIVEL: PLATAFORMAS, TUBERÍAS Y META ---
// Tipo: "piso", "bloque", "tubo", "meta"
const plataformas = new Array();
function agregarPlat(x, y, w, h, tipo) {
    plataformas.push({ x: x, y: y, w: w, h: h, tipo: tipo });
}

// Suelo principal con pozos
agregarPlat(0, 420, 750, 60, "piso");
agregarPlat(850, 420, 650, 60, "piso");
agregarPlat(1600, 420, 900, 60, "piso");

// Bloques flotantes y escalones
agregarPlat(260, 310, 120, 28, "bloque");
agregarPlat(450, 230, 90, 28, "bloque");
agregarPlat(620, 350, 60, 70, "tubo");
agregarPlat(1000, 320, 140, 28, "bloque");
agregarPlat(1220, 250, 140, 28, "bloque");
agregarPlat(1750, 340, 60, 80, "tubo");
agregarPlat(1950, 300, 150, 28, "bloque");

// Bandera de meta al final
agregarPlat(2320, 180, 16, 240, "meta");

// --- MONEDAS ---
const monedas = new Array();
function agregarMoneda(x, y) {
    monedas.push({ x: x, y: y, w: 18, h: 22, recogida: false });
}
agregarMoneda(280, 270); agregarMoneda(315, 270); agregarMoneda(350, 270);
agregarMoneda(485, 190);
agregarMoneda(1030, 280); agregarMoneda(1070, 280); agregarMoneda(1110, 280);
agregarMoneda(1260, 210); agregarMoneda(1300, 210);
agregarMoneda(1990, 260); agregarMoneda(2030, 260);

// --- ENEMIGOS (Tipo Goomba) ---
const enemigos = new Array();
function agregarEnemigo(x, y, limIzq, limDer) {
    enemigos.push({ x: x, y: y, w: 32, h: 30, vx: -1.8, limIzq: limIzq, limDer: limDer, vivo: true });
}
agregarEnemigo(500, 390, 380, 600);
agregarEnemigo(1150, 390, 900, 1450);
agregarEnemigo(1900, 390, 1820, 2220);

// --- CONTROLES ---
window.addEventListener("keydown", function(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") kIzq = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") kDer = true;
    if ((e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") && jugador.enSuelo && jugador.vivo && !jugador.gano) {
        jugador.vy = jugador.salto;
        jugador.enSuelo = false;
    }
    if (e.code === "Enter" && (!jugador.vivo || jugador.gano)) {
        location.reload();
    }
});

window.addEventListener("keyup", function(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") kIzq = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") kDer = false;
});

function choca(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// --- LÓGICA Y COLISIONES ---
function actualizar() {
    if (!jugador.vivo || jugador.gano) return;

    // Movimiento horizontal
    jugador.vx = 0;
    if (kIzq) jugador.vx = -jugador.vel;
    if (kDer) jugador.vx = jugador.vel;
    jugador.x += jugador.vx;
    if (jugador.x < 0) jugador.x = 0;

    // Colisión horizontal con plataformas
    for (let i = 0; i < plataformas.length; i++) {
        const p = plataformas.at(i);
        if (choca(jugador, p)) {
            if (p.tipo === "meta") { jugador.gano = true; jugador.puntos += 1000; return; }
            if (jugador.vx > 0) jugador.x = p.x - jugador.w;
            if (jugador.vx < 0) jugador.x = p.x + p.w;
        }
    }

    // Gravedad y movimiento vertical
    jugador.vy += GRAVEDAD;
    jugador.y += jugador.vy;
    jugador.enSuelo = false;

    for (let i = 0; i < plataformas.length; i++) {
        const p = plataformas.at(i);
        if (choca(jugador, p)) {
            if (p.tipo === "meta") { jugador.gano = true; jugador.puntos += 1000; return; }
            if (jugador.vy > 0) {
                jugador.y = p.y - jugador.h;
                jugador.vy = 0;
                jugador.enSuelo = true;
            } else if (jugador.vy < 0) {
                jugador.y = p.y + p.h;
                jugador.vy = 0;
            }
        }
    }

    // Caída al pozo
    if (jugador.y > 500) jugador.vivo = false;

    // Recoger monedas
    for (let i = 0; i < monedas.length; i++) {
        const m = monedas.at(i);
        if (!m.recogida && choca(jugador, m)) {
            m.recogida = true;
            jugador.monedas++;
            jugador.puntos += 100;
        }
    }

    // Enemigos (aplastar saltando encima o perder si te tocan de lado)
    for (let i = 0; i < enemigos.length; i++) {
        const en = enemigos.at(i);
        if (!en.vivo) continue;
        en.x += en.vx;
        if (en.x <= en.limIzq || en.x + en.w >= en.limDer) en.vx *= -1;

        if (choca(jugador, en)) {
            if (jugador.vy > 0 && (jugador.y + jugador.h - jugador.vy) <= en.y + 10) {
                en.vivo = false;
                jugador.vy = -8; // Rebote al aplastarlo
                jugador.puntos += 200;
            } else {
                jugador.vivo = false;
            }
        }
    }

    // Cámara sigue al jugador
    if (jugador.x > 300) camaraX = jugador.x - 300;
}

// --- DIBUJO ---
function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Nubes decorativas de fondo
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.fillRect(120 - (camaraX * 0.2) % 900, 60, 90, 26);
    ctx.fillRect(480 - (camaraX * 0.2) % 900, 95, 110, 30);

    ctx.save();
    ctx.translate(-camaraX, 0);

    // 1. Plataformas
    for (let i = 0; i < plataformas.length; i++) {
        const p = plataformas.at(i);
        if (p.tipo === "piso") {
            ctx.fillStyle = "#c84c0c"; ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.fillStyle = "#00a800"; ctx.fillRect(p.x, p.y, p.w, 12);
        } else if (p.tipo === "bloque") {
            ctx.fillStyle = "#d97706"; ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
        } else if (p.tipo === "tubo") {
            ctx.fillStyle = "#16a34a"; ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.fillStyle = "#22c55e"; ctx.fillRect(p.x - 4, p.y, p.w + 8, 16);
        } else if (p.tipo === "meta") {
            ctx.fillStyle = "#e2e8f0"; ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.fillStyle = "#ef4444"; ctx.fillRect(p.x + 16, p.y, 45, 30);
        }
    }

    // 2. Monedas
    for (let i = 0; i < monedas.length; i++) {
        const m = monedas.at(i);
        if (m.recogida) continue;
        ctx.fillStyle = "#facc15"; ctx.fillRect(m.x, m.y, m.w, m.h);
        ctx.strokeStyle = "#ca8a04"; ctx.strokeRect(m.x, m.y, m.w, m.h);
    }

    // 3. Enemigos
    for (let i = 0; i < enemigos.length; i++) {
        const en = enemigos.at(i);
        if (!en.vivo) continue;
        ctx.fillStyle = "#78350f"; ctx.fillRect(en.x, en.y, en.w, en.h);
        ctx.fillStyle = "#fff"; ctx.fillRect(en.x + 6, en.y + 8, 6, 8); ctx.fillRect(en.x + 20, en.y + 8, 6, 8);
    }

    // 4. Jugador (Gorra y overol rojo/azul)
    ctx.fillStyle = "#2563eb"; ctx.fillRect(jugador.x + 4, jugador.y + 18, 24, 22);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(jugador.x + 2, jugador.y + 12, 28, 10);
    ctx.fillStyle = "#fed7aa"; ctx.fillRect(jugador.x + 6, jugador.y + 4, 20, 12);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(jugador.x + 4, jugador.y, 26, 6);

    ctx.restore();

    // 5. Marcador superior (HUD)
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, canvas.width, 38);
    ctx.fillStyle = "#fff"; ctx.font = "bold 18px monospace";
    ctx.fillText("PUNTOS: " + jugador.puntos, 20, 25);
    ctx.fillStyle = "#facc15";
    ctx.fillText("MONEDAS: " + jugador.monedas, 220, 25);
    ctx.fillStyle = "#cbd5e1"; ctx.font = "14px monospace";
    ctx.fillText("[A/D o Flechas: Mover | Espacio: Saltar]", 430, 24);

    // 6. Pantalla de Victoria o Game Over
    if (!jugador.vivo || jugador.gano) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textAlign = "center";
        ctx.fillStyle = jugador.gano ? "#22c55e" : "#ef4444";
        ctx.font = "bold 42px monospace";
        ctx.fillText(jugador.gano ? "¡NIVEL COMPLETADO!" : "GAME OVER", 400, 210);
        ctx.fillStyle = "#fff"; ctx.font = "20px monospace";
        ctx.fillText("Puntaje Final: " + jugador.puntos + "   |   [ENTER para reiniciar]", 400, 260);
        ctx.textAlign = "left";
    }
}

function loop() {
    actualizar();
    dibujar();
    requestAnimationFrame(loop);
}

loop();
