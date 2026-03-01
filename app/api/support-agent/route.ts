import { supabase } from '@/lib/supabase';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  const { question, userId } = await req.json();

  // 1️⃣ Load FAQs
  const { data: faqs } = await supabase
    .from('faqs')
    .select('question, answer');

  const faqContext = faqs
    ?.map(f => `Q: ${f.question}\nA: ${f.answer}`)
    .join('\n\n');

  // 2️⃣ Ask AI
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `
You are a library support assistant.
Answer ONLY using the FAQs below.
If the answer is not found, reply exactly with: ESCALATE
        `,
      },
      {
        role: 'user',
        content: `
FAQs:
${faqContext}

User question:
${question}
        `,
      },
    ],
  });

  const reply = completion.choices[0].message.content ?? '';

  // 3️⃣ Escalation
  if (reply.includes('ESCALATE')) {
    await supabase.from('support_tickets').insert({
      user_id: userId,
      message: question,
    });

    return Response.json({
      escalated: true,
      reply:
        'I couldn’t find a clear answer, so I’ve sent this to our support team. A human will get back to you shortly.',
    });
  }

  return Response.json({
    escalated: false,
    reply,
  });
}
