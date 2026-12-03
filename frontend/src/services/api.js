/**
 * ============================================================================
 * SERVIÇO DE COMUNICAÇÃO COM A API (FETCH)
 * ============================================================================
 * Este arquivo centraliza todas as chamadas HTTP (GET, POST, PUT, DELETE)
 * para a API NestJS rodando em http://localhost:3000.
 *
 * Para alunos iniciantes:
 * - `fetch()` é uma função nativa do JavaScript para fazer requisições HTTP.
 * - `await` espera a resposta da API antes de continuar.
 * - `res.json()` converte a resposta recebida (que vem em texto JSON) para objeto JS.
 * - Para JSON, enviamos `headers: { 'Content-Type': 'application/json' }`.
 * - Para upload de arquivo (`FormData`), NÃO definimos `Content-Type` manualmente,
 *   pois o navegador calcula o boundary de `multipart/form-data` automaticamente.
 */

export function getApiBaseUrl() {
  return localStorage.getItem('locadora_api_url') || 'http://localhost:3000';
}

export function setApiBaseUrl(url) {
  localStorage.setItem('locadora_api_url', url);
}

// ============================================================================
// MÓDULO DE ARQUIVOS / FOTOS (POST /files e GET /files/:imgid)
// ============================================================================

/**
 * Monta a URL completa da foto do usuário a partir do ID salvo na coluna FOTO.
 * Se não houver ID, envia "padrao" para que a API devolva `upload/padrao.png`.
 * @param {string | null | undefined} fotoId
 */
export function getFotoUrl(fotoId) {
  const id = fotoId && fotoId.trim() ? encodeURIComponent(fotoId.trim()) : 'padrao';
  return `${getApiBaseUrl()}/files/${id}`;
}

/**
 * Envia um arquivo de imagem para a rota POST /files usando FormData.
 * O campo enviado precisa se chamar "arquivo" (mesmo nome do FileInterceptor no NestJS).
 * Retorna o ID (UUID) gerado pela API para ser salvo na coluna FOTO do usuário.
 * @param {File} arquivo
 * @returns {Promise<string>} ID do arquivo salvo no banco
 */
export async function apiUploadArquivo(arquivo) {
  try {
    const formData = new FormData();
    formData.append('arquivo', arquivo);

    const resposta = await fetch(`${getApiBaseUrl()}/files`, {
      method: 'POST',
      body: formData,
    });

    const dados = await resposta.json();

    if (!resposta.ok || !dados.data) {
      const mensagemErro = Array.isArray(dados.message)
        ? dados.message.join(' | ')
        : dados.message || 'Não foi possível enviar a foto.';
      throw new Error(mensagemErro);
    }

    return dados.data;
  } catch (erro) {
    console.error('Erro na chamada apiUploadArquivo:', erro);
    throw erro;
  }
}

// ============================================================================
// MÓDULO DE USUÁRIOS
// ============================================================================

/**
 * Realiza o login do usuário na API.
 * @param {string} email
 * @param {string} senha
 */
export async function apiLogin(email, senha) {
  try {
    const url = getApiBaseUrl();
    const resposta = await fetch(`${url}/usuarios/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ EMAIL: email, SENHA: senha }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      const mensagemErro = Array.isArray(dados.message)
        ? dados.message.join(', ')
        : dados.message || 'Erro ao efetuar login.';
      throw new Error(mensagemErro);
    }

    if (!dados.usuario) {
      throw new Error(dados.message || 'Email ou senha inválidos.');
    }

    return dados;
  } catch (erro) {
    console.error('Erro na chamada apiLogin:', erro);
    throw erro;
  }
}

/**
 * Cadastra um novo usuário no backend (campos em MAIÚSCULO conforme DTO da API).
 * @param {Object} dadosUsuario { NOME, NASCIMENTO?, PAIS?, CIDADE, EMAIL, TELEFONE, SENHA, ENDERECO, CEP?, FOTO? }
 */
export async function apiCadastrarUsuario(dadosUsuario) {
  try {
    const payload = {
      NOME: dadosUsuario.NOME,
      CIDADE: dadosUsuario.CIDADE,
      EMAIL: dadosUsuario.EMAIL,
      TELEFONE: dadosUsuario.TELEFONE,
      SENHA: dadosUsuario.SENHA,
      ENDERECO: dadosUsuario.ENDERECO,
    };

    if (dadosUsuario.NASCIMENTO) payload.NASCIMENTO = dadosUsuario.NASCIMENTO;
    if (dadosUsuario.PAIS) payload.PAIS = dadosUsuario.PAIS;
    if (dadosUsuario.CEP) payload.CEP = dadosUsuario.CEP;
    if (dadosUsuario.FOTO) payload.FOTO = dadosUsuario.FOTO;

    const resposta = await fetch(`${getApiBaseUrl()}/usuarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      const mensagemErro = Array.isArray(dados.message)
        ? dados.message.join(' | ')
        : dados.message || 'Não foi possível cadastrar o usuário.';
      throw new Error(mensagemErro);
    }

    return dados;
  } catch (erro) {
    console.error('Erro na chamada apiCadastrarUsuario:', erro);
    throw erro;
  }
}

