<template>
  <div class="painel-container">
    <div class="cabecalho">
      <h2>Bem-vindo(a), {{ nomeUsuario }}! 🏥</h2>
      <button @click="sair" class="btn-sair">Sair do Sistema</button>
    </div>

    <div class="conteudo">
      <div class="card form-agendamento">
        <h3>Marcar Nova Consulta</h3>
        <form @submit.prevent="agendarConsulta">
          <div class="input-group">
            <label>CEP da sua residência (Somente números)</label>
            <input type="text" v-model="cep" required placeholder="Ex: 01001000" maxlength="8" />
          </div>

          <div class="input-group">
            <label>Data e Horário</label>
            <input type="datetime-local" v-model="dataHorario" required />
          </div>

          <button type="submit" class="btn-principal" :disabled="carregando">
            {{ carregando ? 'Buscando endereço e clima...' : 'Agendar Consulta' }}
          </button>
        </form>
        <p v-if="mensagem" class="mensagem-alerta">{{ mensagem }}</p>
      </div>

      <div class="card lista-consultas">
        <h3>Consultas Agendadas (Painel)</h3>
        <button @click="buscarConsultas" class="btn-secundario">Atualizar Lista</button>
        
        <div v-if="consultas.length === 0" class="aviso-vazio">
          Nenhuma consulta marcada ainda.
        </div>

        <ul class="lista">
          <li v-for="consulta in consultas" :key="consulta._id" class="item-consulta">
            <strong>Paciente:</strong> {{ consulta.pacienteId?.nome || 'Desconhecido' }} <br/>
            <strong>Data:</strong> {{ formatarData(consulta.dataHorario) }} <br/>
            <strong>Endereço:</strong> {{ consulta.logradouro }}, {{ consulta.cidade }} - {{ consulta.estado }} <br/>
            <strong>Clima no dia:</strong> {{ consulta.previsaoClima }} ☁️
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

const nomeUsuario = ref(localStorage.getItem('nome') || 'Paciente');
const cep = ref('');
const dataHorario = ref('');
const mensagem = ref('');
const carregando = ref(false);
const consultas = ref([]);

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return { headers: { Authorization: `Bearer ${token}` } };
};

const buscarConsultas = async () => {
  try {
    const resposta = await axios.get('http://localhost:3000/api/agendamentos/listar', getHeaders());
    consultas.value = resposta.data;
  } catch (erro) {
    console.error("Erro ao buscar consultas:", erro);
    if (erro.response?.status === 401) sair();
  }
};

const sair = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('nome');
  router.push('/');
};

// FUNÇÃO ATUALIZADA: Redireciona para o início após agendar
const agendarConsulta = async () => {
  carregando.value = true;
  mensagem.value = '';
  
  try {
    await axios.post('http://localhost:3000/api/agendamentos/marcar', {
      cep: cep.value,
      dataHorario: dataHorario.value
    }, getHeaders());
    
    // Mostra a mensagem avisando que vai redirecionar
    mensagem.value = "Consulta marcada! Redirecionando para novo cadastro...";
    cep.value = '';
    dataHorario.value = '';
    
    // Espera 2 segundos (2000 milissegundos) para o usuário ler a mensagem e depois volta para a tela inicial
    setTimeout(() => {
      sair(); 
    }, 2000);

  } catch (erro) {
    mensagem.value = erro.response?.data?.erro || "Erro ao agendar consulta.";
  } finally {
    carregando.value = false;
  }
};

const formatarData = (dataIso) => {
  const data = new Date(dataIso);
  return data.toLocaleString('pt-BR');
};

onMounted(() => {
  buscarConsultas();
});
</script>

<style scoped>
.painel-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}
.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #2c3e50;
  color: white;
  padding: 15px 25px;
  border-radius: 8px;
  margin-bottom: 20px;
}
.btn-sair {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
}
.conteudo {
  display: flex;
  gap: 20px;
  flex-wrap: wrap; 
}
.card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  flex: 1;
  min-width: 300px;
}
.input-group {
  margin-bottom: 15px;
}
.input-group label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
  color: #333;
}
.input-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}
.btn-principal {
  background-color: #42b983;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  width: 100%;
  cursor: pointer;
  font-size: 16px;
}
.btn-principal:disabled {
  background-color: #95a5a6;
  cursor: not-allowed;
}
.btn-secundario {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  margin-bottom: 15px;
}
.lista {
  list-style: none;
  padding: 0;
}
.item-consulta {
  background: #f9f9f9;
  border-left: 5px solid #42b983;
  padding: 10px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  line-height: 1.6;
}
.mensagem-alerta {
  color: #d35400;
  font-weight: bold;
  margin-top: 10px;
}
.aviso-vazio {
  color: #7f8c8d;
  font-style: italic;
}
</style>