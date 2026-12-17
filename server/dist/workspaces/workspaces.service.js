"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspacesService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_1 = require("../generated/prisma/client");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../prisma/prisma.service");
let WorkspacesService = class WorkspacesService {
    prisma;
    config;
    constructor(prisma, config) {
        this.prisma = prisma;
        this.config = config;
    }
    hashCode(code) {
        return (0, crypto_1.createHmac)('sha256', this.config.getOrThrow('JOIN_CODE_SECRET'))
            .update(code.trim().toUpperCase()).digest('hex');
    }
    generateCode() {
        return (0, crypto_1.randomBytes)(6).toString('base64url').toUpperCase();
    }
    async member(workspaceId, userId) {
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
        });
        if (!membership)
            throw new common_1.NotFoundException('Workspace not found');
        return membership;
    }
    async owner(workspaceId, userId) {
        const membership = await this.member(workspaceId, userId);
        if (membership.role !== client_1.WorkspaceRole.OWNER)
            throw new common_1.ForbiddenException('Workspace owner access required');
        return membership;
    }
    async create(userId, dto) {
        const code = this.generateCode();
        const workspace = await this.prisma.workspace.create({
            data: {
                name: dto.name.trim(),
                description: dto.description?.trim(),
                ownerId: userId,
                joinCodeHash: this.hashCode(code),
                members: { create: { userId, role: client_1.WorkspaceRole.OWNER } },
            },
            select: {
                id: true, name: true, ownerId: true, createdAt: true, updatedAt: true,
                members: { select: { userId: true, role: true } },
            },
        });
        return { workspace, joinCode: code };
    }
    list(userId) {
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
    async get(userId, workspaceId) {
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
    async update(userId, workspaceId, dto) {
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
    async delete(userId, workspaceId) {
        await this.owner(workspaceId, userId);
        await this.prisma.workspace.delete({ where: { id: workspaceId } });
        return { success: true };
    }
    async join(userId, rawCode) {
        const code = rawCode.trim().toUpperCase();
        if (!code)
            throw new common_1.UnauthorizedException('Invalid workspace code');
        const workspace = await this.prisma.workspace.findUnique({
            where: { joinCodeHash: this.hashCode(code) },
            select: { id: true, name: true },
        });
        if (!workspace)
            throw new common_1.UnauthorizedException('Invalid workspace code');
        await this.prisma.workspaceMember.upsert({
            where: { workspaceId_userId: { workspaceId: workspace.id, userId } },
            create: { workspaceId: workspace.id, userId, role: client_1.WorkspaceRole.MEMBER },
            update: {},
        });
        return { workspace };
    }
    async regenerateCode(userId, workspaceId) {
        await this.owner(workspaceId, userId);
        const code = this.generateCode();
        await this.prisma.workspace.update({
            where: { id: workspaceId },
            data: { joinCodeHash: this.hashCode(code) },
        });
        return { joinCode: code };
    }
};
exports.WorkspacesService = WorkspacesService;
exports.WorkspacesService = WorkspacesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, config_1.ConfigService])
], WorkspacesService);
//# sourceMappingURL=workspaces.service.js.map