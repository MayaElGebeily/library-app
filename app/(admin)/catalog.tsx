import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  description?: string;
  cover_url?: string;
  available_copies: number;
  total_copies: number;
  created_at: string;
}

export default function AdminCatalogScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: '',
    description: '',
    total_copies: '1',
  });

  const fetchBooks = async () => {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBooks(data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
      Alert.alert('Error', 'Failed to load books');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBooks();
  };

  const handleAddBook = async () => {
    if (!formData.title || !formData.author) {
      Alert.alert('Error', 'Title and author are required');
      return;
    }

    try {
      const { error } = await supabase.from('books').insert({
        title: formData.title,
        author: formData.author,
        isbn: formData.isbn || null,
        genre: formData.genre || null,
        description: formData.description || null,
        total_copies: parseInt(formData.total_copies),
        available_copies: parseInt(formData.total_copies),
      });

      if (error) throw error;

      Alert.alert('Success', 'Book added successfully');
      setShowAddModal(false);
      setFormData({
        title: '',
        author: '',
        isbn: '',
        genre: '',
        description: '',
        total_copies: '1',
      });
      fetchBooks();
    } catch (error) {
      console.error('Error adding book:', error);
      Alert.alert('Error', 'Failed to add book');
    }
  };

  const handleEditBook = async () => {
    if (!editingBook) return;

    try {
      const { error } = await supabase
        .from('books')
        .update({
          title: formData.title,
          author: formData.author,
          isbn: formData.isbn || null,
          genre: formData.genre || null,
          description: formData.description || null,
          total_copies: parseInt(formData.total_copies),
        })
        .eq('id', editingBook.id);

      if (error) throw error;

      Alert.alert('Success', 'Book updated successfully');
      setEditingBook(null);
      setFormData({
        title: '',
        author: '',
        isbn: '',
        genre: '',
        description: '',
        total_copies: '1',
      });
      fetchBooks();
    } catch (error) {
      console.error('Error updating book:', error);
      Alert.alert('Error', 'Failed to update book');
    }
  };

  const handleDeleteBook = async (bookId: string, bookTitle: string) => {
    Alert.alert(
      'Delete Book',
      `Are you sure you want to delete "${bookTitle}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('books')
                .delete()
                .eq('id', bookId);

              if (error) throw error;

              Alert.alert('Success', 'Book deleted successfully');
              fetchBooks();
            } catch (error) {
              console.error('Error deleting book:', error);
              Alert.alert('Error', 'Failed to delete book');
            }
          },
        },
      ]
    );
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn || '',
      genre: book.genre || '',
      description: book.description || '',
      total_copies: book.total_copies.toString(),
    });
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.genre?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderBookItem = ({ item }: { item: Book }) => (
    <View style={[styles.bookCard, { backgroundColor: colors.cardBackground }]}>
      <View style={styles.bookInfo}>
        <Text style={[styles.bookTitle, { color: colors.text }]}>{item.title}</Text>
        <Text style={[styles.bookAuthor, { color: colors.textSecondary }]}>
          by {item.author}
        </Text>
        {item.isbn && (
          <Text style={[styles.bookIsbn, { color: colors.textSecondary }]}>
            ISBN: {item.isbn}
          </Text>
        )}
        {item.genre && (
          <Text style={[styles.bookGenre, { color: colors.textSecondary }]}>
            {item.genre}
          </Text>
        )}
        <View style={styles.copiesInfo}>
          <Text style={[styles.copiesText, { color: colors.text }]}>
            Available: {item.available_copies}/{item.total_copies}
          </Text>
        </View>
      </View>

      <View style={styles.bookActions}>
        <TouchableOpacity
          style={[styles.editButton, { backgroundColor: colors.primary }]}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="create-outline" size={16} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.deleteButton, { backgroundColor: '#F44336' }]}
          onPress={() => handleDeleteBook(item.id, item.title)}
        >
          <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filteredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <TouchableOpacity
                style={[styles.backButton, { backgroundColor: colors.cardBackground }]}
                onPress={() => router.push('/(admin)/dashboard')}
              >
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: colors.text }]}>Library Catalog</Text>
              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: colors.primary }]}
                onPress={() => setShowAddModal(true)}
              >
                <Ionicons name="add" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <View style={[styles.searchContainer, { backgroundColor: colors.cardBackground }]}>
              <Ionicons name="search" size={20} color={colors.textSecondary} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Search books..."
                placeholderTextColor={colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {searchQuery ? 'No books found' : 'No books in catalog'}
            </Text>
          </View>
        }
      />

      {/* Add/Edit Book Modal */}
      <Modal
        visible={showAddModal || !!editingBook}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setShowAddModal(false);
              setEditingBook(null);
              setFormData({
                title: '',
                author: '',
                isbn: '',
                genre: '',
                description: '',
                total_copies: '1',
              });
            }}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingBook ? 'Edit Book' : 'Add New Book'}
            </Text>
            <TouchableOpacity onPress={editingBook ? handleEditBook : handleAddBook}>
              <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formContainer}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text }]}
              placeholder="Book Title *"
              placeholderTextColor={colors.textSecondary}
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text }]}
              placeholder="Author *"
              placeholderTextColor={colors.textSecondary}
              value={formData.author}
              onChangeText={(text) => setFormData({ ...formData, author: text })}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text }]}
              placeholder="ISBN"
              placeholderTextColor={colors.textSecondary}
              value={formData.isbn}
              onChangeText={(text) => setFormData({ ...formData, isbn: text })}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text }]}
              placeholder="Genre"
              placeholderTextColor={colors.textSecondary}
              value={formData.genre}
              onChangeText={(text) => setFormData({ ...formData, genre: text })}
            />
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.cardBackground, color: colors.text }]}
              placeholder="Description"
              placeholderTextColor={colors.textSecondary}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline
              numberOfLines={3}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text }]}
              placeholder="Total Copies"
              placeholderTextColor={colors.textSecondary}
              value={formData.total_copies}
              onChangeText={(text) => setFormData({ ...formData, total_copies: text })}
              keyboardType="numeric"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 16 },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '700' },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 20,
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 16 },
  listContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  bookCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  bookInfo: { flex: 1 },
  bookTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  bookAuthor: { fontSize: 14, marginBottom: 2 },
  bookIsbn: { fontSize: 12, marginBottom: 2 },
  bookGenre: { fontSize: 12, marginBottom: 4 },
  copiesInfo: { marginTop: 4 },
  copiesText: { fontSize: 12, fontWeight: '600' },
  bookActions: { flexDirection: 'row', gap: 8 },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, marginTop: 12 },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cancelText: { fontSize: 16 },
  modalTitle: { fontSize: 18, fontWeight: '600' },
  saveText: { fontSize: 16, fontWeight: '600' },
  formContainer: { padding: 20 },
  input: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
    height: 80,
  },
});
