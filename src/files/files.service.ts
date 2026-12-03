import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { FILES } from './files.entity.js';

@Injectable()
export class FilesService {
  constructor(
    @Inject('FILES_REPOSITORY')
    private filesRepository: Repository<FILES>,
  ) {}

  async salvarDados(file: Express.Multer.File, _req: Request) {
    if (!file) {
      throw new BadRequestException('Nenhum arquivo foi enviado no campo "arquivo".');
    }

    const arquivo = new FILES();
    const [id] = file.filename.split('_id_');

    arquivo.ID = id;
    arquivo.FILENAME = file.originalname;
    arquivo.CONTENTLENGTH = String(file.size);
    arquivo.CONTENTTYPE = file.mimetype;
    arquivo.URL = file.filename;

    return this.filesRepository
      .save(arquivo)
      .then(() => {
        return {
          data: arquivo.ID,
          message: 'Arquivo inserido!',
        };
      })
      .catch((error) => {
        return {
          data: '',
          message: 'Houve um erro ao cadastrar. ' + error.message,
        };
      });
  }

  async listarTodos(): Promise<FILES[]> {
    return this.filesRepository.find();
  }

  async validaArquivo(ID: string): Promise<boolean> {
    if (!ID) {
      return false;
    }
    const possivelArquivo = await this.filesRepository.findOne({
      where: { ID },
    });
    return possivelArquivo !== null;
  }

  async localizar(ID: string): Promise<FILES | null> {
    const possivelArquivo = await this.filesRepository.findOne({
      where: { ID },
    });
    return possivelArquivo;
  }
}
