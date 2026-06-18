import { Module } from '@nestjs/common';
import { CompanyRepositoryService } from './company-repository.service';

@Module({
  providers: [CompanyRepositoryService],
  exports: [CompanyRepositoryService],
})
export class CompanyRepositoryModule {}
