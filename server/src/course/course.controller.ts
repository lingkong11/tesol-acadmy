import { Controller, Get, Param, Query } from '@nestjs/common';
import { CourseService } from './course.service';

@Controller('courses')
export class CourseController {
  constructor(private courseService: CourseService) {}

  @Get()
  async list(@Query('direction') direction?: string) {
    return this.courseService.list(direction);
  }

  @Get(':id')
  async detail(@Param('id') id: string) {
    return this.courseService.detail(id);
  }
}