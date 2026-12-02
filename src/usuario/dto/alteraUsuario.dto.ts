import { IsDateString, IsEmail, IsOptional, IsString } from "class-validator";
import { EmailUnico } from "../validator/emailUnico.validator.js";
import { SenhaForte } from "../validator/senhaForte.validator.js";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class alteraUsuarioDTO {
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: '1',
        description: 'Tipo:String; ID da PESSOA vinculada ao usuário'
    })
    IDPESSOA?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'Roberto Silva',
        description: 'Tipo:String; Nome da pessoa vinculada ao usuário'
    })
    NOME?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: '01/01/1990',
        description: 'Tipo:String; Data de nascimento da pessoa vinculada ao usuário'
    })
    NASCIMENTO?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'BRASIL',
        description: 'Tipo:String; País de origem da pessoa vinculada ao usuário'
    })
    PAIS?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'Bauru',
        description: 'Tipo:String; Cidade do usuário.'
    })
    CIDADE?: string;

    @IsEmail()
    @EmailUnico({ message: "Ja existe um usuario com esse email." })
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'robertosilva@hotmail.com',
        description: 'Tipo:String/email; Email do usuário, usado para login, identificação e comunicados'
    })
    EMAIL?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: '9999999-9999',
        description: 'Tipo:String; Telefone do usuário'
    })
    TELEFONE?: string;

    @IsString()
    @SenhaForte({ message: "Senha fraca" })
    @IsOptional()
    @ApiPropertyOptional({
        example: 'SenhaForte@1234567',
        description: 'Tipo:String; Senha usada para login, deve seguir padrão de segurança mínimo, evitando padrões.'
    })
    SENHA?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'Rua xyz, bairro abc, numero 321',
        description: 'Tipo:String; Endereço do usuário'
    })
    ENDERECO?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: '17010150',
        description: 'Tipo:String; CEP do usuário'
    })
    CEP?: string;

    @IsDateString()
    @IsOptional()
    @ApiPropertyOptional({
        example: '2030-02-19T00:50:54.000Z',
        description: 'Tipo:Date (ISO string); Data de validade da assinatura do usuário'
    })
    ASSINATURA?: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        example: 'foto-usuario.png',
        description: 'Tipo:String; Nome ou caminho da foto do usuário'
    })
    FOTO?: string;
}
