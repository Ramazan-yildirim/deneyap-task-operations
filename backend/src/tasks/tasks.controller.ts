import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Role } from "@deneyap/shared-types";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AuthUser } from "../common/interfaces/auth-user.interface";
import { TasksService } from "./tasks.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { ReassignTaskDto } from "./dto/reassign-task.dto";
import { UpdateTaskStatusDto } from "./dto/update-task-status.dto";
import { AddTaskNoteDto } from "./dto/add-task-note.dto";
import { QueryTasksDto } from "./dto/query-tasks.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("tasks")
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Roles(Role.MERKEZ_OPERASYON)
  @Post()
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasksService.create(dto, user);
  }

  @Get()
  @Roles(Role.MERKEZ_OPERASYON, Role.IL_SORUMLUSU, Role.KOORDINATOR)
  findAll(@Query() query: QueryTasksDto, @CurrentUser() user: AuthUser) {
    return this.tasksService.findAll(user, query);
  }

  @Get(":id")
  @Roles(Role.MERKEZ_OPERASYON, Role.IL_SORUMLUSU, Role.KOORDINATOR)
  findOne(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.tasksService.findOne(id, user);
  }

  @Get(":id/updates")
  @Roles(Role.MERKEZ_OPERASYON, Role.IL_SORUMLUSU, Role.KOORDINATOR)
  getUpdates(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.tasksService.getUpdates(id, user);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Patch(":id/reassign")
  reassign(
    @Param("id") id: string,
    @Body() dto: ReassignTaskDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.tasksService.reassign(id, dto, user);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.IL_SORUMLUSU, Role.KOORDINATOR)
  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateTaskStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.tasksService.updateStatus(id, dto, user);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.IL_SORUMLUSU, Role.KOORDINATOR)
  @Post(":id/notes")
  addNote(
    @Param("id") id: string,
    @Body() dto: AddTaskNoteDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.tasksService.addNote(id, dto, user);
  }
}
