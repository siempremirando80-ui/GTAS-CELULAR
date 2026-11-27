let comboEnemigos = 0;
const textosFlotantes = new Array();

function agregarTextoFlotante(x, y, texto, color) {
    textosFlotantes.push({
        x: x,
        y: y,
        texto: texto,
        color: color || "#ffffff",
        vida: 55
    });
}

function registrarAplastarEnemigo(en) {
    comboEnemigos++;

    // El tono sube cada vez más agudo con cada rebote seguido
    const freq = 260 + (comboEnemigos * 90);
    tocarTono("sawtooth", freq, freq * 1.35, 0.18, 0.14);

    if (comboEnemigos >= 4) {
        // Al 4to enemigo seguido sin tocar el piso ganas 1 VIDA EXTRA
        jugador.vidas++;
        jugador.puntos += 1000;
        agregarTextoFlotante(en.x, en.y - 10, "¡1-UP! ♥", "#22c55e");
        sndMoneda();
    } else {
        const puntosGanados = 200 * Math.pow(2, comboEnemigos - 1); // 200, 400, 800
        jugador.puntos += puntosGanados;
        const etiqueta = comboEnemigos > 1 ? "+" + puntosGanados + " (x" + comboEnemigos + ")" : "+" + puntosGanados;
        const col = comboEnemigos === 1 ? "#ffffff" : (comboEnemigos === 2 ? "#facc15" : "#fb923c");
        agregarTextoFlotante(en.x, en.y - 10, etiqueta, col);
    }
}

function actualizarTextosFlotantes() {
    for (let i = textosFlotantes.length - 1; i >= 0; i--) {
        const t = textosFlotantes.at(i);
        t.y -= 1.2;
        t.vida--;
        if (t.vida <= 0) textosFlotantes.splice(i, 1);
    }
}

function dibujarTextosFlotantes(ctx) {
    ctx.font = "bold 18px monospace";
    ctx.textAlign = "center";
    for (let i = 0; i < textosFlotantes.length; i++) {
        const t = textosFlotantes.at(i);
        ctx.globalAlpha = Math.min(1, t.vida / 20);
        ctx.fillStyle = "#000000";
        ctx.fillText(t.texto, t.x + 2, t.y + 2);
        ctx.fillStyle = t.color;
        ctx.fillText(t.texto, t.x, t.y);
    }
    ctx.globalAlpha = 1.0;
    ctx.textAlign = "left";
}
