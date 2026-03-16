'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  RotateCcw,
  Zap,
  PenLine,
  Info,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Painel', icon: LayoutDashboard },
  { href: '/cards', label: 'Cartões', icon: BookOpen },
  { href: '/review', label: 'Revisar', icon: RotateCcw },
  { href: '/drill', label: 'Treino', icon: Zap },
  { href: '/writing', label: 'Escrita', icon: PenLine },
  { href: '/about', label: 'Sobre', icon: Info },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [dueCount, setDueCount] = useState(0);

  useEffect(() => {
    fetch('/api/review')
      .then((r) => r.json())
      .then((cards) => setDueCount(Array.isArray(cards) ? cards.length : 0))
      .catch(() => {});
  }, [pathname]);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">📚</div>
        <div className="sidebar-brand-text">
          <h1>EnglishFlow</h1>
          <span>Estudo de Inglês</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          const showBadge = item.href === '/review' && dueCount > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={isActive ? 'active' : ''}
            >
              <Icon className="nav-icon" size={20} />
              <span>{item.label}</span>
              {showBadge && <span className="badge">{dueCount}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
