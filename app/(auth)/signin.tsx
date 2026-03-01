import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import { AuthForm } from '../../components/AuthForms';
import { useAdmin } from '../../contexts/AdminContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function SignInScreen() {
  const { colors } = useTheme();
  const { setAdminUser } = useAdmin();
  const router = useRouter();

  const handleSignIn = async (data: { email: string; password: string }) => {
    try {
      //  Sign in with Supabase
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        Alert.alert('Sign In Failed', error.message);
        return;
      }

      const user = authData.user;
      if (!user) {
        Alert.alert('Error', 'No user returned');
        return;
      }

      // Fetch user role from profiles
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profileError) {
        Alert.alert('Error', 'Failed to load user profile');
        return;
      }

      // Admin vs User routing
      if (profile.role === 'admin' || profile.role === 'librarian') {
        setAdminUser({
          email: user.email!,
          fullName: 'Library Administrator',
          role: profile.role,
        });
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  const handleOAuthSignIn = async (provider: 'google' | 'apple' | 'facebook') => {
    console.log(`Attempting OAuth sign in with ${provider}`);

    // Temporary test - remove this after OAuth is configured
    Alert.alert(
      'OAuth Test',
      `${provider} OAuth clicked!\n\nNote: OAuth providers need to be configured in Supabase Dashboard.\n\nGo to: Authentication → Providers → Enable ${provider}`,
      [
        { text: 'OK', style: 'default' }
      ]
    );
    return;

  };

  const handleSwitchToSignUp = () => {
    router.replace('/(auth)/signup');
  };

  return (
    <AuthForm
      isSignUp={false}
      onSubmit={handleSignIn}
      onSwitchMode={handleSwitchToSignUp}
      onOAuthSignIn={handleOAuthSignIn}
    />
  );
}
