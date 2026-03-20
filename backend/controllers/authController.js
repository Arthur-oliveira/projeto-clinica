const User = require('../models/User'); 
const bcrypt = require('bcryptjs'); // Para comparar a senha
const jwt = require('jsonwebtoken'); // Para fabricar o crachá (Token)

module.exports = {
  // 1. Função de Registro (A que já fizemos e testamos!)
  async registrar(req, res) {
    try {
      const { nome, email, senha, perfil } = req.body;

      const usuarioExiste = await User.findOne({ email });
      if (usuarioExiste) {
        return res.status(400).json({ erro: 'Este e-mail já está cadastrado na clínica.' });
      }

      const novoUsuario = await User.create({ nome, email, senha, perfil });

      return res.status(201).json({ 
        mensagem: 'Usuário cadastrado com sucesso!', 
        usuario: { id: novoUsuario._id, nome: novoUsuario.nome, email: novoUsuario.email } 
      });

    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno ao cadastrar.', detalhes: erro.message });
    }
  },

  // 2. NOVA FUNÇÃO: LOGIN
  async login(req, res) {
    try {
      // Pegamos o e-mail e senha que o usuário digitou para tentar entrar
      const { email, senha } = req.body;

      // Passo A: Verifica se o e-mail existe no banco
      const usuario = await User.findOne({ email });
      if (!usuario) {
        return res.status(404).json({ erro: 'Usuário não encontrado.' });
      }

      // Passo B: Verifica se a senha digitada bate com a senha escondida no banco
      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) {
        return res.status(401).json({ erro: 'Senha incorreta.' });
      }

      // Passo C: Fabricando o Crachá VIP (Token JWT)
      // Usamos aquela senha secreta que guardamos no cofre (.env)
      const token = jwt.sign(
        { id: usuario._id, perfil: usuario.perfil }, 
        process.env.JWT_SECRET, 
        { expiresIn: '1d' } // O crachá vale por 1 dia inteiro
      );

      // Passo D: Devolve o crachá para o usuário usar no site
      return res.status(200).json({
        mensagem: 'Login realizado com sucesso!',
        token: token,
        usuario: { id: usuario._id, nome: usuario.nome, perfil: usuario.perfil }
      });

    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno ao fazer login.', detalhes: erro.message });
    }
  }
};