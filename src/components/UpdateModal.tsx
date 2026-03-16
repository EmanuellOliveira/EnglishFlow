'use client';

import { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { getElectronAPI, isElectron } from '@/lib/electron';

export default function UpdateModal() {
  const [show, setShow] = useState(false);
  const [info, setInfo] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const [downloading, setDownloading] = useState(false);
  const [ready, setReady] = useState(false);

  const api = getElectronAPI();

  useEffect(() => {
    if (!isElectron() || !api) return;

    api.onUpdateAvailable((updateInfo) => {
      setInfo(updateInfo);
      setShow(true);
    });

    api.onDownloadProgress((p) => {
      setProgress(p);
      setDownloading(true);
    });

    api.onUpdateDownloaded(() => {
      setDownloading(false);
      setReady(true);
    });
  }, [api]);

  const handleUpdate = () => {
    api?.checkForUpdates(); // This triggers auto-download if configured, or just starts release download
  };

  const handleInstall = () => {
    api?.installUpdate();
  };

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content update-modal">
        <div className="modal-header">
          <div className="flex items-center gap-3">
            <div className="icon-box info">
              <RefreshCw size={20} className={downloading ? 'animate-spin' : ''} />
            </div>
            <div>
              <h3>Nova versão disponível</h3>
              <p className="text-sm text-secondary">Versão {info?.version}</p>
            </div>
          </div>
          {!downloading && !ready && (
            <button onClick={() => setShow(false)} className="close-modal">
              <X size={20} />
            </button>
          )}
        </div>

        <div className="modal-body py-4">
          <p className="text-secondary mb-4">
            Uma nova versão do EnglishFlow está disponível para download. Deseja atualizar agora?
          </p>
          
          {downloading && (
            <div className="update-progress">
              <div className="flex justify-between text-xs mb-2">
                <span>Baixando...</span>
                <span>{Math.round(progress?.percent || 0)}%</span>
              </div>
              <div className="progress-bar-bg">
                <div 
                  className="progress-bar-fill animate-pulse" 
                  style={{ width: `${progress?.percent || 0}%` }}
                ></div>
              </div>
            </div>
          )}

          {ready && (
            <div className="success-badge flex items-center gap-2 p-3 bg-success-bg text-success rounded-lg">
              <CheckCircle size={18} />
              <span>Download concluído! Reinicie o app para aplicar.</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {!downloading && !ready && (
            <>
              <button 
                onClick={() => setShow(false)} 
                className="btn-secondary"
              >
                Depois
              </button>
              <button 
                onClick={handleUpdate} 
                className="btn-primary"
              >
                <Download size={18} className="mr-2" />
                Atualizar Agora
              </button>
            </>
          )}

          {ready && (
            <button 
              onClick={handleInstall} 
              className="btn-primary w-full"
            >
              <RefreshCw size={18} className="mr-2" />
              Reiniciar e Instalar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckCircle({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}
