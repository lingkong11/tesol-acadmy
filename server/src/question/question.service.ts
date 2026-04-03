import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionService {
  constructor(private prisma: PrismaService) {}

  // 获取课程的题目列表
  async findByCourse(courseId: string, chapterId?: string) {
    const where: any = { courseId };
    if (chapterId) where.chapterId = chapterId;
    return this.prisma.question.findMany({
      where,
      orderBy: [{ difficulty: 'asc' }, { createdAt: 'desc' }],
    });
  }

  // 获取单个题目
  async findById(id: string) {
    const question = await this.prisma.question.findUnique({ where: { id } });
    if (!question) throw new NotFoundException('题目不存在');
    return question;
  }

  // 提交答案并评分
  async submitAnswer(questionId: string, userAnswer: string) {
    const question = await this.findById(questionId);
    
    // 计算是否正确（忽略大小写，前后方空格）
    let isCorrect = false;
    if (question.type === 'CHOICE' || question.type === 'TRUE_FALSE') {
      const userAns = userAnswer.trim().toLowerCase();
      const correctAns = question.answer.trim().toLowerCase();
      isCorrect = userAns === correctAns;
    }
    
    return {
      question,
      userAnswer,
      isCorrect,
      correctAnswer: question.answer,
      explanation: question.explanation,
    };
  }

  // 随机获取练习题（用于AI智能出题）
  async getRandomQuestions(courseId: string, count: number = 10) {
    return this.prisma.$queryRaw`
      SELECT * FROM "Question" 
      WHERE "courseId" = ${courseId} 
      ORDER BY RANDOM() 
      LIMIT ${count}
    `;
  }

  // 统计正确率
  async getUserStats(userId: string, courseId?: string) {
    // 这里简化处理，实际需要单独的答题记录表
    return {
      totalAnswered: 0,
      correctRate: 0,
    };
  }
}