import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

const seedCards = [
  // Greetings
  { front: 'How\'s it going?', back: 'Como vai? / Tudo bem?', example: 'Hey, how\'s it going? I haven\'t seen you in a while.', tags: 'greetings,casual' },
  { front: 'Nice to meet you', back: 'Prazer em conhecê-lo(a)', example: 'Hi, I\'m John. Nice to meet you!', tags: 'greetings,formal' },
  { front: 'What\'s up?', back: 'E aí? / Qual é?', example: 'Hey man, what\'s up? Anything new?', tags: 'greetings,casual' },
  { front: 'Long time no see!', back: 'Há quanto tempo!', example: 'Oh wow, long time no see! How have you been?', tags: 'greetings,casual' },
  { front: 'How do you do?', back: 'Como vai? (formal)', example: 'How do you do? I\'m the new manager.', tags: 'greetings,formal' },

  // Daily Routine
  { front: 'I\'m on my way', back: 'Estou a caminho', example: 'Don\'t worry, I\'m on my way. I\'ll be there in 10 minutes.', tags: 'daily,routine' },
  { front: 'I\'m running late', back: 'Estou atrasado(a)', example: 'Sorry, I\'m running late. Traffic is terrible today.', tags: 'daily,routine' },
  { front: 'I overslept', back: 'Eu dormi demais / Perdi a hora', example: 'I overslept and missed my alarm this morning.', tags: 'daily,routine' },
  { front: 'Let me grab a coffee', back: 'Deixa eu pegar um café', example: 'Hold on, let me grab a coffee before the meeting.', tags: 'daily,routine' },
  { front: 'I\'m heading out', back: 'Estou saindo', example: 'I\'m heading out now. See you tomorrow!', tags: 'daily,routine' },

  // Small Talk
  { front: 'What do you do for a living?', back: 'O que você faz da vida? / Qual sua profissão?', example: 'So, what do you do for a living? I work in tech.', tags: 'smalltalk,questions' },
  { front: 'How\'s the weather?', back: 'Como está o tempo?', example: 'How\'s the weather over there? It\'s raining here.', tags: 'smalltalk,weather' },
  { front: 'Have you been here before?', back: 'Você já esteve aqui antes?', example: 'Have you been here before? This restaurant is amazing.', tags: 'smalltalk,questions' },
  { front: 'Where are you from?', back: 'De onde você é?', example: 'Where are you from originally? Your accent is interesting.', tags: 'smalltalk,questions' },
  { front: 'That sounds great!', back: 'Isso parece ótimo!', example: 'A trip to Japan? That sounds great!', tags: 'smalltalk,reactions' },

  // At Work
  { front: 'Let me check', back: 'Deixa eu verificar', example: 'Let me check the schedule and get back to you.', tags: 'work,office' },
  { front: 'I\'ll get back to you', back: 'Eu te retorno / Vou te dar um retorno', example: 'I need to confirm with my manager. I\'ll get back to you.', tags: 'work,office' },
  { front: 'Could you send me an email?', back: 'Poderia me enviar um e-mail?', example: 'Could you send me an email with the details?', tags: 'work,office' },
  { front: 'Let\'s schedule a meeting', back: 'Vamos marcar uma reunião', example: 'Let\'s schedule a meeting for next Tuesday.', tags: 'work,office' },
  { front: 'I\'m working on it', back: 'Estou trabalhando nisso', example: 'The report? Yes, I\'m working on it right now.', tags: 'work,office' },

  // Asking for Help
  { front: 'Could you help me with...?', back: 'Poderia me ajudar com...?', example: 'Could you help me with this presentation?', tags: 'help,polite' },
  { front: 'I didn\'t catch that', back: 'Não entendi / Não peguei isso', example: 'Sorry, I didn\'t catch that. Could you repeat?', tags: 'help,understanding' },
  { front: 'Could you say that again?', back: 'Poderia repetir?', example: 'Could you say that again, please? I was distracted.', tags: 'help,understanding' },
  { front: 'What does ... mean?', back: 'O que significa...?', example: 'What does "deadline" mean in this context?', tags: 'help,vocabulary' },
  { front: 'How do you spell that?', back: 'Como se soletra isso?', example: 'Your last name is... how do you spell that?', tags: 'help,understanding' },

  // Common Phrases
  { front: 'It\'s up to you', back: 'Fica a seu critério / Você que decide', example: 'Pizza or sushi? It\'s up to you, I like both.', tags: 'common,expressions' },
  { front: 'No worries', back: 'Sem problema / Não se preocupe', example: 'You forgot? No worries, I\'ll send it again.', tags: 'common,expressions' },
  { front: 'Let me know', back: 'Me avise / Me diga', example: 'Let me know if you need anything else.', tags: 'common,expressions' },
  { front: 'I\'ll be right back', back: 'Já volto', example: 'Hold on, I\'ll be right back. Just a minute.', tags: 'common,expressions' },
  { front: 'That makes sense', back: 'Faz sentido', example: 'Oh, now I understand. That makes sense.', tags: 'common,expressions' },
  { front: 'By the way', back: 'A propósito / Por falar nisso', example: 'By the way, did you see the news this morning?', tags: 'common,expressions' },
];

async function main() {
  console.log('🌱 Seeding database...');

  // Limpar dados existentes
  await prisma.review.deleteMany();
  await prisma.card.deleteMany();
  await prisma.writingEntry.deleteMany();

  // Inserir cards
  for (const card of seedCards) {
    await prisma.card.create({ data: card });
  }

  console.log(`✅ ${seedCards.length} cards inseridos com sucesso!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
