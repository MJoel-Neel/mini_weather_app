import { AlertTriangle, CloudRain, Info } from 'lucide-react';
import { useMemo } from 'react';
import { computeAlerts, type WeatherAlert } from '@/lib/alerts';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';

const TONE = {
  info: 'bg-accent text-accent-foreground',
  warning: 'bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100',
  danger: 'bg-destructive/15 text-foreground',
} as const;

export function AlertsCard() {
  const { t } = useI18n();
  const { temp, speed } = useFormat();
  const { forecast, nowLocal } = useWeather();
  const alerts = useMemo(() => computeAlerts(forecast, nowLocal), [forecast, nowLocal]);
  if (alerts.length === 0) return null;

  const text = (a: WeatherAlert): string => {
    switch (a.id) {
      case 'rainSoon':
        return a.params.minutes <= 2 ? t('alert.rainSoonNow') : t('alert.rainSoon', { minutes: Math.round(a.params.minutes) });
      case 'strongWind': return t('alert.strongWind', { speed: speed(a.params.kmh) });
      case 'heat': return t('alert.heat', { temp: temp(a.params.celsius) });
      case 'frost': return t('alert.frost', { temp: temp(a.params.celsius) });
      case 'uvHigh': return t('alert.uvHigh', { uv: Math.round(a.params.uv) });
      case 'thunderstorm': return t('alert.thunderstorm');
    }
  };

  return (
    <section aria-label={t('alerts.title')} className="mt-4 space-y-2">
      <ul className="space-y-2">
        {alerts.map((a) => {
          const Icon = a.id === 'rainSoon' ? CloudRain : a.severity === 'info' ? Info : AlertTriangle;
          return (
            <li key={a.id} role={a.severity === 'info' ? 'status' : 'alert'} className={`flex items-start gap-3 rounded-lg px-4 py-3 shadow-sm ${TONE[a.severity]}`}>
              <Icon size={20} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span className="font-medium">{text(a)}</span>
            </li>
          );
        })}
      </ul>
      <p className="px-1 text-xs text-muted-foreground">{t('alerts.disclaimer')}</p>
    </section>
  );
}
