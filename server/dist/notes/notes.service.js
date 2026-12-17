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
exports.NotesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let NotesService = class NotesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async ensureMember(workspaceId, userId) {
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
            select: { id: true },
        });
        if (!membership)
            throw new common_1.NotFoundException('Workspace not found');
    }
    async create(userId, workspaceId, dto) {
        await this.ensureMember(workspaceId, userId);
        return this.prisma.note.create({
            data: { workspaceId, title: dto.title.trim(), content: dto.content?.trim(), createdById: userId, updatedById: userId },
            select: { id: true, workspaceId: true, title: true, content: true, createdAt: true, updatedAt: true, createdById: true },
        });
    }
    async list(userId, workspaceId) {
        await this.ensureMember(workspaceId, userId);
        return this.prisma.note.findMany({
            where: { workspaceId },
            orderBy: { updatedAt: 'desc' },
            select: { id: true, workspaceId: true, title: true, createdAt: true, updatedAt: true, createdById: true },
        });
    }
    async getAuthorizedNote(userId, noteId) {
        const note = await this.prisma.note.findFirst({
            where: { id: noteId, workspace: { members: { some: { userId } } } },
            select: { id: true, workspaceId: true, title: true, content: true, createdAt: true, updatedAt: true, createdById: true },
        });
        if (!note)
            throw new common_1.NotFoundException('Note not found');
        return note;
    }
    async get(userId, noteId) {
        return this.getAuthorizedNote(userId, noteId);
    }
    async rename(userId, noteId, title) {
        const note = await this.getAuthorizedNote(userId, noteId);
        return this.prisma.note.update({
            where: { id: note.id },
            data: { title: title.trim(), updatedById: userId },
            select: { id: true, workspaceId: true, title: true, content: true, updatedAt: true },
        });
    }
    async update(userId, noteId, dto) {
        const note = await this.getAuthorizedNote(userId, noteId);
        const content = dto.content?.trim();
        const title = dto.title?.trim();
        return this.prisma.note.update({
            where: { id: note.id },
            data: {
                ...(content !== undefined ? { content } : {}),
                ...(title !== undefined ? { title } : {}),
                updatedById: userId
            },
            select: { id: true },
        });
    }
    async delete(userId, noteId) {
        const note = await this.getAuthorizedNote(userId, noteId);
        await this.prisma.note.delete({ where: { id: note.id } });
        return { success: true };
    }
};
exports.NotesService = NotesService;
exports.NotesService = NotesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotesService);
//# sourceMappingURL=notes.service.js.map