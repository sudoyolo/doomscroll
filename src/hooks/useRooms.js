import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export function useRooms(userId) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const roomsRef = collection(db, 'rooms');
    const q = query(
      roomsRef,
      where('members', 'array-contains', userId),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRooms(roomList);
      setLoading(false);
    }, (err) => {
      console.error('Error listening to rooms:', err);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  return { rooms, loading };
}

export async function createRoom({ type, name, memberEmails, creatorUid, creatorEmail }) {
  const allEmails = memberEmails.includes(creatorEmail)
    ? memberEmails
    : [creatorEmail, ...memberEmails];

  const roomData = {
    type,
    name: name || (type === 'dm' ? '' : 'Group Chat'),
    members: [creatorUid],
    memberEmails: allEmails,
    createdBy: creatorUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'rooms'), roomData);
  return docRef.id;
}
