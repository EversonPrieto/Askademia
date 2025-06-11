"use client";

import { useState } from "react";
import Link from 'next/link';
import { MenuIcon } from './Icons';
import '../styles/header.css';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const handleLinkClick = () => setIsMenuOpen(false);

  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'Login', path: '/login' },
    { label: 'Cadastre-se', path: '/cadastro' },
    { label: 'Sobre Nós', path: '/sobre' },
    { label: 'Perguntas Frequentes', path: '/perguntas-frequentes' },
  ];

  return (
    // MUDANÇA 1: Usamos um <header> como container principal para posicionamento.
    <header className="header-container">
      <nav className="nav-bar">
        <button onClick={toggleMenu} className="menuButton" aria-label="Abrir ou fechar menu">
          <MenuIcon />
        </button>
        <h1 className="nav-title">Askademia</h1>
      </nav>

      {/* MUDANÇA 2: O menu é renderizado aqui, como um dropdown. */}
      {isMenuOpen && (
        <div className="dropdownMenu">
          {menuItems.map((item) => (
            <Link href={item.path} key={item.path} className="menuLink" onClick={handleLinkClick}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}