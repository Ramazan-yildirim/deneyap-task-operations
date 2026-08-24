import { IsEmail, IsString, MinLength } from "class-validator";
import { NormalizeEmail } from "../../common/transforms/normalize-email.transform";

export class LoginDto {
  @NormalizeEmail()
  @IsEmail({}, { message: "Geçerli bir e-posta adresi girin." })
  email!: string;

  @IsString()
  @MinLength(1, { message: "Şifre boş olamaz." })
  password!: string;
}
