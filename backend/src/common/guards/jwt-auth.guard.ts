import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

/** Tüm korumalı endpoint'lerde kullanılan temel guard — JwtStrategy'yi tetikler. */
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}
