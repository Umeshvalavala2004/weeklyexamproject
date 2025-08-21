
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types/exam';
import { auth } from '../lib/firebase';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const login = async (email: string, password: string) => {
    const result = await auth.signInWithEmailAndPassword(email, password);
    const storedRole = localStorage.getItem('selectedRole');
    const role = storedRole === 'trainer' || storedRole === 'intern'
      ? (storedRole as 'trainer' | 'intern')
      : (email.includes('trainer') ? 'trainer' : 'intern');
    const user: User = {
      id: result.user.uid,
      email: result.user.email || email,
      role,
      name: email.split('@')[0],
      createdAt: new Date()
    };
    setCurrentUser(user);
  };

  const logout = async () => {
    await auth.signOut();
    setCurrentUser(null);
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setCurrentUser({
          id: user.uid,
          email: user.email,
          role: user.email?.includes('trainer') ? 'trainer' : 'intern',
          name: user.email?.split('@')[0] || 'User',
          createdAt: new Date()
        });
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
