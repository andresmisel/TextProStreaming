import {
  Smartphone,
  CheckCircle2,
  Loader2,
  LifeBuoy,
  X,
  Send,
  MessageSquare,
  ChevronRight,
  ShoppingCart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { ServicioCatalogo } from '../types';
import { cn } from '../lib/utils';

export default function ClientCatalog() {
  const [services, setServices] = useState<ServicioCatalogo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportForm, setSupportForm] = useState({ name: '', issue: '' });

  useEffect(() => {
    const q = query(collection(db, 'catalogo'), orderBy('nombre', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServicioCatalogo));
      setServices(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleOrder = (service: ServicioCatalogo) => {
    const message = `Hola, estoy interesado en el servicio de ${service.nombre_real || service.nombre}`;
    window.open(`https://wa.me/584162050546?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `Hola Soporte TextPro! Mi nombre es ${supportForm.name}. Tengo el siguiente problema: ${supportForm.issue}`;
    window.open(`https://wa.me/584162050546?text=${encodeURIComponent(message)}`, '_blank');
    setShowSupportModal(false);
    setSupportForm({ name: '', issue: '' });
  };

  const formatName = (name: string) => {
    if (name.toLowerCase() === 'netflix') return 'N*tflix';
    if (name.toLowerCase() === 'disney+') return 'Dsney+';
    if (name.toLowerCase() === 'hbo max') return 'HB* Max';
    if (name.toLowerCase() === 'prime video') return 'Pr*me Video';
    return name;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 relative">
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-block px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black tracking-[0.2em] uppercase mb-6"
        >
          Experiencia Premium
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-black mb-6 tracking-tighter"
        >
          Tu entretenimiento, <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">sin límites.</span>
        </motion.h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto font-medium">
          Selecciona tu servicio y recíbelo al instante. Calidad garantizada.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {services.length === 0 ? (
          <div className="col-span-full text-center p-16 border border-white/5 rounded-3xl bg-white/[0.02]">
            <p className="text-gray-600 font-medium tracking-tight">Estamos actualizando nuestro catálogo...</p>
          </div>
        ) : (
          services.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group relative bg-black border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-white/20 transition-all duration-300"
              style={{ boxShadow: `0 0 20px ${service.color}05` }}
            >
              <div>
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundColor: `${service.color}15`, color: service.color }}
                >
                  <span className="text-2xl filter drop-shadow-sm">{service.simbolo}</span>
                </div>

                <h3 
                  className="text-2xl font-black mb-2 tracking-tighter uppercase italic"
                  style={{ color: service.color }}
                >
                  {formatName(service.nombre)}
                </h3>

                <div className="flex gap-3 mb-8">
                  {['Privado', '24/7'].map(feat => (
                    <span key={feat} className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-2 py-0.5 border border-white/5 rounded-md">
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div>
                  <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">Precio</p>
                  <p className="text-2xl font-black text-white italic">${service.precio}</p>
                </div>

                <button 
                  onClick={() => handleOrder(service)}
                  style={{ backgroundColor: service.color }}
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all duration-300 hover:brightness-110"
                >
                  <ShoppingCart className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Floating Support Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowSupportModal(true)}
        className="fixed bottom-8 right-8 z-50 h-14 px-8 bg-red-600 rounded-full flex items-center justify-center shadow-2xl shadow-red-600/40 border-4 border-[#0a0a0a] group"
      >
        <span className="font-black uppercase text-xs tracking-widest text-white">Soporte</span>
      </motion.button>

      {/* Support Modal */}
      <AnimatePresence>
        {showSupportModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#151515] border border-white/10 rounded-[2rem] w-full max-w-md overflow-hidden relative"
            >
              <div className="h-2 w-full bg-red-600" />
              <button 
                onClick={() => setShowSupportModal(false)}
                className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-10">
                <div className="mb-8">
                  <h2 className="text-3xl font-black tracking-tight mb-2 uppercase">Soporte Técnico</h2>
                  <p className="text-gray-500 text-sm font-medium">¿Tienes algún problema? Estamos aquí para ayudarte.</p>
                </div>

                <form onSubmit={handleSupportSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Tu Nombre</label>
                    <input 
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-4 focus:border-red-500 focus:bg-white/10 outline-none transition-all placeholder:text-gray-700" 
                      placeholder="Ej. Juan Perez"
                      value={supportForm.name}
                      onChange={e => setSupportForm({...supportForm, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">¿Qué sucede?</label>
                    <textarea 
                      required
                      rows={4}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-4 focus:border-red-500 focus:bg-white/10 outline-none transition-all placeholder:text-gray-700 resize-none" 
                      placeholder="Describe tu problema aquí..."
                      value={supportForm.issue}
                      onChange={e => setSupportForm({...supportForm, issue: e.target.value})}
                    />
                  </div>
                  <button className="w-full group bg-white text-black py-5 rounded-[1.5rem] font-black text-sm flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all duration-500">
                    <MessageSquare className="w-5 h-5" />
                    Enviar a WhatsApp
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="mt-32 pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-gray-600 text-[10px] font-bold uppercase tracking-widest mb-12">
        <p>© 2024 TextPro Streaming - Digital Experience</p>
        <div className="flex gap-8">
          <span className="hover:text-white transition-colors cursor-pointer">Privacidad</span>
          <span className="hover:text-white transition-colors cursor-pointer">Soporte</span>
          <span className="hover:text-white transition-colors cursor-pointer">Legal</span>
        </div>
      </footer>
    </div>
  );
}
