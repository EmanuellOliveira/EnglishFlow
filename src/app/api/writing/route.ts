import { prisma } from '@/lib/prisma';
import { correctText } from '@/lib/groq';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/writing — listar entradas salvas
export async function GET() {
  const entries = await prisma.writingEntry.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return NextResponse.json(entries);
}

// POST /api/writing — enviar texto para correção
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { text } = body;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return NextResponse.json(
      { error: 'Texto é obrigatório' },
      { status: 400 }
    );
  }

  // Corrigir texto (Groq API ou fallback heurístico)
  const result = await correctText(text.trim());

  // Salvar no banco
  const entry = await prisma.writingEntry.create({
    data: {
      originalText: text.trim(),
      correctedText: result.correctedText,
      notes: JSON.stringify(result.corrections),
    },
  });

  return NextResponse.json({
    id: entry.id,
    originalText: entry.originalText,
    correctedText: result.correctedText,
    corrections: result.corrections,
    usedAI: result.usedAI,
    createdAt: entry.createdAt,
  });
}
