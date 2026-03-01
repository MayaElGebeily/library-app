import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface AnalyticsData {
  totalUsers: number;
  totalBooks: number;
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  activeUsers: number;
  newUsersThisMonth: number;
  popularBooks: Array<{ title: string; author: string; request_count: number }>;
  requestsByMonth: Array<{ month: string; count: number }>;
  usersByRole: Array<{ role: string; count: number }>;
}

export default function AdminAnalyticsScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalUsers: 0,
    totalBooks: 0,
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    activeUsers: 0,
    newUsersThisMonth: 0,
    popularBooks: [],
    requestsByMonth: [],
    usersByRole: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async () => {
    try {
      // Get total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Get total books
      const { count: totalBooks } = await supabase
        .from('books')
        .select('*', { count: 'exact', head: true });

      // Get requests statistics
      const { data: requests } = await supabase
        .from('book_requests')
        .select('status, created_at');

      const pendingRequests = requests?.filter(r => r.status === 'PENDING').length || 0;
      const approvedRequests = requests?.filter(r => r.status === 'APPROVED').length || 0;
      const rejectedRequests = requests?.filter(r => r.status === 'REJECTED').length || 0;

      // Get active users (users who made requests in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: activeRequests } = await supabase
        .from('book_requests')
        .select('user_id')
        .gte('created_at', thirtyDaysAgo.toISOString());

      const activeUsers = new Set(activeRequests?.map(r => r.user_id)).size;

      // Get new users this month
      const firstDayOfMonth = new Date();
      firstDayOfMonth.setDate(1);

      const { count: newUsersThisMonth } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', firstDayOfMonth.toISOString());

      // Get popular books
      const { data: popularBooksData } = await supabase
        .from('book_requests')
        .select('book_name, author_name')
        .eq('status', 'APPROVED');

      const bookCounts = popularBooksData?.reduce((acc: any, req) => {
        const key = `${req.book_name}|${req.author_name}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {}) || {};

      const popularBooks = Object.entries(bookCounts)
        .map(([key, count]) => {
          const [title, author] = key.split('|');
          return { title, author, request_count: count as number };
        })
        .sort((a, b) => b.request_count - a.request_count)
        .slice(0, 5);

      // Get requests by month (last 6 months)
      const requestsByMonth = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const { count: monthRequests } = await supabase
          .from('book_requests')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', monthStart.toISOString())
          .lte('created_at', monthEnd.toISOString());

        requestsByMonth.push({
          month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          count: monthRequests || 0,
        });
      }

      // Get users by role
      const { data: usersByRoleData } = await supabase
        .from('profiles')
        .select('role');

      const usersByRole = usersByRoleData?.reduce((acc: any, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
      }, {}) || {};

      const usersByRoleArray = Object.entries(usersByRole).map(([role, count]) => ({
        role,
        count: count as number,
      }));

      setAnalyticsData({
        totalUsers: totalUsers || 0,
        totalBooks: totalBooks || 0,
        totalRequests: requests?.length || 0,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        activeUsers,
        newUsersThisMonth: newUsersThisMonth || 0,
        popularBooks,
        requestsByMonth,
        usersByRole: usersByRoleArray,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAnalytics();
  };

  const StatCard = ({ icon, title, value, color, subtitle }: any) => (
    <View style={[styles.statCard, { backgroundColor: colors.cardBackground }]}>
      <View style={[styles.statIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={20} color="#FFFFFF" />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statTitle, { color: colors.textSecondary }]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.statSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.cardBackground }]}
            onPress={() => router.push('/(admin)/dashboard')}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Analytics Dashboard</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon="people-outline"
              title="Total Users"
              value={analyticsData.totalUsers}
              color="#4CAF50"
              subtitle={`+${analyticsData.newUsersThisMonth} this month`}
            />
            <StatCard
              icon="book-outline"
              title="Total Books"
              value={analyticsData.totalBooks}
              color="#2196F3"
            />
            <StatCard
              icon="bookmark-outline"
              title="Total Requests"
              value={analyticsData.totalRequests}
              color="#FF9800"
            />
            <StatCard
              icon="person-outline"
              title="Active Users"
              value={analyticsData.activeUsers}
              color="#9C27B0"
              subtitle="Last 30 days"
            />
          </View>
        </View>

        {/* Request Statistics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Request Statistics</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon="time-outline"
              title="Pending"
              value={analyticsData.pendingRequests}
              color="#FF9800"
            />
            <StatCard
              icon="checkmark-circle-outline"
              title="Approved"
              value={analyticsData.approvedRequests}
              color="#4CAF50"
            />
            <StatCard
              icon="close-circle-outline"
              title="Rejected"
              value={analyticsData.rejectedRequests}
              color="#F44336"
            />
          </View>
        </View>

        {/* Popular Books */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Popular Books</Text>
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            {analyticsData.popularBooks.length > 0 ? (
              analyticsData.popularBooks.map((book, index) => (
                <View key={index} style={styles.popularBookItem}>
                  <View style={styles.bookRank}>
                    <Text style={[styles.rankText, { color: colors.primary }]}>{index + 1}</Text>
                  </View>
                  <View style={styles.bookInfo}>
                    <Text style={[styles.bookTitle, { color: colors.text }]}>{book.title}</Text>
                    <Text style={[styles.bookAuthor, { color: colors.textSecondary }]}>
                      by {book.author}
                    </Text>
                  </View>
                  <View style={styles.requestCount}>
                    <Text style={[styles.countText, { color: colors.primary }]}>
                      {book.request_count}
                    </Text>
                    <Text style={[styles.countLabel, { color: colors.textSecondary }]}>
                      requests
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No popular books data available
              </Text>
            )}
          </View>
        </View>

        {/* Users by Role */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Users by Role</Text>
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            {analyticsData.usersByRole.map((roleData, index) => (
              <View key={index} style={styles.roleItem}>
                <Text style={[styles.roleName, { color: colors.text }]}>
                  {roleData.role.charAt(0).toUpperCase() + roleData.role.slice(1)}
                </Text>
                <Text style={[styles.roleCount, { color: colors.primary }]}>
                  {roleData.count}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Requests Trend */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Requests Trend</Text>
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            {analyticsData.requestsByMonth.map((monthData, index) => (
              <View key={index} style={styles.trendItem}>
                <Text style={[styles.trendMonth, { color: colors.textSecondary }]}>
                  {monthData.month}
                </Text>
                <Text style={[styles.trendCount, { color: colors.primary }]}>
                  {monthData.count}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '700' },
  placeholder: { width: 40 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: (Dimensions.get('window').width - 52) / 2,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  statTitle: { fontSize: 12, textAlign: 'center' },
  statSubtitle: { fontSize: 10, textAlign: 'center', marginTop: 2 },
  card: { padding: 16, borderRadius: 12 },
  popularBookItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  bookRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rankText: { fontSize: 12, fontWeight: '700' },
  bookInfo: { flex: 1 },
  bookTitle: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  bookAuthor: { fontSize: 12 },
  requestCount: { alignItems: 'flex-end' },
  countText: { fontSize: 16, fontWeight: '700' },
  countLabel: { fontSize: 10 },
  roleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  roleName: { fontSize: 14, fontWeight: '600' },
  roleCount: { fontSize: 16, fontWeight: '700' },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  trendMonth: { fontSize: 12 },
  trendCount: { fontSize: 14, fontWeight: '600' },
  emptyText: { fontSize: 14, textAlign: 'center', paddingVertical: 20 },
});
