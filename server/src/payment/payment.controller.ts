import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('create')
  @UseGuards(AuthGuard('jwt'))
  async createPayment(@Request() req: any, @Body() body: { courseId: string; paymentMethod: string }) {
    return this.paymentService.createPayment(req.user.id, body.courseId, body.paymentMethod);
  }

  @Post('wechat/:orderId')
  @UseGuards(AuthGuard('jwt'))
  async wechatPay(@Param('orderId') orderId: string) { return this.paymentService.wechatPay(orderId); }

  @Post('alipay/:orderId')
  @UseGuards(AuthGuard('jwt'))
  async alipay(@Param('orderId') orderId: string) { return this.paymentService.alipay(orderId); }

  @Post('callback/:orderId')
  async callback(@Param('orderId') orderId: string, @Body() body: { status: string }) {
    return this.paymentService.handleCallback(orderId, body.status);
  }
}
