<template>
  <div class="public-container">
    <div class="public-box card">
      <h2>Consulta Rápida ☁️</h2>
      <p class="instrucao">Digite seu e-mail para conferir as datas das suas próximas consultas marcadas.</p>
      
      <form @submit.prevent="handleSubmit">
        <div class="input-group">
          <label>Seu E-mail Cadastrado</label>
          <input type="email" v-model="email" required placeholder="Ex: joao@email.com" />
        </div>

        <button type="submit" class="btn-principal" :disabled="carregando">
          {{ carregando ? 'Consultando agenda...' : 'Consultar Agendamentos' }}
        </button>
      </form>

      <router-link to="/" class="toggle-link">Voltar para o Login</router-link>
      
      <p v-if="mensagem" class="mensagem-alerta">{{ mensagem }}</p>

      <div v-if="consultas.length > 0" class="card lista-publica">
        <h3>Próximas Datas</h3>
        <ul class="lista">
          <li v-for="consulta in consultas" :key="consulta._id" class="item-consulta">
            <strong>Data:</strong> {{ formatarData(consulta.dataHorario) }} <br/>
            <strong>Endereço aproximado:</strong> {{ consulta.logradouro || 'Local da clínica' }} <br/>
            <strong>Clima:</strong> {{ consulta.previsaoClima }} 
          </li>
        </ul>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

// Variáveis da tela
const email = ref('');
const consultas = ref([]);
const mensagem = ref('');
const carregando = ref(false);

const handleSubmit = async () => {
  mensagem.value = '';
  consultas.value = [];
  carregando.value = true;
  
  try {
    // Chamada para a nossa NOVA rota pública (Sem Token!)
    const resposta = await axios.post('http://localhost:3000/api/agendamentos/consulta-publica', {
      email: email.value
    });
    
    if (resposta.data.length === 0) {
      mensagem.value = "Nenhuma consulta marcada para este e-mail.";
    } else {
      consultas.value = resposta.data;
    }

  } catch (erro) {
    mensagem.value = erro.response?.data?.erro || "Erro na consulta.";
  } finally {
    carregando.value = false;
  }
};

const formatarData = (dataIso) => {
  const data = new Date(dataIso);
  return data.toLocaleString('pt-BR');
};
</script>

<style scoped>
.public-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  padding: 20px;
}
.public-box {
  background-color: white;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 500px;
  text-align: center;
}
h2 {
  color: #2c3e50;
  margin-bottom: 10px;
}
.instrucao {
  color: #7f8c8d;
  margin-bottom: 25px;
  line-height: 1.5;
}
.input-group {
  margin-bottom: 15px;
  text-align: left;
}
.input-group label {
  display: block;
  margin-bottom: 5px;
  color: #555;
  font-weight: bold;
}
.input-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-sizing: border-box;
}
.btn-principal {
  width: 100%;
  padding: 10px;
  background-color: #3498db; /* Azul para diferenciar do login */
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 10px;
}
.btn-principal:hover {
  background-color: #2980b9;
}
.toggle-link {
  display: block;
  margin-top: 20px;
  color: #7f8c8d;
  cursor: pointer;
  text-decoration: underline;
}
.mensagem-alerta {
  margin-top: 15px;
  font-weight: bold;
  color: #e74c3c;
}
/* Estilo da Lista Segura */
.lista-publica {
  margin-top: 30px;
  text-align: left;
  border-top: 2px solid #eee;
  padding-top: 20px;
}
.lista {
  list-style: none;
  padding: 0;
}
.item-consulta {
  background: #f9f9f9;
  border-left: 5px solid #3498db;
  padding: 10px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
}
</style>