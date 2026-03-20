const express = require('express');
const router = express.Router();
const agendamentoController = require('../controllers/agendamentoController'); 
const auth = require('../middlewares/auth'); 

// Guichê para Marcar Consulta (Protegido pelo segurança)
router.post('/marcar', auth, agendamentoController.marcarConsulta);

// Guichê para Listar Consultas (Protegido pelo segurança - Painel Admin)
router.get('/listar', auth, agendamentoController.listarConsultas);

// ============================================================
// NOVO GUICHÊ: Consulta Pública (SEM o 'auth' segurança!)
// ============================================================
router.post('/consulta-publica', agendamentoController.consultarPorEmail);

module.exports = router;