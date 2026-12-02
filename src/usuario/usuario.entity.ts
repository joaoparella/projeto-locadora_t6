import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from "typeorm";
import * as bcrypt from 'bcrypt';
import { PESSOA } from "../pessoa/pessoa.entity.js";

@Entity('usuario')
export class USUARIO {
    @PrimaryColumn()
    ID: string;

    @Column({ length: 255, nullable: true })
    EMAIL: string;

    @Column({ length: 255, nullable: true })
    SENHA: string;

    @Column({ length: 255, nullable: true })
    TELEFONE: string;

    @Column({ length: 255, nullable: true })
    CIDADE: string;

    @Column({ length: 255, nullable: true })
    ENDERECO: string;

    @Column({ length: 255, nullable: true })
    CEP: string;

    @Column({ type: 'datetime', nullable: true })
    ASSINATURA: Date;

    @Column({ length: 255, nullable: true })
    FOTO: string;

    @ManyToOne(() => PESSOA, pessoa => pessoa.usuarios, { eager: true })
    @JoinColumn({ name: 'IDPESSOA', referencedColumnName: 'ID' })
    pessoa: Relation<PESSOA>;

    trocaSenha(senha: string) {
        const saltOrRounds = 10;
        this.SENHA = bcrypt.hashSync(senha, saltOrRounds);
    }

    login(senha: string) {
        if (!this.SENHA) {
            return false;
        }
        return bcrypt.compareSync(senha, this.SENHA);
    }
}
