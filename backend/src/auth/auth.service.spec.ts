import { UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { AuthService } from "./auth.service";

function buildService() {
  const prisma = { user: { findUnique: jest.fn() } };
  const jwtService = { sign: jest.fn().mockReturnValue("signed.jwt.token") };
  const configService = { get: jest.fn().mockReturnValue("28800") };

  const service = new AuthService(
    prisma as any,
    jwtService as any,
    configService as any,
  );

  return { service, prisma, jwtService };
}

const REAL_PASSWORD = "Deneyap2026!";

async function buildUser(overrides: Partial<any> = {}) {
  return {
    id: "user-1",
    email: "il.istanbul@deneyap.org",
    fullName: "Ayşe Demir",
    role: "IL_SORUMLUSU",
    passwordHash: await bcrypt.hash(REAL_PASSWORD, 10),
    isActive: true,
    provinceId: "province-1",
    province: { id: "province-1", code: 34, name: "İstanbul" },
    ...overrides,
  };
}

describe("AuthService.login", () => {
  it("kullanıcı bulunamazsa UnauthorizedException fırlatır", async () => {
    const { service, prisma } = buildService();
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.login("yok@deneyap.org", REAL_PASSWORD)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("hesap pasifse UnauthorizedException fırlatır", async () => {
    const { service, prisma } = buildService();
    prisma.user.findUnique.mockResolvedValue(await buildUser({ isActive: false }));

    await expect(
      service.login("il.istanbul@deneyap.org", REAL_PASSWORD),
    ).rejects.toThrow(UnauthorizedException);
  });

  it("şifre hatalıysa UnauthorizedException fırlatır", async () => {
    const { service, prisma } = buildService();
    prisma.user.findUnique.mockResolvedValue(await buildUser());

    await expect(
      service.login("il.istanbul@deneyap.org", "yanlis-sifre"),
    ).rejects.toThrow(UnauthorizedException);
  });

  it("doğru bilgilerle giriş yapıldığında token ve kullanıcı bilgisini döner", async () => {
    const { service, prisma, jwtService } = buildService();
    prisma.user.findUnique.mockResolvedValue(await buildUser());

    const result = await service.login("il.istanbul@deneyap.org", REAL_PASSWORD);

    expect(result.accessToken).toBe("signed.jwt.token");
    expect(result.user.id).toBe("user-1");
    expect(result.user.province?.name).toBe("İstanbul");
    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({ sub: "user-1" }),
      expect.objectContaining({ expiresIn: 28800 }),
    );
  });

  it("e-posta büyük harf veya baştaki/sondaki boşluklarla girilse de giriş yapılabilir", async () => {
    const { service, prisma } = buildService();
    prisma.user.findUnique.mockResolvedValue(await buildUser());

    const result = await service.login("  Il.Istanbul@Deneyap.ORG  ", REAL_PASSWORD);

    expect(result.user.id).toBe("user-1");
    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: "il.istanbul@deneyap.org" } }),
    );
  });
});
