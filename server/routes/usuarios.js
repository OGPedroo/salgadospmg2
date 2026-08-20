const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

// Regex para validação de email
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post(['/', '/registro'], async (req, res) => {
  try {
    let { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'tem que inserir email, senha e nome'
      });
    }

    nome = String(nome).trim();
    email = String(email).trim().toLowerCase();
    senha = String(senha);

    if (nome.length < 2) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'O nome deve ter pelo menos 2 caracteres'
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Email invalido'
      });
    }

    if (senha.length < 4) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'A senha deve ter no mínimo 4 caracteres'
      });
    }

    const checkEmail = await db.query(
      'SELECT email FROM usuarios WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (checkEmail.rows.length > 0) {
      return res.status(409).json({
        sucesso: false,
        mensagem: 'Este email já está cadastrado no sistema'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    const result = await db.query(`
      INSERT INTO usuarios (nome, email, senha)
      VALUES ($1, $2, $3)
      RETURNING nome, email;
    `, [nome, email, senhaHash]);
    const novoUsuario = result.rows[0];

    return res.status(201).json({
      sucesso: true,
      mensagem: 'Usuário registrado com sucesso!',
      usuario: {
        nome: novoUsuario.nome,
        email: novoUsuario.email
      }
    });
  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    return res.status(500).json({
      sucesso: false,
      mensagem: 'Erro ao processar o registro do usuário',
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const { busca } = req.query;
    let queryText = 'SELECT nome, email FROM usuarios';
    const queryParams = [];

    if (busca) {
      queryText += ' WHERE LOWER(nome) LIKE $1 OR LOWER(email) LIKE $1';
      queryParams.push(`%${busca.toLowerCase()}%`);
    }

    queryText += ' ORDER BY nome ASC';

    const result = await db.query(queryText, queryParams);

    return res.json({
      sucesso: true,
      total: result.rows.length,
      usuarios: result.rows
    });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    return res.status(500).json({
      sucesso: false,
      mensagem: 'Erro interno ao listar usuários.'
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    let { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'E-mail e senha são obrigatórios.'
      });
    }

    email = String(email).trim().toLowerCase();
    senha = String(senha);

    const userResult = await db.query(
      'SELECT nome, email, senha FROM usuarios WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Credenciais inválidas. Usuário não encontrado.'
      });
    }

    const user = userResult.rows[0];

    let isMatch = false;
    if (user.senha.startsWith('$2a$') || user.senha.startsWith('$2b$') || user.senha.startsWith('$2y$')) {
      isMatch = await bcrypt.compare(senha, user.senha);
    } else {
      isMatch = (senha === user.senha);
    }

    if (!isMatch) {
      return res.status(401).json({
        sucesso: false,
        mensagem: 'Credenciais inválidas. Senha incorreta.'
      });
    }

    return res.json({
      sucesso: true,
      mensagem: 'Login realizado com sucesso!',
      usuario: {
        nome: user.nome,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Erro ao autenticar usuário:', error);
    return res.status(500).json({
      sucesso: false,
      mensagem: 'Erro interno ao realizar login'
    });
  }
});

router.delete('/:email', async (req, res) => {
  try {
    const { email } = req.params;

    const result = await db.query(
      'DELETE FROM usuarios WHERE LOWER(email) = LOWER($1) RETURNING nome, email',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        sucesso: false,
        mensagem: 'Usuário não encontrado para exclusão.'
      });
    }

    return res.json({
      sucesso: true,
      mensagem: 'Usuário removido com sucesso!',
      usuario: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao excluir usuário:', error);
    return res.status(500).json({
      sucesso: false,
      mensagem: 'Erro interno ao excluir usuário.'
    });
  }
});

module.exports = router;
