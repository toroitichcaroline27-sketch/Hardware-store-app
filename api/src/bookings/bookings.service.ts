import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (end <= start) {
      throw new BadRequestException('endTime must be after startTime');
    }
    if (start < new Date()) {
      throw new BadRequestException('Cannot book a time in the past');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) throw new NotFoundException('Space not found');

    // Conflict check: is there already a confirmed booking that overlaps?
    const clash = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: 'CONFIRMED',
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
    if (clash) {
      throw new ConflictException(
        'That space is already booked for this time',
      );
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, startTime: start, endTime: end },
      include: { space: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { startTime: 'asc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: 'asc' },
    });
  }
}