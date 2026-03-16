'use client';

import { useEffect, useState } from 'react';
import { Info, Github, RefreshCw, CheckCircle } from 'lucide-react';
import { getElectronAPI, isElectron } from '@/lib/electron';

export default function AboutPage() {
  const [version, setVersion] = useState<string>('0.1.0 (Web)');
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const api = getElectronAPI();

  useEffect(() => {
    if (isElectron() && api) {
      api.getVersion().then(setVersion);
      
      api.onUpdateNotAvailable(() => {
        setChecking(false);
        setStatus('Você já está na versão mais recente.');
      });
    }
  }, [api]);

  const handleCheckUpdates = () => {
    if (!api) return;
    setChecking(true);
    setStatus(null);
    api.checkForUpdates();
  };

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div className="page-title">
          <div className="icon-box">
            <Info size={24} />
          </div>
          <div>
            <h2>Sobre o EnglishFlow</h2>
            <p>Informações do aplicativo e atualizações</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stats-card glass">
          <div className="flex flex-col items-center text-center p-8">
            <div className="w-20 h-20 bg-accent-glow rounded-3xl flex items-center justify-center text-4xl mb-6 border border-active">
              📚
            </div>
            <h3 className="text-2xl font-bold mb-2">EnglishFlow</h3>
            <p className="text-secondary mb-6">Versão {version}</p>
            
            {isElectron() && (
              <div className="w-full space-y-4">
                <button 
                  onClick={handleCheckUpdates}
                  disabled={checking}
                  className="btn-primary w-full"
                >
                  <RefreshCw size={18} className={`mr-2 ${checking ? 'animate-spin' : ''}`} />
                  {checking ? 'Verificando...' : 'Verificar Atualizações'}
                </button>
                
                {status && (
                  <div className="flex items-center justify-center gap-2 text-sm text-success animate-in fade-in slide-in-from-top-1">
                    <CheckCircle size={16} />
                    <span>{status}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="stats-card glass p-6">
          <h4 className="text-lg font-semibold mb-4">Desenvolvimento</h4>
          <p className="text-secondary text-sm leading-relaxed mb-6">
            EnglishFlow é um assistente de estudos pessoal projetado para acelerar o aprendizado de inglês através de 
            técnicas comprovadas como Repetição Espaçada (SRS) e prática de escrita ativa com feedback de IA.
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-bg-primary rounded-lg border border-color">
              <div className="flex items-center gap-3">
                <Github size={18} className="text-muted" />
                <span className="text-sm">Código Fonte</span>
              </div>
              <span className="text-xs text-muted">Aberto</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-bg-primary rounded-lg border border-color">
              <div className="flex items-center gap-3">
                <Info size={18} className="text-muted" />
                <span className="text-sm">Licença</span>
              </div>
              <span className="text-xs text-muted">MIT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
