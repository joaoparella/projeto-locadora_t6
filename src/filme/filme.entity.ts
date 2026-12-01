import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { GENERO } from "../genero/genero.entity.js";

@Entity()
export class FILME{
    @PrimaryColumn()
    ID: string;
    
    @Column({length: 50})
    NOME: string;

    @Column('int')
    DURACAO: number;

    @Column('text')
    SINOPSE: string;

    @Column('int')
    ANO: number;

    @Column('int')
    teste: number;

    @ManyToOne(() => GENERO, genero => genero.filmes)
    @JoinColumn({name : 'IDGENERO', referencedColumnName:'ID'})
    genero: GENERO;

}