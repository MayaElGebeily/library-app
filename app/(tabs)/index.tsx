import { BookActions } from "@/components/BookActions";
import { supabase } from '@/lib/supabase';
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

const { width } = Dimensions.get("window");

// 🧩 Subjects for random book fetching
const subjects = [
  "love",
  "romance",
  "science_fiction",
  "fantasy",
  "history",
  "art",
  "children",
  "mystery",
  "adventure",
];

// 🎞️ Carousel constants
const CENTER_WIDTH = 150;
const CENTER_HEIGHT = 297;
const SIDE_WIDTH = 141;
const SIDE_HEIGHT = 211;
const ITEM_WIDTH = SIDE_WIDTH + 40; // includes margin
const SPACING = 20;

// ⚙️ Keep AnimatedFlatList outside component
const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);


export default function HomeScreen() {
  const [books, setBooks] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [currentBook, setCurrentBook] = useState<any>(null);
  // Stable animated value (prevents re-creation errors)
  const scrollXRef = useRef<Animated.Value>(new Animated.Value(0));
  const scrollX = scrollXRef.current;
  const flatListRef = useRef<FlatList<any>>(null);
  const currentIndex = useRef(0);
  const [userName, setUserName] = useState<string>('—');
useEffect(() => {
  const loadUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const name =
        (user.user_metadata?.full_name as string) ||
        (user.user_metadata?.name as string) ||
        'User';

      setUserName(name);
    }
  };

  loadUser();
}, []);
  // 📚 Fetch random books by subject
  const fetchRandomBooks = async () => {
    try {
      const randomSubject =
        subjects[Math.floor(Math.random() * subjects.length)];
      const response = await fetch(
        `https://openlibrary.org/subjects/${randomSubject}.json?limit=20`
      );
      const data = await response.json();

      const results = data.works.map((work: any) => ({
        id: work.key,
        cover: work.cover_id
          ? `https://covers.openlibrary.org/b/id/${work.cover_id}-L.jpg`
          : null,
        title: work.title || "Untitled",
        author: work.authors?.[0]?.name || "Unknown",
        year: work.first_publish_year || "N/A",
        ia: null,
      }));

      setBooks(results);
    } catch (error) {
      console.error("Error fetching random books:", error);
    }
  };

  // 🔍 Search books
  const searchBooks = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(
          searchQuery
        )}`
      );
      const data = await response.json();

      const results = data.docs.map((doc: any) => ({
        id: doc.key,
        cover: doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
          : null,
        title: doc.title || "Untitled",
        author: doc.author_name ? doc.author_name[0] : "Unknown",
        year: doc.first_publish_year || "N/A",
        ia: doc.ia ? doc.ia[0] : null,
      }));

      setBooks(results);
    } catch (error) {
      console.error("Error searching books:", error);
    }
  };
  useEffect(() => {
    fetchRandomBooks();
  }, []);
  useEffect(() => {
    if (!books.length) return;
    const list = flatListRef.current;

    const interval = setInterval(() => {
      if (list && books.length > 0) {
        currentIndex.current = (currentIndex.current + 1) % books.length;
        list.scrollToIndex({
          index: currentIndex.current,
          animated: true,
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [books]);

  const [activeIndex, setActiveIndex] = useState(0);
  const onScroll = useMemo(
    () =>
      Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        {
          useNativeDriver: true,
          listener: (event: any) => {
  const index = Math.round(
    event.nativeEvent.contentOffset.x / (ITEM_WIDTH + SPACING)
  );
  setActiveIndex(index);
},

        }
      ),
    [scrollX]
  );
  const onViewRef = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentBook(viewableItems[0].item);
    }
  });

  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 });

  // 🧱 Render each book card
  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const inputRange = [
      (index - 1) * (ITEM_WIDTH + SPACING),
      index * (ITEM_WIDTH + SPACING),
      (index + 1) * (ITEM_WIDTH + SPACING),
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1.2, 0.9],
      extrapolate: "clamp",
    });
    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.3, 1, 0.3],
      extrapolate: "clamp",
    });



    return (
      <Animated.View
        style={{
          width: ITEM_WIDTH,
          alignItems: "center",
          transform: [{ scale }],
          opacity,
        }}
      >
        {item.cover ? (
          <Animated.Image
            source={{ uri: item.cover }}
            style={{
              width: CENTER_WIDTH,
              height: CENTER_HEIGHT,
              transform: [{ scale }],
              borderRadius: 12,
            }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: SIDE_WIDTH,
              height: SIDE_HEIGHT,
              borderRadius: 12,
              backgroundColor: "#555",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white" }}>No cover</Text>
          </View>
        )}
      </Animated.View>
    );
  };
  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#121921" }}>
      {/* Header */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Atria & Athena</Text>
        <Ionicons name="notifications-outline" size={30} color="#A28D4F" />
      </View>

<Text style={styles.subtitle}>
  Welcome Back, {userName}
</Text>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Search for a book..."
          placeholderTextColor="#FFFFFF"
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => searchBooks(query)}
        />
        <Ionicons
          name="search"
          size={23}
          color="#FFFFFF"
          style={{ position: "absolute", right: 32, top: 20 }}
          onPress={() => searchBooks(query)}
        />
      </View>

      {/* White card */}
      <View style={styles.whiteCard}>
        <Text style={styles.bookTitle}>{currentBook?.title || "—"}</Text>
        <Text style={styles.bookAuthor}>{currentBook?.author || "—"}</Text>
      </View>

      {/* Carousel */}
      <View style={styles.carouselWrapper}>
        <AnimatedFlatList
          ref={flatListRef}
          data={books}
          keyExtractor={(item: any) => item.id}
          renderItem={renderItem}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM_WIDTH + SPACING}
          getItemLayout={(_, index) => ({
            length: ITEM_WIDTH + SPACING,
            offset: (ITEM_WIDTH + SPACING) * index,
            index,
          })}

          decelerationRate="fast"
          bounces={false}
          onScroll={onScroll}
          onViewableItemsChanged={onViewRef.current}
          viewabilityConfig={viewConfigRef.current}
          scrollEventThrottle={16}
          contentContainerStyle={{
            paddingHorizontal: (width - ITEM_WIDTH) / 2,
          }}
          ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
        />
      </View>

      {/* Book Actions */}
<View style={styles.actionsWrapper}>
  {currentBook && <BookActions book={currentBook} />}
</View>

    </View>

  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
    paddingTop: 48,
    gap: 8,
  },
  title: {
    color: "#A28D4F",
    fontSize: 20,
    fontWeight: "500",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 24,
    color: "white",
    textAlign: "center",
    fontWeight: "400",
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.25,
    borderColor: "#D9D9D9",
    borderRadius: 30,
    paddingHorizontal: 12,
    height: 54,
    width: "100%",
    backgroundColor: "#33415C",
  },
  searchInput: {
    flex: 1,
    fontSize: 18,
    color: "#D9D9D9",
    paddingVertical: 0,
  },
  whiteCard: {
    width: 355,
    height: 299,
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    marginTop: 30,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 210,
    zIndex: 1,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
  bookAuthor: {
    fontSize: 14,
    color: "#444",
    marginTop: 4,
    textAlign: "center",
  },
  carouselWrapper: {
    position: "absolute",
    top: 360,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 3,
  },
  actionsWrapper: {
  position: "absolute",
  top: 680,
  left: 0,
  right: 0,
  alignItems: "center",
  zIndex: 5,
},
});
