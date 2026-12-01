import { createContext, useContext, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

export type UserRole = 'owner' | 'manager' | 'staff';

const RoleContext = createContext<UserRole>('staff');

export function RoleProvider({ role, children }: { role: UserRole; children: ReactNode }) {
  return <RoleContext.Provider value={role}>{children}</RoleContext.Provider>;
}

export function useRole() {
  return useContext(RoleContext);
}

export function RequireRole({ allow, children }: { allow: UserRole[]; children: ReactNode }) {
  const role = useRole();
  return allow.includes(role) ? <>{children}</> : <Navigate to="/" replace />;
}
