import { BadRequestException, Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';

type ChatHistoryItem = {
  role: 'user' | 'assistant';
  content: string;
};

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('chat')
  chat(
    @Body()
    body: {
      message?: string;
      history?: ChatHistoryItem[];
      courseId?: number;
    },
  ) {
    const message = body.message?.trim();
    if (!message) {
      throw new BadRequestException('message is required');
    }

    return this.ai.chat(message, body.history);
  }
}
