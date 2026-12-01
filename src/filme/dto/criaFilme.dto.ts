import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsString } from "class-validator";

export class criaFilmeDTO{
    @IsString()
    @ApiProperty({
                example: 'A volta dos que não foram',
                description: 'tipo: string; Nome do filme para identificação em formularios e telas'
            })
    NOME: string;

    @IsNumber()
    @ApiProperty({
                example: 120,
                description: 'tipo: number; Duração do filme para identificação em formularios e telas'
            })
    DURACAO: number;

    @IsString()
    @ApiProperty({
                example: 'Um filme que fala sobre a volta dos que não foram a lugar nenhum',
                description: 'tipo: string; Sinopse do filme para identificação em formularios e telas'
            })
    SINOPSE: string;

    @IsNumber()
    @ApiProperty({
                example: 1990,
                description: 'tipo: number; Ano  do filme para identificação em formularios e telas'
            })
    ANO: number;

    @IsString()
    @ApiProperty({
                example: 'TERROR',
                description: 'tipo: string; nome do genero do filme'
            })
    GENERO: string;
}