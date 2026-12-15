import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CurrentUser, type AuthUser } from '../common/authenticated-user';
import { CreateWorkspaceDto, JoinWorkspaceDto, UpdateWorkspaceDto } from './dto';
import { WorkspacesService } from './workspaces.service';

@UseGuards(JwtAuthGuard)
@Controller('workspaces')
export class WorkspacesController {
  constructor(private service: WorkspacesService) { }

  @Post()
  create (@CurrentUser() user: AuthUser, @Body() dto: CreateWorkspaceDto) {
    return this.service.create(user.userId, dto.name);
  }
  @Get()
  list (@CurrentUser() user: AuthUser) { return this.service.list(user.userId); }
  @Post('join')
  join (@CurrentUser() user: AuthUser, @Body() dto: JoinWorkspaceDto) {
    return this.service.join(user.userId, dto.code);
  }
  @Get(':workspaceId')
  get (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.get(user.userId, id);
  }
  @Patch(':workspaceId')
  rename (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string, @Body() dto: UpdateWorkspaceDto) {
    return this.service.rename(user.userId, id, dto.name);
  }
  @Delete(':workspaceId')
  delete (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.delete(user.userId, id);
  }
  @Post(':workspaceId/regenerate-code')
  regenerateCode (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.regenerateCode(user.userId, id);
  }
}
