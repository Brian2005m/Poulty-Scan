import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  addDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AccountType,
  ConsultationMessage,
  DiseaseId,
  ScanRecord,
  SeverityLevel,
  UserProfile,
  VetConsultation,
} from '../types/poultry';
import { loadImageElement } from '../utils/fecalAnalyzer';

const MAX_CLOUD_THUMB_LENGTH = 44000;

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof (val as { toMillis?: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function compressThumbnailForCloud(dataUrl: string): Promise<string> {
  if (!dataUrl || dataUrl.length <= 28000) return dataUrl;
  try {
    const img = await loadImageElement(dataUrl);
    const maxDim = 150;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(img, 0, 0, w, h);
    let out = canvas.toDataURL('image/jpeg', 0.65);
    if (out.length > MAX_CLOUD_THUMB_LENGTH) {
      out = canvas.toDataURL('image/jpeg', 0.45);
    }
    return out.length <= MAX_CLOUD_THUMB_LENGTH ? out : '';
  } catch {
    return '';
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const profilePath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();

    let email = '';
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (privSnap.exists()) {
        email = String(privSnap.data().email || '');
      }
    } catch {
      // ignore if private info missing
    }

    return {
      uid: String(data.uid || uid),
      displayName: String(data.displayName || ''),
      farmName: String(data.farmName || ''),
      accountType: data.accountType === 'veterinarian' ? 'veterinarian' : 'farmer',
      specialty: String(data.specialty || ''),
      email,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, profilePath || privatePath);
  }
}

export async function saveUserRegistration(
  uid: string,
  email: string,
  input: {
    displayName: string;
    farmName: string;
    accountType: AccountType;
    specialty: string;
  },
  isNewProfile: boolean
): Promise<UserProfile> {
  const safeDisplay = input.displayName.trim().slice(0, 80) || 'Poultry User';
  const safeFarm = input.farmName.trim().slice(0, 100);
  const safeSpecialty = input.specialty.trim().slice(0, 100);
  const safeEmail = email.trim().slice(0, 254);

  const profileRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  try {
    if (isNewProfile) {
      await setDoc(profileRef, {
        uid,
        displayName: safeDisplay,
        farmName: safeFarm,
        accountType: input.accountType,
        specialty: safeSpecialty,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(profileRef, {
        displayName: safeDisplay,
        farmName: safeFarm,
        accountType: input.accountType,
        specialty: safeSpecialty,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNewProfile ? OperationType.CREATE : OperationType.UPDATE, `users/${uid}`);
  }

  if (safeEmail) {
    try {
      const privSnap = await getDoc(privateRef);
      if (!privSnap.exists()) {
        await setDoc(privateRef, {
          uid,
          email: safeEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(privateRef, {
          email: safeEmail,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
    }
  }

  return {
    uid,
    displayName: safeDisplay,
    farmName: safeFarm,
    accountType: input.accountType,
    specialty: safeSpecialty,
    email: safeEmail,
  };
}

export async function syncScanToCloud(uid: string, record: ScanRecord): Promise<void> {
  const scanPath = `users/${uid}/scans/${record.id}`;
  const thumb = await compressThumbnailForCloud(record.thumbnailDataUrl || record.imageDataUrl);
  try {
    const ref = doc(db, 'users', uid, 'scans', record.id);
    await setDoc(ref, {
      id: record.id,
      userId: uid,
      diseaseId: record.diseaseId,
      severity: record.severity,
      confidence: Math.max(0, Math.min(100, Math.round(record.confidence))),
      isInconclusive: Boolean(record.isInconclusive),
      inconclusiveReason: (record.inconclusiveReason || '').slice(0, 40),
      thumbnailDataUrl: thumb,
      clientTimestamp: record.timestamp,
      metrics: {
        brownRatio: Number(record.metrics.brownRatio.toFixed(4)),
        whiteUrateRatio: Number(record.metrics.whiteUrateRatio.toFixed(4)),
        redBloodRatio: Number(record.metrics.redBloodRatio.toFixed(4)),
        brightGreenRatio: Number(record.metrics.brightGreenRatio.toFixed(4)),
        yellowSulfurRatio: Number(record.metrics.yellowSulfurRatio.toFixed(4)),
        darkNecroticRatio: Number(record.metrics.darkNecroticRatio.toFixed(4)),
        moistureSheen: Number(record.metrics.moistureSheen.toFixed(4)),
        textureContrast: Number(record.metrics.textureContrast.toFixed(4)),
        meanLuminance: Number(record.metrics.meanLuminance.toFixed(2)),
        organicCoverage: Number(record.metrics.organicCoverage.toFixed(4)),
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, scanPath);
  }
}

export async function deleteCloudScans(uid: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of ids) {
      batch.delete(doc(db, 'users', uid, 'scans', id));
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}/scans`);
  }
}

export function subscribeCloudScans(
  uid: string,
  onScans: (records: ScanRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/scans`;
  const q = query(collection(db, 'users', uid, 'scans'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: ScanRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          timestamp: Number(data.clientTimestamp || toMillis(data.createdAt)),
          imageDataUrl: String(data.thumbnailDataUrl || ''),
          thumbnailDataUrl: String(data.thumbnailDataUrl || ''),
          isInconclusive: Boolean(data.isInconclusive),
          inconclusiveReason: data.inconclusiveReason
            ? (String(data.inconclusiveReason) as ScanRecord['inconclusiveReason'])
            : undefined,
          diseaseId: (data.diseaseId || 'normal') as DiseaseId,
          confidence: Number(data.confidence || 0),
          severity: (data.severity || 'Normal') as SeverityLevel,
          metrics: data.metrics as ScanRecord['metrics'],
          syncStatus: 'synced',
        };
      });
      list.sort((a, b) => b.timestamp - a.timestamp);
      onScans(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError(e as Error);
      }
    }
  );
}

export function subscribeConsultations(
  uid: string,
  onConsultations: (items: VetConsultation[]) => void,
  onError: (err: Error) => void
): () => void {
  const map = new Map<string, VetConsultation>();

  const emit = () => {
    const merged = Array.from(map.values()).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    onConsultations(merged);
  };

  const toConsultation = (id: string, data: Record<string, unknown>): VetConsultation => ({
    id,
    farmerId: String(data.farmerId || ''),
    farmerName: String(data.farmerName || 'Farmer'),
    vetId: String(data.vetId || ''),
    vetName: String(data.vetName || ''),
    subject: String(data.subject || ''),
    notes: String(data.notes || ''),
    diseaseId: (data.diseaseId || 'normal') as DiseaseId,
    severity: (data.severity || 'Normal') as SeverityLevel,
    confidence: Number(data.confidence || 0),
    thumbnailDataUrl: String(data.thumbnailDataUrl || ''),
    status: (data.status || 'open') as VetConsultation['status'],
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  });

  const qFarmer = query(collection(db, 'consultations'), where('farmerId', '==', uid));
  const qVet = query(collection(db, 'consultations'), where('vetId', '==', uid));
  const qOpen = query(collection(db, 'consultations'), where('status', '==', 'open'));

  const handleErr = (error: unknown) => {
    try {
      handleFirestoreError(error, OperationType.LIST, 'consultations');
    } catch (e) {
      onError(e as Error);
    }
  };

  const unsubFarmer = onSnapshot(
    qFarmer,
    (snap) => {
      snap.docChanges().forEach((chg) => {
        if (chg.type === 'removed') map.delete(chg.doc.id);
        else map.set(chg.doc.id, toConsultation(chg.doc.id, chg.doc.data()));
      });
      emit();
    },
    handleErr
  );

  const unsubVet = onSnapshot(
    qVet,
    (snap) => {
      snap.docChanges().forEach((chg) => {
        if (chg.type === 'removed') map.delete(chg.doc.id);
        else map.set(chg.doc.id, toConsultation(chg.doc.id, chg.doc.data()));
      });
      emit();
    },
    handleErr
  );

  const unsubOpen = onSnapshot(
    qOpen,
    (snap) => {
      snap.docChanges().forEach((chg) => {
        if (chg.type === 'removed') {
          const existing = map.get(chg.doc.id);
          if (existing && existing.farmerId !== uid && existing.vetId !== uid) {
            map.delete(chg.doc.id);
          }
        } else {
          map.set(chg.doc.id, toConsultation(chg.doc.id, chg.doc.data()));
        }
      });
      emit();
    },
    handleErr
  );

  return () => {
    unsubFarmer();
    unsubVet();
    unsubOpen();
  };
}

export async function createConsultation(
  farmer: UserProfile,
  payload: {
    subject: string;
    notes: string;
    diseaseId: DiseaseId;
    severity: SeverityLevel;
    confidence: number;
    thumbnailDataUrl: string;
  }
): Promise<string> {
  const thumb = await compressThumbnailForCloud(payload.thumbnailDataUrl);
  try {
    const docRef = await addDoc(collection(db, 'consultations'), {
      farmerId: farmer.uid,
      farmerName: farmer.displayName.slice(0, 80) || 'Farmer',
      vetId: '',
      vetName: '',
      subject: payload.subject.trim().slice(0, 140) || 'Flock Screening Review',
      notes: payload.notes.trim().slice(0, 1000),
      diseaseId: payload.diseaseId,
      severity: payload.severity,
      confidence: Math.max(0, Math.min(100, Math.round(payload.confidence))),
      thumbnailDataUrl: thumb,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'consultations');
  }
}

export async function joinConsultationAsVet(
  consultationId: string,
  vet: UserProfile
): Promise<void> {
  const path = `consultations/${consultationId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultationId), {
      vetId: vet.uid,
      vetName: vet.displayName.slice(0, 80) || 'Veterinarian',
      status: 'active',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function resolveConsultation(consultationId: string): Promise<void> {
  const path = `consultations/${consultationId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultationId), {
      status: 'resolved',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateConsultationNotes(
  consultationId: string,
  notes: string
): Promise<void> {
  const path = `consultations/${consultationId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultationId), {
      notes: notes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteConsultation(consultationId: string): Promise<void> {
  const path = `consultations/${consultationId}`;
  try {
    await deleteDoc(doc(db, 'consultations', consultationId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeConsultationMessages(
  consultation: VetConsultation,
  currentUid: string,
  onMessages: (msgs: ConsultationMessage[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `consultations/${consultation.id}/messages`;
  const roleField = consultation.farmerId === currentUid ? 'farmerId' : 'vetId';
  const q = query(
    collection(db, 'consultations', consultation.id, 'messages'),
    where(roleField, '==', currentUid)
  );

  return onSnapshot(
    q,
    (snap) => {
      const msgs: ConsultationMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          farmerId: String(data.farmerId || ''),
          vetId: String(data.vetId || ''),
          senderId: String(data.senderId || ''),
          senderName: String(data.senderName || ''),
          senderRole: data.senderRole === 'veterinarian' ? 'veterinarian' : 'farmer',
          text: String(data.text || ''),
          createdAtMs: toMillis(data.createdAt),
        };
      });
      msgs.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onMessages(msgs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError(e as Error);
      }
    }
  );
}

export async function sendConsultationMessage(
  consultation: VetConsultation,
  sender: UserProfile,
  text: string
): Promise<void> {
  const trimmed = text.trim().slice(0, 1500);
  if (!trimmed) return;
  const path = `consultations/${consultation.id}/messages`;
  const senderRole: AccountType =
    consultation.vetId === sender.uid ? 'veterinarian' : 'farmer';

  try {
    await addDoc(collection(db, 'consultations', consultation.id, 'messages'), {
      farmerId: consultation.farmerId,
      vetId: consultation.vetId,
      senderId: sender.uid,
      senderName: sender.displayName.slice(0, 80) || 'User',
      senderRole,
      text: trimmed,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
