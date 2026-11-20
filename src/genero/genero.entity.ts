import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";

@Entity()
export class GENERO {
    @PrimaryColumn()
    ID : string;
    
    @Column({length: 50})
    NOME : string;
    
    @Column({length: 100})
    DESCRICAO : string;

}