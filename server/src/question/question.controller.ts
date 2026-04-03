import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { QuestionService } from './question.service';

@Controller('questions')
export class QuestionController {
  constructor(private questionService: QuestionService) {}

  // 获取课程题目列表
  @Get('course/:courseId')
  async list(
    @Param('courseId') courseId: string,
    @Query('chapterId') chapterId?: string,
  ) {
    return this.questionService.findByCourse(courseId, chapterId);
  }

  // 获取单个题目
  @Get(':id')
  async get(@Param('id') id: string) {
    return this.questionService.findById(id);
  }

  // 提交答案
  @Post('submit/:id')
  async submit(
    @Param('id') id: string,
    @Body() body: { userAnswer: string },
  ) {
    return this.questionService.submitAnswer(id, body.userAnswer);
  }

  // AI随机出题
  @Get('random/:courseId')
  async random(
    @Param('courseId') courseId: string,
    @Query('count') count?: string,
  ) {
    return this.questionService.getRandomQuestions(courseId, count ? parseInt(count) : 10);
  }
}