/**
 * Atualiza campos de um usuário existente via PUT /usuarios/:id (ex.: { FOTO: idArquivo }).
 * @param {string} id
 * @param {Object} dadosAtualizacao
 */
export async function apiAtualizarUsuario(id, dadosAtualizacao) {
  try {
    const resposta = await fetch(`${getApiBaseUrl()}/usuarios/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dadosAtualizacao),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      const mensagemErro = Array.isArray(dados.message)
        ? dados.message.join(' | ')
        : dados.message || 'Não foi possível atualizar o usuário.';
      throw new Error(mensagemErro);
    }

    return dados;
  } catch (erro) {
    console.error('Erro na chamada apiAtualizarUsuario:', erro);
    throw erro;
  }
}

/**
 * Retorna todos os usuários cadastrados na API.
 */
export async function apiListarUsuarios() {
  try {
    const resposta = await fetch(`${getApiBaseUrl()}/usuarios`);
    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || 'Erro ao buscar usuários.');
    }

    return dados.usuarios || [];
  } catch (erro) {
    console.error('Erro na chamada apiListarUsuarios:', erro);
    throw erro;
  }
}

// ============================================================================
// MÓDULO DE FILMES
// ============================================================================

/**
 * Retorna todos os filmes cadastrados na API.
 */
export async function apiListarFilmes() {
  try {
    const resposta = await fetch(`${getApiBaseUrl()}/filmes`);
    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || 'Erro ao consultar filmes.');
    }

    return Array.isArray(dados.filmes) ? dados.filmes : [];
  } catch (erro) {
    console.error('Erro na chamada apiListarFilmes:', erro);
    throw erro;
  }
}

/**
 * Cadastra um novo filme na API.
 * @param {Object} dadosFilme { nome, duracao, sinopse, ano, genero }
 */
export async function apiCadastrarFilme(dadosFilme) {
  try {
    const payload = {
      NOME: dadosFilme.nome.trim(),
      DURACAO: Number(dadosFilme.duracao),
      SINOPSE: dadosFilme.sinopse.trim(),
      ANO: Number(dadosFilme.ano),
      GENERO: dadosFilme.genero || 'ACAO',
    };

    const resposta = await fetch(`${getApiBaseUrl()}/filmes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      const mensagemErro = Array.isArray(dados.message)
        ? dados.message.join(' | ')
        : dados.message || 'Erro ao cadastrar filme.';
      throw new Error(mensagemErro);
    }

    return dados;
  } catch (erro) {
    console.error('Erro na chamada apiCadastrarFilme:', erro);
    throw erro;
  }
}

/**
 * Remove um filme pelo seu ID.
 * @param {string} id
 */
export async function apiRemoverFilme(id) {
  try {
    const resposta = await fetch(`${getApiBaseUrl()}/filmes/${id}`, {
      method: 'DELETE',
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || 'Erro ao remover filme.');
    }

    return dados;
  } catch (erro) {
    console.error('Erro na chamada apiRemoverFilme:', erro);
    throw erro;
  }
}

/**
 * Testa se a API está online e acessível.
 */
export async function apiVerificarConexao() {
  try {
    const resposta = await fetch(`${getApiBaseUrl()}/usuarios`, { method: 'GET' });
    return resposta.ok;
  } catch {
    return false;
  }
}
