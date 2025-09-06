import React, { useEffect, useState, useCallback, useMemo } from 'react';
import ContenedorForm from './components/ContenedorForm';
import ProductoForm from './components/ProductoForm';
import ProductoCard from './components/ProductoCard';
import ReportePanel from './components/ReportePanel';
import VendedorPanel from './components/VendedorPanel';
import VendedoresPanel from './components/VendedoresPanel';
import PresupuestoPanel from './components/PresupuestoPanel';
import ImportacionesPanel from './components/ImportacionesPanel';
import HuizhouImportPanel from './components/HuizhouImportPanel';
import AIAssistant from './components/AIAssistant';
import PageActions from './components/PageActions';
import { CopyIcon } from './components/Icons';
import { getAllProductos, getAllContenedores, getAllVendedores, seedDemo, updateProducto, deleteProducto, updateAllProductMargins } from './services/storage';
import { formatCurrency, calculateProductPricing } from './utils/calculations';
import type { Producto, Contenedor, Vendedor } from './types';

type View = 'dashboard' | 'productos' | 'contenedores' | 'vendedores' | 'vendedor' | 'presupuestos' | 'importaciones' | 'huizhou';

const NavButton: React.FC<{ label: string; currentView: View; targetView: View; setView: (view: View) => void }> = ({ label, currentView, targetView, setView }) => (
    <button 
        onClick={() => setView(targetView)} 
        className={`p-2 px-4 rounded-xl transition-all text-sm sm:text-base ${currentView === targetView ? 'bg-accent text-white shadow-neumorphism' : 'bg-card text-gray-700 shadow-neumorphism active:shadow-neumorphism-inset'}`}
    >
        {label}
    </button>
);

const CopyButton: React.FC<{ text: string }> = ({ text }) => (
    <button 
      onClick={() => navigator.clipboard.writeText(text).then(() => alert('Copiado!'))} 
      className="p-1 text-gray-400 hover:text-accent transition-colors"
      title={`Copiar ${text}`}
      aria-label={`Copiar ${text}`}
    >
      <CopyIcon className="w-4 h-4" />
    </button>
);


