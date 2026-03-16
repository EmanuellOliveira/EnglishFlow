import Groq from 'groq-sdk';

export interface Correction {
  original: string;
  corrected: string;
  rule: string;
  example: string;
}

export interface CorrectionResult {
  correctedText: string;
  corrections: Correction[];
  usedAI: boolean;
}

// ─── Groq API (primary) ───────────────────────────────────────────────

async function correctWithGroq(text: string): Promise<CorrectionResult> {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const systemPrompt = `You are an English grammar corrector for a Brazilian Portuguese speaker learning English.
Analyze the text and return a JSON object with:
- "correctedText": the full corrected version of the text
- "corrections": an array of objects, each with:
  - "original": the incorrect part
  - "corrected": the corrected version
  - "rule": brief grammar rule in Portuguese (pt-BR)
  - "example": an extra example sentence using the correct form

If there are no errors, return {"correctedText": "<original text>", "corrections": []}.
IMPORTANT: Return ONLY valid JSON, no markdown, no extra text.`;

  const response = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ],
    temperature: 0.2,
    max_tokens: 2048,
  });

  const content = response.choices[0]?.message?.content ?? '{}';

  // Try to extract JSON from potential markdown code blocks
  let jsonStr = content;
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  const parsed = JSON.parse(jsonStr);

  return {
    correctedText: parsed.correctedText ?? text,
    corrections: parsed.corrections ?? [],
    usedAI: true,
  };
}

// ─── Fallback local (heurísticas) ─────────────────────────────────────

function correctWithHeuristics(text: string): CorrectionResult {
  const corrections: Correction[] = [];
  let corrected = text;

  // 1. Capitalização de início de frase
  const sentenceRegex = /([.!?]\s+)([a-z])/g;
  if (sentenceRegex.test(corrected)) {
    corrected = corrected.replace(sentenceRegex, (_m, sep, letter) => sep + letter.toUpperCase());
    corrections.push({
      original: 'letra minúscula após pontuação',
      corrected: 'Letra maiúscula',
      rule: 'Em inglês, frases sempre começam com letra maiúscula.',
      example: 'He went home. She stayed here.',
    });
  }

  // Capitalizar primeira letra
  if (/^[a-z]/.test(corrected)) {
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
    corrections.push({
      original: text.charAt(0),
      corrected: corrected.charAt(0),
      rule: 'A primeira palavra de uma frase deve começar com letra maiúscula.',
      example: 'The quick brown fox jumps over the lazy dog.',
    });
  }

  // 2. a/an antes de vogal
  const aAnRegex = /\ba\s+([aeiouAEIOU]\w*)/g;
  const aAnMatch = corrected.match(aAnRegex);
  if (aAnMatch) {
    corrected = corrected.replace(aAnRegex, 'an $1');
    corrections.push({
      original: aAnMatch[0],
      corrected: `an ${aAnMatch[0].split(/\s+/)[1]}`,
      rule: 'Use "an" antes de palavras que começam com som de vogal.',
      example: 'She is an engineer. He ate an apple.',
    });
  }

  // 3. Subject-verb agreement (he/she/it + verbo sem "s")
  const svRegex = /\b(he|she|it)\s+(go|do|have|want|like|need|work|play|make|take|come|know|think|say|get)\b/gi;
  const svMatch = corrected.match(svRegex);
  if (svMatch) {
    corrected = corrected.replace(svRegex, (_m, subject, verb) => {
      const verbMap: Record<string, string> = {
        go: 'goes', do: 'does', have: 'has',
      };
      const fixed = verbMap[verb.toLowerCase()] || verb.toLowerCase() + 's';
      return `${subject} ${fixed}`;
    });
    corrections.push({
      original: svMatch[0],
      corrected: 'forma conjugada com "s"',
      rule: 'Na terceira pessoa do singular (he/she/it), adicione "s" ao verbo no presente.',
      example: 'She likes coffee. He goes to school.',
    });
  }

  // 4. Pontuação dupla
  const doublePunctRegex = /([.!?,;:]){2,}/g;
  if (doublePunctRegex.test(corrected)) {
    corrected = corrected.replace(doublePunctRegex, '$1');
    corrections.push({
      original: 'pontuação duplicada',
      corrected: 'pontuação simples',
      rule: 'Evite repetir sinais de pontuação.',
      example: 'This is great! (não: great!!)',
    });
  }

  return {
    correctedText: corrected,
    corrections,
    usedAI: false,
  };
}

// ─── Export ────────────────────────────────────────────────────────────

export async function correctText(text: string): Promise<CorrectionResult> {
  if (process.env.GROQ_API_KEY) {
    try {
      return await correctWithGroq(text);
    } catch (error) {
      console.error('Groq API error, falling back to heuristics:', error);
      return correctWithHeuristics(text);
    }
  }
  return correctWithHeuristics(text);
}
