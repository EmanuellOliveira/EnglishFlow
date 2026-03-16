'use client';

import { useEffect, useState } from 'react';
import { Minus, Square, X, Copy } from 'lucide-react';
import { getElectronAPI, isElectron } from '@/lib/electron';

export default function Titlebar() {
  const [isMaximized, setIsMaximized] = useState(false);
  const api = getElectronAPI();

  if (!isElectron()) return null;

  const handleMinimize = () => api?.minimize();
  const handleMaximize = () => {
    api?.maximize();
    setIsMaximized(!isMaximized);
  };
  const handleClose = () => api?.close();

  return (
    <div className="titlebar">
      <div className="titlebar-drag">
        <div className="titlebar-logo">📚</div>
        <div className="titlebar-text">EnglishFlow</div>
      </div>
      
      <div className="titlebar-controls">
        <button onClick={handleMinimize} className="control-btn minimize" title="Minimizar">
          <Minus size={14} />
        </button>
        <button onClick={handleMaximize} className="control-btn maximize" title={isMaximized ? "Restaurar" : "Maximizar"}>
          {isMaximized ? <Copy size={12} /> : <Square size={12} />}
        </button>
        <button onClick={handleClose} className="control-btn close" title="Fechar">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
