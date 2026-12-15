import { useMemo } from 'react';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { scaleSeries, toPath } from '@/lib/chart';
import { convertTemp } from '@/lib/units';
import { nextHoursIndices, parseLocal } from '@/lib/time';
import { useAppStore } from '@/store/useAppStore';

const W = 720;
const H = 220;
const PAD = { top: 22, right: 14, bottom: 30, left: 14 };

/** Courbe de température + barres de probabilité de pluie, en SVG (aucune librairie). */
export function HourlyChart() {
  const { t } = useI18n();
  const { temp } = useFormat();
  const tempUnit = useAppStore((s) => s.tempUnit);
  const { forecast, nowLocal } = useWeather();

  const data = useMemo(() => {
    const idx = nextHoursIndices(forecast.hourly.time, nowLocal, 24);
    const temps = idx.map((i) => convertTemp(forecast.hourly.temperature_2m[i], tempUnit));
    const rain = idx.map((i) => forecast.hourly.precipitation_probability[i] ?? 0);
    const hours = idx.map((i) => parseLocal(forecast.hourly.time[i]).hh);
    return { temps, rain, hours, raw: idx.map((i) => forecast.hourly.temperature_2m[i]), ...scaleSeries(temps, W, H, PAD) };
  }, [forecast, nowLocal, tempUnit]);

  if (data.points.length < 2) return null;
  const innerW = W - PAD.left - PAD.right;
  const barW = innerW / data.points.length;
  const baseY = H - PAD.bottom;
  const maxIdx = data.temps.indexOf(Math.max(...data.temps));
  const minIdx = data.temps.indexOf(Math.min(...data.temps));

  return (
    <section className="rounded-lg bg-card p-4 shadow">
      <h2 className="mb-1 font-semibold">{t('chart.title')}</h2>
      <div className="mb-2 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4 bg-chart-1" />{t('chart.temp')}</span>
        <span className="flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-sm bg-chart-2/50" />{t('chart.precip')}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('chart.alt')} className="h-auto w-full">
        {data.rain.map((p, i) => {
          const h = (p / 100) * 60;
          return <rect key={i} x={PAD.left + i * barW + 2} y={baseY - h} width={Math.max(barW - 4, 1)} height={h} rx={2} className="fill-chart-2/45" />;
        })}
        <path d={toPath(data.points)} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-chart-1" />
        {[maxIdx, minIdx].filter((v, i, a) => a.indexOf(v) === i).map((i) => (
          <g key={i}>
            <circle cx={data.points[i].x} cy={data.points[i].y} r={4} className="fill-chart-1" />
            <text x={data.points[i].x} y={data.points[i].y + (i === maxIdx ? -9 : 16)} textAnchor="middle" fontSize={13} className="fill-foreground font-semibold">{temp(data.raw[i])}</text>
          </g>
        ))}
        {data.hours.map((h, i) => (i % 3 === 0 ? (
          <text key={i} x={data.points[i].x} y={H - 8} textAnchor="middle" fontSize={11} className="fill-muted-foreground">{h}h</text>
        ) : null))}
      </svg>
    </section>
  );
}
