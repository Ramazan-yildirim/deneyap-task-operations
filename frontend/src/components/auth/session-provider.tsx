"use client";

import { createContext, useContext } from "react";
import { SessionUserDto } from "@deneyap/shared-types";

const SessionContext = createContext<SessionUserDto | null>(null);

export function SessionProvider({
  user,
  children,
}: {
  user: SessionUserDto;
  children: React.ReactNode;
}) {
  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>;
}

/** (app) route grubu içindeki her component'te güvenle kullanılabilir — layout garanti eder. */
export function useSession(): SessionUserDto {
  const user = useContext(SessionContext);
  if (!user) {
    throw new Error("useSession() sadece (app) layout'u içinde kullanılabilir.");
  }
  return user;
}
