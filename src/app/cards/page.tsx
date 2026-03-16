'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Edit3, Trash2, X } from 'lucide-react';

interface Card {
  id: string;
  front: string;
  back: string;
  example: string | null;
  tags: string | null;
  nextReviewAt: string;
  createdAt: string;
}

interface CardForm {
  front: string;
  back: string;
  example: string;
  tags: string;
}

const emptyForm: CardForm = { front: '', back: '', example: '', tags: '' };

export default function CardsPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CardForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCards = useCallback(async () => {
    const q = search.trim();
    const url = q ? `/api/cards?q=${encodeURIComponent(q)}` : '/api/cards';
    const res = await fetch(url);
    const data = await res.json();
    setCards(data);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchCards, 300);
    return () => clearTimeout(timer);
  }, [fetchCards]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (card: Card) => {
    setForm({
      front: card.front,
      back: card.back,
      example: card.example ?? '',
      tags: card.tags ?? '',
    });
    setEditingId(card.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.front.trim() || !form.back.trim()) return;
    setSaving(true);

    const body = {
      ...(editingId ? { id: editingId } : {}),
      front: form.front.trim(),
      back: form.back.trim(),
      example: form.example.trim() || null,
      tags: form.tags.trim() || null,
    };

    const method = editingId ? 'PUT' : 'POST';
    await fetch('/api/cards', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    setSaving(false);
    setShowModal(false);
    fetchCards();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este cartão?')) return;
    await fetch(`/api/cards?id=${id}`, { method: 'DELETE' });
    fetchCards();
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)' }}>Carregando cartões...</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Meus Cartões</h2>
          <p>{cards.length} cartão(ões) na coleção</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Novo Cartão
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="input"
          placeholder="Buscar por texto ou tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: 42 }}
        />
      </div>

      {/* Card List */}
      {cards.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>Nenhum cartão encontrado</h3>
          <p>Crie seu primeiro cartão clicando no botão acima, ou rode o seed para adicionar cartões iniciais.</p>
        </div>
      ) : (
        <div className="card-list">
          {cards.map((card) => (
            <div key={card.id} className="card-list-item">
              <div style={{ flex: 1 }}>
                <span className="card-front">{card.front}</span>
                {card.tags && (
                  <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {card.tags.split(',').map((t) => (
                      <span key={t} className="tag">{t.trim()}</span>
                    ))}
                  </div>
                )}
              </div>
              <span className="card-back" style={{ flex: 1 }}>{card.back}</span>
              <div className="card-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(card)} title="Editar">
                  <Edit3 size={15} />
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(card.id)} title="Excluir" style={{ color: 'var(--error)' }}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal slide-up">
            <div className="modal-header">
              <h3>{editingId ? 'Editar Cartão' : 'Novo Cartão'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Frente (Inglês) *</label>
              <input
                className="input"
                placeholder="Ex: How's it going?"
                value={form.front}
                onChange={(e) => setForm({ ...form, front: e.target.value })}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Verso (Português) *</label>
              <input
                className="input"
                placeholder="Ex: Como vai?"
                value={form.back}
                onChange={(e) => setForm({ ...form, back: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Frase Exemplo</label>
              <input
                className="input"
                placeholder="Ex: Hey, how's it going?"
                value={form.example}
                onChange={(e) => setForm({ ...form, example: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tags (separadas por vírgula)</label>
              <input
                className="input"
                placeholder="Ex: greetings, casual"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Salvando...' : editingId ? 'Salvar' : 'Criar Cartão'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
