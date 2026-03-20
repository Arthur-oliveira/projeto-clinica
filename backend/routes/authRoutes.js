const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Nossos Guichês
router.post('/registrar', authController.registrar); // Guichê de Cadastro
router.post('/login', authController.login);         // NOVO: Guichê de Login

module.exports = router;