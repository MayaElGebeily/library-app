import { supabase } from '@/lib/supabase';
import React, { createContext, ReactNode, useContext, useState } from 'react';

interface AdminUser {
  email: string;
  fullName: string;
  role: 'admin';
  id?: string;
}

interface AdminContextType {
  isAdmin: boolean;
  adminUser: AdminUser | null;
  setAdminUser: (user: AdminUser | null) => void;
  logoutAdmin: () => void;
  // User management functions
  getAllUsers: () => Promise<any[]>;
  deleteUser: (userId: string) => Promise<boolean>;
  updateUserRole: (userId: string, role: string) => Promise<boolean>;
  getUserStats: () => Promise<any>;
  // System functions
  backupDatabase: () => Promise<boolean>;
  clearCache: () => Promise<boolean>;
  getSystemSettings: () => Promise<any>;
  updateSystemSettings: (settings: any) => Promise<boolean>;
}

const ADMIN_EMAIL = 'admin@mylibraryapp.com';

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUserState] = useState<AdminUser | null>(null);

  const setAdminUser = (user: AdminUser | null) => {
    setAdminUserState(user);
    setIsAdmin(!!user);
  };

  const logoutAdmin = async () => {
    try {
      await supabase.auth.signOut();
      setIsAdmin(false);
      setAdminUserState(null);
    } catch (error) {
      console.error('Error during admin logout:', error);
    }
  };

  // User Management Functions
  const getAllUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  };

  const deleteUser = async (userId: string): Promise<boolean> => {
    try {
      // Delete user profile
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (profileError) throw profileError;

      // Delete user's book requests
      const { error: requestsError } = await supabase
        .from('book_requests')
        .delete()
        .eq('user_id', userId);

      if (requestsError) throw requestsError;

      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  };

  const updateUserRole = async (userId: string, role: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating user role:', error);
      return false;
    }
  };

  const getUserStats = async () => {
    try {
      const { data: users } = await supabase.from('profiles').select('*');
      const { data: requests } = await supabase.from('book_requests').select('*');

      const totalUsers = users?.length || 0;
      const totalRequests = requests?.length || 0;
      const adminUsers = users?.filter(u => u.role === 'admin').length || 0;
      const regularUsers = totalUsers - adminUsers;

      // Get active users (users with requests in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const activeUsers = new Set(
        requests
          ?.filter(r => new Date(r.created_at) >= thirtyDaysAgo)
          ?.map(r => r.user_id)
      ).size || 0;

      return {
        totalUsers,
        totalRequests,
        adminUsers,
        regularUsers,
        activeUsers,
      };
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return null;
    }
  };

  // System Functions
  const backupDatabase = async (): Promise<boolean> => {
    try {
      // In a real implementation, this would trigger a backup process
      // For now, we'll simulate it
      console.log('Starting database backup...');

      // Get all data for backup
      const [users, books, requests] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('books').select('*'),
        supabase.from('book_requests').select('*'),
      ]);

      const backupData = {
        timestamp: new Date().toISOString(),
        users: users.data || [],
        books: books.data || [],
        requests: requests.data || [],
      };

      console.log('Backup completed:', backupData);
      return true;
    } catch (error) {
      console.error('Error backing up database:', error);
      return false;
    }
  };

  const clearCache = async (): Promise<boolean> => {
    try {
      // In a real implementation, this would clear cached data
      console.log('Clearing application cache...');

      // Simulate cache clearing
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('Cache cleared successfully');
      return true;
    } catch (error) {
      console.error('Error clearing cache:', error);
      return false;
    }
  };

  const getSystemSettings = async () => {
    try {
      // In a real implementation, this would fetch from a settings table
      const defaultSettings = {
        allowRegistrations: true,
        requireApproval: true,
        maxBooksPerUser: 5,
        libraryName: 'My Library',
        libraryEmail: 'library@example.com',
        notificationEmail: 'notifications@mylibraryapp.com',
        autoApproveLimit: 3,
      };

      return defaultSettings;
    } catch (error) {
      console.error('Error fetching system settings:', error);
      return null;
    }
  };

  const updateSystemSettings = async (settings: any): Promise<boolean> => {
    try {
      // In a real implementation, this would save to a settings table
      console.log('Updating system settings:', settings);

      // Simulate saving settings
      await new Promise(resolve => setTimeout(resolve, 500));

      console.log('Settings updated successfully');
      return true;
    } catch (error) {
      console.error('Error updating system settings:', error);
      return false;
    }
  };

  return (
    <AdminContext.Provider
      value={{
        isAdmin,
        adminUser,
        setAdminUser,
        logoutAdmin,
        getAllUsers,
        deleteUser,
        updateUserRole,
        getUserStats,
        backupDatabase,
        clearCache,
        getSystemSettings,
        updateSystemSettings,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};
