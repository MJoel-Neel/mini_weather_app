import { getWeatherIconPath } from '@/lib/weatherAssets';
import { useI18n } from '@/hooks/useI18n';

interface WeatherIconProps {
  code: number;
  isDay?: boolean | number;
  className?: string;
  /** Place l'icône sur une pastille sombre : les icônes sont claires et se perdraient sur une carte blanche. */
  tile?: boolean;
}

export function WeatherIcon({ code, isDay = true, className = 'size-12', tile = false }: WeatherIconProps) {
  const { wmo } = useI18n();
  const img = <img src={getWeatherIconPath(code, isDay)} alt={wmo(code)} width={96} height={96} loading="lazy" decoding="async" className={className} />;
  if (!tile) return img;
  return <span className="inline-grid shrink-0 place-items-center rounded-xl bg-slate-800 p-1 dark:bg-slate-950/50">{img}</span>;
}
