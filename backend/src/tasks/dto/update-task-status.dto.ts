import { IsIn, IsOptional, IsString, IsUrl } from "class-validator";
import { MANUAL_STATUS_OPTIONS, Status } from "@deneyap/shared-types";

export class UpdateTaskStatusDto {
  /** GECIKTI kullanıcı tarafından seçilemez — o durumu yalnızca overdue job atar. */
  @IsIn(MANUAL_STATUS_OPTIONS, {
    message: "Durum yalnızca Bekliyor, Devam Ediyor veya Tamamlandı olabilir.",
  })
  status!: Status;

  @IsOptional()
  @IsString()
  note?: string;

  /**
   * İl sorumlusunun görevi TAMAMLANDI olarak işaretlerken sunduğu kanıt linki.
   * Drive, Docs veya herhangi bir geçerli URL olabilir.
   */
  @IsOptional()
  @IsUrl({}, { message: "Geçerli bir URL giriniz (örn: https://drive.google.com/...)." })
  evidenceUrl?: string;
}
