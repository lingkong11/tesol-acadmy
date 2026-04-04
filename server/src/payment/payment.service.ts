import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentService {
  constructor(private prisma: PrismaService) {}

  async createPayment(userId: string, courseId: string, paymentMethod: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new Error('课程不存在');

    const order = await this.prisma.order.create({
      data: { userId, courseId, amount: course.price, status: 'PENDING', paymentMethod },
      include: { course: true },
    });

    const paymentResult = await this.processPayment(order.id, paymentMethod);
    return { order, payment: paymentResult };
  }

  private async processPayment(orderId: string, method: string) {
    return { success: true, orderId, method, paidAt: new Date(), transactionId: 'TXN' + Date.now() };
  }

  async wechatPay(orderId: string) {
    return { codeUrl: 'weixin://wxpay/bizpayurl?pr=MockCode', orderId, expireAt: new Date(Date.now() + 30*60*1000) };
  }

  async alipay(orderId: string) {
    return { payUrl: 'https://d.alipay.com/mockUrl', orderId, expireAt: new Date(Date.now() + 30*60*1000) };
  }

  async handleCallback(orderId: string, status: string) {
    const orderStatus = status === 'SUCCESS' ? 'PAID' : 'CANCELLED';
    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: orderStatus, paidAt: status === 'SUCCESS' ? new Date() : null },
    });
  }
}
