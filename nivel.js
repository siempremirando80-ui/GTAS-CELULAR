let nivelActual = 1;
const TOTAL_NIVELES = 3;

const plataformas = new Array();
const monedas = new Array();
const enemigos = new Array();

function agregarPlat(x, y, w, h, tipo) {
    plataformas.push({ x: x, y: y, w: w, h: h, tipo: tipo });
}
function agregarMoneda(x, y) {
    monedas.push({ x: x, y: y, w: 28, h: 32, recogida: false });
}
function agregarEnemigo(x, y, limIzq, limDer, vel) {
    enemigos.push({ x: x, y: y, w: 64, h: 60, vx: vel || -2, limIzq: limIzq, limDer: limDer, vivo: true });
}

function cargarNivel(num) {
    nivelActual = num;
    plataformas.length = 0;
    monedas.length = 0;
    enemigos.length = 0;

    if (num === 1) {
        canvas.style.backgroundColor = "#5c94fc";
        agregarPlat(0, 420, 750, 60, "piso");
        agregarPlat(850, 420, 650, 60, "piso");
        agregarPlat(1600, 420, 900, 60, "piso");

        agregarPlat(260, 290, 180, 35, "bloque");
        agregarPlat(500, 200, 150, 35, "bloque");
        agregarPlat(650, 340, 70, 80, "tubo");
        agregarPlat(1000, 290, 200, 35, "bloque");
        agregarPlat(1260, 200, 180, 35, "bloque");
        agregarPlat(1750, 330, 70, 90, "tubo");
        agregarPlat(1950, 280, 220, 35, "bloque");
        agregarPlat(2300, 160, 120, 260, "meta");

        agregarMoneda(290, 240); agregarMoneda(340, 240); agregarMoneda(390, 240);
        agregarMoneda(550, 150);
        agregarMoneda(1050, 240); agregarMoneda(1110, 240);
        agregarMoneda(1320, 150);
        agregarMoneda(2000, 230); agregarMoneda(2060, 230);

        agregarEnemigo(500, 375, 360, 620, -1.8);
        agregarEnemigo(1150, 375, 900, 1450, -2.2);
        agregarEnemigo(1950, 375, 1840, 2250, -2.2);

    } else if (num === 2) {
        canvas.style.backgroundColor = "#ea580c";
        agregarPlat(0, 420, 500, 60, "piso");
        agregarPlat(620, 420, 450, 60, "piso");
        agregarPlat(1200, 420, 400, 60, "piso");
        agregarPlat(1750, 420, 800, 60, "piso");

        agregarPlat(280, 290, 160, 35, "bloque");
        agregarPlat(480, 200, 150, 35, "bloque");
        agregarPlat(750, 280, 180, 35, "bloque");
        agregarPlat(1050, 210, 150, 35, "bloque");
        agregarPlat(1350, 290, 180, 35, "bloque");
        agregarPlat(1580, 210, 150, 35, "bloque");
        agregarPlat(1900, 320, 80, 100, "tubo");
        agregarPlat(2100, 270, 180, 35, "bloque");
        agregarPlat(2380, 160, 120, 260, "meta");

        agregarMoneda(520, 150); agregarMoneda(800, 230); agregarMoneda(850, 230);
        agregarMoneda(1100, 160); agregarMoneda(1620, 160);
        agregarMoneda(2150, 220); agregarMoneda(2200, 220);

        agregarEnemigo(400, 375, 220, 480, -2.5);
        agregarEnemigo(900, 375, 650, 1040, -2.8);
        agregarEnemigo(1450, 375, 1220, 1580, -2.8);
        agregarEnemigo(2150, 375, 2000, 2340, -3.0);

    } else if (num === 3) {
        canvas.style.backgroundColor = "#0f172a";
        agregarPlat(0, 420, 420, 60, "piso");
        agregarPlat(540, 340, 150, 35, "bloque");
        agregarPlat(780, 260, 150, 35, "bloque");
        agregarPlat(1020, 190, 150, 35, "bloque");
        agregarPlat(1260, 420, 600, 60, "piso");
        agregarPlat(1980, 300, 160, 35, "bloque");
        agregarPlat(2220, 420, 550, 60, "piso");
        agregarPlat(2580, 160, 120, 260, "meta");

        agregarMoneda(580, 290); agregarMoneda(820, 210); agregarMoneda(1060, 140);
        agregarMoneda(1450, 370); agregarMoneda(1510, 370); agregarMoneda(1570, 370);
        agregarMoneda(2030, 250);

        agregarEnemigo(1450, 375, 1280, 1820, -3.5);
        agregarEnemigo(1700, 375, 1280, 1820, 3.5);
        agregarEnemigo(2400, 375, 2240, 2540, -3.5);
    }
}
