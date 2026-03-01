import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { useBooks } from '../../contexts/BookContext';
import { useTheme } from '../../contexts/ThemeContext';
interface BookRequestItem {
  id: string;
  bookName: string;
  authorName: string;
  requestDate: string;
  status: 'pending' | 'approved' | 'rejected';
  isbn?: string;
  genre?: string;
  notes?: string;
  requestedAt: string;
}

export default function AdminDashboardScreen() {
  const { colors } = useTheme();
  const { adminUser, logoutAdmin } = useAdmin();
  const { bookRequests, updateRequestStatus } = useBooks();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const [requests, setRequests] = useState<BookRequestItem[]>([]);
  const normalizeStatus = (
    status: string | null
  ): 'pending' | 'approved' | 'rejected' => {
    const s = status?.toLowerCase();
    if (s === 'approved' || s === 'rejected') return s;
    return 'pending';
  };

  const fetchAllRequests = async () => {
    const { data, error } = await supabase
      .from('book_requests')
      .select(`
      id,
      book_name,
      author_name,
      request_date,
      status,
      isbn,
      genre,
      notes,
      created_at
    `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Admin fetch error:', error);
      Alert.alert('Error', 'Failed to load book requests');
      return;
    }

    // 🔁 Map DB fields → UI fields
    const mappedRequests: BookRequestItem[] = data.map((r: any) => ({
      id: r.id,
      bookName: r.book_name,
      authorName: r.author_name,
      requestDate: r.request_date,
      status: normalizeStatus(r.status),
      isbn: r.isbn,
      genre: r.genre,
      notes: r.notes,
      requestedAt: r.created_at,
    }));

    setRequests(mappedRequests);
  };
  useEffect(() => {
    fetchAllRequests();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllRequests();
    setRefreshing(false);
  };


  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout from the admin dashboard?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              // Sign out from Supabase
              await supabase.auth.signOut();

              // Clear admin state
              logoutAdmin();

              // Redirect to sign in screen
              router.replace('/(auth)/signin');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleApproveRequest = async (requestId: string) => {
    Alert.alert(
      'Approve Request',
      'Are you sure you want to approve this book request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            await updateRequestStatus(requestId, 'APPROVED');
            await fetchAllRequests();
            Alert.alert('Success', 'Book request approved');
          },
        },
      ]
    );
  };


  const handleRejectRequest = async (requestId: string) => {
    Alert.alert(
      'Reject Request',
      'Are you sure you want to reject this book request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            await updateRequestStatus(requestId, 'REJECTED');
            await fetchAllRequests();
            Alert.alert('Rejected', 'Book request rejected');
          },
        },
      ]
    );
  };


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#4CAF50';
      case 'rejected': return '#F44336';
      case 'pending': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'pending': return 'Pending';
      default: return 'Unknown';
    }
  };

  const pendingCount = requests.filter(req => req.status === 'pending').length;
  const approvedCount = requests.filter(req => req.status === 'approved').length;
  const rejectedCount = requests.filter(req => req.status === 'rejected').length;

  const renderRequestItem = (request: BookRequestItem) => (
    <View key={request.id} style={[styles.requestCard, { backgroundColor: colors.cardBackground }]}>
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={[styles.bookTitle, { color: colors.text }]}>{request.bookName}</Text>
          <Text style={[styles.authorName, { color: colors.textSecondary }]}>
            by {request.authorName}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
          <Text style={styles.statusText}>{getStatusText(request.status)}</Text>
        </View>
      </View>

      <View style={styles.requestDetails}>
        <Text style={[styles.detailText, { color: colors.textSecondary }]}>
          Requested: {request.requestDate}
        </Text>
        {request.genre && (
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            Genre: {request.genre}
          </Text>
        )}
        {request.isbn && (
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            ISBN: {request.isbn}
          </Text>
        )}
        {request.notes && (
          <Text style={[styles.notesText, { color: colors.textSecondary }]}>
            Notes: {request.notes}
          </Text>
        )}
        <Text style={[styles.debugText, { color: colors.textSecondary }]}>
          Debug: Status = "{request.status}" | Is Pending = {request.status === 'pending'}
        </Text>
      </View>

      {/* Always show buttons for testing - you can change this back to pending only later */}
      {request.status === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.approveButton, { backgroundColor: '#4CAF50' }]}
            onPress={() => handleApproveRequest(request.id)}
          >
            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Approve</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rejectButton, { backgroundColor: '#F44336' }]}
            onPress={() => handleRejectRequest(request.id)}
          >
            <Ionicons name="close" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}

    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Admin Dashboard</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {adminUser?.email}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: colors.cardBackground }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: colors.cardBackground }]}
              onPress={() => router.push('/(admin)/users')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#4CAF50' }]}>
                <Ionicons name="people-outline" size={24} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>Users</Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.textSecondary }]}>
                Manage users
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: colors.cardBackground }]}
              onPress={() => router.push('/(admin)/catalog')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#2196F3' }]}>
                <Ionicons name="book-outline" size={24} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>Catalog</Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.textSecondary }]}>
                Manage books
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: colors.cardBackground }]}
              onPress={() => router.push('./analytics')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#9C27B0' }]}>
                <Ionicons name="bar-chart-outline" size={24} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>Analytics</Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.textSecondary }]}>
                View reports
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: colors.cardBackground }]}
              onPress={() => router.push('/(admin)/settings')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FF9800' }]}>
                <Ionicons name="settings-outline" size={24} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>Settings</Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.textSecondary }]}>
                System config
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
            <View style={[styles.statIcon, { backgroundColor: '#FF9800' }]}>
              <Ionicons name="time-outline" size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.statCount, { color: colors.text }]}>{pendingCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pending</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
            <View style={[styles.statIcon, { backgroundColor: '#4CAF50' }]}>
              <Ionicons name="checkmark-circle-outline" size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.statCount, { color: colors.text }]}>{approvedCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Approved</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
            <View style={[styles.statIcon, { backgroundColor: '#F44336' }]}>
              <Ionicons name="close-circle-outline" size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.statCount, { color: colors.text }]}>{rejectedCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rejected</Text>
          </View>
        </View>

        {/* Book Requests Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Book Requests
          </Text>

          {requests.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.cardBackground }]}>
              <Ionicons name="book-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No book requests yet
              </Text>
            </View>
          ) : (
            requests.map(renderRequestItem)
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statCount: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  requestCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  authorName: {
    fontSize: 14,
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
  requestDetails: {
    marginBottom: 12,
  },
  detailText: {
    fontSize: 12,
    marginBottom: 2,
  },
  notesText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  approveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  rejectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyState: {
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
  debugText: {
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 8,
    padding: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
});
