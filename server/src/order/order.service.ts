import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('课程不存在');

    const existingOrder = await this.prisma.order.findFirst({
      where: { userId, courseId, status: 'PAID' },
    });
    if (existingOrder) throw new BadRequestException('您已购买过该课程');

    return this.prisma.order.create({
      data: { userId, courseId, amount: course.price },
    });
  }

  async list(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async pay(orderId: string, paymentMethod: string) {
    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID', paymentMethod, paidAt: new Date() },
    });
  }
}