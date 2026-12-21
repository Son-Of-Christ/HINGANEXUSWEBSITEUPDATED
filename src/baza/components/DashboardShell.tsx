import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Sprout, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { Avatar, LanguageSelect } from '@/baza/components/bits';
import { useBazaSettings } from '@/baza/useBazaSettings';
import type { BazaAccount } from '@/baza/types';

export interface ShellTab<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export function BazaBrand({ light = false }: { light?: boolean }) {
  const settings = useBazaSettings();
  const { t } = useBazaT();
  return (
    <span className="flex items-center gap-2.5">
      {settings?.logo_url ? (
        <img src={settings.logo_url} alt="BazaAgronome logo" className="h-9 w-9 rounded-full bg-white object-cover" />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-300 to-primary-600 text-white">
          <Sprout className="h-5 w-5" />
        </span>
      )}
      <span className="leading-tight">
        <span className={cn('block font-display text-sm font-bold', light ? 'text-white' : 'text-dark-900')}>
          {t('brand')}
        </span>
        <span className={cn('block text-[11px]', light ? 'text-primary-200' : 'text-gray-500')}>{t('tagline')}</span>
      </span>
    </span>
  );
}

export function DashboardShell<T extends string>({
  account,
  tabs,
  tab,
  onTab,
  onLogout,
  children,
}: {
  account: BazaAccount;
  tabs: ShellTab<T>[];
  tab: T;
  onTab: (t: T) => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const { t } = useBazaT();
  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/baza-agronome" aria-label={t('brand')}>
            <BazaBrand />
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {tabs.map((item) => (
              <TabButton key={item.id} item={item} active={tab === item.id} onClick={() => onTab(item.id)} />
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <LanguageSelect />
            <span className="hidden items-center gap-2 sm:flex" title={t('loggedInAs', { name: account.full_name })}>
              <Avatar name={account.full_name} src={account.avatar_url} size={34} />
              <span className="max-w-[140px] truncate text-sm font-medium text-dark-900">{account.full_name}</span>
            </span>
            <button
              onClick={onLogout}
              className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t('logout')}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:pb-10">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid border-t border-gray-100 bg-white md:hidden" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onTab(item.id)}
              className={cn(
                'relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium',
                tab === item.id ? 'text-primary-600' : 'text-gray-500'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
              {item.badge ? (
                <span className="absolute right-1/2 top-1 translate-x-5 rounded-full bg-primary-400 px-1.5 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function TabButton<T extends string>({ item, active, onClick }: { item: ShellTab<T>; active: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
        active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-dark-900'
      )}
    >
      <Icon className="h-4 w-4" />
      {item.label}
      {item.badge ? (
        <span className="rounded-full bg-primary-400 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">{item.badge}</span>
      ) : null}
    </button>
  );
}