export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [productos, setProductos] = useState<Producto[]>([]);
  const [contenedores, setContenedores] = useState<Contenedor[]>([]);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceIncrease, setPriceIncrease] = useState(0);
  const [notification, setNotification] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    await seedDemo(); // Seed data if it's the first time
    const [prods, conts, vends] = await Promise.all([getAllProductos(), getAllContenedores(), getAllVendedores()]);
    setProductos(prods.sort((a, b) => a.nombre.localeCompare(b.nombre)));
    setContenedores(conts.sort((a,b) => a.codigo.localeCompare(b.codigo)));
    setVendedores(vends.sort((a,b) => a.nombre.localeCompare(b.nombre)));
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateProducto = async (product: Producto) => {
    await updateProducto(product);
    await loadData();
  };

  const handleDeleteProducto = async (productId: string) => {
    await deleteProducto(productId);
    await loadData();
  };
  
  const showNotification = (message: string, duration: number = 5000) => {
    setNotification(message);
    setTimeout(() => setNotification(''), duration);
  };

  const handleGlobalPriceUpdate = async () => {
    if (priceIncrease <= 0) {
        showNotification("Por favor, ingrese un porcentaje de aumento mayor a cero.");
        return;
    }
    const confirmed = window.confirm(`¿Está seguro de que desea aumentar el margen de ganancia de todos los productos en un ${priceIncrease}%? Esta acción es permanente.`);
    if (confirmed) {
        setLoading(true);
        await updateAllProductMargins(priceIncrease);
        await loadData();
        showNotification(`¡Éxito! El margen de ganancia de ${productos.length} productos ha sido aumentado en un ${priceIncrease}%.`);
        setPriceIncrease(0);
        setLoading(false);
    }
  };

  const productosConContenedor = useMemo(() => 
    productos.map(p => ({
        ...p,
        contenedorCodigo: contenedores.find(c => c.id === p.contenedorId)?.codigo || ''
    })), [productos, contenedores]);

  const filteredProductos = productosConContenedor.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.contenedorCodigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredContenedores = contenedores.filter(c =>
    c.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.proveedor || '').toLowerCase().includes(searchTerm.toLowerCase())
  );


  const renderContent = () => {
    if (loading) {
      return <div className="text-center p-10 text-gray-600">Cargando datos...</div>;
    }

    switch (view) {
      case 'dashboard':
        return (
          <>
            {notification && (
                <div className="mb-6 p-4 rounded-2xl shadow-neumorphism bg-card border border-accent text-gray-800" role="alert">
                    {notification}
                </div>
            )}
            <div className="grid md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl shadow-neumorphism bg-card">
                    <h2 className="font-semibold text-lg mb-3 text-gray-800">Estadísticas</h2>
                    <div className="space-y-2">
                        <p className="flex justify-between items-center text-gray-700"><span>Total productos:</span> <span className="font-bold text-lg text-gray-900">{productos.length}</span></p>
                        <p className="flex justify-between items-center text-gray-700"><span>Total contenedores:</span> <span className="font-bold text-lg text-gray-900">{contenedores.length}</span></p>
                        <p className="flex justify-between items-center text-gray-700"><span>Total vendedores:</span> <span className="font-bold text-lg text-gray-900">{vendedores.length}</span></p>
                    </div>
                </div>
                <ReportePanel productos={productos} contenedores={contenedores} />
                <div className="bg-card p-6 rounded-2xl shadow-neumorphism">
                    <h3 className="font-semibold text-lg mb-3 text-gray-800">Actualización Global de Precios</h3>
                    <p className="text-sm text-gray-600 mb-3">Aumentar el margen de ganancia de todos los productos.</p>
                    <div className="flex items-center space-x-2">
                        <input
                            type="number"
                            value={priceIncrease}
                            onChange={(e) => setPriceIncrease(parseFloat(e.target.value) || 0)}
                            placeholder="Ej: 5"
                            className="w-full p-3 bg-bg rounded-xl shadow-neumorphism-inset focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                        <span className="font-semibold text-gray-700">%</span>
                    </div>
                    <button 
                        onClick={handleGlobalPriceUpdate}
                        className="w-full mt-3 p-3 bg-accent text-white font-bold rounded-xl shadow-neumorphism hover:opacity-90 active:shadow-neumorphism-inset disabled:opacity-50 transition-all">
                        Aplicar Aumento
                    </button>
                </div>
                <div className="bg-card p-6 rounded-2xl shadow-neumorphism md:col-span-3">
                    <AIAssistant />
                </div>
            </div>
          </>
        );
      case 'productos':
        const productosExportData = filteredProductos.map(p => {
            const contenedor = contenedores.find(c => c.id === p.contenedorId);
            const { costoFinalUnidad, precioVenta } = calculateProductPricing(p, contenedor);
            return {
                SKU: p.sku,
                Nombre: p.nombre,
                Descripcion: p.descripcion || 'N/A',
                Origen: p.origen === 'importacion' ? 'Importación' : (contenedor?.codigo || 'Manual'),
                Proveedor: contenedor?.proveedor || 'N/A',
                Unidades: p.unidades,
                'Costo Final': costoFinalUnidad.toFixed(2),
                'Margen %': p.margen_deseado,
                'Precio Venta': precioVenta.toFixed(2),
            };
        });
        return (
          <section className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
                <ProductoForm onSave={loadData} contenedores={contenedores} />
            </div>
            <div className="lg:col-span-2">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">Listado de Productos</h2>
                    <PageActions title="Lista de Productos" xlsxData={productosExportData} />
                </div>
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Buscar por nombre, SKU o código de contenedor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 bg-bg rounded-xl shadow-neumorphism-inset focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              {filteredProductos.length > 0 ? (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredProductos.map(p => {
                    const contenedor = contenedores.find(c => c.id === p.contenedorId);
                    return <ProductoCard 
                              key={p.id} 
                              producto={p} 
                              contenedor={contenedor}
                              contenedores={contenedores}
                              onUpdate={handleUpdateProducto}
                              onDelete={handleDeleteProducto}
                          />;
                  })}
                </div>
              ) : (
                <div className="text-center p-10 text-gray-600 bg-card rounded-2xl shadow-neumorphism">
                  No se encontraron productos que coincidan con la búsqueda.
                </div>
              )}
            </div>
          </section>
        );
      case 'contenedores':
        const contenedoresExportData = filteredContenedores.map(c => ({
            'Código': c.codigo,
            'Proveedor': c.proveedor || 'N/A',
            'Fecha Llegada': new Date(c.fecha_llegada).toLocaleDateString(),
            'Costo Flete': c.flete,
            'Total Unidades': c.total_unidades,
        }));
        return (
          <section className="grid lg:grid-cols-3 gap-6">
             <div className="lg:col-span-1">
                <ContenedorForm onSave={loadData} />
            </div>
            <div className="lg:col-span-2">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">Listado de Contenedores</h2>
                    <PageActions title="Lista de Contenedores" xlsxData={contenedoresExportData} />
                </div>
                <div className="mb-4">
                    <input
                        type="text"
                        placeholder="Buscar por código o proveedor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-3 bg-bg rounded-xl shadow-neumorphism-inset focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                </div>
                <div className="space-y-4">
                {filteredContenedores.map(c => (
                    <div key={c.id} className="p-4 rounded-xl shadow-neumorphism bg-card">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="font-semibold text-gray-800 flex items-center gap-2">{c.codigo} <CopyButton text={c.codigo}/></div>
                                <div className="text-sm text-gray-600">Proveedor: <span className="font-medium">{c.proveedor || 'N/A'}</span></div>
                                <div className="text-sm text-gray-600">Llegada: {new Date(c.fecha_llegada).toLocaleDateString()}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm text-gray-700">Flete: <span className="font-semibold text-gray-900">{formatCurrency(c.flete)}</span></div>
                                <div className="text-sm text-gray-700">Unidades: <span className="font-semibold text-gray-900">{c.total_unidades.toLocaleString()}</span></div>
                            </div>
                        </div>
                    </div>
                ))}
                </div>
            </div>
          </section>
        );
      case 'vendedores':
        return <VendedoresPanel onDataChange={loadData} vendedores={vendedores} />;
      case 'vendedor':
        return <VendedorPanel productos={productos} contenedores={contenedores} vendedores={vendedores} />;
      case 'presupuestos':
        return <PresupuestoPanel onDataChange={loadData} />;
      case 'importaciones':
        return <ImportacionesPanel onDataChange={loadData} />;
      case 'huizhou':
        return <HuizhouImportPanel onDataChange={loadData} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-bg text-gray-900">
      <header className="flex flex-col sm:flex-row items-center justify-between mb-8">
        <div className="text-center sm:text-left mb-4 sm:mb-0">
          <h1 className="text-3xl font-bold text-gray-800">DataPort</h1>
          <p className="text-sm text-gray-600">
            by <span className="font-semibold">GBG <span className="text-accent">GROUP BY GLOBAL</span></span> | Datos que mueven tu comercio
          </p>
        </div>
        <nav className="p-2 bg-card rounded-xl shadow-neumorphism flex items-center space-x-1 sm:space-x-2 flex-wrap justify-center">
          <NavButton label="Dashboard" currentView={view} targetView="dashboard" setView={setView} />
          <NavButton label="Productos" currentView={view} targetView="productos" setView={setView} />
          <NavButton label="Contenedores" currentView={view} targetView="contenedores" setView={setView} />
          <NavButton label="Vendedores" currentView={view} targetView="vendedores" setView={setView} />
          <NavButton label="Vendedor" currentView={view} targetView="vendedor" setView={setView} />
          <NavButton label="Presupuestos" currentView={view} targetView="presupuestos" setView={setView} />
          <NavButton label="Importaciones" currentView={view} targetView="importaciones" setView={setView} />
          <NavButton label="Presupuesto: Contenedor" currentView={view} targetView="huizhou" setView={setView} />
        </nav>
      </header>

      <main>
        {renderContent()}
      </main>
    </div>
  );
}