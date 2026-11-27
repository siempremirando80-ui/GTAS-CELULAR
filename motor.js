const canvas = document.getElementById("juego");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = "high";

function cargarImg(ruta) {
    const img = new Image();
    img.src = ruta;
    return img;
}
const imgFondo = cargarImg("fondo.png");
const imgFondo2 = cargarImg("fondo2.png");
const imgFondo3 = cargarImg("fondo3.png");
const imgProta = cargarImg("personaje.png");
const imgProtaCamina = cargarImg("personaje_camina.png");
const imgProtaSalta = cargarImg("personaje_salta.png");
const imgEnemigo = cargarImg("enemigo.png");
const imgMoneda = cargarImg("moneda.png");
const imgBloque = cargarImg("bloque.png");
const imgTubo = cargarImg("tubo.png");
const imgPiso = cargarImg("piso.png");
const imgMeta = cargarImg("meta.png");

function lista(img) { return img.complete && img.naturalWidth > 0; }

const GRAVEDAD = 0.6;
const jugador = {
    x: 80, y: 260, w: 72, h: 88, vx: 0, vy: 0,
    vel: 5, salto: -15.8, enSuelo: false, mirandoIzq: false,
    puntos: 0, monedas: 0, vidas: 3, invulnerable: 0,
    pasoTimer: 0, vivo: true, gano: false
};

let camaraX = 0, kIzq = false, kDer = false;
cargarNivel(1);
reiniciarJefe();

window.addEventListener("keydown", function(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") kIzq = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") kDer = true;
    if ((e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") && jugador.enSuelo && jugador.vivo && !jugador.gano) {
        jugador.vy = jugador.salto; jugador.enSuelo = false;
        sndSalto();
    }
    if (e.code === "Enter" && (!jugador.vivo || jugador.gano)) location.reload();
});

window.addEventListener("keyup", function(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") kIzq = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") kDer = false;
});

