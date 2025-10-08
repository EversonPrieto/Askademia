'use client'

import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouter, useSearchParams } from 'next/navigation'; 
import Link from 'next/link';
import { useState, useEffect } from 'react';
import '../../styles/login.css';

type ResetPasswordForm = {
  codigoRecuperacao: string;
  novaSenha: string;
  confirmarNovaSenha: string;
};

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email'); 

  const [showPassword, setShowPassword] = useState(false);
  
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm<ResetPasswordForm>();
  const novaSenha_watch = watch("novaSenha");

  useEffect(() => {
    if (!email) {
      toast.error("Nenhum e-mail fornecido. Volte e tente novamente.");
      router.replace('/esqueci-senha');
    }
  }, [email, router]);

  const handleResetPassword = async (data: ResetPasswordForm) => {
    const { codigoRecuperacao, novaSenha } = data;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/alterar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigoRecuperacao, novaSenha }),
      });

      const responseData = await response.json();

      if (response.ok) {
        toast.success("Senha alterada com sucesso! Você já pode fazer login.");
        setTimeout(() => router.push('/login'), 2000);
      } else {
        toast.error(responseData.erro || "Não foi possível alterar a senha.");
      }
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      toast.error("Erro de conexão com o servidor.");
    }
  };

  return (
    <section className='login'>
      <main>
        <h1>Redefinir Senha</h1>
        <p className="form-description">Digite o código que você recebeu em seu e-mail e sua nova senha.</p>
        
        <form onSubmit={handleSubmit(handleResetPassword)} noValidate>
          <label>
            <i className="fas fa-key" aria-hidden="true"></i>
            <input
              type="text"
              placeholder="Código de 4 dígitos"
              required
              {...register("codigoRecuperacao", { required: true, minLength: 4, maxLength: 4 })}
            />
          </label>
          <label className="senha-label">
            <i className="fas fa-lock" aria-hidden="true"></i>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Digite sua nova senha"
              required
              {...register("novaSenha", { required: true, minLength: 8 })}
            />
             <button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)}>
              <i className={showPassword ? "far fa-eye-slash" : "far fa-eye"}></i>
            </button>
          </label>
          <label>
            <i className="fas fa-lock" aria-hidden="true"></i>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirme sua nova senha"
              required
              {...register("confirmarNovaSenha", { 
                required: true,
                validate: value => value === novaSenha_watch || "As senhas não coincidem."
              })}
            />
          </label>
          <button type="submit" className="submit" disabled={isSubmitting}>
            {isSubmitting ? "Alterando..." : "Alterar Senha"}
          </button>
        </form>
        <p className="register">
          <Link href="/login">Voltar para o Login</Link>
        </p>
      </main>
    </section>
  );
}