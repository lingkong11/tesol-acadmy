import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { OrderStatus } from "@prisma/client";

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [userCount, courseCount, orderCount, revenue] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.course.count(),
      this.prisma.order.count(),
      this.prisma.order.aggregate({ _sum: { amount: true }, where: { status: OrderStatus.PAID } })
    ]);
    const recentOrders = await this.prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { nickname: true, email: true } }, course: { select: { title: true } } }
    });
    return { totalUsers: userCount, totalCourses: courseCount, totalOrders: orderCount, totalRevenue: revenue._sum.amount || 0, recentOrders };
  }

  async getUsers(page = 1, limit = 20, search?: string) {
    const where = search ? { OR: [{ nickname: { contains: search } }, { email: { contains: search } }] } : {};
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({ skip: (page - 1) * limit, take: limit, where, orderBy: { createdAt: "desc" } }),
      this.prisma.user.count({ where })
    ]);
    return { users, total, page, limit };
  }

  async getCourses(page = 1, limit = 20, direction?: string) {
    const where = direction ? { direction } : {};
    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({ skip: (page - 1) * limit, take: limit, where, orderBy: { createdAt: "desc" } }),
      this.prisma.course.count({ where })
    ]);
    return { courses, total, page, limit };
  }

  async createCourse(data: any) { return this.prisma.course.create({ data }); }
  async updateCourse(id: string, data: any) { return this.prisma.course.update({ where: { id }, data }); }
  async deleteCourse(id: string) { return this.prisma.course.delete({ where: { id } }); }

  async getOrders(page = 1, limit = 20, status?: string) {
    const where = status ? { status: status as OrderStatus } : {};
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({ skip: (page - 1) * limit, take: limit, where, orderBy: { createdAt: "desc" },
        include: { user: { select: { nickname: true, email: true } }, course: { select: { title: true } } } }),
      this.prisma.order.count({ where })
    ]);
    return { orders, total, page, limit };
  }

  async getQuestions(courseId?: string, page = 1, limit = 20) {
    const where = courseId ? { courseId } : {};
    const [questions, total] = await Promise.all([
      this.prisma.question.findMany({ skip: (page - 1) * limit, take: limit, where }),
      this.prisma.question.count({ where })
    ]);
    return { questions, total, page, limit };
  }

  async createQuestion(data: any) { return this.prisma.question.create({ data }); }
  async deleteQuestion(id: string) { return this.prisma.question.delete({ where: { id } }); }
}