import crypto from 'crypto';

const endpoints = {
  'get-reportes': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com/powerautomate/automations/direct/workflows/4c354193a86d4357837d7876a83cf650/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=_snf62zsJq3YjzCRSDZAGGegs7WZNR9jg-Ilw_reuTk',
  'post-hallazgos': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/41d53fc9baf84d81a8596b505fe80702/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=vk2dHFgmvS2lQ3yVa95gRpWg9cIdF9b7Y1qId4t48H0',
  'update-hallazgos': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/306d6a170eb949fdb3e1ac3a4e037e70/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=57Qe4lSjSGS-cZZ63E61FrUign6HYzaM2veFOPJeQzc',
  'get-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/705cca51e17c4196ab25c0969cd86fda/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=VQyOE-TwuuFl2KstcwrN8aXAf89QBjN8gxMCh7IrRbk',
  'post-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/e68d5f28ecae417795d02850be8d1060/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=Z-bCVYx6z2hrTVThJWv1tZDLwa2Wmn7jthW0xllU5sA',
  'update-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/5c1f24c9c67b44739b7aad45b6aa8e7f/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=7An4ZeGB97FRJ-A65sktQnI-19IySipVRWWT3HWEYLo',
  'delete-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/14/workflows/0f65c2cedcaf4519b6fd0df3ad238efd/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=TzgGI41YUO9PII7rGQUhN4vBn_1wqzzG3COA48qaxWQ',
  'get-usuarios': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/02/workflows/27ce6783b934459fb70aa935295502f4/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=pL0uLDl6UlgrgJ9tgnAX_g1se0yosD401DzktxzbnlM',
  'reset-password': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/18/workflows/98f138fa7af64fb3836ee04890677c0b/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=1Fn_Xbux5aLFl7GdxiCguL3vl4LBhmlEKRC8XafurOs',
  'post-usuario': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/16/workflows/76f039a6cd8349a2bb050d30225bbbf0/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=BJ4_g0KMqx8Aa3MU7zf4amTRBJt3y5kdpEo7YkY-OkY',
  'update-usuario': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/30/workflows/6b666866e5564a778993e784ab8bf5ed/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=E-9KoaZa5oozv3ekvgksQW8RTNJBqzUx6LzwWl5u6ZA'
};

const JWT_SECRET = process.env.JWT_SECRET || 'aubasa-sgi-secret-key-2026';

const signToken = (payload) => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString('base64url');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
};

