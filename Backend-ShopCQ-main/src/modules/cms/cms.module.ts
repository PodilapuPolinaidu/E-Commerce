import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CMSService } from './cms.service';
import { CMSController } from './cms.controller';
import { CmsPage } from './entities/cms-page.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CmsPage])],
  controllers: [CMSController],
  providers: [CMSService],
  exports: [CMSService],
})
export class CMSModule {} 