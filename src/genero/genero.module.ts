import { Module } from '@nestjs/common';
import { dataBaseModule } from '../database/database.module.js';
import { GeneroService } from './genero.service.js';
import { GeneroController } from './genero.controller.js';
import { generoProviders } from './genero.providers.js';


@Module({
  imports: [dataBaseModule],
  controllers: [GeneroController],
  providers: [
    ...generoProviders,
    GeneroService,
  ],
})
export class GeneroModule {}