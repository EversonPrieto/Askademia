'use client'

import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import '../../styles/login.css'; 
type ForgotPasswordForm = {
  email: string;
};

export default function EsqueciSenhaPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<ForgotPasswordForm>();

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
    <section className='login'>
      <main>
        <h1>Recuperar Senha</h1>
        <p className="form-description">Digite seu e-mail cadastrado para receber um código de recuperação.</p>

        <form onSubmit={handleSubmit(handleRequestCode)} noValidate>
          <label>
            <i className="far fa-envelope" aria-hidden="true"></i>
            <input
              type="email"
              placeholder="Digite seu email"
              required
              {...register("email", { required: true })}
            />
          </label>
          <button type="submit" className="submit" disabled={isSubmitting}>
            {isSubmitting ? "Enviando..." : "Enviar Código"}
          </button>
        </form>

        <p className="register">
          Lembrou da senha?
          <Link href="/login"> Voltar para o Login</Link>
        </p>
      </main>
    </section>
  );
}