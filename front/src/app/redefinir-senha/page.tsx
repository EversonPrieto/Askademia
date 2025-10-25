'use client'

import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
// import '../../styles/login.css';
// import '../../styles/recovery.css';

type ResetPasswordForm = {
  email: string;
  codigoRecuperacao: string;
  novaSenha: string;
  confirmarSenha: string;
};

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [code, setCode] = useState(['', '', '', '']);
  const codeInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const { 
    register, 
    handleSubmit, 
    setValue,
    watch,
    formState: { errors, isSubmitting } 
  } = useForm<ResetPasswordForm>({
    defaultValues: {
      email: email
    }
  });

  useEffect(() => {
    setValue('codigoRecuperacao', code.join(''));
  }, [code, setValue]);

  const handleCodeChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      codeInputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      codeInputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const numbers = pastedData.replace(/\D/g, '').split('').slice(0, 6);
    
    const newCode = [...code];
    numbers.forEach((num, index) => {
      if (index < 6) {
        newCode[index] = num;
      }
    });
    
    setCode(newCode);
    
    const lastFilledIndex = numbers.length - 1;
    if (lastFilledIndex < 5) {
      codeInputsRef.current[lastFilledIndex + 1]?.focus();
    } else {
      codeInputsRef.current[5]?.focus();
    }
  };

  const handleResetPassword = async (data: ResetPasswordForm) => {
    if (data.novaSenha !== data.confirmarSenha) {
      toast.error("As senhas não coincidem");
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/alterar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          codigoRecuperacao: data.codigoRecuperacao,
          novaSenha: data.novaSenha
        }),
      });

      const responseData = await response.json();

      if (response.ok) {
        toast.success(responseData.mensagem || "Senha redefinida com sucesso!");
        router.push('/login');
      } else {
        toast.error(responseData.erro || "Não foi possível redefinir a senha.");
      }
    } catch (error) {
      console.error("Erro ao redefinir senha:", error);
      toast.error("Erro de conexão com o servidor.");
    }
  };

  return (
    <div className='recovery-page'>
      <main className='main-recovery'>
        <h1 className="recovery-title">Redefinir Senha</h1>
        <p className="recovery-description">
          Digite o código recebido por email e sua nova senha.
        </p>

        <form onSubmit={handleSubmit(handleResetPassword)} className="recovery-form" noValidate>
          {!email && (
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
          )}

          <div>
            <p style={{ 
              textAlign: 'center', 
              marginBottom: '1rem', 
              fontSize: '0.9rem',
              color: 'var(--text-light)'
            }}>
              Código de 4 dígitos
            </p>
            <div className="code-inputs">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => { codeInputsRef.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(e.target.value, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onPaste={handlePaste}
                  className={`code-input ${digit ? 'filled' : ''}`}
                  aria-label={`Dígito ${index + 1} do código`}
                />
              ))}
            </div>
            <input type="hidden" {...register("codigoRecuperacao", { required: "Código é obrigatório" })} />
            {errors.codigoRecuperacao && (
              <div className="recovery-error">
                {errors.codigoRecuperacao.message}
              </div>
            )}
          </div>

          <label className="recovery-label">
            <i className="fas fa-lock" aria-hidden="true"></i>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Nova senha"
              className="recovery-input"
              required
              {...register("novaSenha", { 
                required: "Nova senha é obrigatória",
                minLength: {
                  value: 6,
                  message: "A senha deve ter pelo menos 6 caracteres"
                }
              })}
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
          {errors.novaSenha && (
            <div className="recovery-error">
              {errors.novaSenha.message}
            </div>
          )}

          <label className="recovery-label">
            <i className="fas fa-lock" aria-hidden="true"></i>
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirmar nova senha"
              className="recovery-input"
              required
              {...register("confirmarSenha", { 
                required: "Confirmação de senha é obrigatória",
                validate: value => 
                  value === watch('novaSenha') || "As senhas não coincidem"
              })}
            />
            <button
              type="button"
              className="show-password"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              <i className={showConfirmPassword ? "far fa-eye-slash" : "far fa-eye"}></i>
            </button>
          </label>
          {errors.confirmarSenha && (
            <div className="recovery-error">
              {errors.confirmarSenha.message}
            </div>
          )}

          <button 
            type="submit" 
            className="recovery-button" 
            disabled={isSubmitting}
          >
            {isSubmitting ? "Redefinindo..." : "Redefinir Senha"}
          </button>
        </form>

        <p className="recovery-back">
          <Link href="/login">Voltar para o Login</Link>
        </p>
      </main>
    </div>
  );
}