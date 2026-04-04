import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminService } from "./admin.service";

@Controller("admin")
@UseGuards(AuthGuard("jwt"))
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get("dashboard")
  async dashboard() { return this.adminService.getDashboardStats() }

  @Get("users")
  async users(@Query("page") page = 1, @Query("limit") limit = 20, @Query("search") search?: string) {
    return this.adminService.getUsers(Number(page), Number(limit), search)
  }

  @Get("courses")
  async courses(@Query("page") page = 1, @Query("limit") limit = 20, @Query("direction") direction?: string) {
    return this.adminService.getCourses(Number(page), Number(limit), direction)
  }

  @Post("courses")
  async createCourse(@Body() data: any) { return this.adminService.createCourse(data) }

  @Put("courses/:id")
  async updateCourse(@Param("id") id: string, @Body() data: any) { return this.adminService.updateCourse(id, data) }

  @Delete("courses/:id")
  async deleteCourse(@Param("id") id: string) { return this.adminService.deleteCourse(id) }

  @Get("orders")
  async orders(@Query("page") page = 1, @Query("limit") limit = 20, @Query("status") status?: string) {
    return this.adminService.getOrders(Number(page), Number(limit), status)
  }

  @Get("questions")
  async questions(@Query("courseId") courseId?: string, @Query("page") page = 1, @Query("limit") limit = 20) {
    return this.adminService.getQuestions(courseId, Number(page), Number(limit))
  }

  @Post("questions")
  async createQuestion(@Body() data: any) { return this.adminService.createQuestion(data) }

  @Delete("questions/:id")
  async deleteQuestion(@Param("id") id: string) { return this.adminService.deleteQuestion(id) }
}
