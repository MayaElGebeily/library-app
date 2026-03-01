import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BookRequestForm } from '../../components/BookRequestForm';
import { useNotifications } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';

const TAB_BAR_SPACE = 240;

/* ---------------- TYPES ---------------- */
interface BookRequestItem {
  id: string;
  bookName: string;
  authorName: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export default function ProfileScreen() {
  const { colors, isDarkMode, toggleDarkMode } = useTheme();
  const { notificationsEnabled, toggleNotifications } = useNotifications();
  const router = useRouter();

  const [showRequestForm, setShowRequestForm] = useState(false);
  const [userName, setUserName] = useState('—');
  const [userEmail, setUserEmail] = useState('—');
  const [myRequests, setMyRequests] = useState<BookRequestItem[]>([]);

  /* ---------------- LOAD USER ---------------- */
  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      setUserEmail(data.user.email ?? '—');
      setUserName(
        data.user.user_metadata?.full_name ||
        data.user.user_metadata?.name ||
        'User'
      );
    };

    loadUser();
  }, []);

  /* ---------------- FETCH USER REQUESTS ---------------- */
  const fetchMyRequests = async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;

    const { data, error } = await supabase
      .from('book_requests')
      .select('id, book_name, author_name, status, created_at')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setMyRequests(
      data.map((r: any) => ({
        id: r.id,
        bookName: r.book_name,
        authorName: r.author_name,
        status:
          r.status?.toLowerCase() === 'approved'
            ? 'approved'
            : r.status?.toLowerCase() === 'rejected'
              ? 'rejected'
              : 'pending',
        requestedAt: r.created_at,
      }))
    );
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  /* ---------------- SUBMIT BOOK REQUEST ---------------- */
  const handleBookRequest = async (requestData: any) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      Alert.alert('Error', 'You must be logged in');
      return;
    }

    const { error } = await supabase.from('book_requests').insert({
      user_id: data.user.id,
      book_name: requestData.bookName,
      author_name: requestData.authorName,
      isbn: requestData.isbn ?? null,
      genre: requestData.genre ?? null,
      notes: requestData.notes ?? null,
      request_date: new Date().toISOString().split('T')[0],
      status: 'PENDING',
    });

    if (error) {
      Alert.alert('Error', 'Failed to submit request');
      return;
    }

    setShowRequestForm(false);
    fetchMyRequests();

    Alert.alert('Success', 'Book request submitted');
  };

  /* ---------------- LOGOUT ---------------- */
  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/(auth)/signin');
        },
      },
    ]);
  };

  /* ---------------- UI ---------------- */
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      >
        {/* Profile Header Card */}
        {/* Identity Section */}
<View
  style={[
    styles.identityCard,
    {
      backgroundColor: colors.cardBackground,
      borderColor: colors.border,
    },
  ]}
>
  <View style={styles.identityContent}>
  <View style={styles.identityRow}>
    <View
      style={[
        styles.identityAvatar,
        { backgroundColor: colors.placeholder },
      ]}
    >
      <Text
        style={[
          styles.identityAvatarText,
          { color: colors.text },
        ]}
      >
        {userName.charAt(0).toUpperCase()}
      </Text>
    </View>

    <View style={styles.identityInfo}>
      <Text style={[styles.identityName, { color: colors.text }]}>
        {userName}
      </Text>
      <Text style={[styles.identityEmail, { color: colors.textSecondary }]}>
        {userEmail}
      </Text>
    </View>
  </View>

  <Ionicons
    name="settings-outline"
    size={22}
    color={colors.textSecondary}
  />
  </View>
