import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: object) => void;
          renderButton: (el: HTMLElement, cfg: object) => void;
        };
      };
    };
  }
}

export default function Login() {
  const { login, register, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (!clientId || !googleBtnRef.current) return;

    function init() {
      window.google!.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }: { credential: string }) => {
          setError(null);
          setBusy(true);
          try {
            await loginWithGoogle(credential);
          } catch (err: any) {
            setError(err.message);
            setBusy(false);
          }
        },
      });
      window.google!.accounts.id.renderButton(googleBtnRef.current!, {
        theme: 'outline',
        size: 'large',
        width: '100%',
        text: 'continue_with',
        locale: 'th',
      });
    }

    if (window.google) {
      init();
    } else {
      const script = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      script?.addEventListener('load', init);
    }
  }, [clientId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === 'login') await login(email, password);
      else await register(name, email, password);
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="screen screen-pad" style={{ paddingBottom: 16, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div className="amount-hero num" style={{ marginBottom: 4 }}>฿</div>
        <h1 className="h1">เงินของฉัน</h1>
        <p className="muted">บันทึกรายรับรายจ่าย ผ่อนจ่าย และค่าใช้จ่ายประจำ</p>
      </div>

      {clientId && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center' }} />
        </div>
      )}

      <form onSubmit={submit} className="card">
        <div className="seg" style={{ marginBottom: 18 }}>
          <button type="button" className={mode === 'login' ? 'on-income' : ''} onClick={() => setMode('login')}>
            เข้าสู่ระบบ
          </button>
          <button type="button" className={mode === 'register' ? 'on-income' : ''} onClick={() => setMode('register')}>
            สมัครสมาชิก
          </button>
        </div>

        {mode === 'register' && (
          <div className="field">
            <label>ชื่อ</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
        )}
        <div className="field">
          <label>อีเมล</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>รหัสผ่าน</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </div>

        <button className="btn" disabled={busy}>
          {busy ? 'กำลังดำเนินการ…' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
        </button>
        {error && <p className="err" style={{ textAlign: 'center' }}>{error}</p>}
      </form>
    </div>
  );
}
