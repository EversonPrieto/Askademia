'use client';
import { useRouter } from 'next/navigation';
import '../../styles/login.css';
export default function Login() {

    const router = useRouter();
    
    return (
        
        <section className='login'>
            <main>
                <h1>Entrar</h1>

                <form action="#" method="POST" noValidate>
                    <label>
                        <i className="far fa-envelope" aria-hidden="true"></i>
                        <input
                            type="email"
                            name="email"
                            placeholder="Digite seu email"
                            required
                            aria-label="Digite seu email"
                        />
                    </label>

                    <label>
                        <i className="fas fa-lock" aria-hidden="true"></i>
                        <input
                            type="password"
                            name="senha"
                            placeholder="Digite sua senha"
                            required
                            aria-label="Digite sua senha"
                        />
                        <button type="button" className="show-password" tabIndex={1} aria-label="Mostrar senha">
                            <i className="far fa-eye"></i>
                        </button>
                    </label>

                    <div className="forgot-password">Esqueceu a senha?</div>

                    <button type="submit" className="submit">Acessar</button>
                </form>

                <p className="register">
                    Ainda não tem conta?
                    <a href="#">Cadastre-se</a>
                </p>
            </main>
        </section>
    );
}
