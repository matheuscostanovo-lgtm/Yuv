<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#0e0f12">
<meta name="description" content="Gera sequência YUV I420 (yuv420p) 720x1280 com vivacidade a partir de uma selfie, direto no navegador.">
<title>Gerador I420 — 720×1280 com vivacidade</title>
<link rel="manifest" href="./manifest.json">
<link rel="icon" href="./icon.svg" type="image/svg+xml">
<style>
  :root{
    --bg:#0e0f12; --panel:#171a20; --panel2:#1f232c; --text:#eef1f6; --muted:#9aa4b2;
    --accent:#4da3ff; --accent2:#2f7fe0; --border:#2a2f3a; --ok:#3ecf8e; --err:#ff6b6b;
    --radius:14px;
  }
  [data-theme="light"]{
    --bg:#f4f6f9; --panel:#ffffff; --panel2:#eef1f6; --text:#14181f; --muted:#5b6572;
    --accent:#1668c4; --accent2:#0f55a3; --border:#d5dbe4;
  }
  *{box-sizing:border-box}
  html,body{margin:0;padding:0}
  body{
    background:var(--bg); color:var(--text);
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
    min-height:100vh; padding:16px;
  }
  .wrap{max-width:980px;margin:0 auto}
  header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  h1{font-size:1.35rem;margin:0}
  .sub{color:var(--muted);font-size:.9rem;margin:4px 0 0}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
  @media (max-width:760px){.grid{grid-template-columns:1fr}}
  .card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:16px}
  .card h2{font-size:1rem;margin:0 0 12px}
  #drop{
    border:2px dashed var(--border);border-radius:var(--radius);padding:22px 14px;
    text-align:center;color:var(--muted);cursor:pointer;transition:border-color .15s,background .15s;
  }
  #drop:hover,#drop.over{border-color:var(--accent);background:var(--panel2);color:var(--text)}
  #drop strong{color:var(--text)}
  .stage{display:flex;justify-content:center;margin-top:14px}
  .frameWrap{position:relative;width:min(100%,360px)}
  #canvas{
    width:100%;aspect-ratio:9/16;height:auto;border-radius:10px;display:block;
    background:#000;touch-action:none;cursor:grab;border:1px solid var(--border);
  }
  #guide{
    position:absolute;left:18%;right:18%;top:16%;height:56%;
    border:2px dashed var(--accent);border-radius:50%;
    pointer-events:none;opacity:.75;
  }
  label{display:block;font-size:.88rem;color:var(--muted);margin:14px 0 6px}
  input[type="range"]{width:100%}
  select,button,.btn{
    font:inherit;border-radius:10px;border:1px solid var(--border);
    background:var(--panel2);color:var(--text);padding:10px 14px;
  }
  select{width:100%}
  .check{display:flex;align-items:center;gap:9px;color:var(--text);font-size:.92rem;margin:12px 0 0;cursor:pointer}
  .check input{width:18px;height:18px;accent-color:var(--accent)}
  button,.btn{cursor:pointer;text-decoration:none;display:inline-block;text-align:center}
  button.primary{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:600;width:100%}
  button.primary:hover{background:var(--accent2)}
  button:disabled{opacity:.45;cursor:not-allowed}
  .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
  .row>*{flex:1}
  .mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.82rem;word-break:break-all}
  .kv{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--border);font-size:.9rem}
  .kv:last-child{border-bottom:none}
  .kv span:first-child{color:var(--muted)}
  #status{margin-top:12px;font-size:.9rem;min-height:1.2em}
  #status.ok{color:var(--ok)} #status.err{color:var(--err)}
  #thumbY{width:90px;aspect-ratio:9/16;border-radius:6px;border:1px solid var(--border);background:#000;display:none}
  .hint{color:var(--muted);font-size:.82rem;line-height:1.45}
  #themeBtn{padding:8px 12px}
  .bar{height:6px;background:var(--panel2);border-radius:6px;overflow:hidden;margin-top:12px;display:none}
  .bar>i{display:block;height:100%;width:0;background:var(--accent);transition:width .1s linear}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  @media (max-width:560px){.cols{grid-template-columns:1fr}}
  .mini{font-size:.8rem;color:var(--muted)}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>Gerador I420 — 720×1280</h1>
      <p class="sub">Selfie → sequência <span class="mono">.yuv</span> I420 com vivacidade · tudo no navegador · <strong>versão 7</strong></p>
    </div>
    <button id="themeBtn" type="button" aria-label="Alternar tema">Tema claro</button>
  </header>

  <div class="grid">
    <section class="card">
      <h2>1. Envie e enquadre (9:16)</h2>
      <div id="drop" role="button" tabindex="0" aria-label="Enviar imagem">
        <strong>Clique para enviar</strong><br>
        ou arraste e solte a imagem aqui<br>
        ou cole com Ctrl+V
      </div>
      <input id="file" type="file" accept="image/*" hidden>
      <div class="stage">
        <div class="frameWrap">
          <canvas id="canvas" width="720" height="1280"></canvas>
          <div id="guide" aria-hidden="true"></div>
        </div>
      </div>
      <div style="margin-top:12px">
        <button id="detect" type="button" disabled style="width:100%">Detectar rosto e enquadrar</button>
      </div>
      <label for="zoom">Zoom: <span id="zoomVal">1.00x</span></label>
      <input id="zoom" type="range" min="0.4" max="3" step="0.01" value="1">
      <p class="hint">Arraste para reposicionar. Zoom pelo slider ou pela roda do mouse. Os olhos são marcados automaticamente pela detecção; se ela falhar, use "Marcar olhos" na seção 3.</p>
    </section>

    <section class="card">
      <h2>2. Exportar</h2>
      <label for="range">Faixa de cor</label>
      <select id="range">
        <option value="limited" selected>BT.601 limitada (16–235)</option>
        <option value="full">Faixa completa (0–255)</option>
      </select>
      <label class="check"><input id="flipV" type="checkbox" checked> Virar de ponta cabeça (corrigir app que mostra invertido)</label>
      <label class="check"><input id="flipH" type="checkbox"> Espelhar horizontalmente</label>
      <label class="check"><input id="useY4M" type="checkbox"> Cabeçalho .y4m (permite FPS no arquivo)</label>

      <div style="margin-top:16px">
        <button id="convert" class="primary" type="button" disabled>Gerar sequência .yuv</button>
      </div>
      <div class="row">
        <button id="download" type="button" disabled>Baixar arquivo</button>
        <button id="cancel" type="button" disabled>Cancelar</button>
      </div>
      <div class="bar" id="bar"><i></i></div>
      <p id="status" role="status" aria-live="polite"></p>

      <div class="kv"><span>Formato</span><span class="mono">I420 / yuv420p planar, 8 bits</span></div>
      <div class="kv"><span>Resolução</span><span class="mono">720×1280 (9:16)</span></div>
      <div class="kv"><span>Por quadro</span><span class="mono">1.382.400 bytes</span></div>
      <div class="kv"><span>Quadros</span><span class="mono" id="kvFrames">1</span></div>
      <div class="kv"><span>Tamanho previsto</span><span class="mono" id="kvSize">1.382.400 bytes</span></div>
      <div class="kv"><span>Primeiros 16 bytes</span><span class="mono" id="hex">—</span></div>
      <div class="kv"><span>SHA-256</span><span class="mono" id="sha">—</span></div>

      <label>Miniatura do plano Y (luma, 1º quadro)</label>
      <canvas id="thumbY" width="180" height="320"></canvas>
      <p class="hint">Validar:<br><span class="mono">ffplay -f rawvideo -pixel_format yuv420p -video_size 720x1280 -framerate 30 selfie.yuv</span></p>
    </section>
  </div>

  <section class="card" style="margin-top:16px">
    <h2>3. Vivacidade</h2>
    <label class="check"><input id="liveness" type="checkbox"> Ativar animação (piscada, olhar, respiração)</label>

    <div class="cols" style="margin-top:8px">
      <div>
        <label for="frames">Quadros: <span id="framesVal">60</span> <span class="mini" id="framesSec"></span></label>
        <input id="frames" type="range" min="1" max="180" step="1" value="60">
      </div>
      <div>
        <label for="fps">FPS no cabeçalho y4m</label>
        <select id="fps">
          <option value="15">15</option>
          <option value="25" selected>25</option>
          <option value="30">30</option>
        </select>
      </div>
    </div>

    <div class="cols">
      <div>
        <label for="blinkInt">Intervalo entre piscadas: <span id="blinkIntVal">3.5</span> s</label>
        <input id="blinkInt" type="range" min="1.5" max="9" step="0.1" value="3.5">
      </div>
      <div>
        <label for="blinkMs">Duração da piscada: <span id="blinkMsVal">140</span> ms</label>
        <input id="blinkMs" type="range" min="80" max="220" step="5" value="140">
      </div>
    </div>

    <div class="cols">
      <div>
        <label for="dbl">Chance de piscada dupla: <span id="dblVal">20</span>%</label>
        <input id="dbl" type="range" min="0" max="60" step="1" value="20">
      </div>
      <div>
        <label for="gaze">Deriva de olhar: <span id="gazeVal">40</span></label>
        <input id="gaze" type="range" min="0" max="100" step="1" value="40">
      </div>
    </div>

    <div class="cols">
      <div>
        <label for="breath">Respiração e balanço: <span id="breathVal">45</span></label>
        <input id="breath" type="range" min="0" max="100" step="1" value="45">
      </div>
      <div>
        <label for="mouth">Movimento de boca: <span id="mouthVal">35</span></label>
        <input id="mouth" type="range" min="0" max="100" step="1" value="35">
      </div>
    </div>

    <div class="cols">
      <div>
        <label for="grain">Grão por quadro: <span id="grainVal">12</span></label>
        <input id="grain" type="range" min="0" max="100" step="1" value="12">
      </div>
      <div style="display:flex;align-items:flex-end;gap:8px">
        <button id="markEyes" type="button" style="flex:1">Marcar olhos</button>
        <button id="preview" type="button" style="flex:1" disabled>Pré-visualizar</button>
      </div>
    </div>

    <p class="hint" id="eyeInfo">Olhos ainda não marcados.</p>
    <p class="hint">Ao marcar manualmente, arraste um retângulo sobre o par de olhos. O ponto médio entre eles vira o pivô da piscada.</p>
  </section>
