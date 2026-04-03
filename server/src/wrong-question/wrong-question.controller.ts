import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WrongQuestionService } from './wrong-question.service';

@Controller('wrong-questions')
export class WrongQuestionController {
  constructor(private wrongQuestionService: WrongQuestionService) {}

  // 获取用户的错题列表
  @Get()
  @UseGuards(AuthGuard('jwt'))
  async list(
    @Request() req: any,
    @Query('courseId') courseId?: string,
    @Query('mastered') mastered?: string,
  ) {
    const masteredBool = mastered === 'true' ? true : mastered === 'false' ? false : undefined;
    return this.wrongQuestionService.getUserWrongQuestions(
      req.user.id,
      courseId,
      masteredBool,
    );
  }

  // 获取错题统计
  @Get('stats')
  @UseGuards(AuthGuard('jwt'))
  async stats(@Request() req: any) {
    return this.wrongQuestionService.getStats(req.user.id);
  }

  // 获取推荐复习的错题
  @Get('recommendations')
  @UseGuards(AuthGuard('jwt'))
  async recommendations(
    @Request() req: any,
    @Query('limit') limit?: string,
  ) {
    return this.wrongQuestionService.getReviewRecommendations(
      req.user.id,
      limit ? parseInt(limit) : 10,
    );
  }

  // 添加错题
  @Post()
  @UseGuards(AuthGuard('jwt'))
  async add(
    @Request() req: any,
    @Body() body: { questionId: string },
  ) {
    return this.wrongQuestionService.addWrongQuestion(
      req.user.id,
      body.questionId,
    );
  }

  // 标记为已掌握
  @Post(':questionId/mastered')
  @UseGuards(AuthGuard('jwt'))
  async markAsMastered(
    @Request() req: any,
    @Param('questionId') questionId: string,
  ) {
    return this.wrongQuestionService.markAsMastered(
      req.user.id,
      questionId,
    );
  }

  // 删除错题记录
  @Delete(':questionId')
  @UseGuards(AuthGuard('jwt'))
  async remove(
    @Request() req: any,
    @Param('questionId') questionId: string,
  ) {
    return this.wrongQuestionService.removeWrongQuestion(
      req.user.id,
      questionId,
    );
  }
}