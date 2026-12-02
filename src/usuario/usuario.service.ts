import { Inject, Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { v4 as uuid } from 'uuid';
import { USUARIO } from "./usuario.entity.js";
import { criaUsuarioDTO } from "./dto/criaUsuario.dto.js";
import { alteraUsuarioDTO } from "./dto/alteraUsuario.dto.js";
import { PESSOA } from "../pessoa/pessoa.entity.js";
import { PessoaService } from "../pessoa/pessoa.service.js";

@Injectable()
export class usuariosCadastrados {
    constructor(
        @Inject('USUARIO_REPOSITORY')
        private usuarioRepository: Repository<USUARIO>,
        @Inject('PESSOA_REPOSITORY')
        private pessoaRepository: Repository<PESSOA>,
        private readonly pessoaService: PessoaService,
    ) {}

    async adicionaUsuario(dadosUsuario: criaUsuarioDTO): Promise<string> {
        const usuario = new USUARIO();
        usuario.ID = uuid();
        usuario.EMAIL = dadosUsuario.EMAIL;
        usuario.TELEFONE = dadosUsuario.TELEFONE;
        usuario.CIDADE = dadosUsuario.CIDADE;
        usuario.ENDERECO = dadosUsuario.ENDERECO;
        usuario.trocaSenha(dadosUsuario.SENHA);

        if (dadosUsuario.CEP !== undefined) {
            usuario.CEP = dadosUsuario.CEP;
        }
        if (dadosUsuario.ASSINATURA !== undefined) {
            usuario.ASSINATURA = new Date(dadosUsuario.ASSINATURA);
        }
        if (dadosUsuario.FOTO !== undefined) {
            usuario.FOTO = dadosUsuario.FOTO;
        }

        if (dadosUsuario.IDPESSOA) {
            usuario.pessoa = await this.pessoaService.localizaID(dadosUsuario.IDPESSOA);
        } else if (dadosUsuario.NOME || dadosUsuario.NASCIMENTO || dadosUsuario.PAIS) {
            usuario.pessoa = await this.pessoaService.criarEntidade({
                NOME: dadosUsuario.NOME,
                NASCIMENTO: dadosUsuario.NASCIMENTO,
                PAIS: dadosUsuario.PAIS,
            });
        }

        return this.usuarioRepository.save(usuario)
            .then(() => {
                return usuario.ID;
            })
            .catch((error) => {
                throw new Error(`Erro ao inserir usuário: ${error.message}`);
            });
    }

    async retornaUsuarios(): Promise<USUARIO[]> {
        return this.usuarioRepository.find({
            relations: { pessoa: true },
        });
    }

    async retornaUsuarioID(id: string): Promise<USUARIO> {
        const possivelUsuario = await this.usuarioRepository.findOne({
            where: { ID: id },
            relations: { pessoa: true },
        });
        if (!possivelUsuario) {
            throw new Error('Usuario não localizado');
        }
        return possivelUsuario;
    }

    async validaEmail(email: string): Promise<boolean> {
        if (!email) {
            return false;
        }
        const possivelUsuario = await this.usuarioRepository.findOne({
            where: { EMAIL: email },
        });
        return possivelUsuario !== null;
    }

    async atualizaUsuario(id: string, dadosAtualizacao: alteraUsuarioDTO): Promise<string> {
        const possivelUsuario = await this.retornaUsuarioID(id);

        if (possivelUsuario.ASSINATURA instanceof Date && isNaN(possivelUsuario.ASSINATURA.getTime())) {
            (possivelUsuario as any).ASSINATURA = null;
        }

        let atualizouPessoa = false;

        for (const [chave, valor] of Object.entries(dadosAtualizacao)) {
            if (chave === 'ID' || chave === 'id' || valor === undefined) {
                continue;
            }

            if (chave === 'SENHA') {
                possivelUsuario.trocaSenha(valor);
                continue;
            }

            if (chave === 'ASSINATURA') {
                possivelUsuario.ASSINATURA = new Date(valor);
                continue;
            }

            if (chave === 'IDPESSOA') {
                possivelUsuario.pessoa = await this.pessoaService.localizaID(valor);
                continue;
            }

            if (chave === 'NOME' || chave === 'NASCIMENTO' || chave === 'PAIS') {
                if (!possivelUsuario.pessoa) {
                    possivelUsuario.pessoa = new PESSOA();
                    possivelUsuario.pessoa.ID = uuid();
                }
                (possivelUsuario.pessoa as any)[chave] = valor;
                atualizouPessoa = true;
                continue;
            }

            (possivelUsuario as any)[chave] = valor;
        }

        if (atualizouPessoa && possivelUsuario.pessoa) {
            await this.pessoaRepository.save(possivelUsuario.pessoa);
        }

        return this.usuarioRepository.save(possivelUsuario)
            .then(() => {
                return possivelUsuario.ID;
            })
            .catch((error) => {
                throw new Error(`Erro ao alterar usuário: ${error.message}`);
            });
    }

    async apagaUsuario(id: string): Promise<USUARIO> {
        const possivelUsuario = await this.retornaUsuarioID(id);

        return this.usuarioRepository.remove(possivelUsuario)
            .then(() => {
                return possivelUsuario;
            })
            .catch((error) => {
                throw new Error(`Erro ao excluir usuário: ${error.message}`);
            });
    }

    async buscaEmail(email: string): Promise<USUARIO> {
        const possivelUsuario = await this.usuarioRepository.findOne({
            where: { EMAIL: email },
            relations: { pessoa: true },
        });
        if (!possivelUsuario) {
            throw new Error('Usuario não localizado');
        }
        return possivelUsuario;
    }

    async validaLogin(email: string, senha: string): Promise<USUARIO | null> {
        try {
            const possivelUsuario = await this.buscaEmail(email);
            if (possivelUsuario.login(senha)) {
                return possivelUsuario;
            }
            return null;
        } catch {
            return null;
        }
    }
}
