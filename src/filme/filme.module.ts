import { Module } from '@nestjs/common';
import { FilmeController } from './filme.controller.js';
import { FilmeService } from './filme.service.js';
import { dataBaseModule } from '../database/database.module.js';
import { filmeProviders } from './filme.providers.js';
import { generoProviders } from '../genero/genero.providers.js';
import { GeneroService } from '../genero/genero.service.js';

@Module({
  imports: [dataBaseModule],
  controllers: [FilmeController],
  providers: [ ...filmeProviders,
      FilmeService,
      ...generoProviders,
      GeneroService],
})
export class FilmesModule {}

//TODO:
//1 - Criar arquivos e pastas - ok
//2 - Entity - ok
//3 - Service - OK
// 3.1 - DTOS - ok 
//4 - Controller - ok 
//5 - Module - ok 
//6 - Modificar arquivo app.module.ts - ok 