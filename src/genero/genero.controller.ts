import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { GeneroService } from './genero.service.js';
import { GENERO } from './genero.entity.js';
import { CriaGeneroDTO } from './dto/criaGenero.dto.js';
import { ApiTags } from '@nestjs/swagger';
import { AlteraGeneroDTO } from './dto/atualizaGenero.dto.js';

@Controller('/genero')
@ApiTags('genero')
export class GeneroController {
    constructor(private readonly generoService: GeneroService) {}

    @Get('listar')
    async listar(): Promise<GENERO[]> {
        return await this.generoService.listarTodos();
    }

    @Post('')
    async criaGenero(@Body() dados: CriaGeneroDTO): Promise<any> {
        return await this.generoService.inserir(dados);
    }

    @Put(':id')
    async alterarGenero(@Body() dados: AlteraGeneroDTO, @Param('id') id: string): Promise<any> {
        return await this.generoService.alterar(id, dados);
    }

    @Delete(':id')
    async removerGenero(@Param('id') id: string): Promise<any> {
        return await this.generoService.remover(id);
    }
}