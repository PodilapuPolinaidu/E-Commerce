import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BackendDataController } from './backend-data.controller';
import { BackendDataService } from './backend-data.service';
import { Color } from './entities/color.entity';
import { Fabric } from './entities/fabric.entity';
import { AccessoryType } from './entities/accessory-type.entity';
import { Size } from './entities/size.entity';
import { FitType } from './entities/fit-type.entity';
import { SleeveType } from './entities/sleeve-type.entity';
import { Pattern } from './entities/pattern.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Color, Fabric, AccessoryType, Size, FitType, SleeveType, Pattern]),
  ],
  controllers: [BackendDataController],
  providers: [BackendDataService],
  exports: [BackendDataService],
})
export class BackendDataModule {} 