import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { UsuarioModule } from './usuario/usuario.module.js';
import { FilmesModule } from './filme/filme.module.js';
import { GeneroModule } from './genero/genero.module.js';
import { PessoaModule } from './pessoa/pessoa.module.js';
import { FilesModule } from './files/files.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [UsuarioModule, FilmesModule, GeneroModule, PessoaModule, FilesModule],
  controllers: [],
  providers: [],
})
export class AppModule { }
