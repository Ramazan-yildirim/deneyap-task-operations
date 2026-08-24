import { Province, User } from "@prisma/client";
import { UserSummaryDto } from "@deneyap/shared-types";

export type UserWithProvince = User & { province: Province | null };

export function toUserSummaryDto(user: UserWithProvince): UserSummaryDto {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role as UserSummaryDto["role"],
    province: user.province
      ? {
          id: user.province.id,
          code: user.province.code,
          name: user.province.name,
        }
      : null,
  };
}
