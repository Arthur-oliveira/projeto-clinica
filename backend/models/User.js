const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nome: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  senha: { type: String, required: true },
  perfil: { type: String, enum: ['paciente', 'secretario'], default: 'paciente' }
});

// Truque de Mestre: Antes de salvar, "esconde" a senha (Atualizado para a versão 9 do Mongoose)
userSchema.pre('save', async function () {
  // Se a senha não foi modificada/criada agora, passa direto
  if (!this.isModified('senha')) return;
  
  // Gera um "sal" (código aleatório) e mistura com a senha
  const salt = await bcrypt.genSalt(10);
  this.senha = await bcrypt.hash(this.senha, salt);
});

module.exports = mongoose.model('User', userSchema);