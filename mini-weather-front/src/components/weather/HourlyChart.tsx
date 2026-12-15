import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Droplets, Wind } from 'lucide-react';
import { SectionCard } from './SectionCard';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { scaleSeries, toPath } from '@/lib/chart';
import { convertTemp } from '@/lib/units';
import { nextHoursIndices, parseLocal } from '@/lib/time';
import { useAppStore } from '@/store/useAppStore';

const W = 720;
const H = 230;
const PAD = { top: 26, right: 16, bottom: 32, left: 16 };

/**
 * Courbe de température + barres de probabilité de pluie (SVG, sans librairie).
 * Interactif : survol, toucher (glisser le doigt) ou flèches du clavier ; le détail de
 * l'heure choisie s'affiche au-dessus. Au repos, c'est l'heure actuelle.
 */
export function HourlyChart() {
  const { t } = useI18n();
  const { temp, speed, clock } = useFormat();
  const tempUnit = useAppStore((s) => s.tempUnit);
  const { forecast, nowLocal } = useWeather();
  const svgRef = useRef<SVGSVGElement>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const data = useMemo(() => {
    const idx = nextHoursIndices(forecast.hourly.time, nowLocal, 24);
    const temps = idx.map((i) => convertTemp(forecast.hourly.temperature_2m[i], tempUnit));
    return { idx, temps, ...scaleSeries(temps, W, H, PAD) };
  }, [forecast, nowLocal, tempUnit]);

  if (data.points.length < 2) return null;
  const { hourly } = forecast;
  const count = data.points.length;
  const active = selected ?? 0;
  const src = data.idx[active];
  const innerW = W - PAD.left - PAD.right;
  const barW = innerW / count;
  const baseY = H - PAD.bottom;
  const point = data.points[active];
  const maxIdx = data.temps.indexOf(Math.max(...data.temps));
  const minIdx = data.temps.indexOf(Math.min(...data.temps));

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    data.points.forEach((p, i) => {
      if (Math.abs(p.x - x) < Math.abs(data.points[best].x - x)) best = i;
    });
    setSelected(best);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (step) {
      e.preventDefault();
      setSelected(Math.min(count - 1, Math.max(0, active + step)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelected(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSelected(count - 1);
    } else if (e.key === 'Escape') {
      setSelected(null);
    }
  };

  const readout = `${active === 0 ? t('hourly.now') : clock(hourly.time[src])}, ${temp(hourly.temperature_2m[src])}, ${t('daily.rain', { value: `${Math.round(hourly.precipitation_probability[src] ?? 0)} %` })}`;

  return (
    <SectionCard title={t('chart.title')}>
      <div className="mb-3 flex min-h-12 items-center gap-3" aria-live="polite" aria-atomic="true">
        <WeatherIcon code={hourly.weathercode[src]} isDay={hourly.is_day[src]} className="size-10" tile />
        <div className="min-w-0">
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">{temp(hourly.temperature_2m[src])}</span>
            <span className="text-sm text-muted-foreground">{active === 0 ? t('hourly.now') : clock(hourly.time[src])}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Droplets size={12} aria-hidden="true" />{Math.round(hourly.precipitation_probability[src] ?? 0)} %</span>
            <span className="flex items-center gap-1"><Wind size={12} aria-hidden="true" />{speed(hourly.wind_speed_10m[src])}</span>
            <span className="sr-only">{readout}</span>
          </p>
        </div>
      </div>

      <div
        tabIndex={0}
        role="group"
        aria-label={`${t('chart.alt')}. ${t('chart.hint')}`}
        onKeyDown={onKey}
        className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-hidden="true"
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') setSelected(null); }}
          className="h-auto w-full cursor-crosshair touch-pan-y select-none"
        >
          {data.idx.map((src2, i) => {
            const h = ((hourly.precipitation_probability[src2] ?? 0) / 100) * 64;
            return <rect key={i} x={PAD.left + i * barW + 2} y={baseY - h} width={Math.max(barW - 4, 1)} height={h} rx={3} className={i === active ? 'fill-chart-1/40' : 'fill-chart-1/15'} />;
          })}
          <path d={toPath(data.points)} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-chart-1" />
          {[maxIdx, minIdx].filter((v, i, a) => a.indexOf(v) === i && v !== active).map((i) => (
            <g key={i}>
              <circle cx={data.points[i].x} cy={data.points[i].y} r={3.5} className="fill-chart-1" />
              <text x={data.points[i].x} y={data.points[i].y - 9} textAnchor="middle" fontSize={12} className="fill-muted-foreground font-medium">{temp(hourly.temperature_2m[data.idx[i]])}</text>
            </g>
          ))}
          <line x1={point.x} x2={point.x} y1={PAD.top - 8} y2={baseY} strokeWidth={1} strokeDasharray="3 3" className="stroke-muted-foreground/60" />
          <circle cx={point.x} cy={point.y} r={6} strokeWidth={3} className="fill-card stroke-chart-1" />
          {data.idx.map((src2, i) => (i % 3 === 0 ? (
            <text key={i} x={data.points[i].x} y={H - 10} textAnchor="middle" fontSize={11} className="fill-muted-foreground">{parseLocal(hourly.time[src2]).hh}h</text>
          ) : null))}
        </svg>
      </div>
      <p className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4 rounded bg-chart-1" />{t('chart.temp')}</span>
        <span className="flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-sm bg-chart-1/30" />{t('chart.precip')}</span>
      </p>
    </SectionCard>
  );
}
