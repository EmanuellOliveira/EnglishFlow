'use client';

import { useEffect, useState } from 'react';
import { Check, X, RotateCcw, ArrowRight } from 'lucide-react';

interface Card {
  id: string;
  front: string;
  back: string;
  example: string | null;
  tags: string | null;
}

export default function ReviewPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<{ correct: number; wrong: number }>({ correct: 0, wrong: 0 });
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    fetch('/api/review')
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

    await fetch('/api/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId: currentCard.id, correct }),
    });

    setResults((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
    }));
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
        <p style={{ color: 'var(--text-muted)' }}>Buscando revisões...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <h2>Revisar</h2>
          <p>Revisão de cartões com Repetição Espaçada (SRS)</p>
        </div>
        <div className="empty-state">
          <div className="empty-icon">🎉</div>
          <h3>Tudo em dia!</h3>
          <p>Não há cartões para revisar agora. Volte mais tarde ou adicione novos cartões.</p>
        </div>
      </div>
    );
  }

  if (finished) {
    const total = results.correct + results.wrong;
    const pct = total > 0 ? Math.round((results.correct / total) * 100) : 0;
    return (
      <div className="fade-in">
        <div className="page-header">
          <h2>Revisão Completa!</h2>
          <p>Confira seus resultados</p>
        </div>

        <div className="card-panel" style={{ maxWidth: 500, margin: '0 auto', textAlign: 'center', padding: '48px 32px' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>
            {pct >= 80 ? '🏆' : pct >= 50 ? '💪' : '📚'}
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
            {pct}%
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 24 }}>
            Você acertou <strong style={{ color: 'var(--success)' }}>{results.correct}</strong> e errou{' '}
            <strong style={{ color: 'var(--error)' }}>{results.wrong}</strong> de {total} cartões
          </p>
          <button className="btn btn-primary btn-lg" onClick={handleRestart}>
            <RotateCcw size={18} />
            Nova Sessão
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Revisar</h2>
        <p>Cartão {currentIndex + 1} de {cards.length}</p>
      </div>

      {/* Progress */}
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}></div>
      </div>

      {/* Flip Card */}
      <div className="flip-card-container" onClick={handleFlip}>
        <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
          <div className="flip-card-face flip-card-front">
            <span className="card-tag">INGLÊS</span>
            <h3>{currentCard.front}</h3>
            {currentCard.example && !flipped && (
              <p style={{ marginTop: 12, fontStyle: 'italic' }}>&ldquo;{currentCard.example}&rdquo;</p>
            )}
            <span className="flip-hint">Clique para virar</span>
          </div>
          <div className="flip-card-face flip-card-back">
            <span className="card-tag" style={{ color: 'var(--success)' }}>PORTUGUÊS</span>
            <h3>{currentCard.back}</h3>
            {currentCard.example && (
              <p style={{ marginTop: 12, fontStyle: 'italic' }}>&ldquo;{currentCard.example}&rdquo;</p>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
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
            Próximo
            <ArrowRight size={18} />
          </button>
        )}
      </div>

      {!flipped && !answered && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginTop: 16 }}>
          Vire o cartão para ver a resposta antes de responder
        </p>
      )}
    </div>
  );
}
