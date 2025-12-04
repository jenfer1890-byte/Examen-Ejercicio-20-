let canvas = document.getElementById("campo");
let ctx = canvas.getContext("2d");


const densidadSlider = document.getElementById("densidad");
const escalaSlider = document.getElementById("escala");
const tamSlider = document.getElementById("tam");

const densidadLabel = document.getElementById("densidadLabel");
const escalaLabel = document.getElementById("escalaLabel");
const tamLabel = document.getElementById("tamLabel");

const btnDescargar = document.getElementById("btnDescargar");
const btnInfo = document.getElementById("btnInfo");

let t = 0;   

function f(x, y, t) {
    return Math.sin(x + t) * Math.cos(y + t);
}

function gradiente(x, y, t) {
    const dfdx = Math.cos(x + t) * Math.cos(y + t);
    const dfdy = -Math.sin(x + t) * Math.sin(y + t);
    return { gx: dfdx, gy: dfdy };
}

function drawArrow(x, y, dx, dy, scale) {
    const len = Math.sqrt(dx*dx + dy*dy);
    if (len === 0) return;

    dx /= len;
    dy /= len;

    const size = 8;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx * scale, y + dy * scale);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + dx * scale, y + dy * scale);
    ctx.lineTo(
        x + dx * scale - dy * size,
        y + dy * scale + dx * size
    );
    ctx.lineTo(
        x + dx * scale + dy * size,
        y + dy * scale - dx * size
    );
    ctx.fill();
}

// LÍNEAS DE FLUJO
let streamPoints = [];
function initStreamlines(n) {
    streamPoints = [];
    for (let i = 0; i < 30; i++) {
        streamPoints.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height
        });
    }
}

function updateStreamlines(scale) {
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    ctx.fill();

    ctx.strokeStyle = "red";
    streamPoints.forEach(p => {
        let X = (p.x - canvas.width/2) / 50;
        let Y = (p.y - canvas.height/2) / 50;

        let g = gradiente(X, Y, t);
        p.x += g.gx * 2;
        p.y += g.gy * 2;

        if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
            p.x = Math.random() * canvas.width;
            p.y = Math.random() * canvas.height;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = "red";
        ctx.fill();
    });
}

function drawField() {
    let N = parseInt(densidadSlider.value);
    let scale = parseInt(escalaSlider.value);
    let stepX = canvas.width / N;
    let stepY = canvas.height / N;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "black";
    ctx.fillStyle = "black";

    for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {

            let x = i * stepX + stepX / 2;
            let y = j * stepY + stepY / 2;

            let X = (x - canvas.width/2) / 50;
            let Y = (y - canvas.height/2) / 50;

            let g = gradiente(X, Y, t);
            drawArrow(x, y, g.gx, g.gy, scale);
        }
    }

    updateStreamlines(scale);
}

function loop() {
    t += 0.03;
    drawField();
    requestAnimationFrame(loop);
}

densidadSlider.oninput = () => densidadLabel.textContent = densidadSlider.value;
escalaSlider.oninput = () => escalaLabel.textContent = escalaSlider.value;
tamSlider.oninput = () => {
    canvas.width = canvas.height = tamSlider.value;
    tamLabel.textContent = tamSlider.value;
    initStreamlines();
};

btnDescargar.onclick = () => {
    const enlace = document.createElement("a");
    enlace.download = "propagacion.png";
    enlace.href = canvas.toDataURL("image/png");
    enlace.click();
};

btnInfo.onclick = () => {
    window.location.href = "info.html";
};

// Inicializar
initStreamlines();
loop();

