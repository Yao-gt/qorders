import {
  collection,
  addDoc,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore'

import { db } from './firebase'

export async function createOrder(orderData) {
  const docRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    status: 'pending',
    createdAt: serverTimestamp()
  })

  return docRef.id
}

export async function updateOrderStatus(id, status) {
  const ref = doc(db, 'orders', id)

  await updateDoc(ref, {
    status
  })
}