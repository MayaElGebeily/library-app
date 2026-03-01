import { useBooks } from '@/contexts/BookContext';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface BookItem {
  id: string;
  title: string;
  author: string;
  cover: string | null;
  progress: number;
  dueDays?: number;
  type: 'loan' | 'hold' | 'label';
}

export default function LibraryScreen() {
  // ✅ FIX 1: bookRequests always defaults to []
const { library, bookRequests = [], fetchBookRequests } = useBooks();

  const [activeTab, setActiveTab] = useState<'loans' | 'holds' | 'labels'>(
    'loans'
  );
  useEffect(() => {
    fetchBookRequests();
  }, []);

  // Mock data for demonstration
  const mockBooks: BookItem[] = [
    {
      id: '1',
      title: 'The Fourth Wing',
      author: 'Rebecca Yarros',
      cover: 'https://covers.openlibrary.org/b/id/14087989-L.jpg',
      progress: 2,
      dueDays: 20,
      type: 'loan',
    },
    {
      id: '2',
      title: 'Her Body and Other Parties',
      author: 'Carmen Maria Machado',
      cover: 'https://covers.openlibrary.org/b/id/1234567-L.jpg',
      progress: 14,
      dueDays: 11,
      type: 'loan',
    },
    {
      id: '3',
      title: 'Frankenstein',
      author: 'Mary Shelley',
      cover: 'https://covers.openlibrary.org/b/id/10865156-L.jpg',
      progress: 75,
      type: 'loan',
    },
  ];

  const getBooksByType = () => {
    let items: any[] = [];

    // ✅ FIX 2: .map() is now always safe
    if (activeTab === 'loans') {
      items = [
        ...(bookRequests || []).map((request: any) => ({
          ...request,
          isRequest: true,
          id: request.id,
          title: request.bookName,
          author: request.authorName,
          cover: null,
          progress: 0,
          status: request.status,
          requestDate: request.requestDate,
          genre: request.genre,
          notes: request.notes,
        })),
      ];
    }

    // Add mock books based on tab
    const filteredBooks = mockBooks.filter((book) => {
      if (activeTab === 'loans') return book.type === 'loan';
      if (activeTab === 'holds') return book.type === 'hold';
      if (activeTab === 'labels') return book.type === 'label';
      return false;
    });

    items = [...items, ...filteredBooks];

    return items;
  };

  const renderBookItem = ({
    item,
    index,
  }: {
    item: any;
    index: number;
  }) => {
    // If it's a request, render request item
    if (item.isRequest) {
      const getStatusColor = (status: string) => {
        switch (status) {
          case 'APPROVED':
      return '#4CAF50';
    case 'PENDING':
      return '#9E9E9E';
    case 'REJECTED':
      return '#F44336';
    default:
      return '#9E9E9E';
        }
      };

      const getStatusText = (status: string) => {
        switch (status) {
          case 'APPROVED':
      return 'Available';
    case 'PENDING':
      return 'Pending';
    case 'REJECTED':
      return 'Unavailable';
    default:
      return 'pending';
        }
      };

      return (
        <View style={styles.bookItem}>
          <View style={styles.numberBadge}>
            <Text style={styles.numberText}>{index + 1}</Text>
          </View>

          <View style={styles.requestInfo}>
            <Text style={styles.bookTitle}>{item.title}</Text>
            <Text style={styles.bookAuthor}>{item.author}</Text>

            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(item.status) },
                ]}
              >
                <Text style={styles.statusText}>
                  {getStatusText(item.status)}
                </Text>
              </View>
              <Text style={styles.requestDate}>
                Requested: {item.requestDate}
              </Text>
            </View>

            {item.genre && (
              <Text style={styles.genreText}>Genre: {item.genre}</Text>
            )}

            {item.notes && (
              <Text style={styles.notesText} numberOfLines={2}>
                Notes: {item.notes}
              </Text>
            )}
          </View>
        </View>
      );
    }

    // Regular book item
    return (
      <View style={styles.bookItem}>
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>{index + 1}</Text>
        </View>

        <Image
          source={{
            uri:
              item.cover ||
              'https://via.placeholder.com/60x80/cccccc/666666?text=No+Cover',
          }}
          style={styles.bookCover}
        />

        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle}>{item.title}</Text>
          <Text style={styles.bookAuthor}>{item.author}</Text>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${item.progress}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{item.progress}%</Text>
          </View>

          {item.dueDays && (
            <View style={styles.loanInfo}>
              <TouchableOpacity style={styles.manageLoanButton}>
                <Text style={styles.manageLoanText}>Manage Loan</Text>
              </TouchableOpacity>
              <Text style={styles.dueText}>
                Due in {item.dueDays} days
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const books = getBooksByType();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MY BOOK SHELF</Text>
        <TouchableOpacity>
          <Ionicons
            name="notifications-outline"
            size={24}
            color="#A28D4F"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.booksCount}>
        You currently have {books.length} books in your stack.
      </Text>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'loans' && styles.activeTab]}
          onPress={() => setActiveTab('loans')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'loans' && styles.activeTabText,
            ]}
          >
            Loans{' '}
            {mockBooks.filter((b) => b.type === 'loan').length +
              (bookRequests?.length || 0)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'holds' && styles.activeTab]}
          onPress={() => setActiveTab('holds')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'holds' && styles.activeTabText,
            ]}
          >
            Holds {mockBooks.filter((b) => b.type === 'hold').length}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'labels' && styles.activeTab]}
          onPress={() => setActiveTab('labels')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'labels' && styles.activeTabText,
            ]}
          >
            Labels {mockBooks.filter((b) => b.type === 'label').length}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.booksList} showsVerticalScrollIndicator={false}>
        {books.map((book, index) => (
          <View key={book.id}>
            {renderBookItem({ item: book, index })}
          </View>
        ))}

        {books.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={60} color="#666" />
            <Text style={styles.emptyText}>No books in this section</Text>
            <Text style={styles.emptySubtext}>
              Request books from the Profile screen to get started
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 60,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#000',
        letterSpacing: 1,
    },
    booksCount: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    tabContainer: {
        flexDirection: 'row',
        marginBottom: 30,
        backgroundColor: '#F5F5F5',
        borderRadius: 25,
        padding: 4,
    },
    tabButton: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 20,
        alignItems: 'center',
    },
    activeTab: {
        backgroundColor: '#000',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    activeTabText: {
        color: '#FFFFFF',
    },
    booksList: {
        flex: 1,
    },
    bookItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 25,
        paddingHorizontal: 5,
    },
    numberBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#A28D4F',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
        marginTop: 5,
    },
    numberText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    bookCover: {
        width: 60,
        height: 80,
        borderRadius: 4,
        backgroundColor: '#F0F0F0',
        marginRight: 15,
    },
    bookInfo: {
        flex: 1,
    },
    requestInfo: {
        flex: 1,
    },
    bookTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginBottom: 4,
    },
    bookAuthor: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: '#E5E5E5',
        borderRadius: 3,
        marginRight: 10,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#A28D4F',
        borderRadius: 3,
    },
    progressText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
        minWidth: 30,
    },
    loanInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    manageLoanButton: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 12,
        backgroundColor: '#F0F0F0',
    },
    manageLoanText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
    },
    dueText: {
        fontSize: 12,
        color: '#666',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    requestDate: {
        fontSize: 12,
        color: '#666',
    },
    genreText: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
    },
    notesText: {
        fontSize: 12,
        color: '#888',
        fontStyle: 'italic',
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        color: '#666',
        marginTop: 20,
        fontWeight: '600',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#888',
        marginTop: 8,
        textAlign: 'center',
        paddingHorizontal: 40,
    },
});
