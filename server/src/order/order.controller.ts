import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrderService } from './order.service';

@Controller('orders')
export class OrderController {
  constructor(private orderService: OrderService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(@Request() req: any, @Body('courseId') courseId: string) {
    return this.orderService.create(req.user.id, courseId);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async list(@Request() req: any) {
    return this.orderService.list(req.user.id);
  }

  @Post(':id/pay')
  @UseGuards(AuthGuard('jwt'))
  async pay(@Param('id') id: string, @Body('paymentMethod') paymentMethod: string) {
    return this.orderService.pay(id, paymentMethod);
  }
}