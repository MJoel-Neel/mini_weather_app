import { getWeatherIconPath } from '@/lib/weatherAssets';
import { useI18n } from '@/hooks/useI18n';

export function WeatherIcon({ code, isDay = true, className = 'size-12' }: { code: number; isDay?: boolean | number; className?: string }) {
  const { wmo } = useI18n();
  return <img src={getWeatherIconPath(code, isDay)} alt={wmo(code)} width={96} height={96} loading="lazy" decoding="async" className={className} />;
}
