import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase/firebase';
import { isMockEnabled, login as mockLogin, signOut as mockSignOut, mockUsers } from '../mock/authMock';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);

  // Listen for auth state changes (skip when mock auth is enabled)
  useEffect(() => {
    if (isMockEnabled()) {
      // In mock mode we manage user state manually via login/logout
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Retrieve user profile (including role) from Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const userData = userDoc.exists() ? userDoc.data() : {};
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          ...userData,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    setLoginLoading(true);
    try {
      if (isMockEnabled()) {
        // Use mock login
        const cred = await mockLogin(email, password);
        // Find mock user data to get role
        const mockUser = mockUsers.find((u) => u.email === email);
        const userWithRole = { uid: cred.user.uid, email: cred.user.email, role: mockUser?.role || 'user' };
        setUser(userWithRole);
        // Return credential that includes role for redirection logic
        return { ...cred, user: userWithRole };
      }
      const cred = await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will update user
      return cred;
    } finally {
      setLoginLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Store user profile in Firestore with default role 'user'
      await setDoc(doc(db, 'users', cred.user.uid), {
        name,
        email,
        role: 'user',
        createdAt: serverTimestamp(),
      });
      return cred;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isMockEnabled()) {
        await mockSignOut();
        setUser(null);
        return;
      }
      await firebaseSignOut(auth);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    loginLoading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
