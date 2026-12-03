import React, { useState, useEffect } from 'react';
import { apiCadastrarUsuario, apiUploadArquivo, getFotoUrl } from '../services/api';

/**
 * Componente de Cadastro de Usuário com Upload de Foto
 *
 * Fluxo didático para alunos:
 * 1. O aluno seleciona uma imagem no input `type="file"` (preview imediato via `URL.createObjectURL`).
 * 2. Ao enviar o formulário:
 *    - Passo 1: Envia a imagem para `POST /files` via `FormData` (campo `arquivo`) e recebe o UUID.
 *    - Passo 2: Envia o cadastro para `POST /usuarios` com os campos em MAIÚSCULO e `FOTO: idArquivo`.
 */
export function CadastroUsuario({ onCadastroSucesso, irParaLogin }) {
  const [formData, setFormData] = useState({
    NOME: '',
    NASCIMENTO: '',
    PAIS: 'BRASIL',
    EMAIL: '',
    SENHA: '',
    CIDADE: '',
    TELEFONE: '',
    ENDERECO: '',
    CEP: '',
  });

  const [fotoArquivo, setFotoArquivo] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);

  // Libera o objeto temporário de preview da memória quando a foto mudar ou o componente desmontar
  useEffect(() => {
    return () => {
      if (fotoPreview) {
        URL.revokeObjectURL(fotoPreview);
      }
    };
  }, [fotoPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelecionarFoto = (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith('image/')) {
      setErro('Por favor, selecione um arquivo de imagem válido (PNG, JPG, WEBP...).');
      return;
    }

    if (fotoPreview) {
      URL.revokeObjectURL(fotoPreview);
    }

    setFotoArquivo(arquivo);
    setFotoPreview(URL.createObjectURL(arquivo));
    setErro(null);
  };

  const handleRemoverFoto = () => {
    if (fotoPreview) {
      URL.revokeObjectURL(fotoPreview);
    }
    setFotoArquivo(null);
    setFotoPreview(null);
  };

  // Preenche dados de exemplo com senha forte para agilizar os testes em sala
  const preencherExemplo = () => {
    const rand = Math.floor(Math.random() * 900) + 100;
    setFormData({
      NOME: `Aluno Teste ${rand}`,
      NASCIMENTO: '15/08/2002',
      PAIS: 'BRASIL',
      EMAIL: `aluno${rand}@senac.br`,
      SENHA: 'Aluno@2026!',
      CIDADE: 'Bauru',
      TELEFONE: '(14) 99888-7777',
      ENDERECO: 'Rua das Aulas, 123',
      CEP: '17010150',
    });
    setErro(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    try {
      setCarregando(true);

      let fotoId;
      // Passo 1: se o usuário escolheu uma foto, faz upload primeiro para POST /files
      if (fotoArquivo) {
        fotoId = await apiUploadArquivo(fotoArquivo);
      }

      // Passo 2: cadastra o usuário em POST /usuarios gravando o ID do arquivo na coluna FOTO
      const resposta = await apiCadastrarUsuario({
        ...formData,
        FOTO: fotoId,
      });

      setSucesso(
        fotoId
          ? `Usuário cadastrado com foto! ID Usuário: ${resposta.id} | ID Foto: ${fotoId}`
          : `Usuário cadastrado com sucesso! ID: ${resposta.id}`,
      );

      setTimeout(() => {
        if (onCadastroSucesso) {
          onCadastroSucesso();
        } else {
          irParaLogin();
        }
    }, 1800);
  } catch (err) {
    setErro(err.message || 'Erro ao realizar cadastro do usuário.');
  } finally {
    setCarregando(false);
  }
};

return (
  <div className="auth-wrapper">
    <div className="auth-card auth-card-wide">
      <div className="auth-header">
        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👤</div>
        <h1>Novo Cadastro de Usuário</h1>
        <p>Crie uma conta com foto de perfil integrada às rotas <code>/files</code> e <code>/usuarios</code></p>
      </div>

      {/* Botão de dados automáticos para testes rápidos */}
      <div className="demo-credentials-box">
        <div className="demo-credentials-text">
          <strong>Dica de Desenvolvimento:</strong> Gera dados com senha forte (<code>Aluno@2026!</code>) em 1 clique.
        </div>
          <button
          type="button"
          onClick={preencherExemplo}
          className="btn btn-secondary btn-sm"
        >
          Preencher Teste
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
          <span>{sucesso} Redirecionando para login...</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Upload de Foto de Perfil */}
        <div className="form-group">
          <label className="form-label">Foto de Perfil (opcional)</label>
          <div className="photo-upload-box">
            <img
              src={fotoPreview || getFotoUrl(null)}
              alt="Pré-visualização da foto de perfil"
              className="photo-preview-circle"
            />
            <div className="photo-upload-controls">
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  📷 {fotoArquivo ? 'Trocar Foto' : 'Escolher Foto'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelecionarFoto}
                    style={{ display: 'none' }}
                  />
                </label>
                {fotoArquivo && (
                  <button
                    type="button"
                    onClick={handleRemoverFoto}
                    className="btn btn-danger btn-sm"
                  >
                    Remover
                  </button>
                )}
              </div>
              <div className="form-helper">
                {fotoArquivo
                  ? `Selecionado: ${fotoArquivo.name} (${Math.round(fotoArquivo.size / 1024)} KB) — será enviado para POST /files`
                  : 'Sem foto selecionada: a API exibirá upload/padrao.png automaticamente.'}
              </div>
            </div>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="NOME">Nome Completo *</label>
            <input
              id="NOME"
              name="NOME"
              type="text"
              className="form-control"
              placeholder="Ex: Pedro Silva"
              value={formData.NOME}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="EMAIL">Email *</label>
            <input
              id="EMAIL"
              name="EMAIL"
              type="email"
              className="form-control"
              placeholder="exemplo@senac.br"
              value={formData.EMAIL}
              onChange={handleChange}
              required
            />
            <div className="form-helper">O email precisa ser único no banco</div>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="SENHA">Senha Forte *</label>
            <input
              id="SENHA"
              name="SENHA"
              type="password"
              className="form-control"
              placeholder="Ex: Aluno@2026!"
              value={formData.SENHA}
              onChange={handleChange}
              required
            />
            <div className="form-helper">Validada pelo @SenhaForte (zxcvbn score &ge; 3)</div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="TELEFONE">Telefone *</label>
            <input
              id="TELEFONE"
              name="TELEFONE"
              type="text"
              className="form-control"
              placeholder="Ex: (14) 99999-8888"
              value={formData.TELEFONE}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="CIDADE">Cidade *</label>
            <input
              id="CIDADE"
              name="CIDADE"
              type="text"
              className="form-control"
              placeholder="Ex: Bauru"
              value={formData.CIDADE}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="PAIS">País</label>
            <input
              id="PAIS"
              name="PAIS"
              type="text"
              className="form-control"
              placeholder="Ex: BRASIL"
              value={formData.PAIS}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="NASCIMENTO">Data de Nascimento</label>
            <input
              id="NASCIMENTO"
              name="NASCIMENTO"
              type="text"
              className="form-control"
              placeholder="Ex: 15/08/2002"
              value={formData.NASCIMENTO}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="CEP">CEP</label>
            <input
              id="CEP"
              name="CEP"
              type="text"
              className="form-control"
              placeholder="Ex: 17010150"
              value={formData.CEP}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ENDERECO">Endereço Completo *</label>
          <input
            id="ENDERECO"
            name="ENDERECO"
            type="text"
            className="form-control"
            placeholder="Ex: Rua Vergueiro, 1000 - Apto 42"
            value={formData.ENDERECO}
            onChange={handleChange}
            required
          />
        </div>

          <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={carregando}
          style={{ marginTop: '1.25rem' }}
        >
          {carregando ? 'Enviando foto e salvando na API...' : 'Finalizar Cadastro de Usuário'}
        </button>
      </form>

      <div className="auth-footer">
        Já possui conta cadastrada?
        <button type="button" onClick={irParaLogin} className="link-btn">
          Fazer Login
        </button>
      </div>
    </div>
  </div>
);
}
