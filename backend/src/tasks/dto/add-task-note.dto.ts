import { IsString, MinLength } from "class-validator";

export class AddTaskNoteDto {
  @IsString()
  @MinLength(1, { message: "Not boş olamaz." })
  note!: string;
}
