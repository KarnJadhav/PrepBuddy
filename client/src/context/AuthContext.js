import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({ fullName: '', email: '', avatarUrl: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Fetch custom profile from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setProfile({
            fullName: userDoc.data().fullName || '',
            email: userDoc.data().email || user.email || '',
            avatarUrl: userDoc.data().avatarUrl || '',
          });
        } else {
          setProfile({ fullName: user.displayName || '', email: user.email || '', avatarUrl: '' });
        }
      } else {
        setProfile({ fullName: '', email: '', avatarUrl: '' });
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Function to update profile in context (called after Settings save)
  const updateProfile = async (uid) => {
    if (!uid) return;
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      setProfile({
        fullName: userDoc.data().fullName || '',
        email: userDoc.data().email || '',
        avatarUrl: userDoc.data().avatarUrl || '',
      });
    }
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, profile, updateProfile, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

