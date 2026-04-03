import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async list(direction?: string) {
    const where = direction ? { direction } : {};
    return this.prisma.course.findMany({
      where: { ...where, status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async detail(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        chapters: {
          orderBy: { sortOrder: 'asc' },
          include: { lessons: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
    if (!course) throw new NotFoundException('课程不存在');
    return course;
  }
}