</div>

<script>
"use strict";
const W = 720, H = 1280;
const Y_SIZE = W * H;
const UV_W = W / 2, UV_H = H / 2;
const UV_SIZE = UV_W * UV_H;
const TOTAL = Y_SIZE + UV_SIZE * 2;

const $ = id => document.getElementById(id);
const canvas = $("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
const drop = $("drop"), fileInput = $("file"), zoomInput = $("zoom"), zoomVal = $("zoomVal");
const rangeSel = $("range"), flipV = $("flipV"), flipH = $("flipH"), useY4M = $("useY4M");
const detectBtn = $("detect"), convertBtn = $("convert"), downloadBtn = $("download"), cancelBtn = $("cancel");
const openBlob = null, statusEl = $("status"), hexEl = $("hex"), shaEl = $("sha"), thumbY = $("thumbY");
const bar = $("bar"), barFill = bar.querySelector("i");
const kvFrames = $("kvFrames"), kvSize = $("kvSize");
const livenessEl = $("liveness"), framesEl = $("frames"), framesVal = $("framesVal"), framesSec = $("framesSec");
const fpsEl = $("fps"), blinkInt = $("blinkInt"), blinkMs = $("blinkMs"), dblEl = $("dbl");
const gazeEl = $("gaze"), breathEl = $("breath"), mouthEl = $("mouth"), grainEl = $("grain");
const markEyesBtn = $("markEyes"), previewBtn = $("preview"), eyeInfo = $("eyeInfo");

let img = null;
let zoom = 1;
let offsetX = 0, offsetY = 0;
let rotation = 0;
let blobUrl = null;
let resultBlob = null;

let baseCanvas = null;
let face = null;          // { eyeL:{x,y}, eyeR:{x,y}, mouth:{x,y}, d }  em coords do quadro
let faceRaw = null;       // landmarks em coords da imagem
let marking = false, markStart = null, markRect = null;
let plan = null;
let previewRAF = 0, previewIdx = 0, previewLast = 0;
let cancelFlag = false, busy = false;

function setStatus(msg, kind) { statusEl.textContent = msg || ""; statusEl.className = kind || ""; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function tick() { return new Promise(r => setTimeout(r, 0)); }

/* ---------- tema ---------- */
(function initTheme() {
  const saved = localStorage.getItem("i420-theme");
  const prefersLight = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches;
  const theme = saved || (prefersLight ? "light" : "dark");
  applyTheme(theme);
  $("themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("i420-theme", next);
    applyTheme(next);
  });
  function applyTheme(t) {
    if (t === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    $("themeBtn").textContent = t === "light" ? "Tema escuro" : "Tema claro";
    document.querySelector('meta[name="theme-color"]').setAttribute("content", t === "light" ? "#f4f6f9" : "#0e0f12");
  }
})();

/* ---------- transformação / base ---------- */
function baseScale() { return img ? Math.max(W / img.width, H / img.height) : 1; }
function effScale() { return baseScale() * zoom * (rotation ? 1.06 : 1); }

function clampOffset() {
  if (!img) { offsetX = offsetY = 0; return; }
  const s = effScale(), dw = img.width * s, dh = img.height * s;
  const maxX = Math.abs(dw - W) / 2, maxY = Math.abs(dh - H) / 2;
  offsetX = clamp(offsetX, -maxX, maxX);
  offsetY = clamp(offsetY, -maxY, maxY);
}

function transformMatrix() {
  const m = new DOMMatrix();
  if (rotation) {
    m.translateSelf(W / 2, H / 2);
    m.rotateSelf(rotation * 180 / Math.PI);
    m.translateSelf(-W / 2, -H / 2);
  }
  return m;
}

function invalidateBase() { baseCanvas = null; plan = null; }

function buildBase() {
  if (!img) return null;
  if (baseCanvas) return baseCanvas;
  clampOffset();

  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d", { alpha: false });
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);

  const s = effScale(), dw = img.width * s, dh = img.height * s;
  const dx = (W - dw) / 2 + offsetX, dy = (H - dh) / 2 + offsetY;

  if (dw < W || dh < H) {
    const bs = baseScale() * 1.15;
    g.save();
    try { g.filter = "blur(48px) brightness(0.55)"; } catch (e) {}
    g.drawImage(img, (W - img.width * bs) / 2, (H - img.height * bs) / 2, img.width * bs, img.height * bs);
    g.restore();
  }

  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.setTransform(transformMatrix());
  g.drawImage(img, dx, dy, dw, dh);
  g.setTransform(new DOMMatrix());

  baseCanvas = c;
  computeFaceRects(dx, dy, s);
  return c;
}

function computeFaceRects(dx, dy, s) {
  if (!faceRaw) { face = null; updateEyeInfo(); return; }
  const m = transformMatrix();
  const map = p => m.transformPoint(new DOMPoint(dx + p.x * s, dy + p.y * s));
  const le = map(faceRaw.eyeL), re = map(faceRaw.eyeR);
  const mo = map(faceRaw.mouth);
  const d = Math.hypot(le.x - re.x, le.y - re.y);
  if (!isFinite(d) || d < 8) { face = null; updateEyeInfo(); return; }
  face = {
    eyeL: { x: le.x, y: le.y }, eyeR: { x: re.x, y: re.y },
    mouth: { x: mo.x, y: mo.y }, d
  };
  updateEyeInfo();
}

function updateEyeInfo() {
  if (face) {
    eyeInfo.textContent = "Olhos marcados (distância " + Math.round(face.d) + " px).";
  } else {
    eyeInfo.textContent = faceRaw ? "Olhos fora do quadro: reenquadre." : "Olhos ainda não marcados.";
  }
}

function draw() {
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  if (!img) {
    ctx.fillStyle = "#8a93a3";
    ctx.font = "600 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Envie uma selfie", W / 2, H / 2 - 14);
    ctx.font = "26px system-ui, sans-serif";
    ctx.fillText("720 × 1280 · 9:16", W / 2, H / 2 + 34);
    return;
  }
  const b = buildBase();
  if (b) ctx.drawImage(b, 0, 0);
  if (markRect) {
    ctx.strokeStyle = "#4da3ff"; ctx.lineWidth = 2;
    ctx.strokeRect(markRect.x, markRect.y, markRect.w, markRect.h);
  }
}

