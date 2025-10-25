'use client'

import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
// import '../../styles/login.css';
// import '../../styles/recovery.css';

type ForgotPasswordForm = {
  email: string;
};

export default function EsqueciSenhaPage() {
  const router = useRouter();
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting } 
  } = useForm<ForgotPasswordForm>();

  const handleRequestCode = async (data: ForgotPasswordForm) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/recuperar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (response.ok) {
        toast.success(responseData.mensagem || "Código de recuperação enviado!");
        router.push(`/redefinir-senha?email=${encodeURIComponent(data.email)}`);
      } else {
        toast.error(responseData.erro || "Não foi possível enviar o código.");
      }
    } catch (error) {
      console.error("Erro ao solicitar código:", error);
      toast.error("Erro de conexão com o servidor.");
    }
  };

  return (
    <div className='recovery-page'>
      <main className='main-recovery'>
        <h1 className="recovery-title">Recuperar Senha</h1>
        <p className="recovery-description">
          Digite seu e-mail cadastrado para receber um código de recuperação.
        </p>

        <form onSubmit={handleSubmit(handleRequestCode)} className="recovery-form" noValidate>
          <label className="recovery-label">
            <i className="far fa-envelope" aria-hidden="true"></i>
            <input
              type="email"
              placeholder="Digite seu email"
              className="recovery-input"
              required
              {...register("email", { 
                required: "Email é obrigatório",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Email inválido"
                }
              })}
            />
          </label>
          
          {errors.email && (
            <div className="recovery-error">
              {errors.email.message}
            </div>
          )}

          <button 
            type="submit" 
            className="recovery-button" 
            disabled={isSubmitting}
          >
            {isSubmitting ? "Enviando..." : "Enviar Código"}
          </button>
        </form>

        <p className="recovery-back">
          Lembrou da senha?
          <Link href="/login"> Voltar para o Login</Link>
        </p>
      </main>
    </div>
  );
}