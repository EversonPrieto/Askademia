"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

type Inputs = {
  email: string;
  senha: string;
};

// Um componente simples para o ícone de spinner (opcional, mas recomendado)
const SpinnerIcon = () => (
  <svg
    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

export default function Home() {
  const { register, handleSubmit, setFocus } = useForm<Inputs>();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFocus("email");
  }, [setFocus]); // Adicionar dependência para boas práticas

  async function verificaLogin(data: Inputs) {
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL_API}/admins/login`,
        {
          method: "POST",
          headers: { "Content-type": "Application/json" },
          body: JSON.stringify({ email: data.email, senha: data.senha }),
        }
      );

      if (response.ok) {
        const admin = await response.json();
        Cookies.set("admin_logado_id", admin.id);
        Cookies.set("admin_logado_nome", admin.nome);
        Cookies.set("admin_logado_token", admin.token);

        toast.success(`Bem-vindo, ${admin.nome}!`);
        router.push("/principal");
      } else {
        // Trata erros como 400, 401, 404, etc.
        toast.error("Erro: E-mail ou senha incorretos. Tente novamente.");
      }
    } catch (error) {
      // Captura erros de rede ou falhas na requisição
      console.error("Falha na requisição de login:", error);
      toast.error("Não foi possível conectar ao servidor. Verifique sua conexão.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img
            src="./logo.png"
            alt="Askademia"
            className="w-60 mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-800">
            Acesso Administrativo
          </h1>
          <p className="text-gray-500">Faça login para continuar</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit(verificaLogin)} noValidate>
            <div className="mb-4">
              <label
                htmlFor="email"
                className="block mb-2 text-sm font-medium text-gray-700"
              >
                E-mail
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path></svg>
                </div>
                <input
                  type="email"
                  id="email"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 transition-colors"
                  placeholder="seu@email.com"
                  {...register("email", { required: "O e-mail é obrigatório" })}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="password"
                className="block mb-2 text-sm font-medium text-gray-700"
              >
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2V7a5 5 0 00-5-5zm0 10a2 2 0 110-4 2 2 0 010 4z"></path></svg>
                </div>
                <input
                  type="password"
                  id="password"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 transition-colors"
                  placeholder="••••••••"
                  {...register("senha", { required: "A senha é obrigatória" })}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-3 text-center transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? <SpinnerIcon /> : "Entrar"}
              {isSubmitting && <span className="ml-2">Aguarde...</span>}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}