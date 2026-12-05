import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus, Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  // Any logged-in user: ask to borrow a book
  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.userId, dto);
  }

  // Any logged-in user: see my own requests
  @Get('my')
  mine(@Req() req: any) {
    return this.service.findMine(req.user.userId);
  }

  // Librarian only: list all requests (optional ?status=PENDING)
  @Get()
  @Roles(Role.LIBRARIAN)
  findAll(@Query('status') status?: BorrowStatus) {
    return this.service.findAll(status);
  }

  // Librarian only: approve, reject, or mark returned
  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
}