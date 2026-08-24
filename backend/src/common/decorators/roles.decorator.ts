import { SetMetadata } from "@nestjs/common";
import { Role } from "@deneyap/shared-types";

export const ROLES_KEY = "roles";

/** Bir route'a hangi rollerin erişebileceğini belirtir. Decorator yoksa RolesGuard herkese izin verir. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
