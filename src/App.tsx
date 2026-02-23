/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Grid3X3, 
  Maximize2, 
  Wind, 
  Trash2, 
  Plus, 
  FileText,
  Info,
  CheckCircle2,
  Download,
  Share2,
  Copy,
  RotateCcw,
  Save,
  FileSpreadsheet,
  FileJson,
  FileDown,
  Tag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

import { VelocityPoint, CalculationResults, SavedCalculation } from './types';
import { INITIAL_VELOCITIES } from './constants';
import { Toast } from './components/Toast';
import { InstallGuideModal } from './components/InstallGuideModal';

// --- Components ---

export default function App() {
  const [width, setWidth] = useState<string>('177');
  const [height, setHeight] = useState<string>('74');
  const [equipmentTag, setEquipmentTag] = useState<string>('');
  const [velocities, setVelocities] = useState<VelocityPoint[]>(INITIAL_VELOCITIES);
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'info' } | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // --- Toast Helper ---
  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- Check if already installed & Listen for install event ---
  React.useEffect(() => {
    const checkInstalled = () => {
      if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
        setIsInstalled(true);
      }
    };

    checkInstalled();

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('appinstalled', handleAppInstalled);
    return () => window.removeEventListener('appinstalled', handleAppInstalled);
  }, []);

  // --- PWA Install Logic ---
  React.useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      setShowInstallGuide(true);
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstalled(true);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Fancoil Flow Calculator',
          text: 'Calcule a vazão de ar do seu Fancoil de forma técnica e rápida.',
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copiado para a área de transferência!');
    }
  };

  // --- Load History ---
  React.useEffect(() => {
    const history = localStorage.getItem('fancoil_history');
    if (history) {
      try {
        setSavedCalculations(JSON.parse(history));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // --- Calculations ---

  const results = useMemo((): CalculationResults => {
    const w = parseFloat(width) || 0;
    const h = parseFloat(height) || 0;
    const area = (w / 100) * (h / 100);

    const validVelocities = velocities
      .map(v => parseFloat(v.value))
      .filter(v => !isNaN(v));
    
    const averageVelocity = validVelocities.length > 0 
      ? validVelocities.reduce((a, b) => a + b, 0) / validVelocities.length 
      : 0;

    const flowM3s = averageVelocity * area;
    const flowM3h = flowM3s * 3600;

    return {
      averageVelocity,
      area,
      flowM3s,
      flowM3h
    };
  }, [width, height, velocities]);

  // --- Handlers ---

  const addVelocityPoint = () => {
    setVelocities([...velocities, { id: Math.random().toString(36).substr(2, 9), value: '' }]);
  };

  const removeVelocityPoint = (id: string) => {
    setVelocities(velocities.filter(v => v.id !== id));
  };

  const clearVelocities = () => {
    if (velocities.length > 0 && window.confirm('Deseja remover todos os pontos de velocidade?')) {
      setVelocities([]);
    }
  };

  const updateVelocity = (id: string, value: string) => {
    setVelocities(velocities.map(v => v.id === id ? { ...v, value } : v));
  };

  const clearAll = () => {
    if (window.confirm('Deseja limpar todos os dados da medição atual?')) {
      setWidth('');
      setHeight('');
      setEquipmentTag('');
      setVelocities([]);
    }
  };

  const copyToClipboard = () => {
    const text = `
Fancoil Flow Report
-------------------
Tag: ${equipmentTag || 'N/A'}
Dimensões: ${width} x ${height} cm
Área: ${results.area.toFixed(3)} m²
Velocidade Média: ${results.averageVelocity.toFixed(2)} m/s
Vazão Total: ${results.flowM3h.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} m³/h
-------------------
Gerado por Fancoil Flow App
    `.trim();

    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    showToast('Relatório copiado!');
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const exportData = (format: 'pdf' | 'xlsx' | 'csv') => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `fancoil-report-${timestamp}`;

    const data = [
      ['Fancoil Flow Report', ''],
      ['Data', new Date().toLocaleString()],
      ['Equipamento (Tag)', equipmentTag || 'N/A'],
      ['', ''],
      ['Dimensões', ''],
      ['Largura', `${width} cm`],
      ['Altura', `${height} cm`],
      ['Área', `${results.area.toFixed(3)} m²`],
      ['', ''],
      ['Resultados', ''],
      ['Velocidade Média', `${results.averageVelocity.toFixed(2)} m/s`],
      ['Vazão (s)', `${results.flowM3s.toFixed(2)} m³/s`],
      ['Vazão Total', `${results.flowM3h.toFixed(0)} m³/h`],
      ['', ''],
      ['Pontos de Velocidade', ''],
      ...velocities.map((v, i) => [`Ponto ${i + 1}`, `${v.value} m/s`])
    ];

    if (format === 'pdf') {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text('Fancoil Flow Report', 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Equipamento: ${equipmentTag || 'N/A'}`, 14, 30);
      doc.text(`Gerado em: ${new Date().toLocaleString()}`, 14, 36);

      (doc as any).autoTable({
        startY: 44,
        head: [['Parâmetro', 'Valor']],
        body: [
          ['Equipamento (Tag)', equipmentTag || 'N/A'],
          ['Largura', `${width} cm`],
          ['Altura', `${height} cm`],
          ['Área', `${results.area.toFixed(3)} m²`],
          ['Velocidade Média', `${results.averageVelocity.toFixed(2)} m/s`],
          ['Vazão Total', `${results.flowM3h.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} m³/h`],
        ],
        theme: 'striped',
        headStyles: { fillStyle: '#141414' }
      });

      doc.text('Pontos de Velocidade:', 14, (doc as any).lastAutoTable.finalY + 10);
      
      (doc as any).autoTable({
        startY: (doc as any).lastAutoTable.finalY + 15,
        head: [['Ponto', 'Velocidade (m/s)']],
        body: velocities.map((v, i) => [i + 1, v.value]),
        theme: 'grid',
        headStyles: { fillStyle: '#141414' }
      });

      doc.save(`${filename}.pdf`);
    } else {
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      
      if (format === 'xlsx') {
        XLSX.writeFile(wb, `${filename}.xlsx`);
      } else {
        XLSX.writeFile(wb, `${filename}.csv`, { bookType: 'csv' });
      }
    }
    
    setShowExportMenu(false);
    showToast(`Exportado como ${format.toUpperCase()}`);
  };

  const saveCalculation = () => {
    const newSave: SavedCalculation = {
      id: Math.random().toString(36).substr(2, 9),
      name: equipmentTag 
        ? `${equipmentTag} - ${new Date().toLocaleDateString()}` 
        : `Medição ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      timestamp: Date.now(),
      width,
      height,
      equipmentTag,
      velocities,
      results
    };

    const updated = [newSave, ...savedCalculations].slice(0, 10); // Keep last 10
    setSavedCalculations(updated);
    localStorage.setItem('fancoil_history', JSON.stringify(updated));
    showToast('Medição salva com sucesso!');
  };

  const loadCalculation = (save: SavedCalculation) => {
    setWidth(save.width);
    setHeight(save.height);
    setEquipmentTag(save.equipmentTag || '');
    setVelocities(save.velocities);
    showToast('Medição carregada', 'info');
  };

  const deleteCalculation = (id: string) => {
    const updated = savedCalculations.filter(s => s.id !== id);
    setSavedCalculations(updated);
    localStorage.setItem('fancoil_history', JSON.stringify(updated));
    showToast('Medição removida', 'info');
  };

  // --- Render ---

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="bg-[#141414] p-2 rounded-lg shrink-0">
            <Wind className="text-white w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight uppercase truncate">Fancoil Flow</h1>
            <p className="text-[9px] sm:text-[10px] font-mono opacity-50 uppercase tracking-widest truncate">Technical Calculation Unit</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={handleShare}
              className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors"
              title="Compartilhar App"
            >
              <Share2 className="w-5 h-5" />
            </button>
            
            {(!isInstalled) && (
              <button 
                onClick={handleInstall}
                className="flex items-center gap-2 bg-emerald-600 text-white px-3 sm:px-4 py-2 rounded-full hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-900/20"
              >
                <Download className="w-4 h-4" />
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
                  {deferredPrompt ? (
                    <span className="hidden xs:inline">Instalar App</span>
                  ) : (
                    <span className="hidden xs:inline">Como Instalar</span>
                  )}
                  {/* Mobile short text */}
                  <span className="xs:hidden">Instalar</span>
                </span>
              </button>
            )}

            <button 
              onClick={() => setShowInstallGuide(true)}
              className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors flex items-center gap-2"
              title="Guia de Instalação"
            >
              <Info className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-mono uppercase opacity-50">Ajuda</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        
        {/* Left Column: Inputs */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          
          {/* Equipment Tag Section */}
          <section className="bg-white border border-[#141414] rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <div className="bg-[#141414] text-white p-4 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              <h2 className="text-xs font-mono uppercase tracking-widest">Identificação do Equipamento</h2>
            </div>
            <div className="p-4 sm:p-6">
              <div className="space-y-2">
                <label className="text-[9px] sm:text-[10px] font-mono uppercase opacity-50">Tag / Nome do Equipamento</label>
                <input 
                  type="text" 
                  value={equipmentTag}
                  onChange={(e) => setEquipmentTag(e.target.value)}
                  className="w-full bg-[#f5f5f5] border-b-2 border-[#141414] p-2 sm:p-3 text-lg sm:text-xl font-mono focus:outline-none focus:bg-white transition-colors"
                  placeholder="Ex: AHU-01, FANCOIL-05..."
                />
              </div>
            </div>
          </section>

          {/* Dimensions Section */}
          <section className="bg-white border border-[#141414] rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <div className="bg-[#141414] text-white p-4 flex items-center gap-2">
              <Maximize2 className="w-4 h-4" />
              <h2 className="text-xs font-mono uppercase tracking-widest">Dimensões da Serpentina</h2>
            </div>
            <div className="p-4 sm:p-6 grid grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="text-[9px] sm:text-[10px] font-mono uppercase opacity-50">Largura (cm)</label>
                <input 
                  type="number" 
                  step="1"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  className="w-full bg-[#f5f5f5] border-b-2 border-[#141414] p-2 sm:p-3 text-xl sm:text-2xl font-mono focus:outline-none focus:bg-white transition-colors"
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] sm:text-[10px] font-mono uppercase opacity-50">Altura (cm)</label>
                <input 
                  type="number" 
                  step="1"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full bg-[#f5f5f5] border-b-2 border-[#141414] p-2 sm:p-3 text-xl sm:text-2xl font-mono focus:outline-none focus:bg-white transition-colors"
                  placeholder="0"
                />
              </div>
            </div>
          </section>

          {/* Velocity Grid Section */}
          <section className="bg-white border border-[#141414] rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <div className="bg-[#141414] text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Grid3X3 className="w-4 h-4" />
                <h2 className="text-xs font-mono uppercase tracking-widest">Pontos de Velocidade (m/s)</h2>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={clearVelocities}
                  className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors flex items-center gap-1"
                  title="Limpar todos os pontos"
                >
                  <Trash2 className="w-3 h-3" />
                  <span className="text-[8px] font-mono uppercase">Limpar</span>
                </button>
                <button 
                  onClick={addVelocityPoint}
                  className="p-1 hover:bg-white/20 rounded transition-colors flex items-center gap-1"
                  title="Adicionar ponto"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                <AnimatePresence mode="popLayout">
                  {velocities.map((v, index) => (
                    <motion.div 
                      key={v.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="relative group"
                    >
                      <div className="absolute -top-2 -left-2 bg-[#141414] text-white text-[8px] font-mono w-4 h-4 flex items-center justify-center rounded-full z-[1]">
                        {index + 1}
                      </div>
                      <input 
                        type="number"
                        step="0.1"
                        value={v.value}
                        onChange={(e) => updateVelocity(v.id, e.target.value)}
                        className="w-full bg-[#f5f5f5] border border-[#141414]/10 rounded-lg p-3 pt-4 text-center font-mono focus:outline-none focus:border-[#141414] transition-all"
                        placeholder="0.0"
                      />
                      <button 
                        onClick={() => removeVelocityPoint(v.id)}
                        className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                      >
                        <Trash2 className="w-2 h-2" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              
              {velocities.length === 0 && (
                <div className="text-center py-8 opacity-30">
                  <Info className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-xs font-mono uppercase">Nenhum ponto adicionado</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-5 space-y-6">
          <div className="sticky top-24 space-y-6">
            
            {/* Main Result Card */}
            <section className="bg-[#141414] text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl" />
              
              <div className="relative z-[1] space-y-6 sm:space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.3em] opacity-50">Vazão Total de Ar</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-6xl font-bold tracking-tighter">
                        {results.flowM3h.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-lg sm:text-xl font-light opacity-60 italic serif">m³/h</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={saveCalculation}
                      className="bg-white/10 hover:bg-white/20 p-2 sm:p-3 rounded-2xl transition-all active:scale-95 flex items-center justify-center"
                      title="Salvar Medição"
                    >
                      <Save className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={copyToClipboard}
                      className="bg-white/10 hover:bg-white/20 p-2 sm:p-3 rounded-2xl transition-all active:scale-95 flex items-center justify-center relative"
                      title="Copiar Resultados"
                    >
                      <AnimatePresence mode="wait">
                        {copySuccess ? (
                          <motion.div
                            key="check"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                          >
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="copy"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                          >
                            <Copy className="w-5 h-5" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                    <div className="relative">
                      <button 
                        onClick={() => setShowExportMenu(!showExportMenu)}
                        className="bg-white/10 hover:bg-white/20 p-2 sm:p-3 rounded-2xl transition-all active:scale-95 flex items-center justify-center"
                        title="Exportar Dados"
                      >
                        <FileDown className="w-5 h-5" />
                      </button>
                      
                      <AnimatePresence>
                        {showExportMenu && (
                          <>
                            <div 
                              className="fixed inset-0 z-30" 
                              onClick={() => setShowExportMenu(false)} 
                            />
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: 10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: 10 }}
                              className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-[#141414]/10 overflow-hidden z-40"
                            >
                              <div className="p-2 space-y-1">
                                <button
                                  onClick={() => exportData('pdf')}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#141414] hover:bg-[#f5f5f5] rounded-xl transition-colors"
                                >
                                  <FileText className="w-4 h-4 text-red-500" />
                                  <span>PDF Document</span>
                                </button>
                                <button
                                  onClick={() => exportData('xlsx')}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#141414] hover:bg-[#f5f5f5] rounded-xl transition-colors"
                                >
                                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                                  <span>Excel Sheet</span>
                                </button>
                                <button
                                  onClick={() => exportData('csv')}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#141414] hover:bg-[#f5f5f5] rounded-xl transition-colors"
                                >
                                  <FileJson className="w-4 h-4 text-blue-500" />
                                  <span>CSV Data</span>
                                </button>
                              </div>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:gap-8 border-t border-white/10 pt-6 sm:pt-8">
                  <div className="space-y-1">
                    <p className="text-[9px] sm:text-[10px] font-mono uppercase opacity-40">Vazão (s)</p>
                    <p className="text-xl sm:text-2xl font-medium">
                      {results.flowM3s.toFixed(2)} <span className="text-[10px] sm:text-xs opacity-50 font-normal">m³/s</span>
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] sm:text-[10px] font-mono uppercase opacity-40">Velocidade Média</p>
                    <p className="text-xl sm:text-2xl font-medium">
                      {results.averageVelocity.toFixed(2)} <span className="text-[10px] sm:text-xs opacity-50 font-normal">m/s</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 opacity-70" />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase opacity-40">Área Calculada</p>
                      <p className="text-sm font-medium">{results.area.toFixed(3)} m²</p>
                    </div>
                  </div>
                  <CheckCircle2 className="text-emerald-400 w-5 h-5" />
                </div>
              </div>
            </section>

            {/* Formula Reference & Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              <section className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6 space-y-4">
                <h4 className="text-[10px] font-mono uppercase tracking-widest opacity-50">Referência de Cálculo</h4>
                <div className="space-y-3 font-mono text-[11px]">
                  <div className="flex justify-between items-center border-b border-[#141414]/5 pb-2">
                    <span className="opacity-60">Área (A)</span>
                    <span className="font-bold">C × H</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-[#141414]/5 pb-2">
                    <span className="opacity-60">Vazão (Q)</span>
                    <span className="font-bold">V_méd × A</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="opacity-60">Conversão</span>
                    <span className="font-bold">Q_s × 3600</span>
                  </div>
                </div>
              </section>

              <section className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6 flex flex-col justify-center gap-4">
                <button 
                  onClick={clearAll}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  Limpar Calculadora
                </button>
                <p className="text-[9px] font-mono uppercase opacity-40 text-center">Reseta dimensões e pontos</p>
              </section>
            </div>

            {/* History Section */}
            {savedCalculations.length > 0 && (
              <section className="bg-white border border-[#141414] rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
                <div className="bg-[#141414] text-white p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <h2 className="text-xs font-mono uppercase tracking-widest">Histórico Recente</h2>
                  </div>
                  <button 
                    onClick={() => {
                      if (window.confirm('Deseja apagar todo o histórico?')) {
                        setSavedCalculations([]);
                        localStorage.removeItem('fancoil_history');
                      }
                    }}
                    className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                    title="Limpar histórico"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="divide-y divide-[#141414]/5">
                  {savedCalculations.map((save) => (
                    <div key={save.id} className="p-4 hover:bg-[#f5f5f5] transition-colors group flex justify-between items-center">
                      <button 
                        onClick={() => loadCalculation(save)}
                        className="flex-1 text-left"
                      >
                        <p className="text-xs font-bold">{save.name}</p>
                        <p className="text-[10px] font-mono opacity-50">{save.results.flowM3h.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} m³/h</p>
                      </button>
                      <button 
                        onClick={() => deleteCalculation(save.id)}
                        className="p-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto p-6 mt-12 border-t border-[#141414]/10 flex flex-col sm:flex-row justify-between items-center gap-4 opacity-40 text-[10px] font-mono uppercase tracking-widest">
        <p>© 2026 Marciano Matias - HVAC Engineering</p>
        <div className="flex gap-6">
          <span>ISO 9001 Compliant</span>
          <span>Air Balance Standard</span>
        </div>
      </footer>

      <InstallGuideModal 
        show={showInstallGuide}
        onClose={() => setShowInstallGuide(false)}
        deferredPrompt={deferredPrompt}
        onInstall={handleInstall}
        onShare={handleShare}
      />

      <Toast toast={toast} />
    </div>
  );
}
