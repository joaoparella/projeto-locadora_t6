import { Body, Controller, Delete, Get, Param, Post, Put } from "@nestjs/common";
import { usuariosCadastrados } from "./usuario.service.js";
import { criaUsuarioDTO } from "./dto/criaUsuario.dto.js";
import { alteraUsuarioDTO } from "./dto/alteraUsuario.dto.js";
import { LoginUsuarioDTO } from "./dto/login.dto.js";
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger";


@ApiTags('usuarios')
@Controller('/usuarios')
export class UsuarioController{  
    constructor(private usuarios:usuariosCadastrados){
        
    }

    @Post('/login')
    async loginUsuario(@Body() login:LoginUsuarioDTO){
        const usuario = await this.usuarios.validaLogin(login.EMAIL, login.SENHA);
        if (usuario){
            return {
                message: "Login efetuado com sucesso",
                usuario: {
                    ID: usuario.ID,
                    NOME: usuario.pessoa?.NOME,
                    EMAIL: usuario.EMAIL,
                    CIDADE: usuario.CIDADE
                }
            };
        } else {
            return {
                message: "Email ou senha incorretos",
                usuario: null
            };
        }
    }

    @Post()
    @ApiCreatedResponse({description:'Retorno que foi cadastrado usuário com sucesso'})
    async cadastroUsuario(@Body() dadosUsuario: criaUsuarioDTO){
        /*// let erros:string[] = []
        // if(!(dadosUsuario.id)){
        //     erros.push("id não preenchido")
        // }
        // if(!(dadosUsuario.nome)){
        //     erros.push("nome não preenchido")
        // }
        // if(!(dadosUsuario.idade)){
        //     erros.push("idade não preenchido")
        // }
        // if(!(dadosUsuario.cidade)){
        //     erros.push("cidade não preenchido")
        // }
        // if(!(dadosUsuario.email)){
        //     erros.push("email não preenchido")
        // }
        // if(!(dadosUsuario.telefone)){
        //     erros.push("telefone não preenchido")
        // }
        // if(!(dadosUsuario.senha)){
        //     erros.push("senha não preenchido")
        // }
        // if(!(dadosUsuario.endereco)){
        //     erros.push("endereco não preenchido")
        // }

        // if(erros){
        //     return {
        //         message:erros,
        //         id:null
        //     }
        // }*/
        

        let retorno = await this.usuarios.adicionaUsuario(dadosUsuario);
        if (retorno){
            return {
                message:"cadastro efetuado com sucesso",
                id:retorno
            }
        }else{
            return {
                message:"cadastro não efetuado",
                id:null
            }
        }
    }

    @Get()
    async retornarUsuarios(){
        return {
            message:"Consulta efetuada",
            usuarios: await this.usuarios.retornaUsuarios()
        }
    }

    @Get('/:id')
    async retornarUsuarioID(@Param('id') id: string){
       // fazer consulta por id
       let resultado = await this.usuarios.retornaUsuarioID(id);

       if (resultado){
            return {
                message:"usuario localizado",
                id:resultado
            }
        }else{
            return {
                message:"usuario não localizado",
                id:null
            }
        }
    }

    @Put('/:id')
    async atualizaUsuario(@Param('id') id: string, @Body() novosDados:alteraUsuarioDTO){
        const retorno = await this.usuarios.atualizaUsuario(id,novosDados)
        if (retorno){
            return {
                message:"usuario atualizado",
                id:retorno
            }
        }else{
            return {
                message:"usuario não atualizado",
                id:null
            }
        }
    }

    @Delete('/:id')
    async removeUsuario(@Param('id') id: string){
        const usuarioRemovido = await this.usuarios.apagaUsuario(id)
        return {
            usuario: usuarioRemovido,
            message: 'Usuario removido.'
        }
    }
}