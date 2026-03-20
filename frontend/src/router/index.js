import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Painel from '../views/Painel.vue'
import ConsultaPublica from '../views/ConsultaPublica.vue' // <-- Avisamos que o Painel existe!

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: Login
    },
    {
      path: '/painel',
      name: 'painel',
      component: Painel 
    },
    {
      path: '/consulta-publica',
      name: 'consultaPublica',
      component: ConsultaPublica // <-- Criamos a rota para a consulta pública
    }
  ]
})

export default router