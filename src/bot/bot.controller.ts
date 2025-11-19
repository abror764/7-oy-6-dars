import { Controller, Get } from '@nestjs/common';

@Controller('bot')
export class BotController {
  @Get()
  healthCheck(): string {
    return 'Bot module is working!';
  }
}
