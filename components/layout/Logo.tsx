import Image from 'next/image';

interface LogoProps {
  size?: number;
  className?: string;
}

// ── Shared logo image ──────────────────────────────────────────
function LogoImage({ size }: { size: number }) {
  return (
    <Image
      src="/images/logo.png"
      alt="TicketFlow"
      width={size}
      height={size}
      style={{ objectFit: 'contain', width: '100%', height: '100%' }}
      priority
    />
  );
}

// ── Landing page nav + footer ──────────────────────────────────
// Solid indigo bubble (same style as login but visible on white bg)
export function TicketFlowWordmark({ className = '', size = 36 }: { className?: string; size?: number }) {
  const bubbleSize = Math.round(size * 1.0);
  return (
    <div className={`flex items-center gap-2.5 ${className}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {/* Indigo bubble — clearly visible on white nav */}
      <div style={{
        width: bubbleSize,
        height: bubbleSize,
        borderRadius: Math.round(bubbleSize * 0.24),
        background: '#e0e7ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        padding: Math.round(bubbleSize * 0.1),
        boxShadow: '0 1px 4px rgba(79,70,229,0.12)',
      }}>
        <LogoImage size={bubbleSize} />
      </div>
      <span style={{
        fontWeight: 800,
        fontSize: size * 0.5,
        color: '#0f172a',
        letterSpacing: '-0.025em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}>
        Ticket<span style={{ color: '#2563eb' }}>Flow</span>
      </span>
    </div>
  );
}

// ── Login page left panel ──────────────────────────────────────
// Frosted bubble on dark purple — WHITE "Ticket" + light-blue "Flow"
export function TicketFlowLoginWordmark() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 44,
        height: 44,
        borderRadius: 11,
        background: 'rgba(255,255,255,0.15)',
        border: '1.5px solid rgba(255,255,255,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        padding: 5,
      }}>
        <LogoImage size={44} />
      </div>
      <span style={{
        fontWeight: 900,
        fontSize: 22,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        color: 'white',
      }}>
        Ticket<span style={{ color: '#60a5fa' }}>Flow</span>
      </span>
    </div>
  );
}

// ── Fallback generic export (used internally) ──────────────────
export function TicketFlowLogo({ size = 36, className = '' }: LogoProps) {
  return (
    <div className={className} style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <LogoImage size={size} />
    </div>
  );
}