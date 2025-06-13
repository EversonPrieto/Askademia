'use client'

export default function RootLayout(){

return (
      <main className="flex flex-col min-h-screen bg-gray-50 px-4">
    <div className="container mt-24 px-6">
      <h2 className="text-3xl mb-4 font-bold text-blue-700">Visão Geral do Sistema</h2>

      <div className="flex justify-between mx-auto mb-6">
        <div className="border-2 border-blue-500 rounded-lg p-6 w-1/3 mx-2">
          <span className="bg-blue-100 text-blue-800 text-xl font-bold mx-auto block px-4 py-5 rounded">
          </span>
        <p className="font-bold mt-2 text-center text-black">Nº Usuários</p>
            
        </div>
      </div>
    </div>
    </main>
  );
}

// add layout.tsx no principal tb