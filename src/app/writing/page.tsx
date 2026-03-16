'use client';

import { useState, useEffect } from 'react';
import { Send, Loader2, Clock, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';

interface Correction {
  original: string;
  corrected: string;
  rule: string;
  example: string;
}

interface WritingResult {
  id: string;
  originalText: string;
  correctedText: string;
  corrections: Correction[];
  usedAI: boolean;
  createdAt: string;
}

interface HistoryEntry {
  id: string;
  originalText: string;
  correctedText: string | null;
  notes: string | null;
  createdAt: string;
}

export default function WritingPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WritingResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetch('/api/writing')
      .then((r) => r.json())
      .then(setHistory)
      .catch(console.error);
  }, []);

  const handleCorrect = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      setResult(data);

      // Refresh history
      const histRes = await fetch('/api/writing');
      setHistory(await histRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleCorrect();
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Prática de Escrita</h2>
          <p>Escreva em inglês e receba correções instantâneas</p>
        </div>
        {history.length > 0 && (
          <button
            className="btn btn-secondary"
            onClick={() => setShowHistory(!showHistory)}
          >
            <Clock size={16} />
            {showHistory ? 'Esconder Histórico' : `Histórico (${history.length})`}
          </button>
        )}
      </div>

      {/* Writing Area */}
      <div className="card-panel" style={{ marginBottom: 24 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={14} color="var(--accent-secondary)" />
            Escreva algo em inglês
          </label>
          <textarea
            className="input"
            placeholder="Write something in English here... Try: &quot;Yesterday I go to the store and buyed a apple.&quot;"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ minHeight: 150, fontSize: 15, lineHeight: 1.8 }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Ctrl + Enter para enviar
          </span>
          <button
            className="btn btn-primary"
            onClick={handleCorrect}
            disabled={loading || !text.trim()}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="spinner" style={{ border: 'none', borderTop: 'none' }} />
                Corrigindo...
              </>
            ) : (
              <>
                <Send size={16} />
                Corrigir
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="slide-up">
          <div className="card-panel" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              {result.corrections.length === 0 ? (
                <>
                  <CheckCircle size={20} color="var(--success)" />
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--success)' }}>
                    Perfeito! Nenhum erro encontrado. 🎉
                  </h3>
                </>
              ) : (
                <>
                  <AlertCircle size={20} color="var(--warning)" />
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>
                    {result.corrections.length} correção(ões) encontrada(s)
                  </h3>
                </>
              )}
              <span className={`tag ${result.usedAI ? 'tag-success' : 'tag-warning'}`} style={{ marginLeft: 'auto' }}>
                {result.usedAI ? '🤖 IA' : '📝 Heurístico'}
              </span>
            </div>

            {/* Corrected text */}
            {result.corrections.length > 0 && (
              <div style={{
                padding: 16,
                background: 'rgba(52, 211, 153, 0.06)',
                border: '1px solid rgba(52, 211, 153, 0.15)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 16,
              }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)', display: 'block', marginBottom: 8 }}>
                  TEXTO CORRIGIDO:
                </span>
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text-primary)' }}>
                  {result.correctedText}
                </p>
              </div>
            )}

            {/* Individual corrections */}
            {result.corrections.map((c, i) => (
              <div key={i} className="correction-item">
                <div style={{ display: 'flex', gap: 16, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span className="correction-original">{c.original}</span>
                  <span style={{ color: 'var(--text-muted)' }}>→</span>
                  <span className="correction-fixed">{c.corrected}</span>
                </div>
                <div className="correction-rule">💡 {c.rule}</div>
                {c.example && (
                  <div className="correction-example">📖 {c.example}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {showHistory && history.length > 0 && (
        <div className="slide-up">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color="var(--text-muted)" />
            Histórico de Escritas
          </h3>
          {history.map((entry) => {
            const corrections: Correction[] = entry.notes ? JSON.parse(entry.notes) : [];
            return (
              <div key={entry.id} className="card-panel" style={{ marginBottom: 8, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(entry.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                  <span className={`tag ${corrections.length > 0 ? 'tag-warning' : 'tag-success'}`}>
                    {corrections.length > 0 ? `${corrections.length} correção(ões)` : 'Perfeito'}
                  </span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {entry.originalText}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
