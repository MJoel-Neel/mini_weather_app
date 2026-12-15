import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import { useI18n } from '@/hooks/useI18n';
import { useAppStore, type Theme } from '@/store/useAppStore';
import { useUiStore } from '@/store/useUiStore';
import type { Lang } from '@/lib/i18n';

function Segmented<T extends string | boolean>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-muted p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            o.value === value ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground/80 hover:text-primary'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2">
      <span className="font-medium">{label}</span>
      {children}
    </div>
  );
}

export function SettingsDialog() {
  const open = useUiStore((s) => s.settingsOpen);
  const setOpen = useUiStore((s) => s.setSettingsOpen);
  const { t } = useI18n();
  const s = useAppStore();

  return (
    <Modal open={open} onClose={() => setOpen(false)} title={t('settings.title')} closeLabel={t('search.close')}>
      <Row label={t('settings.language')}>
        <Segmented<Lang>
          label={t('settings.language')}
          value={s.lang}
          onChange={s.setLang}
          options={[{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }]}
        />
      </Row>
      <Row label={t('settings.theme')}>
        <Segmented<Theme>
          label={t('settings.theme')}
          value={s.theme}
          onChange={s.setTheme}
          options={[
            { value: 'system', label: t('settings.theme.system') },
            { value: 'light', label: t('settings.theme.light') },
            { value: 'dark', label: t('settings.theme.dark') },
          ]}
        />
      </Row>
      <Row label={t('settings.temp')}>
        <Segmented
          label={t('settings.temp')}
          value={s.tempUnit}
          onChange={s.setTempUnit}
          options={[{ value: 'c', label: '°C' }, { value: 'f', label: '°F' }]}
        />
      </Row>
      <Row label={t('settings.speed')}>
        <Segmented
          label={t('settings.speed')}
          value={s.speedUnit}
          onChange={s.setSpeedUnit}
          options={[{ value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }]}
        />
      </Row>
      <Row label={t('settings.clock')}>
        <Segmented<boolean>
          label={t('settings.clock')}
          value={s.hour12}
          onChange={s.setHour12}
          options={[{ value: false, label: t('settings.clock24') }, { value: true, label: t('settings.clock12') }]}
        />
      </Row>
    </Modal>
  );
}
