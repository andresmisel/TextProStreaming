import {
  Bell,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
  Users
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import ClientCatalog from './components/ClientCatalog';
import { cn } from './lib/utils';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState<'catalog' | 'admin'>('catalog');
  const [password, setPassword] = useState('');
  const [showPasswordInput, setShowPasswordInput] = useState(false);

  const handleAdminAccess = () => {
    if (password === 'jam1203*') {
      setIsAdmin(true);
      setView('admin');
      setShowPasswordInput(false);
      setPassword('');
    } else {
      alert('Clave incorrecta');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-red-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/50 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView('catalog')}
          >
            <div className="w-10 h-10 transition-transform group-hover:scale-110">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                <path d="M20 10C14.4772 10 10 14.4772 10 20V80C10 85.5228 14.4772 90 20 90H80C85.5228 90 90 85.5228 90 80V35L65 10H20Z" fill="#ef4444"/>
                <path d="M65 10V35H90L65 10Z" fill="#991b1b"/>
                <text x="50" y="58" textAnchor="middle" fill="white" fontSize="16" fontWeight="900" fontFamily="sans-serif">TEXT</text>
                <text x="50" y="78" textAnchor="middle" fill="white" fontSize="16" fontWeight="900" fontFamily="sans-serif">PRO</text>
              </svg>
            </div>
            <span className="text-xl font-black tracking-tighter italic">TextPro <span className="text-red-500">Streaming</span></span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => window.open('https://wa.me/584162050546', '_blank')}
              className="bg-green-600 text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-green-700 transition-colors flex items-center gap-1.5 shadow-[0_0_15px_rgba(22,163,74,0.3)]"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              WhatsApp
            </button>
            {view === 'admin' ? (
              <button 
                onClick={() => setView('catalog')}
                className="text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
              >
                Volver al Catálogo
              </button>
            ) : (
              <button 
                onClick={() => setShowPasswordInput(true)}
                className="text-sm font-medium opacity-60 hover:opacity-100 transition-opacity flex items-center gap-1"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-20">
        {view === 'catalog' ? (
          <ClientCatalog />
        ) : (
          isAdmin ? <AdminDashboard /> : (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
              <ShieldCheck className="w-16 h-16 text-yellow-500 mb-4 opacity-20" />
              <h2 className="text-2xl font-bold mb-2">Acceso Restringido</h2>
              <p className="text-gray-400 max-w-md">
                Esta sección es solo para el administrador autorizado ({'andresmisel@gmail.com'}).
              </p>
            </div>
          )
        )}
      </main>

      {/* Admin Login Modal/Overlay */}
      {showPasswordInput && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151515] border border-white/10 p-6 rounded-2xl w-full max-w-sm flex flex-col gap-4">
            <h3 className="text-lg font-bold">Acceso Administrativo</h3>
            <input 
              type="password"
              placeholder="Ingresa la clave..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdminAccess()}
              className="bg-black/50 border border-white/20 rounded-lg px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none"
              autoFocus
            />
            <div className="flex gap-2">
              <button 
                onClick={() => setShowPasswordInput(false)}
                className="flex-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleAdminAccess}
                className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition-colors font-bold"
              >
                Entrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Small Admin Trigger at the bottom as requested */}
      <div className="fixed bottom-4 right-4 z-40 opacity-20 hover:opacity-100 transition-opacity">
        <button 
          onClick={() => setShowPasswordInput(true)}
          className="text-[10px] text-gray-500"
        >
          admin.sys
        </button>
      </div>
    </div>
  );
}
