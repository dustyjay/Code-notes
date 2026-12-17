import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CreateNoteDto, UpdateNoteDto } from './dto';
import { NotesService } from './notes.service';
import type { AuthUser } from 'src/auth/current-user.decorator';
import { CurrentUser } from 'src/auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller()
export class NotesController {
  constructor(private service: NotesService) { }

  @Post('workspaces/:workspaceId/notes')
  create (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string, @Body() dto: CreateNoteDto) {
    return this.service.create(user.id, id, dto);
  }
  @Get('workspaces/:workspaceId/notes')
  list (@CurrentUser() user: AuthUser, @Param('workspaceId') id: string) {
    return this.service.list(user.id, id);
  }
  @Get('notes/:noteId')
  get (@CurrentUser() user: AuthUser, @Param('noteId') id: string) {
    return this.service.get(user.id, id);
  }
  @Patch('notes/:noteId')
  updateContent (@CurrentUser() user: AuthUser, @Param('noteId') id: string, @Body() dto: UpdateNoteDto) {
    return this.service.update(user.id, id, dto);
  }
  @Delete('notes/:noteId')
  delete (@CurrentUser() user: AuthUser, @Param('noteId') id: string) {
    return this.service.delete(user.id, id);
  }
}
