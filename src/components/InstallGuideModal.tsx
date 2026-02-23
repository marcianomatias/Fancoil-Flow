import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Plus, Share2 } from 'lucide-react';

interface InstallGuideModalProps {
  show: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onInstall: () => void;
  onShare: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ 
  show, 
  onClose, 
  deferredPrompt, 
  onInstall, 
  onShare 
}) => {
  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#141414]"
          >
            <div className="bg-[#141414] p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-bold uppercase tracking-tight">Instalador Híbrido</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <p className="text-sm text-[#141414]/70 leading-relaxed">
                Este aplicativo utiliza tecnologia <strong>PWA (Progressive Web App)</strong>, permitindo uma instalação híbrida que funciona como um app nativo em qualquer plataforma sem precisar de lojas oficiais.
              </p>

              <div className="space-y-4">
                <div className="flex gap-4 items-start">
                  <div className="bg-[#f5f5f5] p-3 rounded-2xl">
                    <div className="w-6 h-6 flex items-center justify-center font-bold text-[#141414]">1</div>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Android / Chrome</h4>
                    <p className="text-xs opacity-60">Clique no botão "Instalar Aplicativo Agora" abaixo ou, se não aparecer, toque nos <strong>três pontos (⋮)</strong> do Chrome e selecione <strong>"Instalar aplicativo"</strong>.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="bg-[#f5f5f5] p-3 rounded-2xl">
                    <div className="w-6 h-6 flex items-center justify-center font-bold text-[#141414]">2</div>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">iPhone (iOS) / Safari</h4>
                    <p className="text-xs opacity-60">Toque no ícone de "Compartilhar" (quadrado com seta) e selecione "Adicionar à Tela de Início".</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="bg-[#f5f5f5] p-3 rounded-2xl">
                    <div className="w-6 h-6 flex items-center justify-center font-bold text-[#141414]">3</div>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Windows / macOS / Linux</h4>
                    <p className="text-xs opacity-60">Clique no ícone de instalação na barra de endereços. <strong>Nota para Linux:</strong> Se aparecer erro de "Flatpak write access", é necessário dar permissão de escrita nas pastas de ícones do sistema via Flatseal ou terminal.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#141414]/5 space-y-3">
                {deferredPrompt && (
                  <button 
                    onClick={onInstall}
                    className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all active:scale-95"
                  >
                    <Download className="w-5 h-5" />
                    Instalar Aplicativo Agora
                  </button>
                )}
                <button 
                  onClick={onShare}
                  className="w-full bg-[#141414] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-opacity-90 transition-all active:scale-95"
                >
                  <Share2 className="w-5 h-5" />
                  Compartilhar Link do Instalador
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
