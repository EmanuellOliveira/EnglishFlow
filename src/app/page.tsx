'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, RotateCcw, Zap, PenLine, TrendingUp, Target } from 'lucide-react';

interface Stats {
  totalCards: number;
  dueCards: number;
  totalReviews: number;
  accuracy: number;
  writingEntries: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)' }}>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Painel</h2>
        <p>Visão geral do seu progresso de estudos</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Total de Cartões</span>
          <span className="stat-value">{stats?.totalCards ?? 0}</span>
          <span className="stat-sub">na sua coleção</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Para Revisar</span>
          <span className="stat-value">{stats?.dueCards ?? 0}</span>
          <span className="stat-sub">cartões pendentes agora</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Revisões Feitas</span>
          <span className="stat-value">{stats?.totalReviews ?? 0}</span>
          <span className="stat-sub">no total</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Taxa de Acerto</span>
          <span className="stat-value">{stats?.accuracy ?? 0}%</span>
          <span className="stat-sub">últimas 50 revisões</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        <Link href="/review" style={{ textDecoration: 'none' }}>
          <div className="card-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-glow)', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <RotateCcw size={24} color="var(--accent-secondary)" />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Revisar Agora</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {stats?.dueCards ? `${stats.dueCards} cartões esperando` : 'Nenhum pendente'}
              </p>
            </div>
          </div>
        </Link>

        <Link href="/drill" style={{ textDecoration: 'none' }}>
          <div className="card-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 'var(--radius-sm)',
              background: 'rgba(251, 191, 36, 0.12)', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <Zap size={24} color="var(--warning)" />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Treino Diário</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sessão rápida de 10 frases</p>
            </div>
          </div>
        </Link>

        <Link href="/writing" style={{ textDecoration: 'none' }}>
          <div className="card-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 'var(--radius-sm)',
              background: 'rgba(52, 211, 153, 0.12)', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <PenLine size={24} color="var(--success)" />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Praticar Escrita</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Escreva e receba correções</p>
            </div>
          </div>
        </Link>

        <Link href="/cards" style={{ textDecoration: 'none' }}>
          <div className="card-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 'var(--radius-sm)',
              background: 'rgba(129, 140, 248, 0.12)', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <BookOpen size={24} color="var(--accent-secondary)" />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Meus Cartões</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{stats?.totalCards ?? 0} cartões na coleção</p>
            </div>
          </div>
        </Link>
      </div>

      {stats && stats.totalReviews > 0 && (
        <div className="card-panel" style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <TrendingUp size={20} color="var(--accent-secondary)" />
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Resumo Rápido</h3>
          </div>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={16} color="var(--success)" />
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Precisão de <strong style={{ color: 'var(--success)' }}>{stats.accuracy}%</strong> nas últimas revisões
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PenLine size={16} color="var(--accent-secondary)" />
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                <strong>{stats.writingEntries}</strong> textos escritos
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
