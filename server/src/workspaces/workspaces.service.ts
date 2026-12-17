import {
  ForbiddenException, Injectable, NotFoundException, UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WorkspaceRole } from '../generated/prisma/client';
import { createHmac, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto';

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService, private config: ConfigService) { }

  private hashCode (code: string) {
    return createHmac('sha256', this.config.getOrThrow<string>('JOIN_CODE_SECRET'))
      .update(code.trim().toUpperCase()).digest('hex');
  }
  private generateCode () {
    return randomBytes(6).toString('base64url').toUpperCase();
  }
  private async member (workspaceId: string, userId: string) {
    const membership = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });
    if (!membership) throw new NotFoundException('Workspace not found');
    return membership;
  }
  private async owner (workspaceId: string, userId: string) {
    const membership = await this.member(workspaceId, userId);
    if (membership.role !== WorkspaceRole.OWNER) throw new ForbiddenException('Workspace owner access required');
    return membership;
  }

  async create (userId: string, dto: CreateWorkspaceDto) {
    const code = this.generateCode();
    const workspace = await this.prisma.workspace.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim(),
        ownerId: userId,
        joinCodeHash: this.hashCode(code),
        members: { create: { userId, role: WorkspaceRole.OWNER } },
      },
      select: {
        id: true, name: true, ownerId: true, createdAt: true, updatedAt: true,
        members: { select: { userId: true, role: true } },
      },
    });
    return { workspace, joinCode: code };
  }

  list (userId: string) {
    return this.prisma.workspace.findMany({
      where: { members: { some: { userId } } },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true, name: true, ownerId: true, createdAt: true, updatedAt: true, description: true,
        _count: { select: { members: true, notes: true } },
        members: { where: { userId }, select: { role: true } },
      },
    });
  }

  async get (userId: string, workspaceId: string) {
    await this.member(workspaceId, userId);
    return this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: {
        id: true, name: true, ownerId: true, createdAt: true, updatedAt: true, description: true,
        _count: { select: { members: true, notes: true } },
        members: { select: { userId: true, role: true, user: { select: { id: true, name: true, email: true } } } },
      },
    });
  }

  async update (userId: string, workspaceId: string, dto: UpdateWorkspaceDto) {
    await this.owner(workspaceId, userId);
    return this.prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        ...(dto.description !== undefined && { description: dto.description.trim() })
      },
      select: { id: true, name: true, description: true, ownerId: true, updatedAt: true },
    });
  }

  async delete (userId: string, workspaceId: string) {
    await this.owner(workspaceId, userId);
    await this.prisma.workspace.delete({ where: { id: workspaceId } });
    return { success: true };
  }

  async join (userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    if (!code) throw new UnauthorizedException('Invalid workspace code');
    const workspace = await this.prisma.workspace.findUnique({
      where: { joinCodeHash: this.hashCode(code) },
      select: { id: true, name: true },
    });
    if (!workspace) throw new UnauthorizedException('Invalid workspace code');
    await this.prisma.workspaceMember.upsert({
      where: { workspaceId_userId: { workspaceId: workspace.id, userId } },
      create: { workspaceId: workspace.id, userId, role: WorkspaceRole.MEMBER },
      update: {},
    });
    return { workspace };
  }

  async regenerateCode (userId: string, workspaceId: string) {
    await this.owner(workspaceId, userId);
    const code = this.generateCode();
    await this.prisma.workspace.update({
      where: { id: workspaceId },
      data: { joinCodeHash: this.hashCode(code) },
    });
    return { joinCode: code };
  }
}
