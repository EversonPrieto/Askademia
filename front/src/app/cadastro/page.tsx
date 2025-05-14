'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UsuarioI } from '@/utils/types/usuarios';
import '../../styles/cadastro.css';

export default function Cadastro() {
    const router = useRouter();

    const [usuario, setUsuario] = useState<UsuarioI>({
        nome: '',
        email: '',
        senha: '',
        confirmarSenha: '',
    });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUsuario((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (usuario.senha !== usuario.confirmarSenha) {
            alert('As senhas não coincidem!');
            return;
        }

        try {
            const response = await fetch('http://localhost:3004/usuarios', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nome: usuario.nome,
                    email: usuario.email,
                    senha: usuario.senha,
                }),
            });

            if (response.ok) {
                alert('Cadastro realizado com sucesso!');
                router.push('/login');
            } else {
                alert('Erro ao cadastrar usuário');
            }
        } catch (error) {
            alert('Erro de conexão com a API');
        }
    };

    return (
        <section className='cadastro'>
            <main>
                <h1>Cadastre-se</h1>
                <form onSubmit={handleSubmit} noValidate>
                    <label>
                        <i className="fas fa-user" aria-hidden="true"></i>
                        <input
                            type="text"
                            name="nome"
                            placeholder="Nome completo"
                            value={usuario.nome}
                            onChange={handleChange}
                            required
                            aria-label="Digite seu nome"
                        />
                    </label>

                    <label>
                        <i className="far fa-envelope" aria-hidden="true"></i>
                        <input
                            type="email"
                            name="email"
                            placeholder="Digite seu email"
                            value={usuario.email}
                            onChange={handleChange}
                            required
                            aria-label="Digite seu email"
                        />
                    </label>

                    <label>
                        <i className="fas fa-lock" aria-hidden="true"></i>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="senha"
                            placeholder="Digite sua senha"
                            value={usuario.senha}
                            onChange={handleChange}
                            required
                            aria-label="Digite sua senha"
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

                    <label>
                        <i className="fas fa-lock" aria-hidden="true"></i>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="confirmarSenha"
                            placeholder="Confirme sua senha"
                            value={usuario.confirmarSenha}
                            onChange={handleChange}
                            required
                            aria-label="Confirme sua senha"
                        />
                    </label>

                    <button type="submit" className="submit">Cadastrar</button>
                </form>

                <p className="sign-in">
                    Já tem uma conta?
                    <a href="/login"> Entrar</a>
                </p>
            </main>
        </section>
    );
}
