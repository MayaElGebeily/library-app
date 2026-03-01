import React, { createContext, ReactNode, useContext, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Book {
    id: string;
    title: string;
    author: string;
    cover: string | null;
    year: string;
    ia?: string | null;
}

interface BookRequest {
  id: string;
  bookName: string;
  authorName: string;
  requestDate: string;
  isbn?: string;
  genre?: string;
  notes?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}


interface BookContextType {
  favorites: Book[];
  library: Book[];
  bookRequests: BookRequest[];

  addToFavorites: (book: Book) => void;
  removeFromFavorites: (bookId: string) => void;
  addToLibrary: (book: Book) => void;
  removeFromLibrary: (bookId: string) => void;

  isFavorite: (bookId: string) => boolean;
  isInLibrary: (bookId: string) => boolean;

  addBookRequest: (
    request: Omit<BookRequest, 'id' | 'status' | 'createdAt'>
  ) => Promise<void>;

  updateRequestStatus: (
    requestId: string,
    status: BookRequest['status']
  ) => Promise<void>;

  removeBookRequest: (requestId: string) => Promise<void>;

  fetchBookRequests: () => Promise<void>;
}


const BookContext = createContext<BookContextType | undefined>(undefined);

export const useBooks = () => {
    const context = useContext(BookContext);
    if (!context) {
        throw new Error('useBooks must be used within a BookProvider');
    }
    return context;
};

export const BookProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Book[]>([]);
  const [library, setLibrary] = useState<Book[]>([]);
  const [bookRequests, setBookRequests] = useState<BookRequest[]>([]);

  /* ---------------- FAVORITES & LIBRARY (unchanged) ---------------- */

  const addToFavorites = (book: Book) => {
    setFavorites(prev => (prev.some(b => b.id === book.id) ? prev : [...prev, book]));
  };

  const removeFromFavorites = (bookId: string) => {
    setFavorites(prev => prev.filter(book => book.id !== bookId));
  };

  const addToLibrary = (book: Book) => {
    setLibrary(prev => (prev.some(b => b.id === book.id) ? prev : [...prev, book]));
  };

  const removeFromLibrary = (bookId: string) => {
    setLibrary(prev => prev.filter(book => book.id !== bookId));
  };

  const isFavorite = (bookId: string) => favorites.some(book => book.id === bookId);
  const isInLibrary = (bookId: string) => library.some(book => book.id === bookId);

  /* ---------------- BOOK REQUESTS (SUPABASE) ---------------- */

  const fetchBookRequests = async () => {
    const { data, error } = await supabase
      .from('book_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    setBookRequests(
      data.map((r: any) => ({
        id: r.id,
        bookName: r.book_name,
        authorName: r.author_name,
        requestDate: r.request_date,
        isbn: r.isbn,
        genre: r.genre,
        notes: r.notes,
        status: r.status,
        createdAt: r.created_at,
      }))
    );
  };

  const addBookRequest = async (
    request: Omit<BookRequest, 'id' | 'status' | 'createdAt'>
  ) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase.from('book_requests').insert({
      user_id: user.id,
      book_name: request.bookName,
      author_name: request.authorName,
      isbn: request.isbn ?? null,
      genre: request.genre ?? null,
      notes: request.notes ?? null,
      request_date: request.requestDate,
    });

    if (error) throw error;

    await fetchBookRequests();
  };

  const updateRequestStatus = async (
  requestId: string,
  status: 'APPROVED' | 'REJECTED'
) => {
  const { error } = await supabase
    .from('book_requests')
    .update({ status })
    .eq('id', requestId);

  if (error) {
    console.error('Update status error:', error);
    throw error;
  }
};


  const removeBookRequest = async (requestId: string) => {
    const { error } = await supabase
      .from('book_requests')
      .delete()
      .eq('id', requestId);

    if (error) throw error;

    setBookRequests(prev => prev.filter(r => r.id !== requestId));
  };

  /* ---------------- PROVIDER ---------------- */

  return (
    <BookContext.Provider
  value={{
    favorites,
    library,
    bookRequests,
    addToFavorites,
    removeFromFavorites,
    addToLibrary,
    removeFromLibrary,
    isFavorite,
    isInLibrary,
    addBookRequest,
    updateRequestStatus,
    removeBookRequest,
    fetchBookRequests, // 👈 IMPORTANT
  }}
>

      {children}
    </BookContext.Provider>
  );
};

