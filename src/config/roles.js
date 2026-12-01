/**
 * Función helper para verificar si un usuario tiene acceso a un módulo
 * Lee los roles directamente desde Netlify Identity (app_metadata.roles)
 */
export const hasAccess = (user, module) => {
  if (!user) return false;
  
  // Tu correo siempre tendrá acceso a todo (Administrador Maestro)
  const email = user.email.toLowerCase();
  if (
    email === 'sergio.montes@aubasa.com.ar' ||
    email === 'sgiaubasa@gmail.com' ||
    email === 'sgiaubasa@aubasa.com.ar'
  ) return true;

  // Para el resto de usuarios, leemos los roles que les asignes en Netlify
  const roles = user.app_metadata?.roles || [];
  return roles.includes(module) || roles.includes('admin');
};

/**
 * Indica si el usuario es administrador (puede eliminar registros)
 */
export const isAdmin = (user) => {
  if (!user) return false;
  const email = (user.email || '').toLowerCase();
  const masters = ['sergio.montes@aubasa.com.ar', 'sgiaubasa@gmail.com', 'sgiaubasa@aubasa.com.ar'];
  const roles = user.app_metadata?.roles || [];
  return masters.includes(email) || roles.includes('admin');
};
