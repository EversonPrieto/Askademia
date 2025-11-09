'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { NotificacaoI } from '@/utils/types/notificacoes';
// import '@/styles/perfil.css';

export default function PerfilPage() {
    const router = useRouter();
    const { user, isLoading: isAuthLoading } = useAuth();
    const [minhasNotificacoes, setMinhasNotificacoes] = useState<NotificacaoI[]>([]);
    const [isNotificacoesLoading, setIsNotificacoesLoading] = useState(true);

    useEffect(() => {
        if (!isAuthLoading) {
            if (!user) {
                router.replace('/login');
            } else {
                const fetchMinhasNotificacoes = async () => {
                    setIsNotificacoesLoading(true);
                    try {
                        const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/${user.id}/notificacoes`);
                        if (!response.ok) throw new Error('Não foi possível carregar suas notificações.');
                        const data = await response.json();
                        setMinhasNotificacoes(data);
                    } catch (error) {
                        toast.error(error instanceof Error ? error.message : "Erro desconhecido ao buscar notificações.");
                    } finally {
                        setIsNotificacoesLoading(false);
                    }
                };
                fetchMinhasNotificacoes();
            }
        }
    }, [user, isAuthLoading, router]);

    const handleMarkAsRead = async (notificacaoId: number) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/${notificacaoId}/lida`, {
                method: 'PATCH',
            });

            if (!response.ok) {
                throw new Error('Falha ao marcar como lida.');
            }

            setMinhasNotificacoes(prevNotificacoes =>
                prevNotificacoes.map(notif =>
                    notif.id === notificacaoId ? { ...notif, lida: true } : notif
                )
            );
            toast.success("Notificação marcada como lida.");

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro ao atualizar notificação.");
        }
    };

    const handleNotificationClick = async (e: React.MouseEvent<HTMLAnchorElement>, notificacao: NotificacaoI) => {
        if (notificacao.lida) {
            return;
        }

        e.preventDefault();
        await handleMarkAsRead(notificacao.id);

        const destination = `/disciplinas/${notificacao.resposta.pergunta.disciplina.id}`;
        router.push(destination);
    };

    if (isAuthLoading || !user) {
        return (
            <main className="perfil-container">
                <p className="perfil-loading">Carregando perfil...</p>
            </main>
        );
    }

    return (
        <main className="perfil-container">
            <header className="perfil-header">
                <h1 className="perfil-title">Meu Perfil</h1>
            </header>

            <section className="perfil-card">
                <div className="perfil-card-info">
                    <div className="perfil-avatar">
                        {user.nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="perfil-details">
                        <h2 className="nome">{user.nome}</h2>
                        <p className="email">{user.email}</p>
                        <span className={`perfil-tipo ${user.tipo.toLowerCase()}`}>
                            {user.tipo.toLowerCase()}
                        </span>
                    </div>
                </div>
            </section>

            <section>
                <h2 className="perfil-section-title">Minhas Notificações</h2>
                {isNotificacoesLoading ? (
                    <div className="perfil-loading">Carregando suas notificações...</div>
                ) : minhasNotificacoes.length > 0 ? (
                    <ul className="minhas-perguntas-lista">
                        {minhasNotificacoes.map(notificacao => (
                            <li key={notificacao.id} className={!notificacao.lida ? 'notificacao-nao-lida' : ''}>
                                <Link
                                    href={`/disciplinas/${notificacao.resposta.pergunta.disciplina.id}`}
                                    className="pergunta-item-link"
                                    onClick={(e) => handleNotificationClick(e, notificacao)}
                                >
                                    <h3 className="pergunta-item-header">
                                        {!notificacao.lida && <span className="unread-indicator"></span>}
                                        {notificacao.mensagem}
                                    </h3>
                                </Link>
                                <div className="pergunta-item-meta">
                                    {!notificacao.lida && (
                                        <button onClick={() => handleMarkAsRead(notificacao.id)} className='notificacao-botao-marcar-como-lido'>
                                            Marcar como Lida
                                        </button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>
                        Você não tem nenhuma notificação.
                    </p>
                )}
            </section>
        </main>
    );
}