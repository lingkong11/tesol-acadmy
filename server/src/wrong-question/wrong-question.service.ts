import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WrongQuestionService {
  constructor(private prisma: PrismaService) {}

  // 添加错题
  async addWrongQuestion(userId: string, questionId: string) {
    const existing = await this.prisma.wrongQuestion.findFirst({
      where: { userId, questionId },
    });

    if (existing) {
      // 更新错误次数
      return this.prisma.wrongQuestion.update({
        where: { id: existing.id },
        data: {
          wrongCount: existing.wrongCount + 1,
          lastWrongAt: new Date(),
          mastered: false, // 重新标记为未掌握
        },
      });
    }

    // 创建新记录
    return this.prisma.wrongQuestion.create({
      data: { userId, questionId },
    });
  }

  // 标记为已掌握
  async markAsMastered(userId: string, questionId: string) {
    const wrongQuestion = await this.prisma.wrongQuestion.findFirst({
      where: { userId, questionId },
    });

    if (!wrongQuestion) {
      throw new NotFoundException('错题记录不存在');
    }

    return this.prisma.wrongQuestion.update({
      where: { id: wrongQuestion.id },
      data: { mastered: true },
    });
  }

  // 获取用户的错题列表
  async getUserWrongQuestions(userId: string, courseId?: string, mastered?: boolean) {
    const where: any = { userId };
    
    if (mastered !== undefined) {
      where.mastered = mastered;
    }

    return this.prisma.wrongQuestion.findMany({
      where,
      include: {
        question: {
          include: {
            course: true,
          },
        },
      },
      orderBy: [
        { mastered: 'asc' }, // 未掌握的在前
        { wrongCount: 'desc' }, // 错误次数多的在前
        { lastWrongAt: 'desc' }, // 最近错误的在前
      ],
    });
  }

  // 获取错题统计
  async getStats(userId: string) {
    const total = await this.prisma.wrongQuestion.count({ where: { userId } });
    const mastered = await this.prisma.wrongQuestion.count({ 
      where: { userId, mastered: true } 
    });
    const notMastered = total - mastered;

    // 获取所有错题并手动按课程分组
    const wrongQuestions = await this.prisma.wrongQuestion.findMany({
      where: { userId },
      include: {
        question: {
          include: {
            course: true,
          },
        },
      },
    });

    // 手动按课程分组
    const byCourse = wrongQuestions.reduce((acc, wq) => {
      const courseId = wq.question.courseId;
      if (!acc[courseId]) {
        acc[courseId] = { courseId, count: 0, courseTitle: wq.question.course?.title || '未知课程' };
      }
      acc[courseId].count++;
      return acc;
    }, {} as Record<string, { courseId: string; count: number; courseTitle: string }>);

    return {
      total,
      mastered,
      notMastered,
      masteryRate: total > 0 ? (mastered / total) * 100 : 0,
      byCourse: Object.values(byCourse),
    };
  }

  // 删除错题记录
  async removeWrongQuestion(userId: string, questionId: string) {
    const wrongQuestion = await this.prisma.wrongQuestion.findFirst({
      where: { userId, questionId },
    });

    if (!wrongQuestion) {
      throw new NotFoundException('错题记录不存在');
    }

    return this.prisma.wrongQuestion.delete({
      where: { id: wrongQuestion.id },
    });
  }

  // 获取推荐复习的错题（智能算法）
  async getReviewRecommendations(userId: string, limit: number = 10) {
    return this.prisma.wrongQuestion.findMany({
      where: { 
        userId,
        mastered: false, // 只推荐未掌握的
      },
      include: {
        question: {
          include: {
            course: true,
          },
        },
      },
      orderBy: [
        // 智能排序：错误次数多 + 最近错误的优先
        { wrongCount: 'desc' },
        { lastWrongAt: 'desc' },
      ],
      take: limit,
    });
  }
}