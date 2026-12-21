import React, { useState, useEffect } from 'react';
import { getAuthToken } from '../utils/auth';

function UsuariosView() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [formData, setFormData] = useState({
    Nombre: '',
    Email: '',
    Contrasena: '',
    Activo: 'SI',
    Rol: 'Usuario'
  });

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/get-usuarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({})
      });
      if (!res.ok) throw new Error('Error al cargar usuarios');
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.value || []);
      const normalized = rows
        .filter(r => (r.Email || '').trim() !== '')
        .map((r, idx) => {
        const passKey = Object.keys(r).find(k => k.toLowerCase().includes('contra'));
        const nameKey = Object.keys(r).find(k => k.toLowerCase().includes('nombre'));
        return {
          id: idx,
          Nombre: nameKey ? (r[nameKey] || '') : '',
          Email: r.Email || '',
          Contrasena: passKey ? (r[passKey] || '') : '',
          Activo: r.Activo || 'SI',
          Rol: r.Rol || 'Usuario'
        };
      });
      setUsuarios(normalized);
    } catch (err) {
      console.error(err);
      alert('No se pudo cargar la lista de usuarios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleNew = () => {
    setIsNew(true);
    setFormData({ Nombre: '', Email: '', Contrasena: '', Activo: 'SI', Rol: 'Usuario' });
    setIsEditing(true);
  };

  const handleEdit = (u) => {
    setIsNew(false);
    setFormData({ ...u });
    setIsEditing(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isNew ? '/api/post-usuario' : '/api/update-usuario';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({
          Nombre: formData.Nombre.trim(),
          Email: formData.Email.trim(),
          Contrasena: formData.Contrasena.trim(),
          Activo: formData.Activo,
          Rol: formData.Rol
        })
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errText}`);
      }
      alert(isNew ? '¡Usuario agregado con éxito!' : '¡Usuario actualizado con éxito!');
      setIsEditing(false);
      fetchUsuarios();
    } catch (err) {
      console.error(err);
      alert(`Hubo un error al guardar el usuario.\n${err.message}`);
    }
  };

  const filtered = usuarios.filter(u => {
    const term = searchTerm.trim().toLowerCase();
    return u.Nombre.toLowerCase().includes(term) || u.Email.toLowerCase().includes(term);
  });

  if (isEditing) {
    return (
      <div className="glass-card">
        <h2 style={{ color: 'var(--aubasa-primary)', marginBottom: '1.5rem', borderBottom: '2px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
          {isNew ? 'Nuevo Usuario' : 'Modificar Usuario'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Nombre Completo</label>
              <input
                type="text"
                className="glass-input"
                required
                value={formData.Nombre}
                onChange={(e) => setFormData({ ...formData, Nombre: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="glass-input"
                required
                disabled={!isNew}
                value={formData.Email}
                onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input
                type="text"
                className="glass-input"
                required
                value={formData.Contrasena}
                onChange={(e) => setFormData({ ...formData, Contrasena: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Rol</label>
              <select
                className="glass-input"
                value={formData.Rol}
                onChange={(e) => setFormData({ ...formData, Rol: e.target.value })}
              >
                <option value="Admin">Admin</option>
                <option value="Usuario">Usuario</option>
                <option value="hallazgos">Solo Hallazgos</option>
                <option value="infodoc">Solo Info Documentada</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Activo</label>
              <select
                className="glass-input"
                value={formData.Activo}
                onChange={(e) => setFormData({ ...formData, Activo: e.target.value })}
              >
                <option value="SI">SI</option>
                <option value="NO">NO</option>
              </select>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" className="submit-btn" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)' }} onClick={() => setIsEditing(false)}>
              Cancelar
            </button>
            <button type="submit" className="submit-btn">
              Guardar Usuario
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-card gallery-container">
      <div className="gallery-header" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <h2 style={{ color: 'var(--text-light)', margin: 0, textShadow: '0 0 10px rgba(0, 229, 255, 0.5)' }}>
            Gestión de Usuarios
          </h2>
          <button
            className="submit-btn"
            style={{ width: 'auto', padding: '0.8rem 2rem', margin: 0, fontSize: '1rem', fontWeight: 'bold' }}
            onClick={handleNew}
          >
            ➕ Nuevo Usuario
          </button>
        </div>

        <input
          type="text"
          placeholder="Buscar por Nombre o Email..."
          className="glass-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '300px' }}
        />
      </div>

      {loading ? (
        <p style={{ padding: '2rem', textAlign: 'center' }}>Cargando usuarios...</p>
      ) : (
        <div className="table-responsive">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Activo</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 'bold', color: '#ffffff' }}>{u.Nombre || '-'}</td>
                  <td>{u.Email}</td>
                  <td>{u.Rol}</td>
                  <td>{u.Activo}</td>
                  <td className="action-buttons-cell" style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button className="action-btn-edit" onClick={() => handleEdit(u)}>✏️ Modificar</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No se encontraron usuarios.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default UsuariosView;
