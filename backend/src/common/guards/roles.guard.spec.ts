import { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Role } from "@deneyap/shared-types";
import { RolesGuard } from "./roles.guard";

function createContext(user: unknown): ExecutionContext {
  return {
    getHandler: () => ({}) as any,
    getClass: () => ({}) as any,
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe("RolesGuard", () => {
  let reflector: Reflector;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it("@Roles() decorator'ı yoksa erişime izin verir", () => {
    jest.spyOn(reflector, "getAllAndOverride").mockReturnValue(undefined);
    const ctx = createContext({ role: Role.IL_SORUMLUSU });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it("kullanıcının rolü izin verilenler listesindeyse erişime izin verir", () => {
    jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([Role.MERKEZ_OPERASYON, Role.KOORDINATOR]);
    const ctx = createContext({ role: Role.KOORDINATOR });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it("kullanıcının rolü izin verilenler listesinde değilse erişimi reddeder", () => {
    jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([Role.MERKEZ_OPERASYON]);
    const ctx = createContext({ role: Role.IL_SORUMLUSU });
    expect(guard.canActivate(ctx)).toBe(false);
  });

  it("rol gerekliyken kullanıcı yoksa erişimi reddeder", () => {
    jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([Role.MERKEZ_OPERASYON]);
    const ctx = createContext(undefined);
    expect(guard.canActivate(ctx)).toBe(false);
  });
});
