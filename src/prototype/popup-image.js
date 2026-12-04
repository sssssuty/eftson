import { downloadBlob } from '../lib/dom.js';

// Render the measured popup at 2× using the current preview width and design tokens.
export async function exportPopupJpg(panel) {
  if (!panel) throw new Error('Build a popup before downloading a JPG.');
  await document.fonts.ready;
  const bounds = panel.getBoundingClientRect();
  const margin = 16;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(bounds.width + margin * 2) * scale;
  canvas.height = Math.ceil(bounds.height + margin * 2) * scale;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx || !bounds.width || !bounds.height) throw new Error('The popup preview is unavailable.');
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(panel).getPropertyValue('--youlify-color-gray-50').trim();
  ctx.fillRect(0, 0, canvas.width / scale, canvas.height / scale);
  ctx.translate(margin - bounds.left, margin - bounds.top);
  const entries = [panel, ...panel.querySelectorAll('*')];
  const iconStyle = entries.find((entry) => entry.matches('.youlify-product-icon'));
  const sprite = iconStyle ? await loadSprite(getComputedStyle(iconStyle).maskImage) : null;
  const range = document.createRange();
  const segmenter = new Intl.Segmenter(document.documentElement.lang, { granularity: 'grapheme' });

  for (const element of entries) {
    const css = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    if (element.matches('.youlify-product-icon')) {
      drawIcon(ctx, sprite, rect, css, scale);
      continue;
    }
    ctx.beginPath();
    const radius = css.borderRadius.endsWith('%') ? Math.min(rect.height, rect.width) * parseFloat(css.borderRadius) / 100 : parseFloat(css.borderRadius) || 0;
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
    ctx.fillStyle = css.backgroundColor;
    ctx.fill();
    const border = parseFloat(css.borderTopWidth);
    if (border && css.borderTopStyle === 'solid') {
      ctx.lineWidth = border;
      ctx.strokeStyle = css.borderTopColor;
      ctx.stroke();
    }

    ctx.font = [css.fontStyle, css.fontWeight, css.fontSize, css.fontFamily].join(' ');
    ctx.fillStyle = css.color;
    ctx.textBaseline = 'middle';
    if (element.matches('input') && element.value) {
      ctx.fillText(element.value, rect.left + parseFloat(css.paddingLeft) + border, rect.top + rect.height / 2);
    }
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
      let line;
      for (const { segment, index } of segmenter.segment(node.textContent)) {
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const glyph = range.getBoundingClientRect();
        if (!glyph.width || !glyph.height) continue;
        if (!line || Math.abs(glyph.top - line.top) > 1) {
          if (line) ctx.fillText(line.text, line.left, line.middle);
          line = { left: glyph.left, top: glyph.top, middle: glyph.top + glyph.height / 2, text: '' };
        }
        line.text += segment;
      }
      if (line) ctx.fillText(line.text, line.left, line.middle);
    }
  }

  const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.94));
  if (!image) throw new Error('The browser could not create the JPG.');
  downloadBlob(image, 'popup-youlify.jpg');
}

async function loadSprite(mask) {
  const source = /^url\(["']?(.*?)["']?\)$/.exec(mask)?.[1];
  if (!source) throw new Error('The popup icon is unavailable for export.');
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

function drawIcon(ctx, sprite, rect, css, scale) {
  const width = parseFloat(css.width);
  const height = parseFloat(css.height);
  const [maskWidth, maskHeight] = css.maskSize.split(' ').map(parseFloat);
  const [offsetX, offsetY] = css.maskPosition.split(' ').map(parseFloat);
  const ratioX = sprite.naturalWidth / maskWidth;
  const ratioY = sprite.naturalHeight / maskHeight;
  const tile = document.createElement('canvas');
  tile.width = width * scale;
  tile.height = height * scale;
  const glyph = tile.getContext('2d');
  glyph.drawImage(sprite, -offsetX * ratioX, -offsetY * ratioY, width * ratioX, height * ratioY, 0, 0, tile.width, tile.height);
  glyph.globalCompositeOperation = 'source-in';
  glyph.fillStyle = css.color;
  glyph.fillRect(0, 0, tile.width, tile.height);
  ctx.drawImage(tile, rect.left + (rect.width - width) / 2, rect.top + (rect.height - height) / 2, width, height);
}
