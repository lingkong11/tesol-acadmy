import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NoteService } from './note.service';

@Controller('notes')
export class NoteController {
  constructor(private noteService: NoteService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async list(@Request() req: any, @Query('courseId') courseId?: string) {
    return this.noteService.findAll(req.user.id, courseId);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(@Request() req: any, @Body() body: { courseId?: string; lessonId?: string; content: string }) {
    return this.noteService.create(req.user.id, body);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  async update(@Request() req: any, @Param('id') id: string, @Body('content') content: string) {
    return this.noteService.update(id, req.user.id, content);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  async delete(@Request() req: any, @Param('id') id: string) {
    return this.noteService.delete(id, req.user.id);
  }
}