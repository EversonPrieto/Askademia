import { Titulo } from "@/components/Titulo";
import { MenuLateral } from "@/components/MenuLateral"; 

export default function PrincipalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (

    <div className="min-h-screen bg-gray-50">
      
      <Titulo />
      <MenuLateral />
      
      <main className="ml-64 pt-20 p-6">
        
        {children}
      </main>

    </div>
  );
}