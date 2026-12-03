import { Inject, Injectable } from "@nestjs/common";
import { Like, Repository } from "typeorm";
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
    ) { }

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

    // =========================================================================
    // RELATÓRIOS — EXEMPLOS DAS DIFERENTES FORMAS DE FAZER SELECT NO TYPEORM
    // =========================================================================

    /**
     * FORMA 1: Repository.find() com `select`, `where` (operador Like), `relations` e `order`.
     * Ideal para consultas simples sem precisar escrever SQL manualmente.
     */
    async relatorioPorCidade(cidade?: string): Promise<USUARIO[]> {
        return this.usuarioRepository.find({
            select: {
                ID: true,
                EMAIL: true,
                TELEFONE: true,
                CIDADE: true,
                ENDERECO: true,
                CEP: true,
                ASSINATURA: true,
                pessoa: {
                    ID: true,
                    NOME: true,
                    PAIS: true,
                },
            },
            relations: { pessoa: true },
            where: cidade ? { CIDADE: Like(`%${cidade}%`) } : undefined,
            order: {
                CIDADE: 'ASC',
                EMAIL: 'ASC',
            },
        });
    }

    /**
     * FORMA 2: QueryBuilder com `leftJoinAndSelect`, `select` parcial e filtros dinâmicos (`andWhere`).
     * Ideal para consultas com filtros opcionais e joins mais flexíveis.
     */
    async relatorioCompletoQueryBuilder(pais?: string, nome?: string): Promise<USUARIO[]> {
        const qb = this.usuarioRepository
            .createQueryBuilder('u')
            .leftJoinAndSelect('u.pessoa', 'p')
            .select([
                'u.ID',
                'u.EMAIL',
                'u.CIDADE',
                'u.TELEFONE',
                'u.ASSINATURA',
                'p.ID',
                'p.NOME',
                'p.NASCIMENTO',
                'p.PAIS',
            ]);

        if (pais) {
            qb.andWhere('p.PAIS LIKE :pais', { pais: `%${pais}%` });
        }

        if (nome) {
            qb.andWhere('p.NOME LIKE :nome', { nome: `%${nome}%` });
        }

        //order by
        qb.orderBy('p.NOME', 'ASC');


        return qb.getMany();
    }

    /**
     * FORMA 3: QueryBuilder com agregação (`COUNT`, `GROUP BY`) e `getRawMany()`.
     * Usa `getRawMany()` porque o resultado tem colunas calculadas/aliases que não pertencem à Entity.
     */
    async relatorioAgrupadoPorPais(): Promise<Array<{ PAIS: string; TOTAL_USUARIOS: string }>> {
        return this.usuarioRepository
            .createQueryBuilder('u')
            .innerJoin('u.pessoa', 'p')
            .select('p.PAIS', 'PAIS')
            .addSelect('COUNT(u.ID)', 'TOTAL_USUARIOS')
            .groupBy('p.PAIS')
            .orderBy('TOTAL_USUARIOS', 'DESC')
            .getRawMany();
    }

    /**
     * FORMA 4: QueryBuilder com filtro de data (`IS NOT NULL` + `>=`), paginação (`skip`/`take`)
     * e `getManyAndCount()` para retornar registros e total em uma única operação.
     */
    async relatorioAssinaturasAtivas(pagina = 1, limite = 10) {
        const page = Math.max(1, pagina);
        const take = Math.max(1, limite);

        const [usuarios, total] = await this.usuarioRepository
            .createQueryBuilder('u')
            .leftJoinAndSelect('u.pessoa', 'p')
            .select([
                'u.ID',
                'u.EMAIL',
                'u.CIDADE',
                'u.ASSINATURA',
                'p.ID',
                'p.NOME',
                'p.PAIS',
            ])
            .where('u.ASSINATURA IS NOT NULL')
            .andWhere('u.ASSINATURA >= :hoje', { hoje: new Date() })
            .orderBy('u.ASSINATURA', 'DESC')
            .skip((page - 1) * take)
            .take(take)
            .getManyAndCount();

        return {
            pagina: page,
            limite: take,
            total,
            dados: usuarios,
        };
    }

    /**
     * FORMA 5: SQL Puro (Raw Query) com `repository.query(sql, params)`.
     * Ideal para relatórios analíticos complexos ou joins com tabelas que ainda não têm Entity (ex.: `aluguel`).
     * Sempre use `?` para passar parâmetros e evitar SQL Injection.
     */
    async relatorioAlugueisSqlPuro(cidade?: string): Promise<any[]> {
        const params: any[] = [];
        let filtroCidade = '';

        if (cidade) {
            filtroCidade = 'WHERE u.CIDADE LIKE ?';
            params.push(`%${cidade}%`);
        }

        const sql = `
            SELECT
                u.ID AS ID_USUARIO,
                p.NOME AS NOME_PESSOA,
                p.PAIS,
                u.EMAIL,
                u.CIDADE,
                COUNT(a.ID) AS TOTAL_ALUGUEIS
            FROM usuario u
            LEFT JOIN pessoa p ON p.ID = u.IDPESSOA
            LEFT JOIN aluguel a ON a.IDUSUARIO = u.ID
            ${filtroCidade}
            GROUP BY u.ID, p.NOME, p.PAIS, u.EMAIL, u.CIDADE
            ORDER BY TOTAL_ALUGUEIS DESC, p.NOME ASC
        `;

        return this.usuarioRepository.query(sql, params);
    }
}
