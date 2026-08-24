import { Transform } from "class-transformer";

/**
 * Kopyala-yapıştırdan gelen baştaki/sondaki boşluklar veya farklı harf büyüklüğü, e-posta
 * doğrulamasının veya benzersizlik/eşleştirme kontrollerinin başarısız olmasına yol açmasın.
 */
export function NormalizeEmail(): PropertyDecorator {
  return Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  );
}
