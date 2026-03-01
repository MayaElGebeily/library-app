import { BookActions } from '@/components/BookActions';
import { useBooks } from '@/contexts/BookContext';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';

export default function FavoritesScreen() {
  const { favorites } = useBooks();

  const renderBookItem = ({ item }: { item: any }) => (
    <View style={styles.bookCard}>
      <View style={styles.whiteCard}>
        {item.cover ? (
          <Image source={{ uri: item.cover }} style={styles.bookCover} />
        ) : (
          <View style={styles.noCover}>
            <Text style={styles.noCoverText}>No cover</Text>
          </View>
        )}
        <Text style={styles.bookTitle}>{item.title}</Text>
        <Text style={styles.bookAuthor}>{item.author}</Text>
      </View>
      <BookActions book={item} />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>My Favorites</Text>
        <Ionicons name="bookmark" size={30} color="#A28D4F" />
      </View>

      <Text style={styles.subtitle}>Your Beloved Books</Text>

      {/* Books Grid */}
      {favorites.length > 0 ? (
        <FlatList
          data={favorites}
          renderItem={renderBookItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="bookmark-outline" size={60} color="#666" />
          <Text style={styles.emptyText}>No favorites yet</Text>
          <Text style={styles.emptySubtext}>Tap the bookmark icon on books to add them to favorites</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#121921',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingTop: 48,
    gap: 8,
  },
  title: {
    color: '#A28D4F',
    fontSize: 20,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 24,
    color: 'white',
    textAlign: 'center',
    fontWeight: '400',
    marginBottom: 24,
  },
  gridContainer: {
    paddingBottom: 20,
  },
  bookCard: {
    width: '50%',
    alignItems: 'center',
    marginBottom: 30,
  },
  whiteCard: {
    width: 160,
    height: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 15,
    marginBottom: 10,
  },
  bookCover: {
    width: 120,
    height: 180,
    borderRadius: 8,
    position: 'absolute',
    top: 10,
  },
  noCover: {
    width: 120,
    height: 180,
    borderRadius: 8,
    backgroundColor: '#555',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 10,
  },
  noCoverText: {
    color: 'white',
    fontSize: 12,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
    paddingHorizontal: 5,
  },
  bookAuthor: {
    fontSize: 11,
    color: '#444',
    marginTop: 2,
    textAlign: 'center',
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
