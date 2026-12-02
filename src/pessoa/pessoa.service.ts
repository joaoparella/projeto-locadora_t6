import { Inject, Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { v4 as uuid } from 'uuid';
import { PESSOA } from "./pessoa.entity.js";
import { CriaPessoaDTO } from "./dto/criaPessoa.dto.js";
import { AlteraPessoaDTO } from "./dto/alteraPessoa.dto.js";

@Injectable()
export class PessoaService {
    constructor(
        @Inject('PESSOA_REPOSITORY')
        private pessoaRepository: Repository<PESSOA>,
    ) {}

    async localizaID(id: string): Promise<PESSOA> {
        const pessoa = await this.pessoaRepository.findOne({
            where: { ID: id },
        });
        if (!pessoa) {
            throw new Error('Pessoa não encontrada');
        }
        return pessoa;
    }

    async localizaNome(nome: string): Promise<PESSOA> {
        const pessoa = await this.pessoaRepository.findOne({
            where: { NOME: nome },
        });
        if (!pessoa) {
            throw new Error('Pessoa não encontrada');
        }
        return pessoa;
    }

    async listarTodos(): Promise<PESSOA[]> {
        return this.pessoaRepository.find();
    }

    async criarEntidade(dados: Partial<CriaPessoaDTO>): Promise<PESSOA> {
        const pessoa = new PESSOA();
        pessoa.ID = uuid();
        if (dados.NOME !== undefined) pessoa.NOME = dados.NOME;
        if (dados.NASCIMENTO !== undefined) pessoa.NASCIMENTO = dados.NASCIMENTO;
        if (dados.PAIS !== undefined) pessoa.PAIS = dados.PAIS;

        return this.pessoaRepository.save(pessoa);
    }

    async inserir(dados: CriaPessoaDTO): Promise<any> {
        return this.criarEntidade(dados)
            .then((pessoa) => {
                return {
                    data: pessoa.ID,
                    message: "Pessoa criada com sucesso"
                };
            })
            .catch((error) => {
                throw new Error(`Erro ao inserir pessoa: ${error.message}`);
            });
    }

    async alterar(id: string, dados: AlteraPessoaDTO): Promise<any> {
        const pessoa = await this.localizaID(id);

        Object.entries(dados).forEach(([chave, valor]) => {
            if (chave === 'ID' || chave === 'id') return;
            if (valor === undefined) return;
            (pessoa as any)[chave] = valor;
        });

        return this.pessoaRepository.save(pessoa)
            .then(() => {
                return {
                    data: pessoa.ID,
                    message: "Pessoa alterada com sucesso"
                };
            })
            .catch((error) => {
                throw new Error(`Erro ao alterar pessoa: ${error.message}`);
            });
    }

    async remover(id: string): Promise<any> {
        const pessoa = await this.localizaID(id);

        return this.pessoaRepository.remove(pessoa)
            .then(() => {
                return {
                    data: pessoa.ID,
                    message: "Pessoa excluída com sucesso"
                };
            })
            .catch((error) => {
                throw new Error(`Erro ao excluir pessoa: ${error.message}`);
            });
    }
}
