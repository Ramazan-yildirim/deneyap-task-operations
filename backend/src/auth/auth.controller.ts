import { Body, Controller, Get, HttpCode, Post, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AuthUser } from "../common/interfaces/auth-user.interface";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    // login ile aynı zengin şekli (il/province nesnesi dahil) döner ki frontend tek bir
    // SessionUserDto tipiyle çalışabilsin.
    return this.authService.me(user.id);
  }

  /**
   * MVP kapsamında sunucu tarafında tutulan bir token/refresh state yok (bkz. proje planı);
   * cookie temizliği Next.js BFF tarafında yapılır. Bu endpoint istemcinin akışını
   * standartlaştırmak ve ileride token invalidation eklenebilmesi için var.
   */
  @UseGuards(JwtAuthGuard)
  @Post("logout")
  @HttpCode(200)
  logout(): { success: true } {
    return { success: true };
  }
}
