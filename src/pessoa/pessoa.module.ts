import { Module } from '@nestjs/common';
import { dataBaseModule } from '../database/database.module.js';
import { pessoaProviders } from './pessoa.providers.js';
import { PessoaService } from './pessoa.service.js';
import { PessoaController } from './pessoa.controller.js';

@Module({
  imports: [dataBaseModule],
  controllers: [PessoaController],
  providers: [
    ...pessoaProviders,
    PessoaService,
  ],
  exports: [
    ...pessoaProviders,
    PessoaService,
  ],
})
export class PessoaModule {}
