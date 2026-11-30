import { AnalysisOutcome, DiseaseId, FecalVisualMetrics, SeverityLevel } from '../types/poultry';
import { DISEASE_MAP } from '../data/diseases';

export class CorruptImageError extends Error {
  constructor(message = 'Image could not be decoded') {
    super(message);
    this.name = 'CorruptImageError';
  }
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) {
      h = ((gn - bn) / d) % 6;
    } else if (max === gn) {
      h = (bn - rn) / d + 2;
    } else {
      h = (rn - gn) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth < 16 || img.naturalHeight < 16) {
        reject(new CorruptImageError('Image dimensions are too small or empty.'));
        return;
      }
      resolve(img);
    };
    img.onerror = () => reject(new CorruptImageError('Image file is corrupted or unreadable.'));
    img.src = src;
  });
}

export async function fileToDataUrl(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new CorruptImageError('Empty image file.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        resolve(reader.result);
      } else {
        reject(new CorruptImageError('Unsupported or invalid image data.'));
      }
    };
    reader.onerror = () => reject(new CorruptImageError('Could not read file.'));
    reader.readAsDataURL(file);
  });
  // Verify image actually decodes on-device
  await loadImageElement(dataUrl);
  return dataUrl;
}

export async function createCompactThumbnail(src: string, maxDim = 320): Promise<string> {
  const img = await loadImageElement(src);
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.82);
}

/**
 * Pure on-device computer vision feature extraction and classification.
 * Runs 100% locally via HTML5 Canvas without any external network calls.
 */
