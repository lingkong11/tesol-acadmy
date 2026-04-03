import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NoteService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: { courseId?: string; lessonId?: string; content: string }) {
    return this.prisma.note.create({
      data: { userId, ...data },
    });
  }

  async findAll(userId: string, courseId?: string) {
    return this.prisma.note.findMany({
      where: { userId, courseId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId: string) {
    const note = await this.prisma.note.findFirst({
      where: { id, userId },
    });
    if (!note) throw new NotFoundException('笔记不存在');
    return note;
  }

  async update(id: string, userId: string, content: string) {
    await this.findById(id, userId); // 验证存在
    return this.prisma.note.update({
      where: { id },
      data: { content },
    });
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    return this.prisma.note.delete({ where: { id } });
  }
}