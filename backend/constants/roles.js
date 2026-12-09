export const ROLES = Object.freeze({
  CUSTOMER: "customer",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
});

export function hasRoleAccess(userRole, allowedRoles) {
  const allowed = new Set(allowedRoles);
  return allowed.has(userRole) ||
    (userRole === ROLES.SUPER_ADMIN && allowed.has(ROLES.ADMIN));
}
