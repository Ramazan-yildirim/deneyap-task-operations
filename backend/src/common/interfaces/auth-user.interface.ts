import { Role } from "@deneyap/shared-types";

/** JWT payload'ından türeyen, request.user olarak enjekte edilen kimlik bilgisi. */
export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  provinceId: string | null;
}

/** JWT içine gömülen ham payload. */
export interface JwtPayload {
  sub: string;
  email: string;
  fullName: string;
  role: Role;
  provinceId: string | null;
}
