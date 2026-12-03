import { Controller, Get, NotFoundException, Param, Post, Req, Res, UploadedFile, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import * as fs from 'node:fs';
import * as path from 'node:path';
import multerConfig, { UPLOAD_DIR } from './multer-config.js';
import { FilesService } from './files.service.js';

@Controller('files')
@ApiTags('files')
export class FilesController {
  constructor(private readonly fileService: FilesService) { }

  @Post()
  @UseInterceptors(FileInterceptor('arquivo', multerConfig))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        arquivo: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['arquivo'],
    },
  })
  async uploadArquivo(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    return this.fileService.salvarDados(file, req);
  }

  @Get()
  async listarArquivos() {
    return this.fileService.listarTodos();
  }

  @Get(':imgid')
  async retornaArquivo(@Param('imgid') image: string, @Res() res: Response) {
    const img = await this.fileService.localizar(image);

    if (img && fs.existsSync(path.join(UPLOAD_DIR, img.URL))) {
      return res.sendFile(img.URL, { root: UPLOAD_DIR });
    }

    if (fs.existsSync(path.join(UPLOAD_DIR, 'padrao.png'))) {
      return res.sendFile('padrao.png', { root: UPLOAD_DIR });
    }

    throw new NotFoundException('Arquivo não encontrado');
  }
}
