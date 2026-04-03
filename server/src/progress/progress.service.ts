import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async getCourseProgress(userId: string, courseId: string) {
    const chapters = await this.prisma.chapter.findMany({
      where: { courseId },
      include: { lessons: { include: { progresses: { where: { userId } } } } },
    });

    let completedLessons = 0;
    let totalLessons = 0;

    chapters.forEach(ch => {
      ch.lessons.forEach(l => {
        totalLessons++;
        if (l.progresses.some(p => p.status === 'COMPLETED')) {
          completedLessons++;
        }
      });
    });

    return { completedLessons, totalLessons, progress: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0 };
  }

  async getMyCourses(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId, status: 'PAID' },
      include: { course: true },
    });

    const courses = [];
    for (const order of orders) {
      const progress = await this.getCourseProgress(userId, order.courseId);
      courses.push({ course: order.course, ...progress });
    }
    return courses;
  }

  async updateProgress(userId: string, lessonId: string, watchedSeconds: number, status: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) return null;

    return this.prisma.progress.upsert({
      where: { Progress_userId_lessonId: { userId, lessonId } },
      create: { userId, courseId: null, chapterId: lesson.chapterId, lessonId, watchedSeconds, status: status as any },
      update: { watchedSeconds, status: status as any, completedAt: status === 'COMPLETED' ? new Date() : undefined },
    });
  }
}