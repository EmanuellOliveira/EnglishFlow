'use client';

import { useEffect, useState } from 'react';
import { Check, X, Zap, RotateCcw, Trophy } from 'lucide-react';

interface Card {
  id: string;
  front: string;
  back: string;
  example: string | null;
}

export default function DrillPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    fetch('/api/drill')
      .then((r) => r.json())
      .then((data) => { setCards(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const currentCard = cards[currentIndex];

  const handleFlip = () => {
    if (!answered) setFlipped(!flipped);
  };

  const handleAnswer = async (correct: boolean) => {
    if (!currentCard || answered) return;
    setAnswered(true);
    setResults((prev) => [...prev, correct]);

    // Registrar no SRS
    await fetch('/api/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId: currentCard.id, correct }),
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 >= cards.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
      setAnswered(false);
    }
  };

  const handleRestart = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)' }}>Preparando treino...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <h2>Treino Diário</h2>
          <p>Sessão rápida de frases cotidianas</p>
        </div>
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Sem cartões disponíveis</h3>
          <p>Adicione cartões à sua coleção para começar o treino diário.</p>
        </div>
      </div>
    );
  }

  if (finished) {
    const correct = results.filter(Boolean).length;
    const total = results.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <div className="fade-in">
        <div className="page-header">
          <h2>Treino Completo! 🎯</h2>
          <p>Veja como você se saiu na sessão de hoje</p>
        </div>

        <div className="card-panel" style={{ maxWidth: 520, margin: '0 auto', padding: '40px 32px' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Trophy size={48} color="var(--warning)" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 56, fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {pct}%
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
              {correct}/{total} acertos
            </p>
          </div>

          {/* Result dots */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
            {results.map((r, i) => (
              <div
                key={i}
                style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: r ? 'var(--success-bg)' : 'var(--error-bg)',
                  border: `2px solid ${r ? 'var(--success)' : 'var(--error)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 700,
                  color: r ? 'var(--success)' : 'var(--error)',
                }}
              >
                {i + 1}
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary btn-lg" onClick={handleRestart}>
              <RotateCcw size={18} />
              Novo Treino
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={28} color="var(--warning)" />
            Treino Diário
          </h2>
          <p>Frase {currentIndex + 1} de {cards.length}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {results.map((r, i) => (
            <div
              key={i}
              style={{
                width: 12, height: 12, borderRadius: '50%',
                background: r ? 'var(--success)' : 'var(--error)',
              }}
            />
          ))}
          {Array.from({ length: cards.length - results.length }).map((_, i) => (
            <div
              key={`empty-${i}`}
              style={{
                width: 12, height: 12, borderRadius: '50%',
                background: 'var(--border-color)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="progress-bar" style={{ marginBottom: 32 }}>
        <div className="progress-bar-fill" style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}></div>
      </div>

      {/* Flip Card */}
      <div className="flip-card-container" onClick={handleFlip}>
        <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
          <div className="flip-card-face flip-card-front">
            <span className="card-tag">INGLÊS</span>
            <h3>{currentCard.front}</h3>
            {currentCard.example && (
              <p style={{ marginTop: 12, fontStyle: 'italic', fontSize: 13 }}>&ldquo;{currentCard.example}&rdquo;</p>
            )}
            <span className="flip-hint">Clique para virar</span>
          </div>
          <div className="flip-card-face flip-card-back">
            <span className="card-tag" style={{ color: 'var(--success)' }}>TRADUÇÃO</span>
            <h3>{currentCard.back}</h3>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="review-buttons">
        {!answered ? (
          <>
            <button className="btn btn-danger btn-lg" onClick={() => handleAnswer(false)} disabled={!flipped}>
              <X size={20} />
              Errei
            </button>
            <button className="btn btn-success btn-lg" onClick={() => handleAnswer(true)} disabled={!flipped}>
              <Check size={20} />
              Acertei
            </button>
          </>
        ) : (
          <button className="btn btn-primary btn-lg" onClick={handleNext}>
            {currentIndex + 1 >= cards.length ? 'Ver Resultado' : 'Próximo'}
          </button>
        )}
      </div>
    </div>
  );
}
