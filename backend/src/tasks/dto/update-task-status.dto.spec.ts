import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Status } from "@deneyap/shared-types";
import { UpdateTaskStatusDto } from "./update-task-status.dto";

describe("UpdateTaskStatusDto — durum geçiş kuralları", () => {
  it.each([Status.BEKLIYOR, Status.DEVAM_EDIYOR, Status.TAMAMLANDI])(
    "%s durumunu kabul eder",
    async (status) => {
      const dto = plainToInstance(UpdateTaskStatusDto, { status });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    },
  );

  it("GECIKTI durumunu reddeder — bu durum yalnızca overdue job tarafından atanabilir", async () => {
    const dto = plainToInstance(UpdateTaskStatusDto, { status: Status.GECIKTI });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe("status");
  });

  it("geçersiz bir durum değerini reddeder", async () => {
    const dto = plainToInstance(UpdateTaskStatusDto, { status: "BILINMEYEN" });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
