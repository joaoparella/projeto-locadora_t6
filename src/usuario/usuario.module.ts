import { Module } from '@nestjs/common';
import { dataBaseModule } from '../database/database.module.js';
import { UsuarioController } from './usuario.controller.js';
import { usuariosCadastrados } from './usuario.service.js';
import { usuarioProviders } from './usuario.providers.js';
import { pessoaProviders } from '../pessoa/pessoa.providers.js';
import { PessoaService } from '../pessoa/pessoa.service.js';
import { emailUnicoValidator } from './validator/emailUnico.validator.js';
import { senhaForteValidator } from './validator/senhaForte.validator.js';

@Module({
  imports: [dataBaseModule],
  controllers: [UsuarioController],
  providers: [
    ...usuarioProviders,
    ...pessoaProviders,
    PessoaService,
    usuariosCadastrados,
    emailUnicoValidator,
    senhaForteValidator,
  ],
})
export class UsuarioModule {}
