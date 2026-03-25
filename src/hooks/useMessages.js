import { useState, useEffect } from 'react';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc,
  doc, serverTimestamp, arrayUnion, arrayRemove
} from 'firebase/firestore';
import { db } from '../firebase';

export function useMessages(roomId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId) return;

    const messagesRef = collection(db, 'rooms', roomId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setMessages(msgs);
      setLoading(false);
    }, (err) => {
      console.error('Error listening to messages:', err);
      setLoading(false);
    });

    return unsubscribe;
  }, [roomId]);

  return { messages, loading };
}

export async function sendMessage(roomId, { senderId, senderName, senderPhoto, text, shortUrl = null }) {
  const messagesRef = collection(db, 'rooms', roomId, 'messages');
  await addDoc(messagesRef, {
    senderId,
    senderName,
    senderPhoto,
    text: text || '',
    shortUrl: shortUrl || null,
    reactions: {},
    createdAt: serverTimestamp(),
  });

  // Update room's updatedAt for ordering
  await updateDoc(doc(db, 'rooms', roomId), {
    updatedAt: serverTimestamp(),
  });
}

export async function toggleReaction(roomId, messageId, emoji, userId) {
  const msgRef = doc(db, 'rooms', roomId, 'messages', messageId);

  // We store reactions as { "emoji": ["uid1", "uid2"] }
  // Toggle: if user already reacted with this emoji, remove; otherwise add
  // We need to read current state to decide, but for simplicity we use arrayUnion/arrayRemove
  // The caller should pass whether to add or remove
  return { msgRef, emoji, userId };
}

export async function addReaction(roomId, messageId, emoji, userId) {
  const msgRef = doc(db, 'rooms', roomId, 'messages', messageId);
  await updateDoc(msgRef, {
    [`reactions.${emoji}`]: arrayUnion(userId),
  });
}

export async function removeReaction(roomId, messageId, emoji, userId) {
  const msgRef = doc(db, 'rooms', roomId, 'messages', messageId);
  await updateDoc(msgRef, {
    [`reactions.${emoji}`]: arrayRemove(userId),
  });
}
