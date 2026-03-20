<template>
  <div class="login-container">
    <div class="login-box">
      <h2>{{ isLogin ? 'Login da Clínica' : 'Cadastro de Paciente' }}</h2>
      
      <form @submit.prevent="handleSubmit">
        <div class="input-group" v-if="!isLogin">
          <label>Nome Completo</label>
          <input type="text" v-model="nome" required placeholder="Digite seu nome" />
        </div>

        <div class="input-group">
          <label>E-mail</label>
          <input type="email" v-model="email" required placeholder="Digite seu e-mail" />
        </div>

        <div class="input-group">
          <label>Senha</label>
          <input type="password" v-model="senha" required placeholder="Sua senha secreta" />
        </div>

        <button type="submit" class="btn-principal">
          {{ isLogin ? 'Entrar' : 'Cadastrar' }}
        </button>
      </form>

      <router-link to="/consulta-publica" class="btn-consulta-rapida">
        Apenas conferir data da consulta? Clique aqui.
      </router-link>

      <p @click="isLogin = !isLogin" class="toggle-link">
        {{ isLogin ? 'Não tem conta? Cadastre-se aqui' : 'Já tem conta? Faça login' }}
      </p>

      <p v-if="mensagem" class="mensagem-alerta">{{ mensagem }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

const isLogin = ref(true);
const nome = ref('');
const email = ref('');
const senha = ref('');
const mensagem = ref('');

const handleSubmit = async () => {
  mensagem.value = 'Processando...';
  
  try {
    if (isLogin.value) {
      const resposta = await axios.post('http://localhost:3000/api/auth/login', {
        email: email.value,
        senha: senha.value
      });
      
      localStorage.setItem('token', resposta.data.token);
      localStorage.setItem('nome', resposta.data.usuario.nome);
      
      mensagem.value = "Login aprovado! Entrando...";
      
      router.push('/painel'); 

    } else {
      await axios.post('http://localhost:3000/api/auth/registrar', {
        nome: nome.value,
        email: email.value,
        senha: senha.value,
        perfil: 'paciente'
      });
      
      mensagem.value = "Cadastro feito com sucesso! Agora faça seu login.";
      isLogin.value = true;
    }
  } catch (erro) {
    mensagem.value = erro.response?.data?.erro || "Erro de conexão com o servidor.";
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}
.login-box {
  background-color: white;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
}
h2 {
  color: #2c3e50;
  margin-bottom: 20px;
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
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 10px;
}
.btn-principal:hover {
  background-color: #3aa876;
}

/* NOVO ESTILO: Botão de Consulta Rápida */
.btn-consulta-rapida {
  display: block;
  margin-top: 15px;
  color: #3498db;
  font-size: 14px;
  text-decoration: underline;
  cursor: pointer;
}
.btn-consulta-rapida:hover {
  color: #2c3e50;
}

.toggle-link {
  margin-top: 20px;
  color: #7f8c8d;
  cursor: pointer;
  text-decoration: underline;
  font-size: 14px;
}
.mensagem-alerta {
  margin-top: 15px;
  font-weight: bold;
  color: #e74c3c;
}
</style>