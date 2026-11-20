import { DataSource } from 'typeorm';
import { GENERO } from './genero.entity.js';


export const generoProviders = [
  {
    provide: 'GENERO_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(GENERO),
    inject: ['DATA_SOURCE'],
  },
];