'use client'

import { useState, useEffect, useRef } from "react";
import Link from 'next/link';
import { useAuth } from "@/contexts/AuthContext";
import { MenuIcon, LogoutIcon, NotfEmptyIcon, NotfIcon, BookIcon, UserIcon, NotfEmptyIconDesk, NotfIconDesk } from './Icons';
import { NotificacaoI } from "@/utils/types/notificacoes";
// import '../styles/header.css';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_notifications, setNotifications] = useState<NotificacaoI[]>([]);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setHasUnread(false);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_URL_API}/usuarios/${user.id}/notificacoes`);
        if (!response.ok) {
          throw new Error('Falha ao buscar notificações');
        }
        const data: NotificacaoI[] = await response.json();
        setNotifications(data);

        const hasAnyUnread = data.some(notif => !notif.lida);
        setHasUnread(hasAnyUnread);

      } catch (error) {
        console.error("Erro ao buscar notificações:", error);
      }
    };

    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 15000);
    return () => {
      clearInterval(intervalId);
    };
  }, [user]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 60) {
        setIsVisible(true);
      }
      else if (currentScrollY > lastScrollY.current) {
        setIsVisible(false);
      }
      else {
        setIsVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const handleLinkClick = () => setIsMenuOpen(false);

  const handleLogout = () => {
    handleLinkClick();
    logout();
  };

  // Array de navegação agora inclui um ícone para cada item
  const navItems = user
    ? [
      { label: 'Disciplinas', path: '/', icon: <BookIcon /> },
      { label: 'Minhas Perguntas', path: '/perfil', icon: <UserIcon /> },
    ]
    : [
      { label: 'Disciplinas', path: '/', icon: <BookIcon /> },
      { label: 'Login', path: '/login', icon: <UserIcon /> },
      { label: 'Cadastre-se', path: '/cadastro', icon: <UserIcon /> },
    ];

  return (
    <>
      <header className={`mobile-header-container ${isVisible ? 'visible' : 'hidden'}`}>
        <nav className="nav-bar">
          <button onClick={toggleMenu} className="menuButton" aria-label="Abrir ou fechar menu">
            <MenuIcon />
          </button>
          <Link href="/" className="nav-title-link">
            <h1 className="nav-title">Askademia</h1>
          </Link>

          {user && (
            <Link href="/notificacoes">
              <button className="notificacao-botao">{hasUnread ? <NotfIcon /> : <NotfEmptyIcon />}</button>
            </Link>
          )}
        </nav>

        {isMenuOpen && (
          <div className="dropdownMenu">
            {user && (
              <div className="user-info">
                <span>Bem-vindo, <strong>{user.nome}</strong>!</span>
              </div>
            )}

            {navItems.map((item) => (
              <Link href={item.path} key={item.path} className="menuLink" onClick={handleLinkClick}>
                {item.icon} 
                <span>{item.label}</span>
              </Link>
            ))}

            {user && (
              <>
                <hr className="menu-divider" />
                <button onClick={handleLogout} className="menuLink logout-button">
                  <LogoutIcon />
                  Sair
                </button>
              </>
            )}
          </div>
        )}
      </header>

      <aside className="desktop-sidebar">
        <Link href="/" className="sidebar-title-link">
          <h1 className="sidebar-title">Askademia</h1>
        </Link>

        <nav className="sidebar-nav">
          {user && (
            <div className="sidebar-user-info">
              <span>Bem-vindo, <strong>{user.nome}</strong>!</span>
            </div>
          )}

          {navItems.map((item) => (
            <Link href={item.path} key={item.path} className="sidebar-link">
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}

          {user && (
            <Link href="/notificacoes" className="sidebar-link">
              {hasUnread ? <NotfIconDesk /> : <NotfEmptyIconDesk />}
              <span>Notificações</span>
            </Link>
          )}

          {user && (
            <>
              <hr className="sidebar-divider" />
              <button onClick={handleLogout} className="sidebar-logout-button">
                <LogoutIcon />
                Sair
              </button>
            </>
          )}
        </nav>
      </aside>
    </>
  );
}