import { Timestamp } from 'firebase/firestore';

export interface Cliente {
  id?: string;
  nombre: string;
  whatsapp: string;
  fecha_creacion: Timestamp;
}

export interface Suscripcion {
  id?: string;
  cliente_id: string;
  servicio_id: string;
  servicio_nombre: string;
  perfil_nombre: string;
  pin_acceso: string;
  correo: string;
  contrasena: string;
  fecha_inicio: Timestamp;
  fecha_vencimiento: Timestamp;
  precio_venta: number;
  costo_proveedor: number;
}

export interface ServicioCatalogo {
  id?: string;
  nombre: string;
  nombre_real: string;
  simbolo: string;
  color: string;
  precio: number;
}
