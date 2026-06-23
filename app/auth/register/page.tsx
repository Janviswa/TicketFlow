'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Building, Eye, EyeOff, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { TicketFlowWordmark } from '@/components/layout/Logo';
import { departmentOptions } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', department: 'Engineering' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const inputStyle = (err?: string) => ({
    width: '100%', background: '#f8fafc',
    border: `1.5px solid ${err ? '#fca5a5' : '#e2e8f0'}`,
    borderRadius: 10, padding: '11px 14px', fontSize: 14, color: '#0f172a', outline: 'none',
  });

  const pwStrength = () => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6)  return { label: 'Too short', color: '#dc2626', width: 20 };
    if (p.length < 8)  return { label: 'Weak',      color: '#d97706', width: 40 };
    if (p.length < 12) return { label: 'Fair',       color: '#d97706', width: 65 };
    return               { label: 'Strong',     color: '#059669', width: 100 };
  };
  const strength = pwStrength();

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.includes('@')) errs.email = 'Valid email required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => { if (validateStep1()) setStep(2); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setLoading(true);
    setTimeout(() => { router.push('/dashboard'); }, 1400);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <TicketFlowWordmark />
        </div>

        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 20, padding: 32, boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 4px', letterSpacing: '-0.01em' }}>Create your account</h1>
            <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>Join your team on TicketFlow</p>
          </div>

          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            {[1, 2].map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, transition: 'all .2s', background: step >= s ? '#2563eb' : '#f1f5f9', color: step >= s ? 'white' : '#94a3b8' }}>
                  {step > s ? <CheckCircle2 size={14} /> : s}
                </div>
                <span style={{ fontSize: 12, fontWeight: 500, color: step >= s ? '#0f172a' : '#94a3b8' }}>
                  {s === 1 ? 'Personal Info' : 'Set Password'}
                </span>
                {s < 2 && <div style={{ width: 32, height: 2, background: step > s ? '#2563eb' : '#e2e8f0', borderRadius: 1 }} />}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Name */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="Jane Smith" style={{ ...inputStyle(errors.name), paddingLeft: 36 }}
                    onFocus={e => e.target.style.borderColor = '#4f46e5'} onBlur={e => e.target.style.borderColor = errors.name ? '#fca5a5' : '#e2e8f0'} />
                </div>
                {errors.name && <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0' }}>{errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Work Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="you@company.com" style={{ ...inputStyle(errors.email), paddingLeft: 36 }}
                    onFocus={e => e.target.style.borderColor = '#4f46e5'} onBlur={e => e.target.style.borderColor = errors.email ? '#fca5a5' : '#e2e8f0'} />
                </div>
                {errors.email && <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0' }}>{errors.email}</p>}
              </div>

              {/* Department */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Department</label>
                <div style={{ position: 'relative' }}>
                  <Building size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <select value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
                    style={{ ...inputStyle(), paddingLeft: 36, appearance: 'none', cursor: 'pointer' }}>
                    {departmentOptions.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <button onClick={handleNext}
                style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all .2s', marginTop: 4 }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#1d4ed8'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#2563eb'}>
                Continue <ArrowRight size={15} />
              </button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Password */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="Min. 8 characters" style={{ ...inputStyle(errors.password), paddingLeft: 36, paddingRight: 40 }}
                    onFocus={e => e.target.style.borderColor = '#4f46e5'} onBlur={e => e.target.style.borderColor = errors.password ? '#fca5a5' : '#e2e8f0'} />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}>
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {strength && (
                  <div style={{ marginTop: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>Strength</span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: strength.color }}>{strength.label}</span>
                    </div>
                    <div style={{ height: 4, background: '#f1f5f9', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${strength.width}%`, background: strength.color, borderRadius: 2, transition: 'all .3s' }} />
                    </div>
                  </div>
                )}
                {errors.password && <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0' }}>{errors.password}</p>}
              </div>

              {/* Confirm */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input type="password" value={form.confirm} onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))}
                    placeholder="Repeat password" style={{ ...inputStyle(errors.confirm), paddingLeft: 36 }}
                    onFocus={e => e.target.style.borderColor = '#4f46e5'} onBlur={e => e.target.style.borderColor = errors.confirm ? '#fca5a5' : '#e2e8f0'} />
                </div>
                {errors.confirm && <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0' }}>{errors.confirm}</p>}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" onClick={() => { setStep(1); setErrors({}); }}
                  style={{ flex: 1, background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                  Back
                </button>
                <button type="submit" disabled={loading}
                  style={{ flex: 1, background: '#2563eb', color: 'white', border: 'none', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.75 : 1 }}>
                  {loading ? <><Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} /> Creating…</> : <>Create Account <ArrowRight size={14} /></>}
                </button>
              </div>
            </form>
          )}
        </div>

        <p style={{ textAlign: 'center', fontSize: 14, color: '#64748b', marginTop: 20 }}>
          Already have an account?{' '}
          <a href="/auth/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Sign in</a>
        </p>
      </div>
    </div>
  );
}
