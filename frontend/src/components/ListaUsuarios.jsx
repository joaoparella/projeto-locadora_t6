import React, { useState, useEffect, useRef } from 'react';
import {
  apiAtualizarUsuario,
  apiListarUsuarios,
  apiUploadArquivo,
  getFotoUrl,
} from '../services/api';

/**
 * Componente de Listagem de Usuários com Foto e Upload por Linha
 *
 * Explicação para Alunos:
 * - Busca todos os usuários na rota `GET /usuarios` (com relacionamento `pessoa`).
 * - Renderiza a foto de cada usuário usando `<img src="http://localhost:3000/files/{u.FOTO}" />`.
 * - Permite enviar/alterar a foto de qualquer usuário da tabela em 2 passos:
 *   1) `POST /files` (FormData campo `arquivo`) -> retorna o ID do arquivo.
 *   2) `PUT /usuarios/:id` com `{ FOTO: idArquivo }` -> grava o ID na coluna FOTO.
 */
export function ListaUsuarios({ usuarioLogado, onUsuarioAtualizado }) {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);
  const [atualizandoId, setAtualizandoId] = useState(null);
  const [usuarioAlvoId, setUsuarioAlvoId] = useState(null);
  const fileInputRef = useRef(null);

  const carregarUsuarios = async () => {
    try {
      setCarregando(true);
      setErro(null);
      const lista = await apiListarUsuarios();
      setUsuarios(lista);
    } catch (err) {
      setErro(err.message || 'Falha ao buscar usuários na API.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const abrirSeletorFoto = (userId) => {
    setUsuarioAlvoId(userId);
    setErro(null);
    setSucesso(null);
    fileInputRef.current?.click();
  };

  const handleUploadFotoUsuario = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo || !usuarioAlvoId) return;

    if (!arquivo.type.startsWith('image/')) {
      setErro('Por favor, selecione um arquivo de imagem válido.');
      return;
    }

    try {
      setAtualizandoId(usuarioAlvoId);
      setErro(null);
      setSucesso(null);

      // Passo 1: Upload da imagem em POST /files -> recebe UUID do arquivo
      const fotoId = await apiUploadArquivo(arquivo);

      // Passo 2: Atualiza coluna FOTO do usuário em PUT /usuarios/:id
      await apiAtualizarUsuario(usuarioAlvoId, { FOTO: fotoId });

      // Atualiza o item localmente na tabela
      setUsuarios((anteriores) =>
        anteriores.map((u) => (u.ID === usuarioAlvoId ? { ...u, FOTO: fotoId } : u)),
      );

      // Se o usuário alterado for o usuário logado, atualiza a foto na Navbar e cabeçalho
      const idLogado = usuarioLogado?.ID || usuarioLogado?.id;
      if (idLogado === usuarioAlvoId && onUsuarioAtualizado) {
        onUsuarioAtualizado({ FOTO: fotoId });
      }

      setSucesso(`Foto atualizada! ID salvo na coluna FOTO: ${fotoId}`);
    } catch (err) {
      setErro(err.message || 'Erro ao enviar foto do usuário.');
    } finally {
      setAtualizandoId(null);
      setUsuarioAlvoId(null);
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadFotoUsuario}
        style={{ display: 'none' }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>👥 Usuários Cadastrados no Banco</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Rotas usadas: <code>GET /usuarios</code>, <code>POST /files</code>, <code>GET /files/:imgid</code> e <code>PUT /usuarios/:id</code>
          </p>
        </div>
        <button
          type="button"
          onClick={carregarUsuarios}
          className="btn btn-secondary btn-sm"
          disabled={carregando}
        >
          🔄 {carregando ? 'Atualizando...' : 'Recarregar Usuários'}
        </button>
      </div>

      {erro && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{erro}</span>
        </div>
      )}

      {sucesso && (
        <div className="alert alert-success">
          <span>✅</span>
          <span>{sucesso}</span>
        </div>
      )}

      {carregando && usuarios.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <p>Carregando usuários...</p>
        </div>
      ) : usuarios.length === 0 ? (
        <div className="empty-state">
          <h3>Nenhum usuário cadastrado</h3>
          <p>Não há usuários cadastrados no banco de dados no momento.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Foto</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Cidade / País</th>
                <th>Telefone</th>
                <th>ID Foto</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const nome = u.pessoa?.NOME || 'Sem pessoa vinculada';
                const pais = u.pessoa?.PAIS || '';
                const fotoUrl = getFotoUrl(u.FOTO);

                return (
                  <tr key={u.ID || u.EMAIL}>
                    <td>
                      <a href={fotoUrl} target="_blank" rel="noreferrer" title="Abrir imagem em nova aba">
                        <img
                          src={fotoUrl}
                          alt={`Foto de ${nome}`}
                          className="table-avatar"
                        />
                      </a>
                    </td>
                    <td><strong>{nome}</strong></td>
                    <td>{u.EMAIL}</td>
                    <td>
                      {u.CIDADE}
                      {pais ? ` (${pais})` : ''}
                    </td>
                    <td>{u.TELEFONE}</td>
                    <td>
                      <span className="photo-id-hint" title={u.FOTO || 'Usando padrao.png'}>
                        {u.FOTO ? `${u.FOTO.substring(0, 12)}...` : 'padrao.png'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => abrirSeletorFoto(u.ID)}
                        className="btn btn-secondary btn-sm"
                        disabled={atualizandoId === u.ID}
                      >
                        {atualizandoId === u.ID ? '⏳ Enviando...' : '📷 Alterar Foto'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
