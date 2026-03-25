import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc, arrayUnion } from 'firebase/firestore';
import { auth, googleProvider, db } from '../firebase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Save/update user profile in Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            displayName: firebaseUser.displayName,
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
            createdAt: new Date().toISOString(),
          });
        }

        // Join any rooms this user was invited to by email
        await joinInvitedRooms(firebaseUser);

        setUser(firebaseUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = () => signInWithPopup(auth, googleProvider);
  const logout = () => signOut(auth);

  return { user, loading, login, logout };
}

// When a user signs in, check if they were invited to any rooms by email
// and add their UID to the members array
async function joinInvitedRooms(firebaseUser) {
  try {
    const roomsRef = collection(db, 'rooms');
    const q = query(roomsRef, where('memberEmails', 'array-contains', firebaseUser.email));
    const snapshot = await getDocs(q);

    for (const roomDoc of snapshot.docs) {
      const data = roomDoc.data();
      if (!data.members?.includes(firebaseUser.uid)) {
        await updateDoc(doc(db, 'rooms', roomDoc.id), {
          members: arrayUnion(firebaseUser.uid),
        });
      }
    }
  } catch (err) {
    console.error('Error joining invited rooms:', err);
  }
}
