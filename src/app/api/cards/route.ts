import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/cards — listar cards (com busca opcional)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') ?? '';
  const tag = searchParams.get('tag') ?? '';

  const where: Record<string, unknown> = {};

  if (query) {
    where.OR = [
      { front: { contains: query } },
      { back: { contains: query } },
      { example: { contains: query } },
    ];
  }

  if (tag) {
    where.tags = { contains: tag };
  }

  const cards = await prisma.card.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(cards);
}

// POST /api/cards — criar card
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { front, back, example, tags } = body;

  if (!front || !back) {
    return NextResponse.json(
      { error: 'front e back são obrigatórios' },
      { status: 400 }
    );
  }

  const card = await prisma.card.create({
    data: {
      front,
      back,
      example: example ?? null,
      tags: tags ?? null,
    },
  });

  return NextResponse.json(card, { status: 201 });
}

// PUT /api/cards — editar card
export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, front, back, example, tags } = body;

  if (!id) {
    return NextResponse.json({ error: 'id é obrigatório' }, { status: 400 });
  }

  const card = await prisma.card.update({
    where: { id },
    data: {
      front,
      back,
      example: example ?? null,
      tags: tags ?? null,
    },
  });

  return NextResponse.json(card);
}

// DELETE /api/cards — excluir card
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id é obrigatório' }, { status: 400 });
  }

  await prisma.card.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
