import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_RATE_PER_DAY = 10; // KES per late day

// Which status changes are allowed.
const ALLOWED: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['RETURNED'],
  REJECTED: [],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) throw new NotFoundException('Book not found');

    const active = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: ['PENDING', 'APPROVED'] },
      },
    });
    if (active) {
      throw new ConflictException(
        'You already have an active request for this book',
      );
    }

    return this.prisma.borrowRequest.create({
      data: { userId, bookId: dto.bookId },
      include: { book: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : {},
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Borrow request not found');

    if (!ALLOWED[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change ${request.status} to ${dto.status}`,
      );
    }

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    if (dto.status === 'APPROVED') {
      data.dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
    }

    if (dto.status === 'RETURNED') {
      const returnedAt = new Date();
      data.returnedAt = returnedAt;
      data.fineAmount = calculateFine(
        request.dueDate!,
        returnedAt,
        FINE_RATE_PER_DAY,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: true },
    });
  }
}