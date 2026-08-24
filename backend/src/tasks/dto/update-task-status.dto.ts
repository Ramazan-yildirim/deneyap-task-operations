import { IsIn, IsOptional, IsString } from "class-validator";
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
}
