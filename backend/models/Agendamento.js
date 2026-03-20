const mongoose = require('mongoose');

const agendamentoSchema = new mongoose.Schema({
  // 1. Quem é o paciente? (Isso cria um "gancho" com a ficha do Usuário)
  pacienteId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // 2. Quando será a consulta?
  dataHorario: { 
    type: Date, 
    required: true 
  },
  
  // 3. Dados do Endereço (Serão preenchidos sozinhos pela API de CEP)
  cep: { type: String, required: true },
  logradouro: { type: String },
  bairro: { type: String },
  cidade: { type: String },
  estado: { type: String },

  // 4. Previsão do Tempo (Será preenchida sozinha pela API de Clima)
  previsaoClima: { type: String },

  // 5. Situação da consulta
  status: { 
    type: String, 
    enum: ['marcado', 'realizado', 'cancelado'], 
    default: 'marcado' 
  }
});

// Exportamos o molde
module.exports = mongoose.model('Agendamento', agendamentoSchema);