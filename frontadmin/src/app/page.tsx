"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { FiUser, FiLock } from "react-icons/fi";

type Inputs = {
  nome: string;
  senha: string;
};

const SpinnerIcon = () => (
  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export default function AdminLoginPage() {
  const { register, handleSubmit, setFocus, formState: { errors } } = useForm<Inputs>();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFocus("nome");
  }, [setFocus]);

  async function verificaLogin(data: Inputs) {
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL_API}/admins/login`,
        {
          method: "POST",
          headers: { "Content-type": "application/json" },
          body: JSON.stringify({ nome: data.nome, senha: data.senha }),
        }
      );
      const responseData = await response.json();
      if (response.ok) {
        Cookies.set("admin_logado_id", responseData.id, { expires: 1 });
        Cookies.set("admin_logado_nome", responseData.nome, { expires: 1 });
        Cookies.set("admin_logado_token", responseData.token, { expires: 1 });
        toast.success(`Bem-vindo, ${responseData.nome}!`);
        router.push("/principal");
      } else {
        const errorMessage = responseData.erro || "Nome de usuário ou senha incorretos.";
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error("Falha na requisição de login:", error);
      toast.error("Não foi possível conectar ao servidor.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Askademia" className="w-52 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">
            Painel Administrativo
          </h1>
          <p className="text-gray-600">Faça login para gerenciar o sistema</p>
        </div>

        {/* Card de login com fundo sólido, alinhado com o design do dashboard */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit(verificaLogin)} noValidate>
            <div className="mb-5">
              <label htmlFor="nome" className="block mb-2 text-sm font-medium text-gray-700">
                Nome de Usuário
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FiUser className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="nome"
                  className={`w-full pl-11 p-3 bg-gray-50 text-gray-900 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 transition-colors ${errors.nome ? 'border-red-500' : ''}`}
                  placeholder="Seu nome de admin"
                  {...register("nome", { required: "O nome de usuário é obrigatório" })}
                  disabled={isSubmitting}
                />
              </div>
              {errors.nome && <p className="mt-2 text-xs text-red-600">{errors.nome.message}</p>}
            </div>

            <div className="mb-8">
              <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-700">
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FiLock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  id="password"
                  className={`w-full pl-11 p-3 bg-gray-50 text-gray-900 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 transition-colors ${errors.senha ? 'border-red-500' : ''}`}
                  placeholder="••••••••"
                  {...register("senha", { required: "A senha é obrigatória" })}
                  disabled={isSubmitting}
                />
              </div>
              {errors.senha && <p className="mt-2 text-xs text-red-600">{errors.senha.message}</p>}
            </div>

            <button
              type="submit"
              className="w-full text-white font-semibold rounded-lg text-base px-5 py-3 text-center transition-all duration-300 ease-in-out flex items-center justify-center bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/40 transform hover:scale-105 disabled:opacity-60 disabled:transform-none disabled:shadow-none"
              disabled={isSubmitting}
            >
              {isSubmitting ? <SpinnerIcon /> : "Entrar no Painel"}
              {isSubmitting && <span className="ml-2">Verificando...</span>}
            </button>
          </form>
        </div>
        <p className="text-center text-xs text-gray-500 mt-6">
          © {new Date().getFullYear()} Askademia. Todos os direitos reservados.
        </p>
      </div>
    </main>
  );
}