function choca(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function perderVida(cayoAlPozo) {
    if (!cayoAlPozo && jugador.invulnerable > 0) return;

    comboEnemigos = 0;
    jugador.vidas--;
    sndPerderVida();
    if (jugador.vidas <= 0) {
        jugador.vidas = 0;
        jugador.vivo = false;
    } else {
        jugador.x = 80; jugador.y = 260;
        jugador.vx = 0; jugador.vy = 0;
        camaraX = 0;
        jugador.invulnerable = 90;
        reiniciarJefe();
    }
}

function siguienteNivel() {
    sndNivel();
    comboEnemigos = 0;
    jugador.puntos += 1000;
    if (nivelActual < TOTAL_NIVELES) {
        cargarNivel(nivelActual + 1);
        reiniciarJefe();
        jugador.x = 80; jugador.y = 260;
        jugador.vx = 0; jugador.vy = 0;
        camaraX = 0;
    } else {
        jugador.gano = true;
    }
}

function actualizar() {
    if (!jugador.vivo || jugador.gano) return;

    actualizarTextosFlotantes();
    actualizarJefe();
    if (jugador.invulnerable > 0) jugador.invulnerable--;

    jugador.vx = 0;
    if (kIzq) { jugador.vx = -jugador.vel; jugador.mirandoIzq = true; }
    if (kDer) { jugador.vx = jugador.vel; jugador.mirandoIzq = false; }
    jugador.x += jugador.vx;
    if (jugador.x < 0) jugador.x = 0;

    if (jugador.vx !== 0 && jugador.enSuelo) {
        jugador.pasoTimer += 0.35;
    } else {
        jugador.pasoTimer = 0;
    }

    for (let i = 0; i < plataformas.length; i++) {
        const p = plataformas.at(i);
        if (choca(jugador, p)) {
            if (p.tipo === "meta" && !jefe.activo) { siguienteNivel(); return; }
            if (jugador.vx > 0) jugador.x = p.x - jugador.w;
            if (jugador.vx < 0) jugador.x = p.x + p.w;
        }
    }

    jugador.vy += GRAVEDAD;
    jugador.y += jugador.vy;
    jugador.enSuelo = false;

    for (let i = 0; i < plataformas.length; i++) {
        const p = plataformas.at(i);
        if (choca(jugador, p)) {
            if (p.tipo === "meta" && !jefe.activo) { siguienteNivel(); return; }
            if (jugador.vy > 0) {
                jugador.y = p.y - jugador.h;
                jugador.vy = 0;
                jugador.enSuelo = true;
                comboEnemigos = 0;
            } else if (jugador.vy < 0) {
                jugador.y = p.y + p.h;
                jugador.vy = 0;
            }
        }
    }

    if (jugador.y > 500) {
        perderVida(true);
        return;
    }

    for (let i = 0; i < monedas.length; i++) {
        const m = monedas.at(i);
        if (!m.recogida && choca(jugador, m)) {
            m.recogida = true;
            jugador.monedas++;
            jugador.puntos += 100;
            sndMoneda();
            agregarTextoFlotante(m.x + 14, m.y, "+100", "#facc15");
            if (jugador.monedas % 20 === 0) {
                jugador.vidas++;
                agregarTextoFlotante(jugador.x + 36, jugador.y - 15, "¡1-UP! ♥", "#22c55e");
            }
        }
    }

    for (let i = 0; i < enemigos.length; i++) {
        const en = enemigos.at(i);
        if (!en.vivo) continue;
        en.x += en.vx;
        if (en.x <= en.limIzq || en.x + en.w >= en.limDer) en.vx *= -1;
        if (choca(jugador, en)) {
            if (jugador.vy > 0 && (jugador.y + jugador.h - jugador.vy) <= en.y + 15) {
                en.vivo = false;
                jugador.vy = -11.5;
                registrarAplastarEnemigo(en);
            } else {
                perderVida(false);
            }
        }
    }

    if (jugador.x > 300) camaraX = jugador.x - 300;
}

function dibujar() {
    ctx.clearRect(0, 0, 800, 480);

    let bg = imgFondo;
    let usarTinte = false;
    if (nivelActual === 2) {
        if (lista(imgFondo2)) bg = imgFondo2; else usarTinte = true;
    } else if (nivelActual === 3) {
        if (lista(imgFondo3)) bg = imgFondo3; else usarTinte = true;
    }

    if (lista(bg)) {
        const bgX = -(camaraX * 0.3) % 800;
        ctx.drawImage(bg, bgX, 0, 800, 480);
        ctx.drawImage(bg, bgX + 800, 0, 800, 480);
        if (usarTinte) {
            ctx.fillStyle = nivelActual === 2 ? "rgba(234, 88, 12, 0.35)" : "rgba(15, 23, 42, 0.65)";
            ctx.fillRect(0, 0, 800, 480);
        }
    } else {
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fillRect(120 - (camaraX * 0.2) % 900, 60, 90, 26);
        ctx.fillRect(480 - (camaraX * 0.2) % 900, 95, 110, 30);
    }

    ctx.save();
    ctx.translate(-camaraX, 0);

    for (let i = 0; i < plataformas.length; i++) {
        const p = plataformas.at(i);
        if (p.tipo === "piso") {
            if (lista(imgPiso)) {
                for (let tx = p.x; tx < p.x + p.w; tx += p.h) {
                    const anchoTrozo = Math.min(p.h, (p.x + p.w) - tx);
                    ctx.drawImage(imgPiso, tx, p.y, anchoTrozo, p.h);
                }
            } else {
                ctx.fillStyle = "#c84c0c"; ctx.fillRect(p.x, p.y, p.w, p.h);
                ctx.fillStyle = "#00a800"; ctx.fillRect(p.x, p.y, p.w, 12);
            }
        } else if (p.tipo === "bloque") {
            if (lista(imgBloque)) ctx.drawImage(imgBloque, p.x, p.y, p.w, p.h);
            else { ctx.fillStyle = "#d97706"; ctx.fillRect(p.x, p.y, p.w, p.h); }
        } else if (p.tipo === "tubo") {
            if (lista(imgTubo)) ctx.drawImage(imgTubo, p.x, p.y, p.w, p.h);
            else { ctx.fillStyle = "#16a34a"; ctx.fillRect(p.x, p.y, p.w, p.h); }
        } else if (p.tipo === "meta") {
            if (lista(imgMeta)) ctx.drawImage(imgMeta, p.x, p.y, p.w, p.h);
            else {
                ctx.fillStyle = "#e2e8f0"; ctx.fillRect(p.x, p.y, p.w, p.h);
                ctx.fillStyle = "#ef4444"; ctx.fillRect(p.x + 16, p.y, 45, 30);
            }
        }
    }

    for (let i = 0; i < monedas.length; i++) {
        const m = monedas.at(i);
        if (m.recogida) continue;
        if (lista(imgMoneda)) ctx.drawImage(imgMoneda, m.x, m.y, m.w + 6, m.h + 4);
        else { ctx.fillStyle = "#facc15"; ctx.fillRect(m.x, m.y, m.w, m.h); }
    }

    for (let i = 0; i < enemigos.length; i++) {
        const en = enemigos.at(i);
        if (!en.vivo) continue;
        if (lista(imgEnemigo)) ctx.drawImage(imgEnemigo, en.x, en.y, en.w, en.h);
        else { ctx.fillStyle = "#78350f"; ctx.fillRect(en.x, en.y, en.w, en.h); }
    }

    dibujarJefe(ctx);

    const mostrarProta = jugador.invulnerable === 0 || (Math.floor(jugador.invulnerable / 6) % 2 === 0);
    if (mostrarProta) {
        let spriteActual = imgProta;
        let saltoPasoY = 0;
        let inclinacion = 0;
        let escalaX = 1;
        let escalaY = 1;

        if (!jugador.enSuelo) {
            if (lista(imgProtaSalta)) spriteActual = imgProtaSalta;
            inclinacion = -0.07;
            escalaX = 0.94;
            escalaY = 1.06;
        } else if (jugador.vx !== 0) {
            const fasePaso = Math.sin(jugador.pasoTimer);
            if (fasePaso > 0 && lista(imgProtaCamina)) spriteActual = imgProtaCamina;
            saltoPasoY = -Math.abs(fasePaso) * 6;
            inclinacion = Math.cos(jugador.pasoTimer) * 0.08;
            escalaY = 1 - Math.abs(fasePaso) * 0.05;
        }

        ctx.save();
        ctx.translate(jugador.x + jugador.w / 2, jugador.y + jugador.h + saltoPasoY);
        if (jugador.mirandoIzq) ctx.scale(-1, 1);
        ctx.rotate(inclinacion);
        ctx.scale(escalaX, escalaY);

        if (lista(spriteActual)) ctx.drawImage(spriteActual, -jugador.w / 2, -jugador.h, jugador.w, jugador.h);
        else { ctx.fillStyle = "#ef4444"; ctx.fillRect(-jugador.w / 2, -jugador.h, jugador.w, jugador.h); }
        ctx.restore();
    }

    dibujarTextosFlotantes(ctx);
    ctx.restore();

    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(0, 0, 800, 38);
    ctx.fillStyle = "#fff"; ctx.font = "bold 17px monospace"; ctx.fillText("PUNTOS: " + jugador.puntos, 18, 25);
    ctx.fillStyle = "#facc15"; ctx.fillText("MONEDAS: " + jugador.monedas, 200, 25);
    ctx.fillStyle = "#38bdf8"; ctx.fillText("NIVEL: " + nivelActual + "/" + TOTAL_NIVELES, 375, 25);
ctx.fillStyle = "#ef4444"; ctx.fillText("VIDAS: " + "♥".repeat(jugador.vidas), 555, 25);
if (!jugador.vivo || jugador.gano) {
ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(0, 0, 800, 480);
ctx.textAlign = "center"; ctx.fillStyle = jugador.gano ? "#22c55e" : "#ef4444"; ctx.font = "bold 42px monospace";
ctx.fillText(jugador.gano ? "¡JUEGO COMPLETADO!" : "GAME OVER", 400, 210);
ctx.fillStyle = "#fff"; ctx.font = "20px monospace"; ctx.fillText("Puntaje: " + jugador.puntos + " | [ENTER para reiniciar]", 400, 260);
ctx.textAlign = "left";
}
}
function loop() { actualizar(); dibujar(); requestAnimationFrame(loop); }
loop();