export async function analyzeFecalImageLocally(src: string): Promise<AnalysisOutcome> {
  const img = await loadImageElement(src);

  const SIZE = 160;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new CorruptImageError('Canvas 2D context unavailable.');
  }

  // Center-crop square to match viewfinder reticle focus
  const minSide = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = Math.floor((img.naturalWidth - minSide) / 2);
  const sy = Math.floor((img.naturalHeight - minSide) / 2);
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, SIZE, SIZE);

  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const totalPixels = SIZE * SIZE;

  let lumaSum = 0;
  let lumaSqSum = 0;
  let weightedTotal = 0;

  let brownW = 0;
  let whiteUrateW = 0;
  let redBloodW = 0;
  let brightGreenW = 0;
  let yellowSulfurW = 0;
  let darkNecroticW = 0;
  let paleBleachedW = 0;
  let specularW = 0;
  let organicW = 0;
  let strandContrastW = 0;
  let frothyBubbleW = 0;

  const lumaGrid = new Float32Array(totalPixels);

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const idx = (y * SIZE + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      lumaGrid[y * SIZE + x] = luma;
      lumaSum += luma;
      lumaSqSum += luma * luma;

      // Center radial weighting (farmers frame the dropping in the middle)
      const dx = (x - SIZE / 2) / (SIZE / 2);
      const dy = (y - SIZE / 2) / (SIZE / 2);
      const distSq = dx * dx + dy * dy;
      const w = distSq < 0.45 ? 1.55 : distSq < 0.85 ? 1.0 : 0.45;
      weightedTotal += w;

      const [h, s, v] = rgbToHsv(r, g, b);

      // Specular wet sheen (high value, low saturation, sharp highlight)
      if (v > 0.90 && s < 0.14) {
        specularW += w;
      }

      // Chalky white / urates (high brightness, low saturation, slightly cream/off-white)
      if (v > 0.72 && s < 0.22 && luma > 180) {
        whiteUrateW += w;
        organicW += w * 0.85;
      }

      // Frank red / crimson / rusty blood (Coccidiosis)
      if (((h >= 342 || h <= 16) && s >= 0.38 && v >= 0.18 && v <= 0.85) || (r > g * 1.48 && r > b * 1.55 && r > 75)) {
        redBloodW += w;
        organicW += w;
      }

      // Bright emerald / bile green (Newcastle)
      if (h >= 78 && h <= 155 && s >= 0.28 && v >= 0.22 && v <= 0.88 && g > r * 1.08 && g > b * 1.08) {
        brightGreenW += w;
        organicW += w;
      }

      // Sulfur yellow / mustard ochre (Salmonellosis / E. coli)
      if (h >= 38 && h < 78 && s >= 0.32 && v >= 0.38 && r > 110 && g > 95 && b < g * 0.78) {
        yellowSulfurW += w;
        organicW += w;
      }

      // Healthy earthy / olive-brown (Normal)
      if (h >= 17 && h < 48 && s >= 0.18 && s <= 0.72 && v >= 0.16 && v <= 0.62) {
        brownW += w;
        organicW += w;
      }

      // Dark greenish-black / hemorrhagic dark (Avian Influenza)
      if (v >= 0.04 && v <= 0.22 && (h >= 60 && h <= 165 || h >= 335 || h <= 20) && s >= 0.14) {
        darkNecroticW += w;
        organicW += w * 0.9;
      }

      // Pale bleached sandy/gray-tan (Nutritional deficiency / mild parasites)
      if (h >= 24 && h <= 52 && s >= 0.10 && s < 0.30 && v >= 0.52 && v <= 0.84) {
        paleBleachedW += w;
        organicW += w * 0.85;
      }
    }
  }

  // Texture / edge gradient pass (for frothy bubbles vs filamentous worm strands vs smooth watery)
  let edgeSum = 0;
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const c = lumaGrid[y * SIZE + x];
      const gx = Math.abs(lumaGrid[y * SIZE + (x + 1)] - lumaGrid[y * SIZE + (x - 1)]);
      const gy = Math.abs(lumaGrid[(y + 1) * SIZE + x] - lumaGrid[(y - 1) * SIZE + x]);
      const grad = gx + gy;
      edgeSum += grad;

      // Thin bright strands on darker ground (worm/parasite proxy)
      const avgNeighbor =
        (lumaGrid[(y - 1) * SIZE + x] +
          lumaGrid[(y + 1) * SIZE + x] +
          lumaGrid[y * SIZE + (x - 1)] +
          lumaGrid[y * SIZE + (x + 1)]) /
        4;
      if (c - avgNeighbor > 18 && c > 140) {
        strandContrastW += 1;
      }
      // Fine high-frequency micro-contrast (foamy / bubbly E. coli proxy)
      if (grad > 28 && grad < 78) {
        frothyBubbleW += 1;
      }
    }
  }

  const meanLuminance = lumaSum / totalPixels;
  const variance = Math.max(0, lumaSqSum / totalPixels - meanLuminance * meanLuminance);
  const lumaStd = Math.sqrt(variance);
  const avgEdge = edgeSum / ((SIZE - 2) * (SIZE - 2));

  const metrics: FecalVisualMetrics = {
    brownRatio: Math.min(1, brownW / weightedTotal),
    whiteUrateRatio: Math.min(1, whiteUrateW / weightedTotal),
    redBloodRatio: Math.min(1, redBloodW / weightedTotal),
    brightGreenRatio: Math.min(1, brightGreenW / weightedTotal),
    yellowSulfurRatio: Math.min(1, yellowSulfurW / weightedTotal),
    darkNecroticRatio: Math.min(1, darkNecroticW / weightedTotal),
    moistureSheen: Math.min(1, specularW / weightedTotal),
    textureContrast: Math.min(1, avgEdge / 65),
    meanLuminance,
    organicCoverage: Math.min(1, organicW / weightedTotal),
  };

  const paleBleachedRatio = Math.min(1, paleBleachedW / weightedTotal);
  const strandRatio = Math.min(1, strandContrastW / (totalPixels * 0.08));
  const frothyRatio = Math.min(1, frothyBubbleW / (totalPixels * 0.25));

  // Quality & Recognition Threshold Gates (§5 Exceptions & Edge Cases)
  if (meanLuminance < 24) {
    return {
      isInconclusive: true,
      inconclusiveReason: 'low_light',
      diseaseId: 'normal',
      confidence: 24,
      severity: 'Normal',
      metrics,
    };
  }
  if (meanLuminance > 242) {
    return {
      isInconclusive: true,
      inconclusiveReason: 'overexposed',
      diseaseId: 'normal',
      confidence: 26,
      severity: 'Normal',
      metrics,
    };
  }
  if (lumaStd < 10 || avgEdge < 4.5) {
    return {
      isInconclusive: true,
      inconclusiveReason: 'blurry_or_flat',
      diseaseId: 'normal',
      confidence: 31,
      severity: 'Normal',
      metrics,
    };
  }
  if (metrics.organicCoverage < 0.22) {
    return {
      isInconclusive: true,
      inconclusiveReason: 'unclear_subject',
      diseaseId: 'normal',
      confidence: 34,
      severity: 'Normal',
      metrics,
    };
  }

  // Calibrated scoring across the 9 baseline categories (§4.2)
  const scores: Record<DiseaseId, number> = {
    normal:
      metrics.brownRatio * 2.1 +
      metrics.whiteUrateRatio * 1.15 -
      metrics.redBloodRatio * 4.5 -
      metrics.brightGreenRatio * 3.8 -
      metrics.yellowSulfurRatio * 2.4 -
      metrics.darkNecroticRatio * 2.2 -
      metrics.moistureSheen * 1.1 +
      (metrics.brownRatio > 0.18 && metrics.whiteUrateRatio > 0.05 ? 0.42 : 0),

    coccidiosis:
      metrics.redBloodRatio * 5.8 +
      metrics.brownRatio * 0.45 +
      metrics.moistureSheen * 0.6 +
      (metrics.redBloodRatio > 0.06 ? 0.55 : 0),

    newcastle:
      metrics.brightGreenRatio * 5.2 +
      metrics.whiteUrateRatio * 0.8 +
      metrics.moistureSheen * 1.1 +
      (metrics.brightGreenRatio > 0.08 ? 0.45 : 0),

    gumboro:
      metrics.whiteUrateRatio * 2.9 +
      metrics.moistureSheen * 1.75 -
      metrics.brownRatio * 1.4 -
      metrics.redBloodRatio * 2.0 +
      (metrics.whiteUrateRatio > 0.36 && metrics.brownRatio < 0.12 ? 0.65 : 0),

    salmonellosis:
      metrics.yellowSulfurRatio * 3.6 +
      metrics.whiteUrateRatio * 0.95 +
      (metrics.yellowSulfurRatio > 0.12 && frothyRatio < 0.45 ? 0.45 : 0),

    ecoli:
      metrics.yellowSulfurRatio * 2.65 +
      frothyRatio * 1.65 +
      metrics.moistureSheen * 1.2 +
      paleBleachedRatio * 0.6,

    avian_influenza:
      metrics.darkNecroticRatio * 4.4 +
      metrics.redBloodRatio * 1.4 +
      metrics.brightGreenRatio * 1.1 +
      metrics.moistureSheen * 1.1 +
      (metrics.darkNecroticRatio > 0.18 ? 0.45 : 0),

    parasites:
      paleBleachedRatio * 1.65 +
      strandRatio * 2.4 +
      metrics.brownRatio * 0.55 -
      metrics.redBloodRatio * 1.5,

    nutritional:
      paleBleachedRatio * 2.25 +
      metrics.textureContrast * 0.75 -
      metrics.redBloodRatio * 2.5 -
      metrics.brightGreenRatio * 2.2 -
      metrics.darkNecroticRatio * 1.8,
  };

  // Rank candidates
  const ranked = (Object.entries(scores) as [DiseaseId, number][]).sort((a, b) => b[1] - a[1]);
  const [topId, topScore] = ranked[0];
  const [, secondScore] = ranked[1];

  const margin = Math.max(0, topScore - secondScore);
  // Map score + margin to calibrated confidence percentage
  const rawConfidence = Math.round(
    Math.min(94, Math.max(38, 48 + topScore * 16 + margin * 24))
  );

  // Confidence threshold check
  if (rawConfidence < 50 || topScore < 0.28) {
    return {
      isInconclusive: true,
      inconclusiveReason: 'low_confidence',
      diseaseId: topId,
      confidence: rawConfidence,
      severity: DISEASE_MAP[topId].severity,
      metrics,
    };
  }

  const severity: SeverityLevel = DISEASE_MAP[topId].severity;
  return {
    isInconclusive: false,
    diseaseId: topId,
    confidence: rawConfidence,
    severity,
    metrics,
  };
}

