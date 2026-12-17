import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CreateWorkspaceDto, JoinWorkspaceDto, UpdateWorkspaceDto } from './dto';
import { WorkspacesService } from './workspaces.service';
import { type AuthUser, CurrentUser } from 'src/auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('workspaces')
export class WorkspacesController {
  constructor(private service: WorkspacesService) { }

  @Post()
  create (@CurrentUser() user: AuthUser, @Body() dto: CreateWorkspaceDto) {
    return this.service.create(user.id, dto);
  }
  @Get()
  list (@CurrentUser() user: AuthUser) { return this.service.list(user.id); }
  @Post('join')
  join (@CurrentUser() user: AuthUser, @Body() dto: JoinWorkspaceDto) {
    return this.service.join(user.id, dto.code);
  }
  @Get(':workspaceId')
  get (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.get(user.id, id);
  }
  @Patch(':workspaceId')
  update (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string, @Body() dto: UpdateWorkspaceDto) {
    return this.service.update(user.id, id, dto);
  }
  @Delete(':workspaceId')
  delete (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.delete(user.id, id);
  }
  @Post(':workspaceId/regenerate-code')
  regenerateCode (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.regenerateCode(user.id, id);
  }
}