</View>


        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
            <View style={[styles.statIcon, { backgroundColor: '#FF9800' }]}>
              <Ionicons name="bookmark-outline" size={20} color="#FFFFFF" />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {myRequests.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              My Requests
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
            <View style={[styles.statIcon, { backgroundColor: '#4CAF50' }]}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {myRequests.filter(r => r.status === 'approved').length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Approved
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
            <View style={[styles.statIcon, { backgroundColor: '#FF6B6B' }]}>
              <Ionicons name="time-outline" size={20} color="#FFFFFF" />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {myRequests.filter(r => r.status === 'pending').length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Pending
            </Text>
          </View>
        </View>

        {/* Library Services Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Library Services
          </Text>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.cardBackground }]}
            onPress={() => setShowRequestForm(true)}
          >
            <View style={styles.actionContent}>
              <View style={[styles.actionIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>
                  Request a Book
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>
                  Submit a new book request
                </Text>
              </View>
            </View>
            <View style={[styles.newBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.cardBackground }]}
            onPress={() => router.push('/(tabs)/library')}
          >
            <View style={styles.actionContent}>
              <View style={[styles.actionIcon, { backgroundColor: colors.placeholder }]}>
                <Ionicons name="search-outline" size={24} color={colors.text} />
              </View>
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>
                  Search Catalog
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>
                  Browse our library collection
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Preferences
          </Text>

          <View style={[styles.settingCard, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: colors.placeholder }]}>
                <Ionicons
                  name={notificationsEnabled ? 'notifications' : 'notifications-outline'}
                  size={20}
                  color={colors.text}
                />
              </View>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  Notifications
                </Text>
                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                  {notificationsEnabled ? 'Enabled' : 'Disabled'}
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={toggleNotifications}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={notificationsEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={[styles.settingCard, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: colors.placeholder }]}>
                <Ionicons
                  name={isDarkMode ? 'moon' : 'sunny'}
                  size={20}
                  color={colors.text}
                />
              </View>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  Dark Mode
                </Text>
                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                  {isDarkMode ? 'Enabled' : 'Disabled'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>
        </View>
        <TouchableOpacity
  style={[styles.actionCard, { backgroundColor: colors.cardBackground }]}
  onPress={() => router.push('/(tabs)/support')}
>
  <View style={styles.actionContent}>
    <View style={[styles.actionIcon, { backgroundColor: '#5C6BC0' }]}>
      <Ionicons name="help-circle-outline" size={24} color="#FFFFFF" />
    </View>
    <View style={styles.actionInfo}>
      <Text style={[styles.actionTitle, { color: colors.text }]}>
        Support & Help
      </Text>
      <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>
        FAQs • Ask AI • Contact Support
      </Text>
    </View>
  </View>
  <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
</TouchableOpacity>


        {/* My Requests Section */}
        {myRequests.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              My Book Requests
            </Text>

            {myRequests.slice(0, 3).map((request) => (
              <View
                key={request.id}
                style={[styles.requestCard, { backgroundColor: colors.cardBackground }]}
              >
                <View style={styles.requestContent}>
                  <Text style={[styles.requestTitle, { color: colors.text }]}>
                    {request.bookName}
                  </Text>
                  <Text style={[styles.requestAuthor, { color: colors.textSecondary }]}>
                    by {request.authorName}
                  </Text>
                </View>
                <View style={[
                  styles.requestStatus,
                  {
                    backgroundColor: request.status === 'approved' ? '#4CAF50' :
                      request.status === 'rejected' ? '#F44336' : '#FF9800'
                  }
                ]}>
                  <Text style={styles.requestStatusText}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Text>
                </View>
              </View>
            ))}

            {myRequests.length > 3 && (
              <TouchableOpacity
                style={[styles.viewAllButton, { backgroundColor: colors.placeholder }]}
                onPress={() => console.log('View all requests')}
              >
                <Text style={[styles.viewAllText, { color: colors.text }]}>
                  View All ({myRequests.length})
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.text} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Logout Button */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.logoutCard, { backgroundColor: '#F44336' }]}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Book Request Form Modal */}
      <BookRequestForm
        visible={showRequestForm}
        onClose={() => setShowRequestForm(false)}
        onSubmit={handleBookRequest}
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Profile Header
  profileHeaderCard: {
    flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderRadius: 18,
  padding: 20,
  marginHorizontal: 20,
  marginTop: 32,      // ⬇️ lowers the card
  marginBottom: 28,

  // 🔥 iOS shadow
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.25,
  shadowRadius: 14,

  // 🔥 Android shadow
  elevation: 12,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },

  // Action Cards
  actionCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
  },
  newBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Settings Cards
  settingCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
  },

  // Request Cards
  requestCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  requestContent: {
    flex: 1,
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  requestAuthor: {
    fontSize: 14,
  },
  requestStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  requestStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  viewAllButton: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  viewAllText: {
    fontSize: 16,
    fontWeight: '600',
  },

  // Logout
  logoutCard: {
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  identityCard: {
  marginHorizontal: 20,
  marginTop: 20,
  marginBottom: 28,
  paddingHorizontal: 20,
  paddingTop: 26,
  paddingBottom: 20,
  borderRadius: 20,
  borderWidth: 1,

  // subtle darkening
  backgroundColor: 'rgba(0,0,0,0.03)',

  // border shadow (not floating card)
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 4,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
},

identityContent: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginTop: 6,
},

identityRow: {
  flexDirection: 'row',
  alignItems: 'center',
  flex: 1,
},

identityAvatar: {
  width: 56,
  height: 56,
  borderRadius: 28,
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 16,
  shadowColor: '#000',
  shadowOpacity: 0.12,
  shadowRadius: 2,
  shadowOffset: { width: 0, height: 1 },
},

identityAvatarText: {
  fontSize: 22,
  fontWeight: '700',
},

identityInfo: {
  flex: 1,
},

identityName: {
  fontSize: 18,
  fontWeight: '700',
  marginBottom: 2,
},

identityEmail: {
  fontSize: 14,
},

});


