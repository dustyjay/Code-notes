import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CurrentUser, type AuthUser } from '../common/authenticated-user';
import { CreateNoteDto, RenameNoteDto } from './dto';
import { NotesService } from './notes.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class NotesController {
  constructor(private service: NotesService) { }

  @Post('workspaces/:workspaceId/notes')
  create (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string, @Body() dto: CreateNoteDto) {
    return this.service.create(user.userId, id, dto.title);
  }
  @Get('workspaces/:workspaceId/notes')
  list (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.list(user.userId, id);
  }
  @Get('notes/:noteId')
  get (@CurrentUser() user: AuthUser, @Param('noteId') id: string) {
    return this.service.get(user.userId, id);
  }
  @Patch('notes/:noteId')
  rename (@CurrentUser() user: AuthUser, @Param('noteId') id: string, @Body() dto: RenameNoteDto) {
    return this.service.rename(user.userId, id, dto.title);
  }
  @Delete('notes/:noteId')
  delete (@CurrentUser() user: AuthUser, @Param('noteId') id: string) {
    return this.service.delete(user.userId, id);
  }
}
