import { Module } from '@nestjs/common';
import { dataBaseModule } from '../database/database.module.js';
import { filesProviders } from './files.providers.js';
import { FilesService } from './files.service.js';
import { FilesController } from './files.controller.js';

@Module({
  imports: [dataBaseModule],
  controllers: [FilesController],
  providers: [...filesProviders, FilesService],
  exports: [...filesProviders, FilesService],
})
export class FilesModule {}
