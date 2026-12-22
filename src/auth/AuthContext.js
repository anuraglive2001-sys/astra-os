import { createContext, useContext } from "react";

export const AuthContext = createContext({
  isDemo: true,
  isGuest: false,
  isAuthenticated: false,
  businessId: null,
  businessName: "ASTRA TECH",
  businessRole: "Demo workspace",
  canSwitchBusiness: false,
  signOut: async () => null,
  switchBusiness: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
