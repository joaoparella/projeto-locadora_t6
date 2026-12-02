import { DataSource } from 'typeorm';
import { PESSOA } from './pessoa.entity.js';

export const pessoaProviders = [
  {
    provide: 'PESSOA_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(PESSOA),
    inject: ['DATA_SOURCE'],
  },
];
