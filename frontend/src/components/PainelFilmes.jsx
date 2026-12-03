import React, { useState, useRef } from 'react';
import { ListaFilmes } from './ListaFilmes';
import { CadastroFilme } from './CadastroFilme';
import { ListaUsuarios } from './ListaUsuarios';
import { apiAtualizarUsuario, apiUploadArquivo, getFotoUrl } from '../services/api';

/**
 * Componente do Painel Principal (Dashboard)
 *
 * Explicação para Alunos:
 * - Exibe a foto do usuário logado vinda de `GET /files/:imgid` (usando o ID salvo em `usuarioLogado.FOTO`).
 * - Permite trocar a própria foto direto do cabeçalho (`POST /files` + `PUT /usuarios/:id`).
 * - Controla as abas: 'catalogo', 'novo-filme' e 'usuarios'.
 */
export function PainelFilmes({ usuarioLogado, onUsuarioAtualizado }) {
  const [abaAtiva, setAbaAtiva] = useState('catalogo');
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [mensagemFoto, setMensagemFoto] = useState(null);
  const [erroFoto, setErroFoto] = useState(null);
  const inputFotoRef = useRef(null);

  const nomeExibicao = usuarioLogado?.NOME || usuarioLogado?.nome || 'Usuário';
  const idLogado = usuarioLogado?.ID || usuarioLogado?.id;

  const handleTrocarMinhaFoto = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo || !idLogado) return;

    if (!arquivo.type.startsWith('image/')) {
      setErroFoto('Selecione um arquivo de imagem válido.');
      return;
    }

    try {
      setEnviandoFoto(true);
      setErroFoto(null);
      setMensagemFoto(null);

      // 1. Faz upload do arquivo em POST /files e recebe o ID gerado
      const fotoId = await apiUploadArquivo(arquivo);

      // 2. Salva o ID na coluna FOTO do usuário em PUT /usuarios/:id
      await apiAtualizarUsuario(idLogado, { FOTO: fotoId });

      // 3. Atualiza estado global + localStorage (Navbar e cabeçalho atualizam na hora)
      if (onUsuarioAtualizado) {
        onUsuarioAtualizado({ FOTO: fotoId });
      }

      setMensagemFoto(`Foto atualizada com sucesso! ID salvo em FOTO: ${fotoId}`);
    } catch (err) {
      setErroFoto(err.message || 'Erro ao atualizar foto do perfil.');
    } finally {
      setEnviandoFoto(false);
    }
  };

  return (
    <div>
      {/* Cabeçalho do Painel com Foto de Perfil do Usuário Logado */}
      <div className="dashboard-header">
        <div className="profile-header-box">
          <div className="profile-avatar-container">
            <img
              src={getFotoUrl(usuarioLogado?.FOTO)}
              alt={`Foto de ${nomeExibicao}`}
              className="profile-avatar-lg"
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => inputFotoRef.current?.click()}
              disabled={enviandoFoto}
              title="Enviar nova foto para POST /files e vincular em PUT /usuarios/:id"
            >
              {enviandoFoto ? '⏳ Enviando...' : '📷 Trocar Foto'}
            </button>
            <input
              ref={inputFotoRef}
              type="file"
              accept="image/*"
              onChange={handleTrocarMinhaFoto}
              style={{ display: 'none' }}
            />
          </div>

          <div className="dashboard-title">
            <h2>Painel de Gestão da Locadora</h2>
            <p>
              Bem-vindo(a), <strong>{nomeExibicao}</strong>! Gerencie os filmes, usuários e fotos da API.
            </p>
            {usuarioLogado?.FOTO && (
              <span className="photo-id-hint" title={usuarioLogado.FOTO}>
                ID da Foto: {usuarioLogado.FOTO}
              </span>
            )}
          </div>
        </div>

        {/* Abas de Navegação */}
        <div className="dashboard-tabs">
          <button
            type="button"
            className={`tab-btn ${abaAtiva === 'catalogo' ? 'active' : ''}`}
            onClick={() => setAbaAtiva('catalogo')}
          >
            🎬 Catálogo de Filmes
          </button>

          <button
            type="button"
            className={`tab-btn ${abaAtiva === 'novo-filme' ? 'active' : ''}`}
            onClick={() => setAbaAtiva('novo-filme')}
          >
            ➕ Novo Filme
          </button>

          <button
            type="button"
            className={`tab-btn ${abaAtiva === 'usuarios' ? 'active' : ''}`}
            onClick={() => setAbaAtiva('usuarios')}
          >
            👥 Usuários
          </button>
        </div>
      </div>

      {erroFoto && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{erroFoto}</span>
        </div>
      )}

      {mensagemFoto && (
        <div className="alert alert-success">
          <span>✅</span>
          <span>{mensagemFoto}</span>
        </div>
      )}

      {/* Conteúdo Dinâmico com base na aba ativa */}
      <div>
        {abaAtiva === 'catalogo' && (
          <ListaFilmes irParaCadastroFilme={() => setAbaAtiva('novo-filme')} />
        )}

        {abaAtiva === 'novo-filme' && (
          <CadastroFilme onFilmeCadastrado={() => setAbaAtiva('catalogo')} />
        )}

        {abaAtiva === 'usuarios' && (
          <ListaUsuarios
            usuarioLogado={usuarioLogado}
            onUsuarioAtualizado={onUsuarioAtualizado}
          />
        )}
      </div>
    </div>
  );
}
