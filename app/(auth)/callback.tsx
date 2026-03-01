import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Alert } from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { setAdminUser } = useAdmin();

  useEffect(() => {
    handleAuthCallback();
  }, []);

  const handleAuthCallback = async () => {
    try {
      // Get the session from the URL
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Auth callback error:', error);
        Alert.alert('Authentication Error', error.message);
        router.replace('/(auth)/signin');
        return;
      }

      if (!data.session) {
        // Try to get session from hash
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();

        if (refreshError) {
          console.error('Session refresh error:', refreshError);
          Alert.alert('Authentication Error', 'Failed to authenticate');
          router.replace('/(auth)/signin');
          return;
        }

        if (!refreshData.session) {
          Alert.alert('Authentication Error', 'No session found');
          router.replace('/(auth)/signin');
          return;
        }

        // Use the refreshed session
        await processUserSession(refreshData.session);
      } else {
        // Use the existing session
        await processUserSession(data.session);
      }
    } catch (error) {
      console.error('Auth callback error:', error);
      Alert.alert('Error', 'An unexpected error occurred during authentication');
      router.replace('/(auth)/signin');
    }
  };

  const processUserSession = async (session: any) => {
    const user = session.user;

    if (!user) {
      Alert.alert('Authentication Error', 'No user found');
      router.replace('/(auth)/signin');
      return;
    }

    // Check if user exists in profiles table, if not create one
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code === 'PGRST116') {
      // Profile doesn't exist, create one
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          role: 'user',
        });

      if (insertError) {
        console.error('Profile creation error:', insertError);
        Alert.alert('Error', 'Failed to create user profile');
        router.replace('/(auth)/signin');
        return;
      }

      // New user, route to main app
      Alert.alert('Welcome!', 'Your account has been created successfully!');
      router.replace('/(tabs)');
    } else if (profileError) {
      console.error('Profile fetch error:', profileError);
      Alert.alert('Error', 'Failed to load user profile');
      router.replace('/(auth)/signin');
      return;
    } else {
      // Existing user, check role and route accordingly
      if (profile.role === 'admin' || profile.role === 'librarian') {
        setAdminUser({
          email: user.email!,
          fullName: user.user_metadata?.full_name || 'Library Administrator',
          role: profile.role,
        });
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(tabs)');
      }
    }
  };

  // Show loading state while processing
  return null;
}
