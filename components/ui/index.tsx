'use client';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'outline';
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium', className)}>
      {children}
    </span>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

export function Card({ children, className, hover, glow }: CardProps) {
  return (
    <div className={cn(
      'rounded-xl border p-4',
      'bg-[var(--card)] border-[var(--border)]',
      hover && 'card-hover cursor-pointer',
      glow && 'neon-border',
      className
    )}>
      {children}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({ children, variant = 'primary', size = 'md', loading, icon, className, ...props }: ButtonProps) {
  const base = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
  const variants = {
    primary: 'bg-[var(--accent)] hover:bg-blue-600 text-white shadow-lg hover:shadow-blue-500/25',
    secondary: 'bg-[var(--surface-2)] hover:bg-[var(--border)] text-[var(--foreground)] border border-[var(--border)]',
    ghost: 'hover:bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--foreground)]',
    danger: 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30',
    success: 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30',
    outline: 'border border-[var(--border)] hover:border-[var(--accent)] text-[var(--foreground)] hover:text-[var(--accent)]',
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} {...props}>
      {loading ? <span className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : icon}
      {children}
    </button>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, className, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[var(--foreground)]">{label}</label>}
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]">{icon}</div>}
        <input
          className={cn(
            'w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm text-[var(--foreground)] placeholder-[var(--muted)] transition-all',
            icon ? 'pl-10' : undefined,
            error ? 'border-red-500' : undefined,
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[var(--foreground)]">{label}</label>}
      <textarea
        className={cn(
          'w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm text-[var(--foreground)] placeholder-[var(--muted)] transition-all resize-none',
          error && 'border-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[var(--foreground)]">{label}</label>}
      <select
        className={cn(
          'w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm text-[var(--foreground)] transition-all appearance-none cursor-pointer',
          className
        )}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} className="bg-[var(--surface)]">{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />;
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn('border-t border-[var(--border)]', className)} />;
}

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['#3d6cff', '#7c5cfc', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];
  const colorIndex = name.charCodeAt(0) % colors.length;
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' };
  return (
    <div
      className={cn('rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0', sizes[size], className)}
      style={{ background: colors[colorIndex] }}
    >
      {initials}
    </div>
  );
}

export function ProgressBar({ value, max = 100, color = '#3d6cff', className }: { value: number; max?: number; color?: string; className?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className={cn('w-full bg-[var(--surface)] rounded-full h-1.5', className)}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function StatCard({ title, value, change, icon, color = '#3d6cff', subtitle }: {
  title: string; value: string | number; change?: number; icon: React.ReactNode; color?: string; subtitle?: string;
}) {
  return (
    <Card className="card-hover">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 rounded-xl" style={{ background: `${color}20` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        {change !== undefined && (
          <span className={cn('text-xs font-medium px-2 py-1 rounded-full', change >= 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10')}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </span>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-2xl font-bold text-[var(--foreground)]">{value}</p>
        <p className="text-sm text-[var(--muted)]">{title}</p>
        {subtitle && <p className="text-xs text-[var(--muted)] opacity-70">{subtitle}</p>}
      </div>
    </Card>
  );
}
