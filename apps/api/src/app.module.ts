import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { DiscoveryModule } from './engines/discovery/discovery.module';
import { CompanyRepositoryModule } from './engines/company-repository/company-repository.module';
import { EnrichmentModule } from './engines/enrichment/enrichment.module';
import { AuditModule } from './engines/audit/audit.module';
import { ScoringModule } from './engines/scoring/scoring.module';
import { OpportunityModule } from './engines/opportunity/opportunity.module';
import { ReportingModule } from './engines/reporting/reporting.module';

/**
 * Root module. Each of the 7 logical engines (SYSTEM_DESIGN.md) is an isolated
 * NestJS module. Cross-engine logic must not leak across these boundaries.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    // 7 engines
    DiscoveryModule,
    CompanyRepositoryModule,
    EnrichmentModule,
    AuditModule,
    ScoringModule,
    OpportunityModule,
    ReportingModule,
  ],
})
export class AppModule {}
