import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) { }

  private async ensureMember (workspaceId: string, userId: string) {
    const membership = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      select: { id: true },
    });
    if (!membership) throw new NotFoundException('Workspace not found');
  }

  async create (userId: string, workspaceId: string, title: string) {
    await this.ensureMember(workspaceId, userId);
    return this.prisma.note.create({
      data: { workspaceId, title: title.trim(), createdById: userId, updatedById: userId },
      select: { id: true, workspaceId: true, title: true, createdAt: true, updatedAt: true, createdById: true },
    });
  }

  async list (userId: string, workspaceId: string) {
    await this.ensureMember(workspaceId, userId);
    return this.prisma.note.findMany({
      where: { workspaceId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, workspaceId: true, title: true, createdAt: true, updatedAt: true, createdById: true },
    });
  }

  private async getAuthorizedNote (userId: string, noteId: string) {
    const note = await this.prisma.note.findFirst({
      where: { id: noteId, workspace: { members: { some: { userId } } } },
      select: { id: true, workspaceId: true, title: true, createdAt: true, updatedAt: true, createdById: true },
    });
    if (!note) throw new NotFoundException('Note not found');
    return note;
  }

  async get (userId: string, noteId: string) {
    return this.getAuthorizedNote(userId, noteId);
  }

  async rename (userId: string, noteId: string, title: string) {
    const note = await this.getAuthorizedNote(userId, noteId);
    return this.prisma.note.update({
      where: { id: note.id },
      data: { title: title.trim(), updatedById: userId },
      select: { id: true, workspaceId: true, title: true, updatedAt: true },
    });
  }

  async delete (userId: string, noteId: string) {
    const note = await this.getAuthorizedNote(userId, noteId);
    await this.prisma.note.delete({ where: { id: note.id } });
    return { success: true };
  }
}
