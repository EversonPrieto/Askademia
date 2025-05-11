"use client";

import { useRouter } from "next/navigation";
import '../styles/header.css';

export default function Header() {

    const router = useRouter();

    return (
        <nav>
        <button aria-label="Menu">
          <i className="fas fa-bars"></i>
        </button>
        <h1>Askademia</h1>
        </nav>
    );
  }