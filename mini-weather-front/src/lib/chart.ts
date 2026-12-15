export interface ChartPoint {
  x: number;
  y: number;
}

/**
 * Convertit des valeurs en points SVG. L'axe Y est inversé (0 en haut) et l'échelle
 * s'adapte aux extrema, avec une marge pour que la courbe ne touche pas les bords.
 */
export function scaleSeries(
  values: number[],
  width: number,
  height: number,
  padding = { top: 16, right: 12, bottom: 28, left: 12 },
): { points: ChartPoint[]; min: number; max: number } {
  if (values.length === 0) return { points: [], min: 0, max: 0 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;
  const points = values.map((v, i) => ({
    x: padding.left + (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW),
    y: padding.top + (1 - (v - min) / span) * innerH,
  }));
  return { points, min, max };
}

export function toPath(points: ChartPoint[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}
