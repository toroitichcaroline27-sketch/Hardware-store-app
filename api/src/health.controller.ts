import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  root() {
    return {
      name: 'Hardware Store API',
      status: 'ok',
      try: ['/products', '/categories'],
    };
  }

  @Get('health')
  health() {
    return { status: 'ok' };
  }
}