import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PessoaService } from './pessoa.service.js';
import { PESSOA } from './pessoa.entity.js';
import { CriaPessoaDTO } from './dto/criaPessoa.dto.js';
import { AlteraPessoaDTO } from './dto/alteraPessoa.dto.js';

@Controller('/pessoa')
@ApiTags('pessoa')
export class PessoaController {
    constructor(private readonly pessoaService: PessoaService) {}

    @Get('listar')
    async listar(): Promise<PESSOA[]> {
        return await this.pessoaService.listarTodos();
    }

    @Get(':id')
    async buscarPorId(@Param('id') id: string): Promise<PESSOA> {
        return await this.pessoaService.localizaID(id);
    }

    @Post('')
    async criaPessoa(@Body() dados: CriaPessoaDTO): Promise<any> {
        return await this.pessoaService.inserir(dados);
    }

    @Put(':id')
    async alterarPessoa(@Body() dados: AlteraPessoaDTO, @Param('id') id: string): Promise<any> {
        return await this.pessoaService.alterar(id, dados);
    }

    @Delete(':id')
    async removerPessoa(@Param('id') id: string): Promise<any> {
        return await this.pessoaService.remover(id);
    }
}
