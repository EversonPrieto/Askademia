'use client'

import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
// import '@/styles/login.css';
import { useState } from 'react';

interface LoginFormData {
  identificador: string;
  senha: string;
}

export default function LoginForm() {
  const { register, handleSubmit } = useForm<LoginFormData>();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (data: LoginFormData) => {
    await login(data);
  };

  return (
    <div className='login-page'>
      <main className='main-login'>
        <h1>Entrar</h1>
        <form onSubmit={handleSubmit(handleLogin)} noValidate>

          <label>
            <i className="fas fa-user" aria-hidden="true"></i>
            <input
              type="text"
              placeholder="Digite sua Matrícula ou CPF"
              required
              aria-label="Digite sua Matrícula ou CPF"
              {...register("identificador", { required: true })}
            />
          </label>
          
          <label className="senha-label">
            <i className="fas fa-lock" aria-hidden="true"></i>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Digite sua senha"
              required
              aria-label="Digite sua senha"
              {...register("senha", { required: true })}
            />
            <button
              type="button"
              className="show-password"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              <i className={showPassword ? "far fa-eye-slash" : "far fa-eye"}></i>
            </button>
          </label>
          
          <Link href="/esqueci-senha" className="forgot-password">
            Esqueci a senha?
          </Link>
          
          <button type="submit" className="submit">Acessar</button>
        </form>
        
        <p className="register">
          Ainda não tem conta?
          <Link href="/cadastro"> Cadastre-se</Link>
        </p>
      </main>
    </div>
  );
}