/**
 * Función helper para verificar si un usuario tiene acceso a un módulo
 * Lee los roles directamente desde Netlify Identity (app_metadata.roles)
 */
export const hasAccess = (user, module) => {
  if (!user) return false;
  
  // Tu correo siempre tendrá acceso a todo (Administrador Maestro)
  if (user.email.toLowerCase() === 'sergio.montes@aubasa.com.ar') return true;

  // Para el resto de usuarios, leemos los roles que les asignes en Netlify
  const roles = user.app_metadata?.roles || [];
  return roles.includes(module) || roles.includes('admin');
};