function markDirty() {
  invalidateBase();
  resultBlob = null;
  downloadBtn.disabled = true;
  hexEl.textContent = "—"; shaEl.textContent = "—";
  thumbY.style.display = "none";
  if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
  updateSizes();
}

/* ---------- plano de animação ---------- */
function buildPlan(n, fps) {
  const out = new Array(n);
  const p = Array.from({ length: 8 }, () => Math.random() * Math.PI * 2);
  const dur = +blinkMs.value / 1000;
  const gap = +blinkInt.value;
  const dbl = +dblEl.value / 100;

  const events = [];
  let t = 0.3 + Math.random() * gap;
  while (t < n / fps + 1) {
    events.push(t);
    if (Math.random() < dbl) events.push(t + 0.24);
    t += gap * (0.65 + Math.random() * 0.7);
  }
  const mouthEvents = [];
  let tm = 1 + Math.random() * 4;
  while (tm < n / fps + 1) { mouthEvents.push(tm); tm += 4 + Math.random() * 5; }

  const gz = +gazeEl.value / 100, br = +breathEl.value / 100, mo = +mouthEl.value / 100;

  for (let i = 0; i < n; i++) {
    const tt = i / fps;
    let k = 0;
    for (const e of events) {
      if (tt >= e && tt <= e + dur) {
        const u = (tt - e) / dur;
        k = Math.max(k, u < 0.45 ? u / 0.45 : (1 - u) / 0.55);
      }
    }
    let mk = 0;
    for (const e of mouthEvents) {
      const u = tt - e;
      if (u >= 0 && u <= 0.5) mk = Math.max(mk, Math.sin((u / 0.5) * Math.PI));
    }
    out[i] = {
      k: clamp(k, 0, 1),
      mk: mk * mo,
      gx: (Math.sin(tt * 0.9 + p[0]) + 0.5 * Math.sin(tt * 2.3 + p[1])) * 1.6 * gz,
      gy: (Math.cos(tt * 0.8 + p[2]) + 0.5 * Math.sin(tt * 1.9 + p[3])) * 1.1 * gz,
      sx: Math.sin(tt * 0.7 + p[4]) * 2.4 * br,
      sy: Math.cos(tt * 0.53 + p[5]) * 2.0 * br,
      bs: 1 + Math.sin(tt * 0.9 + p[6]) * 0.0035 * br
    };
  }
  return out;
}

