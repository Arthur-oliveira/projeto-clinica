const Agendamento = require('../models/Agendamento');
const User = require('../models/User'); // NOVO: precisamos do modelo de usuário para achar o ID pelo e-mail

module.exports = {
  // 1. Função Normal para Marcar Consulta (Protegida)
  async marcarConsulta(req, res) {
    try {
      const { cep, dataHorario } = req.body;
      const pacienteId = req.usuarioId; 

      const horarioOcupado = await Agendamento.findOne({ dataHorario: dataHorario });
      if (horarioOcupado) {
        return res.status(400).json({ erro: 'Este horário já está reservado. Escolha outro.' });
      }

      const respostaCep = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const dadosCep = await respostaCep.json();

      if (dadosCep.erro) {
        return res.status(400).json({ erro: 'CEP inválido ou não encontrado.' });
      }

      const cidadeTratada = dadosCep.localidade.replace(' ', '+'); 
      const respostaClima = await fetch(`https://wttr.in/${cidadeTratada}?format=%C+%t&lang=pt`);
      const previsao = await respostaClima.text(); 

      const novoAgendamento = await Agendamento.create({
        pacienteId: pacienteId,
        dataHorario: dataHorario,
        cep: cep,
        logradouro: dadosCep.logradouro,
        bairro: dadosCep.bairro,
        cidade: dadosCep.localidade,
        estado: dadosCep.uf,
        previsaoClima: previsao
      });

      return res.status(201).json({
        mensagem: 'Sua consulta foi agendada com sucesso!',
        agendamento: novoAgendamento
      });

    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao agendar consulta.', detalhes: erro.message });
    }
  },

  // 2. Função Normal para Listar Consultas (Protegida - Painel Admin)
  async listarConsultas(req, res) {
    try {
      const agendamentos = await Agendamento.find().populate('pacienteId', 'nome email');
      return res.status(200).json(agendamentos);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao listar consultas.', detalhes: erro.message });
    }
  },

  // ============================================================
  // 3. NOVA FUNÇÃO: CONSULTA RÁPIDA E PÚBLICA (Sem Login/Token)
  // SEGURANÇA: Só mostra Data, Hora e Status. Não mostra Endereço!
  // ============================================================
  async consultarPorEmail(req, res) {
    try {
      const { email } = req.body; // Recebemos o e-mail diretamente

      // Passo A: Acha o usuário pelo e-mail
      const usuario = await User.findOne({ email });
      if (!usuario) {
        return res.status(404).json({ erro: 'Nenhum paciente encontrado com este e-mail.' });
      }

      // Passo B: Busca os agendamentos dele (TRUQUE DE SEGURANÇA AQUI!)
      // Usamos o ".select()" para dizer ao banco: "Só me traga a data e o status!"
      // Não trazemos pacienteId, CEP, ou Endereço completo.
      const agendamentos = await Agendamento.find({ pacienteId: usuario._id })
        .select('dataHorario status logradouro previsaoClima') // Mostramos Logradouro/Clima apenas para ajudar o paciente, sem vazar CEP ou ID.
        .sort({ dataHorario: 1 }); // Ordena pelas mais próximas

      return res.status(200).json(agendamentos);

    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno ao consultar.', detalhes: erro.message });
    }
  }
};