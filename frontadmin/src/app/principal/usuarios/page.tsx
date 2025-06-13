'use client'
import { useEffect, useState } from "react"
import Link from 'next/link'

export default function UsuariosPage() {

  return (
     <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
    <div className='m-4 mt-24'>
      <div className='flex justify-between mb-6'>
        <h1 className="text-3xl font-bold text-blue-700">
          Controle de Usuários
        </h1>
      </div>
      <div className="relative overflow-x-auto shadow-lg sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="text-xs text-white bg-gradient-to-r from-blue-500 to-orange-400">
            <tr>
              <th scope="col" className="px-6 py-3">Nome</th>
              <th scope="col" className="px-6 py-3">E-mail</th>
              <th scope="col" className="px-6 py-3">Ações</th>
            </tr>
          </thead>
        </table>
      </div>
    </div>
    </main>
  )
}

