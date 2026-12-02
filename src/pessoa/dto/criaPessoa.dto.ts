import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CriaPessoaDTO {
    @IsString()
    @IsNotEmpty({ message: "Nome não pode ser vazio" })
    @ApiProperty({
        example: 'Roberto Silva',
        description: 'Nome completo da pessoa'
    })
    NOME: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: '01/01/1990',
        description: 'Data de nascimento da pessoa'
    })
    NASCIMENTO?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'BRASIL',
        description: 'País de origem da pessoa'
    })
    PAIS?: string;
}
