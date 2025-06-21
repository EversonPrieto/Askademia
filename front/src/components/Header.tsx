'use client'

import { useState, useEffect, useRef } from "react";
import Link from 'next/link';
import { useAuth } from "@/contexts/AuthContext";
import { MenuIcon, LogoutIcon } from './Icons';
import '../styles/header.css';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0); 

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

  const menuItems = user
    ? [{ label: 'Home', path: '/' }]
    : [
        { label: 'Home', path: '/' },
        { label: 'Login', path: '/login' },
        { label: 'Cadastre-se', path: '/cadastro' },
      ];

  return (
    <header className={`header-container ${isVisible ? 'visible' : 'hidden'}`}>
      <nav className="nav-bar">
        <button onClick={toggleMenu} className="menuButton" aria-label="Abrir ou fechar menu">
          <MenuIcon />
        </button>
        <Link href="/" className="nav-title-link">
          <h1 className="nav-title">Askademia</h1>
        </Link>
      </nav>

      {isMenuOpen && (
        <div className="dropdownMenu">
          {user && (
            <div className="user-info">
              <span>Bem-vindo, <strong>{user.nome}</strong>!</span>
            </div>
          )}
          
          {menuItems.map((item) => (
            <Link href={item.path} key={item.path} className="menuLink" onClick={handleLinkClick}>
              {item.label}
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
  );
}