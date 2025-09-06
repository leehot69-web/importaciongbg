export interface Contenedor {
  id: string;
  codigo: string;
  fecha_llegada: string; // ISO string
  flete: number;
  total_unidades: number;
  proveedor?: string;
}

export interface Producto {
  id: string;
  sku: string;
  nombre: string;
  descripcion?: string;
  contenedorId: string;
  costo_fob: number; // This is either FOB or Final Landed Cost depending on origin
  unidades: number;
  margen_deseado: number; // Percentage
  origen?: 'importacion' | 'simple';
}

export interface Vendedor {
  id: string;
  nombre: string;
  cedula: string;
  telefono: string;
  zona: string;
}

// --- Overhauled Budget types for a full CRUD module ---
export interface BudgetItem {
    sku: string;
    nombre: string;
    cantidad: number;
    precioFOB: number;
    costosAdicionales: number;
}

export interface BudgetCosts {
    flete: number;
    seguro: number;
    impuestos: number;
    nacionalizacion: number;
    logistica: number;
    comisiones: number;
    honorarios: number;
}

export interface Budget {
    id: string;
    nombre: string;
    fechaCreacion: string;
    containerInfo: {
        codigo: string;
        proveedor: string;
        fecha_llegada: string;
    };
    items: BudgetItem[];
    costos: BudgetCosts;
}


// --- Nuevos Tipos para el Módulo de Importaciones ---

export interface ImportacionProducto {
  sku: string;
  name: string;
  qty: number;
  bulto: number;
  peso: number;
  CBM: number;
  FOB: number; // Unit FOB price
}

export interface ImportacionBL {
  shipper: string;
  consignee: string;
  notifyParty: string;
  carrier: string;
  agentPort: string;
  shipmentType: string;
  containerNumber: string;
  sealNumber: string;
  blNumber: string;
  blReference: string;
  vesselVoyage: string;
  portOfLoading: string;
  portOfDischarge: string;
  dateOfIssue: string;
  shippedOnBoard: string;
  grossWeightKg: number;
  volumeCBM: number;
}

export interface ImportacionInvoice {
  invoiceNumber: string;
  invoiceDate: string;
  paymentTerms: string;
  totalQuantityPcs: number;
  totalFOB: number;
  printingPlatesCups: number;
  printingPlatesPaper: number;
  shippingFreight: number;
  cifPrice: number;
  bankTransfer1: string;
  bankTransfer2: string;
}

export interface ImportacionCostos {
  impuestos: number;
  nacionalizacion: number;
  logistica: number;
  comisiones: number;
  honorarios: number;
  seguro?: number;
  otros?: number;
}

export interface Importacion {
  id: string;
  nombre: string;
  fechaCreacion: string; // ISO string
  bl: ImportacionBL;
  invoice: ImportacionInvoice;
  productos: ImportacionProducto[];
  costos: ImportacionCostos;
}