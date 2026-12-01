import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";
import { FILME } from "../filme/filme.entity.js";

@Entity()
export class GENERO {
    @PrimaryColumn()
    ID : string;
    
    @Column({length: 50})
    NOME : string;
    
    @Column({length: 100})
    DESCRICAO : string;

    @OneToMany(() => FILME, filme => filme.genero)
    filmes: FILME[];
}