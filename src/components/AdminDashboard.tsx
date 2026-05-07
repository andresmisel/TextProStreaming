import {
  Bell,
  ChevronRight,
  ClipboardList,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  CreditCard,
  DollarSign,
  ExternalLink,
  Trash2,
  Pencil,
  Send,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, addDoc, Timestamp, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Cliente, Suscripcion, ServicioCatalogo } from '../types';
import { format, differenceInDays, isAfter, isBefore, addDays } from 'date-fns';
import { cn, formatWhatsAppLink } from '../lib/utils';

const STREAMING_COLORS = {
  Netflix: '#E50914',
  DisneyPlus: '#113CCF',
  HBOMax: '#5E26FF',
  PrimeVideo: '#00A8E1',
  AppleTV: '#000000',
  Paramount: '#0064FF',
  StarPlus: '#21303E',
  Crunchyroll: '#F47521',
  Spotify: '#1DB954',
  YouTube: '#FF0000',
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'monitoreo' | 'clientes' | 'catalogo' | 'estadisticas'>('monitoreo');
  const [clients, setClients] = useState<Cliente[]>([]);
  const [subscriptions, setSubscriptions] = useState<Suscripcion[]>([]);
  const [catalog, setCatalog] = useState<ServicioCatalogo[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [showModal, setShowModal] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const unsubClients = onSnapshot(query(collection(db, 'clientes'), orderBy('fecha_creacion', 'desc')), (s) => {
      setClients(s.docs.map(d => ({ id: d.id, ...d.data() } as Cliente)));
    });
    const unsubSubs = onSnapshot(query(collection(db, 'suscripciones'), orderBy('fecha_vencimiento', 'asc')), (s) => {
      setSubscriptions(s.docs.map(d => ({ id: d.id, ...d.data() } as Suscripcion)));
    });
    const unsubCatalog = onSnapshot(query(collection(db, 'catalogo'), orderBy('nombre', 'asc')), (s) => {
      setCatalog(s.docs.map(d => ({ id: d.id, ...d.data() } as ServicioCatalogo)));
    });
    setLoading(false);
    return () => {
      unsubClients();
      unsubSubs();
      unsubCatalog();
    };
  }, []);

  const getStatus = (expiry: Timestamp) => {
    const now = new Date();
    const expiryDate = expiry.toDate();
    const daysLeft = differenceInDays(expiryDate, now);

    if (isBefore(expiryDate, now)) return 'red';
    if (daysLeft <= 3) return 'orange';
    return 'green';
  };

  const handleWhatsApp = (sub: Suscripcion, type: 'reminder' | 'cutoff' | 'custom') => {
    const client = clients.find(c => c.id === sub.cliente_id);
    const service = catalog.find(s => s.id === sub.servicio_id);
    if (!client) return;

    const nombreProducto = service?.nombre_real || sub.servicio_nombre;
    const now = new Date();
    const expiryDate = sub.fecha_vencimiento.toDate();
    const daysLeft = differenceInDays(expiryDate, now);

    let message = '';
    if (type === 'reminder') {
      message = `Hola ${client.nombre}, tu acceso a ${nombreProducto} vence en ${daysLeft} días. ¿Deseas renovar?`;
    } else if (type === 'cutoff') {
      message = `Hola ${client.nombre}, tu pantalla de ${nombreProducto} ha vencido. Avísame para reactivarla.`;
    } else {
      const customMessage = prompt('Ingresa el mensaje personalizado (opcional):');
      message = customMessage || '';
    }
    window.open(formatWhatsAppLink(client.whatsapp, message), '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight">DASHBOARD</h1>
          <p className="text-gray-500 text-sm">Gestión de suscripciones TextPro</p>
        </div>
        <div className="flex gap-2">
          {['monitoreo', 'clientes', 'catalogo', 'estadisticas'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-bold capitalize transition-all",
                activeTab === tab 
                  ? "bg-red-600 text-white" 
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              )}
            >
              {tab === 'monitoreo' && <Bell className="w-4 h-4 md:hidden" />}
              {tab === 'clientes' && <Users className="w-4 h-4 md:hidden" />}
              <span className="hidden md:inline">{tab}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'monitoreo' && (
        <MonitoringTable 
          subscriptions={subscriptions} 
          clients={clients} 
          getStatus={getStatus}
          handleWhatsApp={handleWhatsApp}
          onAdd={() => setShowModal('subscription')}
          onEdit={(sub) => {
            const subData = {
              ...sub,
              fecha_inicio: sub.fecha_inicio.toDate().toISOString().split('T')[0],
              fecha_vencimiento: sub.fecha_vencimiento.toDate().toISOString().split('T')[0]
            };
            setFormData(subData);
            setShowModal('subscription');
          }}
        />
      )}

      {activeTab === 'clientes' && (
        <ClientsManager 
          clients={clients} 
          onAdd={() => setShowModal('client')}
          onEdit={(client) => {
            setFormData(client);
            setShowModal('client');
          }}
        />
      )}

      {activeTab === 'catalogo' && (
        <CatalogManager 
          catalog={catalog} 
          onAdd={() => setShowModal('catalog')}
          onEdit={(service) => {
            setFormData(service);
            setShowModal('catalog');
          }}
        />
      )}

      {activeTab === 'estadisticas' && (
        <StatsView subscriptions={subscriptions} />
      )}

      {/* Modals */}
      <AnimatePresence>
        {showModal && (
          <Modal 
            type={showModal} 
            onClose={() => {
              setShowModal(null);
              setFormData({});
            }} 
            clients={clients}
            catalog={catalog}
            formData={formData}
            setFormData={setFormData}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MonitoringTable({ subscriptions, clients, getStatus, handleWhatsApp, onAdd, onEdit }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#151515] border border-white/10 rounded-3xl overflow-hidden"
    >
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h2 className="font-bold flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-red-500" />
          MONITOREO DE VENTAS
        </h2>
        <button 
          onClick={onAdd}
          className="bg-white text-black p-2 rounded-xl hover:bg-gray-200 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-white/5 text-gray-500 uppercase text-[10px] tracking-widest font-bold">
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Cliente</th>
              <th className="px-6 py-4">Servicio</th>
              <th className="px-6 py-4">Perfil / Pin</th>
              <th className="px-6 py-4">Correo / Pass</th>
              <th className="px-6 py-4">Vence</th>
              <th className="px-6 py-4 text-center">Días</th>
              <th className="px-6 py-4">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {subscriptions.map((sub: Suscripcion) => {
              const now = new Date();
              const expiryDate = sub.fecha_vencimiento.toDate();
              const status = getStatus(sub.fecha_vencimiento);
              const client = clients.find((c: Cliente) => c.id === sub.cliente_id);
              const daysLeft = differenceInDays(expiryDate, now);
              
              return (
                <tr key={sub.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className={cn(
                      "w-3 h-3 rounded-full animate-pulse",
                      status === 'red' && "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]",
                      status === 'orange' && "bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]",
                      status === 'green' && "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]",
                    )} />
                  </td>
                  <td className="px-6 py-4 font-medium">{client?.nombre || 'Desconocido'}</td>
                  <td className="px-6 py-4 text-gray-400">{sub.servicio_nombre}</td>
                  <td className="px-6 py-4 font-mono text-xs">
                    {sub.perfil_nombre} / {sub.pin_acceso}
                  </td>
                  <td className="px-6 py-4 font-mono text-[10px] text-gray-500">
                    {sub.correo}<br/>{sub.contrasena}
                  </td>
                  <td className="px-6 py-4 text-xs font-medium">
                    {format(expiryDate, 'dd/LL/yy')}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider",
                      status === 'red' ? "bg-red-500/20 text-red-500" :
                      status === 'orange' ? "bg-orange-500/20 text-orange-500" :
                      "bg-green-500/20 text-green-500"
                    )}>
                      {daysLeft < 0 ? 'Vencido' : `${daysLeft} D`}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button 
                         onClick={() => handleWhatsApp(sub, 'reminder')}
                         title="Recordatorio"
                         className="p-1.5 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500 hover:text-white transition-all shadow-sm"
                      >
                        <Bell className="w-4 h-4" />
                      </button>
                      <button 
                         onClick={() => handleWhatsApp(sub, 'cutoff')}
                         title="Aviso de Corte"
                         className="p-1.5 bg-orange-500/10 text-orange-500 rounded-lg hover:bg-orange-500 hover:text-white transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button 
                         onClick={() => handleWhatsApp(sub, 'custom')}
                         title="Mensaje Personalizado"
                         className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                      <button 
                         onClick={async () => {
                           await deleteDoc(doc(db, 'suscripciones', sub.id!));
                         }}
                         title="Eliminar"
                         className="p-1.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all ml-4"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button 
                         onClick={() => onEdit(sub)}
                         title="Editar"
                         className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function ClientsManager({ clients, onAdd, onEdit }: any) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
       <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold">Base de Datos: Clientes</h2>
         <button onClick={onAdd} className="bg-red-600 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
           <Plus className="w-4 h-4" /> Nuevo Cliente
         </button>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
         {clients.map((c: Cliente) => (
           <div key={c.id} className="bg-[#151515] p-4 rounded-2xl border border-white/5 flex justify-between items-center">
             <div>
               <h3 className="font-bold">{c.nombre}</h3>
               <p className="text-xs text-gray-500">{c.whatsapp}</p>
             </div>
             <div className="flex gap-2">
               <button 
                onClick={() => window.open(`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`, '_blank')}
                className="p-2 bg-white/5 rounded-lg hover:bg-white/10"
               >
                 <ExternalLink className="w-4 h-4" />
               </button>
               <button 
                onClick={async () => {
                  await deleteDoc(doc(db, 'clientes', c.id!));
                }}
                className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
               <button 
                onClick={() => onEdit(c)}
                className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
               >
                 <Pencil className="w-4 h-4" />
               </button>
             </div>
           </div>
         ))}
       </div>
    </motion.div>
  );
}

function CatalogManager({ catalog, onAdd, onEdit }: any) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold">Catálogo Público</h2>
         <button onClick={onAdd} className="bg-red-600 px-4 py-2 rounded-xl text-sm font-bold">
           + Agregar Servicio
         </button>
       </div>
       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
         {catalog.map((s: ServicioCatalogo) => (
           <div key={s.id} className="bg-[#151515] p-4 rounded-2xl border border-white/5 relative group">
             <div className="text-4xl mb-2">{s.simbolo}</div>
             <h3 className="font-bold">{s.nombre}</h3>
             <p className="text-red-500 font-bold">${s.precio}</p>
             <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={async () => {
                    await deleteDoc(doc(db, 'catalogo', s.id!));
                  }}
                  className="p-1.5 text-gray-500 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onEdit(s)}
                  className="p-1.5 text-gray-500 hover:text-blue-500"
                >
                  <Pencil className="w-4 h-4" />
                </button>
             </div>
           </div>
         ))}
       </div>
    </motion.div>
  );
}

function StatsView({ subscriptions }: { subscriptions: Suscripcion[] }) {
  const totalSales = subscriptions.reduce((acc, curr) => acc + curr.precio_venta, 0);
  const totalCost = subscriptions.reduce((acc, curr) => acc + curr.costo_proveedor, 0);
  const profit = totalSales - totalCost;

  const stats = [
    { label: 'Ventas Totales', value: `$${totalSales.toFixed(1)}`, icon: TrendingUp, color: 'text-blue-500' },
    { label: 'Costo Proveedor', value: `$${totalCost.toFixed(1)}`, icon: CreditCard, color: 'text-red-500' },
    { label: 'Utilidad Neta', value: `$${profit.toFixed(1)}`, icon: DollarSign, color: 'text-green-500' },
    { label: 'Suscripciones', value: subscriptions.length, icon: ClipboardList, color: 'text-purple-500' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, i) => (
        <div key={i} className="bg-[#151515] p-6 rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-3xl font-black">{stat.value}</h3>
          </div>
          <stat.icon className={cn("absolute -bottom-4 -right-4 w-24 h-24 opacity-5", stat.color)} />
        </div>
      ))}
    </motion.div>
  );
}

function Modal({ type, onClose, clients, catalog, formData, setFormData }: any) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (type === 'client') {
        if (formData.id) {
          const { id, ...data } = formData;
          await updateDoc(doc(db, 'clientes', id), data);
        } else {
          await addDoc(collection(db, 'clientes'), {
            ...formData,
            fecha_creacion: Timestamp.now()
          });
        }
      } else if (type === 'catalog') {
        if (formData.id) {
          const { id, ...data } = formData;
          await updateDoc(doc(db, 'catalogo', id), {
            ...data,
            precio: Number(data.precio) || 0
          });
        } else {
          await addDoc(collection(db, 'catalogo'), {
            ...formData,
            precio: Number(formData.precio) || 0
          });
        }
      } else if (type === 'subscription') {
        const catService = catalog.find((s: any) => s.id === formData.servicio_id);
        const subData = {
          ...formData,
          servicio_nombre: catService?.nombre || 'Desconocido',
          precio_venta: Number(formData.precio_venta) || 0,
          costo_proveedor: Number(formData.costo_proveedor) || 0,
          fecha_inicio: Timestamp.fromDate(new Date(formData.fecha_inicio)),
          fecha_vencimiento: Timestamp.fromDate(new Date(formData.fecha_vencimiento)),
        };
        if (formData.id) {
          const { id, ...data } = subData;
          await updateDoc(doc(db, 'suscripciones', id), data);
        } else {
          await addDoc(collection(db, 'suscripciones'), subData);
        }
      }
      onClose();
    } catch (error) {
      console.error(error);
      alert("Error guardando datos");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#151515] border border-white/10 rounded-3xl w-full max-w-lg p-8 relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-white">
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold mb-6 uppercase tracking-tighter">
          {formData.id ? 'Editar' : 'Nuevo'} {type === 'client' && 'Cliente'}
          {formData.id ? '' : type === 'catalog' && 'Servicio'}
          {type === 'catalog' && formData.id ? 'Servicio' : ''}
          {type === 'subscription' && 'Venta'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'client' && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Nombre Completo</label>
                <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                  value={formData.nombre || ''}
                  onChange={e => setFormData({...formData, nombre: e.target.value})} 
                  placeholder="Ej. Juan Perez" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">WhatsApp (Intl)</label>
                <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                  value={formData.whatsapp || ''}
                  onChange={e => setFormData({...formData, whatsapp: e.target.value})} 
                  placeholder="Ej. 584241234567" 
                />
              </div>
            </>
          )}

          {type === 'catalog' && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Nombre Público (N*tflix)</label>
                <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                  value={formData.nombre || ''}
                  onChange={e => setFormData({...formData, nombre: e.target.value})} 
                  placeholder="Netflix, HBO..." 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Nombre Real (WhatsApp)</label>
                <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                  value={formData.nombre_real || ''}
                  onChange={e => setFormData({...formData, nombre_real: e.target.value})} 
                  placeholder="Netflix Original" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Emoji/Símbolo</label>
                  <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-center" 
                    value={formData.simbolo || ''}
                    onChange={e => setFormData({...formData, simbolo: e.target.value})} 
                    placeholder="🍿" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Precio Sugerido</label>
                  <input required type="number" step="0.1" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3" 
                    value={formData.precio || ''}
                    onChange={e => setFormData({...formData, precio: e.target.value})} 
                    placeholder="0.0" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Elegir Color de Marca</label>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(STREAMING_COLORS).map(([key, val]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFormData({...formData, color: val})}
                      className={cn(
                        "h-10 rounded-lg flex items-center justify-center border-2",
                        formData.color === val ? "border-white" : "border-transparent"
                      )}
                      style={{ backgroundColor: val }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {type === 'subscription' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Cliente</label>
                  <select required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 appearance-none" 
                    value={formData.cliente_id || ''}
                    onChange={e => setFormData({...formData, cliente_id: e.target.value})}
                  >
                    <option value="">Seleccionar...</option>
                    {clients.map((c: any) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Servicio</label>
                  <select required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 appearance-none" 
                    value={formData.servicio_id || ''}
                    onChange={e => setFormData({...formData, servicio_id: e.target.value})}
                  >
                    <option value="">Seleccionar...</option>
                    {catalog.map((s: any) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Perfil</label>
                  <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                    value={formData.perfil_nombre || ''}
                    onChange={e => setFormData({...formData, perfil_nombre: e.target.value})} 
                    placeholder="Perfil 1" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">PIN Acceso</label>
                  <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                    value={formData.pin_acceso || ''}
                    onChange={e => setFormData({...formData, pin_acceso: e.target.value})} 
                    placeholder="1234" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Correo</label>
                  <input required type="email" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                    value={formData.correo || ''}
                    onChange={e => setFormData({...formData, correo: e.target.value})} 
                    placeholder="ejemplo@mail.com" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Contraseña</label>
                  <input required className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 placeholder:text-gray-700" 
                    value={formData.contrasena || ''}
                    onChange={e => setFormData({...formData, contrasena: e.target.value})} 
                    placeholder="********" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Fecha Inicio</label>
                  <input required type="date" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3" 
                    value={formData.fecha_inicio || ''}
                    onChange={e => setFormData({...formData, fecha_inicio: e.target.value})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Fecha Vence</label>
                  <input required type="date" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3" 
                    value={formData.fecha_vencimiento || ''}
                    onChange={e => setFormData({...formData, fecha_vencimiento: e.target.value})} 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Precio Venta</label>
                  <input required type="number" step="0.1" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3" 
                    value={formData.precio_venta || ''}
                    onChange={e => setFormData({...formData, precio_venta: e.target.value})} 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Costo Prov.</label>
                  <input required type="number" step="0.1" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3" 
                    value={formData.costo_proveedor || ''}
                    onChange={e => setFormData({...formData, costo_proveedor: e.target.value})} 
                  />
                </div>
              </div>
            </>
          )}

          <button 
            disabled={isSubmitting}
            className="w-full py-4 bg-red-600 rounded-2xl font-bold hover:bg-red-700 transition-all flex items-center justify-center gap-2 group"
          >
            {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Guardar Datos'}
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
