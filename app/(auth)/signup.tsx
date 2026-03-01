import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { AuthForm } from '../../components/AuthForms';
import { useTheme } from '../../contexts/ThemeContext';

export default function SignUpScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const handleSignUp = async (data: { email: string; password: string; fullName: string }) => {
    const { email, password, fullName } = data;

    if (!email || !password) {
      Alert.alert('Missing fields', 'Please enter email and password.');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName, // stored in user_metadata
        },
      },
    });

    setLoading(false);

    if (error) {
      Alert.alert('Sign Up Failed', error.message);
      return;
    }

    Alert.alert(
      'Account Created',
      'Your account has been created successfully! Please sign in.',
      [
        {
          text: 'OK',
          onPress: () => router.replace('/(auth)/signin'),
        },
      ]
    );
  };

  const handleOAuthSignIn = async (provider: 'google' | 'apple' | 'facebook') => {
    try {
      let authData;

      switch (provider) {
        case 'google':
          authData = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: 'mylibraryapp://auth/callback',
            },
          });
          break;
        case 'apple':
          authData = await supabase.auth.signInWithOAuth({
            provider: 'apple',
            options: {
              redirectTo: 'mylibraryapp://auth/callback',
            },
          });
          break;
        case 'facebook':
          authData = await supabase.auth.signInWithOAuth({
            provider: 'facebook',
            options: {
              redirectTo: 'mylibraryapp://auth/callback',
            },
          });
          break;
      }

      if (authData.error) {
        Alert.alert('Sign In Failed', authData.error.message);
        return;
      }

      // The OAuth flow will redirect, so we don't need to handle routing here
      // The callback will handle the post-authentication routing

    } catch (error) {
      console.error('OAuth sign in error:', error);
      Alert.alert('Error', 'Failed to sign in with OAuth provider');
    }
  };

  const handleSwitchToSignIn = () => {
    router.replace('/(auth)/signin');
  };

  return (
    <AuthForm
      isSignUp={true}
      onSubmit={handleSignUp}
      onSwitchMode={handleSwitchToSignIn}
      onOAuthSignIn={handleOAuthSignIn}
    />
  );
}
