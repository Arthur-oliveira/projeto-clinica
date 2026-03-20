const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // 1. O segurança pede o crachá (ele vem no "cabeçalho" do pedido, chamado headers)
  const authHeader = req.headers.authorization;

  // 2. Se a pessoa veio sem crachá, é barrada na hora!
  if (!authHeader) {
    return res.status(401).json({ erro: 'Crachá (Token) não fornecido. Acesso negado!' });
  }

  // O crachá sempre vem no formato "Bearer SOPA_DE_LETRAS". 
  // Precisamos separar a palavra "Bearer" do token de verdade.
  const partes = authHeader.split(' ');

  if (partes.length !== 2) {
    return res.status(401).json({ erro: 'Formato de crachá inválido.' });
  }

  const [palavra, token] = partes;

  // Verifica se a primeira palavra é "Bearer" (que significa Portador em inglês)
  if (!/^Bearer$/i.test(palavra)) {
    return res.status(401).json({ erro: 'Crachá mal formatado.' });
  }

  // 3. O segurança usa a luz negra (a nossa senha secreta do .env) para ver se o crachá é falso ou vencido
  jwt.verify(token, process.env.JWT_SECRET, (erro, decoded) => {
    if (erro) {
      return res.status(401).json({ erro: 'Crachá inválido ou vencido. Faça login novamente.' });
    }

    // 4. Se o crachá é verdadeiro, o segurança anota o ID e o Perfil da pessoa e abre a porta! (next)
    req.usuarioId = decoded.id;
    req.usuarioPerfil = decoded.perfil;
    return next(); // "Pode passar!"
  });
};