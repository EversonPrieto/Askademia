'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
// import '../../styles/cadastro.css';

export default function Cadastro() {
    const router = useRouter();

    const [usuario, setUsuario] = useState({
        nome: '',
        email: '',
        matricula: '',
        cpf: '',
        senha: '',
        confirmarSenha: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const [sucesso, setSucesso] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUsuario((prev) => ({ ...prev, [name]: value }));
        setErro(null);
        setSucesso(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro(null);
        setSucesso(null);

        const { nome, email, matricula, cpf, senha, confirmarSenha } = usuario;
        if (!nome || !email || !senha || !confirmarSenha) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }

        if (!matricula && !cpf) {
            setErro("É necessário informar a Matrícula ou o CPF.");
            return;
        }

        if (senha !== confirmarSenha) {
            setErro("As senhas não coincidem!");
            return;
        }
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, email, senha, matricula: matricula || null, cpf: cpf || null }),
            });
            const dados = await response.json();
            if (response.ok) {
                setSucesso("Cadastro realizado com sucesso! Redirecionando para o login...");
                setTimeout(() => router.push('/login'), 2000);
            } else {
                setErro(dados.erro || "Erro ao cadastrar usuário.");
            }
        } catch (error) {
            console.error("Erro de conexão com a API:", error);
            setErro("Erro de conexão com o servidor.");
        }
    };

    return (
        <section className="cadastro-page">
            <section className="cadastro">
                <main className='main-cadastro'>
                    <h1>Cadastre-se</h1>

                    {erro && <div className="mensagem erro">{erro}</div>}
                    {sucesso && <div className="mensagem sucesso">{sucesso}</div>}

                    <form onSubmit={handleSubmit} noValidate>
                        <label>
                            <i className="fas fa-user" aria-hidden="true"></i>
                            <input type="text" name="nome" placeholder="Nome completo" value={usuario.nome} onChange={handleChange} required />
                        </label>

                        <label>
                            <i className="far fa-envelope" aria-hidden="true"></i>
                            <input type="email" name="email" placeholder="Digite seu email" value={usuario.email} onChange={handleChange} required />
                        </label>
                        <label>
                            <i className="fas fa-id-card" aria-hidden="true"></i>
                            <input type="text" name="matricula" placeholder="Matrícula" value={usuario.matricula} onChange={handleChange}
                            />
                            <div className="tooltip-icon">
                                <i className="fas fa-question-circle"></i>
                                <span className="tooltip-text">
                                    Preencha no MÍNIMO 1 de &quot;Matrícula&quot; ou &quot;CPF&quot;
                                </span>
                            </div>
                        </label>

                        <label>
                            <i className="fas fa-address-card" aria-hidden="true"></i>
                            <input type="text" name="cpf" placeholder="CPF" value={usuario.cpf} onChange={handleChange} />
                            <div className="tooltip-icon">
                                <i className="fas fa-question-circle"></i>
                                <span className="tooltip-text">
                                    Preencha no MÍNIMO 1 de &quot;Matrícula&quot; ou &quot;CPF&quot;
                                </span>
                            </div>
                        </label>

                        <label className="senha-label senha-container">
                            <i className="fas fa-lock" aria-hidden="true"></i>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="senha"
                                placeholder="Digite sua senha"
                                value={usuario.senha}
                                onChange={handleChange}
                                required
                            />
                            <div className="tooltip-icon">
                                <i className="fas fa-question-circle"></i>
                                <span className="tooltip-text">
                                    A senha deve conter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas, números e símbolos.
                                </span>
                            </div>
                            <button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)}>
                                <i className={showPassword ? "far fa-eye-slash" : "far fa-eye"}></i>
                            </button>
                        </label>

                        <label>
                            <i className="fas fa-lock" aria-hidden="true"></i>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="confirmarSenha"
                                placeholder="Confirme sua senha"
                                value={usuario.confirmarSenha}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <button type="submit" className="submit">Cadastrar</button>
                    </form>

                    <p className="sign-in">
                        Já tem uma conta?
                        <Link href="/login"> Entrar</Link>
                    </p>
                </main>
            </section>
        </section>
    );
}