/**
 * Generates an offline procedural fecal reference image locally on canvas
 * so users can test the on-device vision analyzer without needing live poultry nearby.
 */
export function generateOfflineSpecimenImage(diseaseId: DiseaseId): string {
  const SIZE = 480;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Warm coop litter / paper substrate background
  ctx.fillStyle = '#D9D2C5';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Subtle organic litter grain
  let seed = diseaseId.split('').reduce((a, c) => a + c.charCodeAt(0), 17);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(145,128,104,0.22)' : 'rgba(240,236,228,0.28)';
    ctx.fillRect(rand() * SIZE, rand() * SIZE, 4 + rand() * 14, 2 + rand() * 5);
  }

  const drawBlob = (cx: number, cy: number, rx: number, ry: number, color: string, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.25) {
      const jitter = 0.85 + rand() * 0.3;
      const px = cx + Math.cos(a) * rx * jitter;
      const py = cy + Math.sin(a) * ry * jitter;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  if (diseaseId === 'normal') {
    drawBlob(235, 250, 92, 68, '#5C442E');
    drawBlob(248, 240, 74, 52, '#6E5338');
    drawBlob(255, 205, 42, 30, '#F5F6F0');
    drawBlob(268, 212, 24, 18, '#FFFFFF');
  } else if (diseaseId === 'coccidiosis') {
    drawBlob(240, 248, 108, 82, '#6A3B28');
    drawBlob(225, 242, 65, 45, '#9E221D');
    drawBlob(270, 265, 50, 32, '#B52A22');
    for (let i = 0; i < 18; i++) {
      drawBlob(180 + rand() * 120, 190 + rand() * 120, 10 + rand() * 16, 6 + rand() * 12, '#C8281E', 0.9);
    }
    drawBlob(260, 198, 26, 18, '#F0EFEA', 0.85);
  } else if (diseaseId === 'newcastle') {
    drawBlob(240, 245, 130, 102, '#4A963D', 0.55);
    drawBlob(235, 245, 104, 78, '#2D7D36');
    drawBlob(250, 240, 62, 48, '#5BB344');
    drawBlob(228, 218, 36, 26, '#F4F6F0', 0.92);
    // Wet sheen highlights
    drawBlob(270, 255, 16, 10, '#FFFFFF', 0.72);
    drawBlob(205, 270, 12, 8, '#FFFFFF', 0.65);
  } else if (diseaseId === 'gumboro') {
    drawBlob(240, 245, 132, 104, '#E8ECE3', 0.85);
    drawBlob(238, 244, 105, 82, '#F7F8F4');
    drawBlob(252, 252, 68, 52, '#FFFFFF');
    drawBlob(220, 222, 28, 18, '#DDE2D6', 0.6);
    drawBlob(275, 232, 18, 12, '#FFFFFF', 0.9);
  } else if (diseaseId === 'salmonellosis') {
    drawBlob(240, 246, 125, 92, '#D2A62E', 0.82);
    drawBlob(235, 245, 88, 65, '#C4901E');
    drawBlob(268, 225, 42, 30, '#F1EFE4', 0.9);
    drawBlob(210, 268, 35, 24, '#E0B93A');
  } else if (diseaseId === 'ecoli') {
    drawBlob(240, 245, 122, 92, '#BAA54E', 0.88);
    drawBlob(242, 248, 92, 68, '#A19344');
    // Frothy bubbles
    for (let i = 0; i < 45; i++) {
      ctx.strokeStyle = 'rgba(255,252,235,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(170 + rand() * 140, 180 + rand() * 130, 3 + rand() * 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (diseaseId === 'avian_influenza') {
    drawBlob(240, 248, 126, 98, '#293327', 0.9);
    drawBlob(236, 245, 96, 74, '#1F291E');
    drawBlob(266, 260, 46, 32, '#591D1B', 0.85);
    drawBlob(210, 235, 28, 18, '#3B5733', 0.8);
    drawBlob(246, 224, 18, 10, '#FFFFFF', 0.72);
  } else if (diseaseId === 'parasites') {
    drawBlob(240, 245, 105, 80, '#9E8256');
    drawBlob(246, 248, 76, 54, '#B59B6F');
    // Pale worm strands
    ctx.strokeStyle = '#F7F3E6';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let w = 0; w < 5; w++) {
      ctx.beginPath();
      const sx = 195 + rand() * 70;
      const sy = 205 + rand() * 75;
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(sx + 20, sy - 24, sx + 45, sy + 28, sx + 68, sy - 6);
      ctx.stroke();
    }
  } else {
    // Nutritional deficiency
    drawBlob(240, 245, 114, 84, '#BBAE90', 0.85);
    drawBlob(242, 246, 86, 62, '#CFC1A5');
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#8C6D46' : '#E7DEC8';
      ctx.fillRect(175 + rand() * 130, 190 + rand() * 110, 5, 5);
    }
  }

  return canvas.toDataURL('image/jpeg', 0.9);
}
