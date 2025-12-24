const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const textInput = document.getElementById("textInput");
const blurInput = document.getElementById("blur");
const fontS = document.getElementById("fontS");
const LS = document.getElementById("LS");
const LTS = document.getElementById("LTS");
const WS = document.getElementById("WS");

let alignMode = "left";
const paddingRatio = 0.03;

canvas.width = 720;
canvas.height = 720;

const years = new Date().getFullYear();
document.getElementById("yearFooter").textContent = years;

function updateCanvasStyle() {
    const parent = canvas.parentElement;
    const width = Math.min(parent.clientWidth, 720);
    canvas.style.width = width + "px";
    canvas.style.height = width + "px";
}

function textWidth(text, letterSpacing) {
    return [...text].reduce(
        (sum, c) => sum + ctx.measureText(c).width + letterSpacing,
        0
    );
}

function drawLine(line, x, y, letterSpacing, wordSpacing) {
    let cx = x;
    const words = line.split(" ");
    words.forEach((word, i) => {
        for (const c of word) {
            ctx.fillText(c, cx, y);
            cx += ctx.measureText(c).width + letterSpacing;
        }
        if (i < words.length - 1) cx += wordSpacing;
    });
}

function wrapText(text, maxWidth, letterSpacing, wordSpacing) {
    const lines = [];
    text.split("\n").forEach(paragraph => {
        let line = "";
        let lineWidth = 0;
        paragraph.split(" ").forEach(word => {
            let wordWidth = [...word].reduce((sum, c) => sum + ctx.measureText(c).width + letterSpacing, 0);

            if (wordWidth > maxWidth) {
                for (const c of word) {
                    const charWidth = ctx.measureText(c).width + letterSpacing;
                    if (lineWidth + charWidth > maxWidth) {
                        lines.push(line);
                        line = c;
                        lineWidth = charWidth;
                    } else {
                        line += c;
                        lineWidth += charWidth;
                    }
                }
                return;
            }

            const nextWidth = line === "" ? wordWidth : lineWidth + wordSpacing + wordWidth;
            if (nextWidth > maxWidth && line !== "") {
                lines.push(line);
                line = word;
                lineWidth = wordWidth;
            } else {
                line = line === "" ? word : line + " " + word;
                lineWidth = nextWidth;
            }
        });
        if (line) lines.push(line);
    });
    return lines;
}

function drawJustify(line, y, letterSpacing, wordSpacing, padding) {
    const words = line.split(" ");
    if (words.length === 1) {
        drawLine(line, padding, y, letterSpacing, 0);
        return;
    }
    const wordsWidth = words.reduce(
        (s, w) => s + textWidth(w, letterSpacing),
        0
    );
    const space = (canvas.width - padding * 2 - wordsWidth) / (words.length - 1);
    let x = padding;
    words.forEach(word => {
        drawLine(word, x, y, letterSpacing, 0);
        x += textWidth(word, letterSpacing) + space;
    });
}

function render() {
    updateCanvasStyle();

    const text = textInput.value;
    const blur = +blurInput.value;
    const fontSize = +fontS.value;
    const lineSpacing = +LS.value;
    const letterSpacing = +LTS.value;
    const wordSpacing = +WS.value;

    const padding = canvas.width * paddingRatio;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${fontSize}px Arial`;
    ctx.fillStyle = "#000";
    ctx.textBaseline = "top";
    ctx.filter = `blur(${blur}px)`;

    const maxWidth = canvas.width - padding * 2;
    const lineHeight = fontSize * lineSpacing;

    const lines = wrapText(text, maxWidth, letterSpacing, wordSpacing);
    let y = padding;

    lines.forEach(line => {
        if (alignMode === "center") {
            const w = textWidth(line.replace(/ /g, ""), letterSpacing) +
                (line.split(" ").length - 1) * wordSpacing;
            drawLine(line, (canvas.width - w) / 2, y, letterSpacing, wordSpacing);
        } else if (alignMode === "right") {
            const w = textWidth(line.replace(/ /g, ""), letterSpacing) +
                (line.split(" ").length - 1) * wordSpacing;
            drawLine(line, canvas.width - padding - w, y, letterSpacing, wordSpacing);
        } else if (alignMode === "justify") {
            drawJustify(line, y, letterSpacing, wordSpacing, padding);
        } else {
            drawLine(line, padding, y, letterSpacing, wordSpacing);
        }
        y += lineHeight;
    });

    ctx.filter = "none";
}

function setAlign(m) {
    alignMode = m;
    render();
}

function download() {
    const a = document.createElement("a");
    a.download = "blur-text.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
}

[textInput, blurInput, fontS, LS, LTS, WS].forEach(el =>
    el.addEventListener("input", render)
);
window.addEventListener("resize", render);

render();
