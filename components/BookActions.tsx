import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useBooks } from '../contexts/BookContext';

interface BookActionsProps {
    book: {
        id: string;
        title: string;
        author: string;
        cover: string | null;
        year: string;
        ia?: string | null;
    };
}

export const BookActions: React.FC<BookActionsProps> = ({ book }) => {
    const { addToFavorites, removeFromFavorites, addToLibrary, removeFromLibrary, isFavorite, isInLibrary } = useBooks();

    const handleFavoritePress = () => {
        if (isFavorite(book.id)) {
            removeFromFavorites(book.id);
            Alert.alert('Removed from Favorites', `"${book.title}" has been removed from favorites`);
        } else {
            addToFavorites(book);
            Alert.alert('Added to Favorites', `"${book.title}" has been added to favorites ❤️`);
        }
    };

    const handleLibraryPress = () => {
        if (isInLibrary(book.id)) {
            removeFromLibrary(book.id);
            Alert.alert('Removed from Library', `"${book.title}" has been removed from your library`);
        } else {
            addToLibrary(book);
            Alert.alert('Added to Library', `"${book.title}" has been added to your library 📚`);
        }
    };

    const handleViewDetails = () => {
    Linking.openURL(`https://openlibrary.org${book.id}`);
};
    const handleOpenBook = () => {
    Linking.openURL(`https://openlibrary.org${book.id}`);
};


    return (
        <View style={styles.container}>
            <View style={styles.actionRow}>
                <TouchableOpacity style={styles.viewDetailsButton} onPress={handleViewDetails}>
                    <Text style={styles.viewDetailsText}>View Details</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleOpenBook}>
        <Text style={styles.openBookText}>Open Book</Text>
    </TouchableOpacity>
                <View style={styles.iconsContainer}>
                    <TouchableOpacity
                        style={[styles.iconButton, isFavorite(book.id) && styles.favoriteActive]}
                        onPress={handleFavoritePress}
                    >
                        <Ionicons
                            name={isFavorite(book.id) ? "bookmark" : "bookmark-outline"}
                            size={24}
                            color={isFavorite(book.id) ? "#A28D4F" : "#666"}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.iconButton, isInLibrary(book.id) && styles.libraryActive]}
                        onPress={handleLibraryPress}
                    >
                        <Ionicons
                            name={isInLibrary(book.id) ? "add-circle" : "add-circle-outline"}
                            size={24}
                            color={isInLibrary(book.id) ? "#A28D4F" : "#666"}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginTop: 20,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: 250,
    },
    viewDetailsButton: {
        flex: 1,
        marginRight: 20,
    },
    viewDetailsText: {
        fontSize: 16,
        color: '#A28D4F',
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
    iconsContainer: {
        flexDirection: 'row',
        gap: 15,
    },
    iconButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
    },
    favoriteActive: {
        backgroundColor: '#FFF3E0',
    },
    libraryActive: {
        backgroundColor: '#E8F5E8',
    },
    openBookText: {
    fontSize: 16,
    color: '#A28D4F',
    fontWeight: '700',
    textDecorationLine: 'underline',
},
});
