# Conversor I420 — 720×1280

PWA estática que converte uma selfie para um arquivo bruto `.yuv` no formato
**I420** (`yuv420p` planar, 8 bits, sem compressão), resolução **720×1280**
(9:16), tamanho exato de **1.382.400 bytes**:

| Plano | Bytes   | Intervalo          |
|-------|---------|--------------------|
| Y     | 921.600 | `0..921599`        |
| U     | 230.400 | `921600..1151999`  |
| V     | 230.400 | `1152000..1382399` |

Tudo roda no navegador (a imagem nunca é enviada para servidor) e funciona
offline depois da primeira visita, graças ao Service Worker.

## Uso

1. Abra a página (GitHub Pages ou qualquer servidor estático).
2. Envie a selfie: clique, arraste e solte, ou cole com `Ctrl+V`.
3. Enquadre no 9:16: arraste para reposicionar, zoom pelo slider (1x–3x)
   ou pela roda do mouse sobre o quadro.
4. Escolha a faixa de cor: **BT.601 limitada (16–235)** (padrão) ou
   **faixa completa (0–255)**.
5. Clique em **Gerar .yuv I420** e baixe `selfie_720x1280_i420.yuv`.
   A página mostra tamanho, primeiros 16 bytes em hex, SHA-256 e a
   miniatura do plano Y.

## Validação com ffplay

```bash
# tamanho exato
stat -c %s selfie_720x1280_i420.yuv   # 1382400

# reproduzir (BT.601 limitada, padrão)
ffplay -f rawvideo -pixel_format yuv420p -video_size 720x1280 selfie_720x1280_i420.yuv

# se gerou em faixa completa, informe o range:
ffplay -f rawvideo -pixel_format yuv420p -video_size 720x1280 \
  -vf scale=in_range=full:out_range=limited selfie_720x1280_i420.yuv

# ou converter para PNG para conferir:
ffmpeg -f rawvideo -pixel_format yuv420p -video_size 720x1280 \
  -i selfie_720x1280_i420.yuv -frames:v 1 selfie.png
```

## Publicação (GitHub Pages)

1. Envie os arquivos para a **raiz** da branch `main`:
   `index.html`, `manifest.json`, `sw.js`, `icon.svg`, `.nojekyll`, `README.md`.
2. No repositório: **Settings → Pages → Build and deployment →
   Deploy from a branch → Branch: `main` → `/ (root)` → Save**.
3. Aguarde a publicação e acesse a URL do Pages do repositório.

> Nomes de arquivo em minúsculas: o GitHub Pages é case-sensitive.
> O `.nojekyll` (vazio) evita o processamento Jekyll.
