const endpoints = {
  'get-reportes': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com/powerautomate/automations/direct/workflows/4c354193a86d4357837d7876a83cf650/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=_snf62zsJq3YjzCRSDZAGGegs7WZNR9jg-Ilw_reuTk',
  'post-hallazgos': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/41d53fc9baf84d81a8596b505fe80702/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=vk2dHFgmvS2lQ3yVa95gRpWg9cIdF9b7Y1qId4t48H0',
  'update-hallazgos': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/306d6a170eb949fdb3e1ac3a4e037e70/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=57Qe4lSjSGS-cZZ63E61FrUign6HYzaM2veFOPJeQzc',
  'get-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/705cca51e17c4196ab25c0969cd86fda/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=VQyOE-TwuuFl2KstcwrN8aXAf89QBjN8gxMCh7IrRbk',
  'post-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/e68d5f28ecae417795d02850be8d1060/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=Z-bCVYx6z2hrTVThJWv1tZDLwa2Wmn7jthW0xllU5sA',
  'update-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/5c1f24c9c67b44739b7aad45b6aa8e7f/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=7An4ZeGB97FRJ-A65sktQnI-19IySipVRWWT3HWEYLo',
  'delete-info-doc': 'https://default9444ead097714ed8a608802faff70d.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/14/workflows/0f65c2cedcaf4519b6fd0df3ad238efd/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=TzgGI41YUO9PII7rGQUhN4vBn_1wqzzG3COA48qaxWQ'
};

const MASTER_ADMINS = ['sergio.montes@aubasa.com.ar', 'sgiaubasa@gmail.com', 'sgiaubasa@aubasa.com.ar'];

// Puede eliminar documentos quien tenga acceso a Información Documentada
const canDeleteInfoDoc = (user) => {
  const email = (user.email || '').toLowerCase();
  const roles = user.app_metadata?.roles || [];
  return MASTER_ADMINS.includes(email) || roles.includes('admin') || roles.includes('infodoc');
};

export const handler = async (event, context) => {
  // 1. Verificar Autenticación (Candado Digital JWT)
  const { user } = context.clientContext || {};
  if (!user) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Acceso denegado. Se requiere un token de sesión válido." })
    };
  }

  // 2. Identificar el endpoint destino
  // En un rewrite de Netlify, event.path conserva la URL original (ej. /api/get-reportes)
  const target = event.path.split('/').pop();
  const url = endpoints[target];

  if (!url) {
    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: "Endpoint no encontrado en el servidor seguro (o flujo de eliminación no configurado)." })
    };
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
