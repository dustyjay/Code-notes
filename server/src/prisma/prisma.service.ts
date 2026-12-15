import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

/**
 * The single Prisma client for the API. Feature services inject this and use the
 * generated, fully typed query API; migrations live in `backend/prisma`.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService) {
    const connectionString = config.get<string>('DATABASE_URL');
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set. Copy backend/.env.example to backend/.env first.');
    }
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit (): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to PostgreSQL database');
  }

  async onModuleDestroy (): Promise<void> {
    await this.$disconnect();
  }
}
