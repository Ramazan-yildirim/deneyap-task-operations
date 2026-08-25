import { Role } from "@deneyap/shared-types";
import { ROLES_KEY } from "../common/decorators/roles.decorator";
import { TasksController } from "./tasks.controller";

describe("TasksController role metadata", () => {
  function getMethodRoles(methodName: keyof TasksController): Role[] | undefined {
    const descriptor = Object.getOwnPropertyDescriptor(
      TasksController.prototype,
      methodName,
    );
    const handler = descriptor?.value as Function | undefined;
    return handler ? (Reflect.getMetadata(ROLES_KEY, handler) as Role[] | undefined) : undefined;
  }

  it("task read endpoints should not be open and should exclude YETKILI_YONETICI", () => {
    const expectedReadRoles: Role[] = [
      Role.MERKEZ_OPERASYON,
      Role.IL_SORUMLUSU,
      Role.KOORDINATOR,
    ];

    expect(getMethodRoles("findAll")).toEqual(expectedReadRoles);
    expect(getMethodRoles("findOne")).toEqual(expectedReadRoles);
    expect(getMethodRoles("getUpdates")).toEqual(expectedReadRoles);
  });

  it("mutating routes keep their existing role policy", () => {
    expect(getMethodRoles("create")).toEqual([Role.MERKEZ_OPERASYON]);
    expect(getMethodRoles("update")).toEqual([Role.MERKEZ_OPERASYON]);
    expect(getMethodRoles("reassign")).toEqual([Role.MERKEZ_OPERASYON]);
    expect(getMethodRoles("updateStatus")).toEqual([
      Role.MERKEZ_OPERASYON,
      Role.IL_SORUMLUSU,
      Role.KOORDINATOR,
    ]);
    expect(getMethodRoles("addNote")).toEqual([
      Role.MERKEZ_OPERASYON,
      Role.IL_SORUMLUSU,
      Role.KOORDINATOR,
    ]);
  });
});
