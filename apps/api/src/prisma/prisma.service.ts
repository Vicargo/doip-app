import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@doip/database';

/**
 * Wraps the shared Prisma client as an injectable NestJS service.
 * Manages the connection lifecycle with the Nest module lifecycle.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
    } catch (error) {
      // Allow the app to boot without a database (e.g. skeleton / missing creds).
      // The health endpoint will report the database as down.
      this.logger.warn(`Database connection failed at startup: ${(error as Error).message}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