const verifyToken = (token) => {
  try {
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) return null;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    if (signature !== expected) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

const MASTER_ADMINS = ['sergio.montes@aubasa.com.ar', 'sgiaubasa@gmail.com', 'sgiaubasa@aubasa.com.ar'];

// Puede eliminar documentos quien tenga acceso a Información Documentada
const canDeleteInfoDoc = (user) => {
  const email = (user.email || '').toLowerCase();
  const roles = user.app_metadata?.roles || [];
  return MASTER_ADMINS.includes(email) || roles.includes('admin') || roles.includes('infodoc');
};

export const handler = async (event, context) => {
  const target = event.path.split('/').pop();

  // Endpoint público de Login contra Excel
  if (target === 'login' && event.httpMethod === 'POST') {
    try {
      const { email, password } = JSON.parse(event.body || '{}');
      if (!email || !password) {
        return {
          statusCode: 400,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Ingresa tu correo y contraseña.' })
        };
      }

      const res = await fetch(endpoints['get-usuarios'], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if (!res.ok) throw new Error(`Error consultando la tabla de usuarios (${res.status})`);
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.value || []);

      const cleanEmail = email.trim().toLowerCase();
      const found = rows.find(r => (r.Email || '').trim().toLowerCase() === cleanEmail);

      if (!found) {
        return {
          statusCode: 401,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Usuario no encontrado.' })
        };
      }

      const activo = (found.Activo || 'SI').toString().trim().toUpperCase();
      if (activo === 'NO' || activo === 'FALSE' || activo === '0') {
        return {
          statusCode: 403,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Tu usuario está desactivado. Contacta al administrador.' })
        };
      }

      const passKey = Object.keys(found).find(k => k.toLowerCase().includes('contra'));
      const storedPass = (passKey ? found[passKey] : '').toString().trim();
      if (storedPass !== password.trim()) {
        return {
          statusCode: 401,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Contraseña incorrecta.' })
        };
      }

      const roles = (found.Rol || '')
        .toString()
        .split(',')
        .map(r => r.trim().toLowerCase())
        .filter(Boolean);

      const userPayload = {
        email: (found.Email || cleanEmail).trim(),
        user_metadata: { full_name: found.Nombre || cleanEmail.split('@')[0] },
        app_metadata: { roles }
      };

      const token = signToken(userPayload);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, user: userPayload })
      };
    } catch (err) {
      console.error('Login error:', err);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Error al validar credenciales.' })
      };
    }
  }

  // Endpoint público para restablecer contraseña por mail
  if (target === 'reset-password' && event.httpMethod === 'POST') {
    try {
      const { email } = JSON.parse(event.body || '{}');
      if (!email) {
        return {
          statusCode: 400,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Ingresa tu correo.' })
        };
      }

      if (!endpoints['reset-password']) {
        return {
          statusCode: 501,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'El flujo de envío de correo aún no está conectado en Power Automate.' })
        };
      }

      const res = await fetch(endpoints['reset-password'], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      });

      return {
        statusCode: res.ok ? 200 : res.status,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ok: res.ok })
      };
    } catch (err) {
      console.error('Reset password error:', err);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Error al procesar la solicitud.' })
      };
    }
  }

  // 1. Verificar Autenticación (Token JWT propio o Netlify Identity)
  const authHeader = event.headers?.authorization || event.headers?.Authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const user = (bearerToken ? verifyToken(bearerToken) : null) || context.clientContext?.user;

  if (!user) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Acceso denegado. Se requiere un token de sesión válido." })
    };
  }

  // 2. Identificar el endpoint destino
  // En un rewrite de Netlify, event.path conserva la URL original (ej. /api/get-reportes)
  const url = endpoints[target];

  if (!url) {
    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Endpoint no encontrado en el servidor seguro (o flujo de eliminación no configurado)." })
    };
  }

  // Cambiar la propia contraseña del usuario logueado
  if (target === 'change-password' && event.httpMethod === 'POST') {
    try {
      const { newPassword } = JSON.parse(event.body || '{}');
      if (!newPassword || newPassword.trim().length < 4) {
        return {
          statusCode: 400,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'La contraseña debe tener al menos 4 caracteres.' })
        };
      }
      const rolesStr = (user.app_metadata?.roles || []).join(', ') || 'Usuario';
      const res = await fetch(endpoints['update-usuario'], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Nombre: user.user_metadata?.full_name || user.email.split('@')[0],
          Email: user.email,
          Contrasena: newPassword.trim(),
          Activo: 'SI',
          Rol: rolesStr
        })
      });
      return {
        statusCode: res.ok ? 200 : res.status,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ok: res.ok })
      };
    } catch (err) {
      console.error('Change password error:', err);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Error al actualizar la contraseña.' })
      };
    }
  }

  // Solo administradores pueden gestionar usuarios
  if (['get-usuarios', 'post-usuario', 'update-usuario'].includes(target)) {
    const email = (user.email || '').toLowerCase();
    const roles = user.app_metadata?.roles || [];
    if (!MASTER_ADMINS.includes(email) && !roles.includes('admin')) {
      return {
        statusCode: 403,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: "Solo un administrador puede gestionar usuarios." })
      };
    }
  }

  // Solo usuarios con acceso a Información Documentada pueden eliminar
  if (target === 'delete-info-doc' && !canDeleteInfoDoc(user)) {
    return {
      statusCode: 403,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Solo un administrador puede eliminar registros." })
    };
  }

  // 3. Reenviar la petición a Power Automate
  try {
    const options = {
      method: event.httpMethod || 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (event.httpMethod === 'POST' || event.httpMethod === 'PUT') {
      options.body = event.body;
    }

    const response = await fetch(url, options);
    
    // Leer respuesta (a veces Power Automate devuelve texto vacío, o JSON)
    let responseBody = '';
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      responseBody = await response.json();
    } else {
      responseBody = await response.text();
    }

    return {
      statusCode: response.status,
      headers: {
        'Content-Type': 'application/json'
      },
      body: typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody)
    };

  } catch (error) {
    console.error("Proxy error:", error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Error interno del servidor proxy conectando con el backend." })
    };
  }
};
