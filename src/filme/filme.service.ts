import { Inject, Injectable } from "@nestjs/common";
import { FILME } from "./filme.entity.js";
import { v4 as uuid } from 'uuid';
import { criaFilmeDTO } from "./dto/criaFilme.dto.js";
import { alteraFilmeDTO } from "./dto/alteraFilme.dto.js";
import { In, Repository } from "typeorm";
import { GENERO } from "../genero/genero.entity.js";
import { GeneroService } from "../genero/genero.service.js";

@Injectable()
export class FilmeService {
     constructor(
            @Inject('FILME_REPOSITORY')
            private filmeRepository: Repository<FILME>,
            @Inject('GENERO_REPOSITORY')
            private generoRepository: Repository<GENERO>,
            private readonly generoService: GeneroService
    ) {}


    async AdicionarFilme(dadosFilme: criaFilmeDTO) {
        let filme = new FILME();
        filme.ID = uuid()
        filme.NOME = dadosFilme.NOME;
        filme.DURACAO = dadosFilme.DURACAO;
        filme.ANO = dadosFilme.ANO;
        filme.SINOPSE = dadosFilme.SINOPSE;
        filme.genero = await this.generoService.localizaNome(dadosFilme.GENERO)

        return this.filmeRepository.save(filme)
        .then((result)=> {
            return filme.ID
        })
        .catch((error)=>{
            throw new Error('Erro ao inserir filme:',error.message);
        });
    }


    async removeFilme(id: string) {
        const filme =  await this.pesquisaId(id);

        return this.filmeRepository.remove(filme)
        .then((result)=> {
            return filme;
        })
        .catch((error)=>{
            throw new Error('Erro ao excluir filme:',error.message);
        });
    }

    async pesquisaId(id: string) {
        const possivelfilme = await this.filmeRepository.findOne({
            where: { ID: id },
        });

        if (!possivelfilme) {
            throw new Error('filme não encontrado');
        }

        return possivelfilme
    }

    async alteraFilme(id: string, dadosNovos: alteraFilmeDTO) {
        const filme = await this.pesquisaId(id);

        Object.entries(dadosNovos).forEach(
            async ([chave, valor]) => {

                if (chave === 'id') {
                    return
                }
                else if(chave === 'GENERO'){
                    filme.genero = await this.generoService.localizaNome(valor)
                }
                else if (valor === undefined) return;

                (filme as any)[chave] = valor;
            }
        )
        return this.filmeRepository.save(filme)
        .then((result)=> {
            return filme.ID;
        })
        .catch((error)=>{
            throw new Error('Erro ao alterar filme:',error.message);
        });
        
    }

    retornaFilmes(){
        return this.filmeRepository.find();
    }


}