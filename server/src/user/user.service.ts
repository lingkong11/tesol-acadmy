import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, phone: true, nickname: true, avatar: true,
        userType: true, direction: true, createdAt: true,
      },
    });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }

  async update(id: string, data: { nickname?: string; avatar?: string; direction?: string }) {
    return this.prisma.user.update({ where: { id }, data });
  }
}