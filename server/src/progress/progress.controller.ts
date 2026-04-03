import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProgressService } from './progress.service';

@Controller('progress')
export class ProgressController {
  constructor(private progressService: ProgressService) {}

  @Get('my-courses')
  @UseGuards(AuthGuard('jwt'))
  async getMyCourses(@Request() req: any) {
    return this.progressService.getMyCourses(req.user.id);
  }

  @Get(':courseId')
  @UseGuards(AuthGuard('jwt'))
  async getCourseProgress(@Request() req: any, @Param('courseId') courseId: string) {
    return this.progressService.getCourseProgress(req.user.id, courseId);
  }

  @Post('lesson/:lessonId')
  @UseGuards(AuthGuard('jwt'))
  async updateProgress(
    @Request() req: any,
    @Param('lessonId') lessonId: string,
    @Body() body: { watchedSeconds: number; status: string },
  ) {
    return this.progressService.updateProgress(req.user.id, lessonId, body.watchedSeconds, body.status);
  }
}