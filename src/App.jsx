import React, { useState, useEffect } from 'react';
import './App.css';
import HallazgosView from './components/HallazgosView';
import InformacionDocumentadaView from './components/InformacionDocumentadaView';
import UsuariosView from './components/UsuariosView';
import { getStoredSession, setStoredSession, clearStoredSession, getAuthToken } from './utils/auth';
import { hasAccess } from './config/roles';

function App() {
  const [user, setUser] = useState(null);
  const [activeModule, setActiveModule] = useState(null); 
  const [authChecked, setAuthChecked] = useState(false);

  // Estados del formulario de Login / Recuperación
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [showChangePass, setShowChangePass] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changePassMsg, setChangePassMsg] = useState('');

  useEffect(() => {
    const session = getStoredSession();
    if (session?.user && session?.token) {
      setUser(session.user);
      setDefaultModule(session.user);
    }
    setAuthChecked(true);
  }, []);

  const setDefaultModule = (currentUser) => {
    if (hasAccess(currentUser, 'hallazgos')) {
      setActiveModule('hallazgos');
    } else if (hasAccess(currentUser, 'infodoc')) {
      setActiveModule('infodoc');
    } else {
      setActiveModule(null);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Credenciales inválidas.');
      } else {
        setStoredSession({ token: data.token, user: data.user });
        setUser(data.user);
        setDefaultModule(data.user);
        setLoginPassword('');
      }
    } catch {
      setLoginError('Error de conexión con el servidor.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setResetMessage('');
    setLoginLoading(true);
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail })
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'No se pudo enviar el correo.');
      } else {
        setResetMessage('Si tu correo está registrado, recibirás un email con las instrucciones para restablecer tu contraseña.');
      }
    } catch {
      setLoginError('Error de conexión con el servidor.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    clearStoredSession();
    setUser(null);
    setActiveModule(null);
  };

  if (!authChecked) return <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando...</div>;

  if (!user) {
    return (
      <div className="dashboard-layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="glass-card" style={{ maxWidth: '420px', width: '100%', textAlign: 'center', padding: '2.5rem 2rem' }}>
          <div className="sidebar-logo" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ color: 'var(--text-light)', fontSize: '2rem', textShadow: '0 0 10px var(--aubasa-primary)' }}>AUBASA</h2>
            <p style={{ color: 'var(--aubasa-primary)' }}>SISTEMA DE GESTIÓN INTEGRAL</p>
          </div>

          {!isResetMode ? (
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              <div>
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="glass-input"
                  required
                  placeholder="usuario@aubasa.com.ar"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  className="glass-input"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>

              {loginError && <p style={{ color: '#ff6b6b', fontSize: '0.9rem', margin: 0 }}>{loginError}</p>}

              <button type="submit" className="submit-btn" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loginLoading}>
                {loginLoading ? 'Ingresando...' : 'Iniciar Sesión'}
              </button>

              <button
                type="button"
                onClick={() => { setIsResetMode(true); setLoginError(''); setResetMessage(''); }}
                style={{ background: 'none', border: 'none', color: 'var(--aubasa-primary)', cursor: 'pointer', fontSize: '0.88rem', textDecoration: 'underline', marginTop: '0.25rem' }}
              >
                ¿Olvidaste tu contraseña? Restablecer por mail
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              <p style={{ color: 'var(--text-dark)', fontSize: '0.9rem', margin: 0 }}>
                Ingresa tu correo y te enviaremos un enlace o contraseña temporal para acceder.
              </p>
              <div>
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="glass-input"
                  required
                  placeholder="usuario@aubasa.com.ar"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              {loginError && <p style={{ color: '#ff6b6b', fontSize: '0.9rem', margin: 0 }}>{loginError}</p>}
              {resetMessage && <p style={{ color: '#4ade80', fontSize: '0.9rem', margin: 0 }}>{resetMessage}</p>}

              <button type="submit" className="submit-btn" style={{ width: '100%' }} disabled={loginLoading}>
                {loginLoading ? 'Enviando...' : 'Enviar correo de recuperación'}
              </button>

              <button
                type="button"
                onClick={() => { setIsResetMode(false); setLoginError(''); setResetMessage(''); }}
                style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', fontSize: '0.88rem', textDecoration: 'underline' }}
              >
                Volver al inicio de sesión
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const userEmail = user.email;
  const canViewHallazgos = hasAccess(user, 'hallazgos');
  const canViewInfoDoc = hasAccess(user, 'infodoc');
  const isAdmin = (user.app_metadata?.roles || []).includes('admin') || ['sergio.montes@aubasa.com.ar', 'sgiaubasa@gmail.com', 'sgiaubasa@aubasa.com.ar'].includes((userEmail || '').toLowerCase());
  const hasNoAccess = !canViewHallazgos && !canViewInfoDoc && !isAdmin;

  // Extraer iniciales y nombre del correo o del metadata
  const userName = user.user_metadata?.full_name || userEmail.split('@')[0];
  const initials = userName.substring(0, 2).toUpperCase();

  return (
    <div className="dashboard-layout">
      
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>AUBASA</h2>
          <p>AUTOPISTAS DE BUENOS AIRES S.A.</p>
        </div>
        
        <nav className="nav-menu">
          {canViewHallazgos && (
            <div 
              className={`nav-item ${activeModule === 'hallazgos' ? 'active' : ''}`}
              onClick={() => setActiveModule('hallazgos')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
              Mis Hallazgos
            </div>
          )}
          
          {canViewInfoDoc && (
            <div 
              className={`nav-item ${activeModule === 'infodoc' ? 'active' : ''}`}
              onClick={() => setActiveModule('infodoc')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              Inf. Documentada
            </div>
          )}

          {isAdmin && (
            <div 
              className={`nav-item ${activeModule === 'usuarios' ? 'active' : ''}`}
              onClick={() => setActiveModule('usuarios')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              Gestión de Usuarios
            </div>
          )}
        </nav>
      </aside>

      {/* MAIN DASHBOARD CONTENT */}
      <main className="main-content">
        
        <header className="top-bar">
          <h1>
            {activeModule === 'hallazgos' ? 'Gestión de Hallazgos' : 
             activeModule === 'infodoc' ? 'Información Documentada' : 
             activeModule === 'usuarios' ? 'Gestión de Usuarios' : 'Bienvenido'}
          </h1>
          <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontWeight: '600' }}>{userName}</span>
            <div className="avatar">{initials}</div>
            <button
              onClick={() => { setShowChangePass(true); setNewPass(''); setConfirmPass(''); setChangePassMsg(''); }}
              className="action-btn"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            >
              Cambiar contraseña
            </button>
            <button onClick={handleLogout} className="action-btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Salir</button>
          </div>
        </header>

        {showChangePass && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div className="glass-card" style={{ maxWidth: '380px', width: '90%', padding: '2rem' }}>
              <h3 style={{ marginTop: 0, color: 'var(--aubasa-primary)' }}>Cambiar mi contraseña</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setChangePassMsg('');
                  if (newPass !== confirmPass) {
                    setChangePassMsg('Las contraseñas no coinciden.');
                    return;
                  }
                  try {
                    const res = await fetch('/api/change-password', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${getAuthToken()}`
                      },
                      body: JSON.stringify({ newPassword: newPass })
                    });
                    if (!res.ok) throw new Error();
                    alert('¡Contraseña actualizada con éxito!');
                    setShowChangePass(false);
                  } catch {
                    setChangePassMsg('No se pudo actualizar la contraseña.');
                  }
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div>
                  <label className="form-label">Nueva contraseña</label>
                  <input type="password" className="glass-input" required minLength={4} value={newPass} onChange={(e) => setNewPass(e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Confirmar contraseña</label>
                  <input type="password" className="glass-input" required minLength={4} value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} />
                </div>
                {changePassMsg && <p style={{ color: '#ff6b6b', fontSize: '0.85rem', margin: 0 }}>{changePassMsg}</p>}
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="submit-btn" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)' }} onClick={() => setShowChangePass(false)}>Cancelar</button>
                  <button type="submit" className="submit-btn">Guardar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {hasNoAccess ? (
          <div className="glass-card" style={{ marginTop: '2rem', textAlign: 'center' }}>
            <h3>Sin Acceso</h3>
            <p>Tu cuenta ({userEmail}) no tiene permisos asignados para ningún módulo.</p>
            <p>Por favor, contacta al administrador.</p>
          </div>
        ) : (
          <>
            {activeModule === 'hallazgos' && canViewHallazgos && <HallazgosView currentUserEmail={userEmail} />}
            {activeModule === 'infodoc' && canViewInfoDoc && <InformacionDocumentadaView currentUserEmail={userEmail} />}
            {activeModule === 'usuarios' && isAdmin && <UsuariosView />}
          </>
        )}

      </main>
    </div>
  );
}

export default App;
