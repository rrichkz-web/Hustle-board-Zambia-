import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { BlockedUser, HustlePost, ScamReport } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { sanitizeWhatsAppNumber } from '../utils/storage';

export interface FirestoreUserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  phoneNormalized: string;
  province: string;
  city: string;
}

export async function saveNewUserProfile(
  profile: FirestoreUserProfile
): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    await setDoc(doc(db, 'users', profile.uid), {
      uid: profile.uid,
      fullName: profile.fullName.trim().slice(0, 60),
      email: profile.email.trim().slice(0, 120),
      phone: profile.phone.trim().slice(0, 24),
      phoneNormalized: sanitizeWhatsAppNumber(profile.phone).slice(0, 15),
      province: profile.province.trim().slice(0, 40),
      city: profile.city.trim().slice(0, 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserProfile(
  uid: string
): Promise<FirestoreUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid ?? uid),
      fullName: String(data.fullName ?? ''),
      email: String(data.email ?? ''),
      phone: String(data.phone ?? ''),
      phoneNormalized: String(data.phoneNormalized ?? ''),
      province: String(data.province ?? 'Lusaka'),
      city: String(data.city ?? 'Lusaka'),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileDoc(
  uid: string,
  updates: {
    fullName: string;
    phone: string;
    province: string;
    city: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: updates.fullName.trim().slice(0, 60),
      phone: updates.phone.trim().slice(0, 24),
      phoneNormalized: sanitizeWhatsAppNumber(updates.phone).slice(0, 15),
      province: updates.province.trim().slice(0, 40),
      city: updates.city.trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicPosts(): Promise<HustlePost[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAtMs', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ''),
        category: data.category,
        price: Number(data.price ?? 0),
        priceUnit: data.priceUnit ?? 'fixed',
        province: String(data.province ?? 'Lusaka'),
        city: String(data.city ?? 'Lusaka'),
        area: typeof data.area === 'string' && data.area ? data.area : undefined,
        location: String(data.location ?? `${data.city}, ${data.province}`),
        description: String(data.description ?? ''),
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
        posterName: String(data.posterName ?? 'Member'),
        whatsapp: String(data.whatsapp ?? ''),
        ownerId: String(data.ownerId ?? ''),
        ownerPhone: String(data.ownerPhone ?? ''),
        imageUrl:
          typeof data.imageUrl === 'string' && data.imageUrl
            ? data.imageUrl
            : undefined,
        postedAt: 'Recently',
        createdAtMs: Number(data.createdAtMs ?? Date.now()),
        userCreated: true,
        fromFirestore: true,
      } as HustlePost;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFirestorePost(post: HustlePost): Promise<HustlePost> {
  const docId = post.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  const path = `posts/${docId}`;
  const cleanHighlights = post.highlights
    .map((h) => h.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 6);

  const payload: Record<string, unknown> = {
    title: post.title.trim().slice(0, 80),
    category: post.category,
    price: Number(post.price),
    priceUnit: post.priceUnit,
    province: post.province.trim().slice(0, 40),
    city: post.city.trim().slice(0, 40),
    location: post.location.trim().slice(0, 90),
    description: post.description.trim().slice(0, 500),
    highlights: cleanHighlights,
    posterName: post.posterName.trim().slice(0, 60),
    whatsapp: post.whatsapp.trim().slice(0, 24),
    ownerId: String(post.ownerId ?? '').slice(0, 128),
    ownerPhone: sanitizeWhatsAppNumber(post.ownerPhone || post.whatsapp).slice(0, 15),
    createdAt: serverTimestamp(),
    createdAtMs: post.createdAtMs,
  };

  if (post.area && post.area.trim()) {
    payload.area = post.area.trim().slice(0, 40);
  }
  if (post.imageUrl && post.imageUrl.length <= 350000) {
    payload.imageUrl = post.imageUrl;
  }

  try {
    await setDoc(doc(db, 'posts', docId), payload);
    return {
      ...post,
      id: docId,
      fromFirestore: true,
      userCreated: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFirestorePost(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createFirestoreReport(
  reporterId: string,
  report: ScamReport
): Promise<void> {
  const reportId = report.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  const path = `reports/${reportId}`;
  const payload: Record<string, unknown> = {
    reporterId,
    postId: report.postId.slice(0, 128),
    postTitle: report.postTitle.slice(0, 80),
    posterName: report.posterName.slice(0, 60),
    reason: report.reason.slice(0, 100),
    createdAt: serverTimestamp(),
  };
  if (report.note && report.note.trim()) {
    payload.note = report.note.trim().slice(0, 250);
  }
  try {
    await setDoc(doc(db, 'reports', reportId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserReports(reporterId: string): Promise<ScamReport[]> {
  const path = 'reports';
  try {
    const q = query(
      collection(db, path),
      where('reporterId', '==', reporterId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        postId: String(data.postId ?? ''),
        postTitle: String(data.postTitle ?? ''),
        posterName: String(data.posterName ?? ''),
        reason: String(data.reason ?? ''),
        note: typeof data.note === 'string' ? data.note : undefined,
        reportedAt: Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchBlockedUsers(uid: string): Promise<BlockedUser[]> {
  const path = `users/${uid}/blockedUsers`;
  try {
    const q = query(collection(db, 'users', uid, 'blockedUsers'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        key: String(data.key ?? d.id),
        name: String(data.name ?? 'User'),
        phoneDisplay: String(data.phoneDisplay ?? ''),
        blockedAt: Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addBlockedUserDoc(
  uid: string,
  blocked: BlockedUser
): Promise<void> {
  const safeKey = blocked.key.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  const path = `users/${uid}/blockedUsers/${safeKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'blockedUsers', safeKey), {
      key: safeKey,
      name: blocked.name.slice(0, 60),
      phoneDisplay: (blocked.phoneDisplay || 'Hidden').slice(0, 24),
      blockedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeBlockedUserDoc(
  uid: string,
  blockedKey: string
): Promise<void> {
  const safeKey = blockedKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  const path = `users/${uid}/blockedUsers/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'blockedUsers', safeKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
