let audioCtx = null;

function iniciarAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
}

function tocarTono(tipo, freqInicio, freqFin, duracion, vol) {
    try {
        iniciarAudio();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = tipo;
        osc.frequency.setValueAtTime(freqInicio, audioCtx.currentTime);
        if (freqFin) {
            osc.frequency.exponentialRampToValueAtTime(freqFin, audioCtx.currentTime + duracion);
        }
        gain.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duracion);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duracion);
    } catch (e) {}
}

function sndSalto() {
    tocarTono("square", 180, 520, 0.18, 0.10);
}

function sndMoneda() {
    tocarTono("square", 987, 987, 0.08, 0.10);
    setTimeout(function() { tocarTono("square", 1318, 1318, 0.22, 0.10); }, 75);
}

function sndAplastar() {
    tocarTono("sawtooth", 300, 80, 0.15, 0.14);
}

function sndPerderVida() {
    tocarTono("sawtooth", 440, 110, 0.45, 0.15);
}

function sndNivel() {
    tocarTono("triangle", 523, 523, 0.12, 0.14);
    setTimeout(function() { tocarTono("triangle", 659, 659, 0.12, 0.14); }, 110);
    setTimeout(function() { tocarTono("triangle", 784, 784, 0.12, 0.14); }, 220);
    setTimeout(function() { tocarTono("triangle", 1046, 1046, 0.35, 0.14); }, 330);
}
