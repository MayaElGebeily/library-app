import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SupportScreen() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  /* Load FAQs */
  useEffect(() => {
    supabase
      .from('faqs')
      .select('question, answer')
      .then(({ data }) => setFaqs(data ?? []));
  }, []);

  /* Ask AI */
  const askAI = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setReply(null);

    const { data } = await supabase.auth.getUser();

    const res = await fetch('/api/support-agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        userId: data.user?.id,
      }),
    });

    const result = await res.json();
    setReply(result.reply);
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Support & Help</Text>

      {/* FAQ Section */}
      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

      {faqs.map((f, i) => (
        <View key={i} style={styles.faqCard}>
          <Text style={styles.question}>{f.question}</Text>
          <Text style={styles.answer}>{f.answer}</Text>
        </View>
      ))}

      {/* AI Section */}
      <Text style={styles.sectionTitle}>Ask the Assistant</Text>

      <TextInput
        placeholder="Type your question…"
        value={question}
        onChangeText={setQuestion}
        style={styles.input}
      />

      <TouchableOpacity style={styles.askButton} onPress={askAI}>
        <Ionicons name="sparkles-outline" size={18} color="#FFF" />
        <Text style={styles.askText}>Ask AI</Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator style={{ marginTop: 12 }} />}

      {reply && (
        <View style={styles.replyBox}>
          <Text style={styles.replyText}>{reply}</Text>
        </View>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 24 },
  faqCard: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  question: { fontWeight: '600', marginBottom: 6 },
  answer: { color: '#444' },
  input: {
    backgroundColor: '#EEE',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
  },
  askButton: {
    marginTop: 12,
    backgroundColor: '#5C6BC0',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  askText: { color: '#FFF', fontWeight: '600' },
  replyBox: {
    marginTop: 16,
    backgroundColor: '#E8EAF6',
    padding: 16,
    borderRadius: 12,
  },
  replyText: { fontSize: 15 },
});
