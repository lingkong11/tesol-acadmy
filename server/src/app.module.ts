import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { PaymentModule } from './payment/payment.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { CourseModule } from './course/course.module';
import { OrderModule } from './order/order.module';
import { ProgressModule } from './progress/progress.module';
import { NoteModule } from './note/note.module';
import { QuestionModule } from './question/question.module';
import { WrongQuestionModule } from './wrong-question/wrong-question.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UserModule,
    CourseModule,
    OrderModule,
    ProgressModule,
    NoteModule,
    QuestionModule,
    WrongQuestionModule,
    PaymentModule,
    AdminModule,
    PaymentModule,
  ],
})
export class AppModule {}