/* ---------- render de quadro ---------- */
let grainTiles = [];
function buildGrain() {
  if (grainTiles.length) return;
  const gw = W + 128, gh = H + 128;
  for (let n = 0; n < 3; n++) {
    const c = document.createElement("canvas");
    c.width = gw; c.height = gh;
    const g = c.getContext("2d", { alpha: false });
    const id = g.createImageData(gw, gh), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = 128 + (Math.random() * 255 - 127.5) * 0.85;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    g.putImageData(id, 0, 0);
    grainTiles.push(c);
  }
}

function eyeBox(e) {
  const w = face.d * 0.52, h = face.d * 0.36;
  return { x: clamp(e.x, w / 2, W - w / 2), y: clamp(e.y, h / 2, H - h / 2), w, h };
}

function renderAt(t) {
  const b = baseCanvas || buildBase();
  if (!b) return;

  const n = +framesEl.value;
  if (!plan) plan = buildPlan(n, +fpsEl.value);
  const idx = ((Math.round(t * +fpsEl.value) % plan.length) + plan.length) % plan.length;
  const s = plan[idx];

  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  const w = W * s.bs, h = H * s.bs;
  ctx.drawImage(b, (W - w) / 2 + s.sx, (H - h) / 2 + s.sy, w, h);

  if (face) {
    for (const e of [face.eyeL, face.eyeR]) {
      const bx = eyeBox(e);
      const sx = bx.x - bx.w / 2, sy = bx.y - bx.h / 2;
      const nh = Math.max(1.5, bx.h * (1 - s.k * 0.88));
      const ny = bx.y - nh / 2;
      ctx.drawImage(b, sx, sy, bx.w, bx.h, sx + s.gx, ny + s.gy, bx.w, nh);
      if (s.k > 0.06) {
        ctx.fillStyle = "rgba(18,14,12," + (0.42 * s.k).toFixed(3) + ")";
        ctx.fillRect(sx + s.gx, bx.y + s.gy - 1.5, bx.w, 3);
      }
    }
    if (s.mk > 0.02) {
      const mw = face.d * 0.95, mh = face.d * 0.40;
      const mx = clamp(face.mouth.x, mw / 2, W - mw / 2);
      const my = clamp(face.mouth.y, mh / 2, H - mh / 2);
      const sx = mx - mw / 2, sy = my - mh / 2;
      const nh = mh * (1 - s.mk * 0.30);
   
