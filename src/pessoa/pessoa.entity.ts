import { Column, Entity, OneToMany, PrimaryColumn, type Relation } from "typeorm";
import { USUARIO } from "../usuario/usuario.entity.js";

@Entity('pessoa')
export class PESSOA {
    @PrimaryColumn()
    ID: string;

    @Column({ length: 255, nullable: true })
    NOME: string;

    @Column({ length: 255, nullable: true })
    NASCIMENTO: string;

    @Column({ length: 255, nullable: true })
    PAIS: string;

    @OneToMany(() => USUARIO, usuario => usuario.pessoa)
    usuarios: Relation<USUARIO[]>;
}
