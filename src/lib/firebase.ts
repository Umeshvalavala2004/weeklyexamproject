import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { getStorage, ref as storageRef, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: "AIzaSyDLueC1RNl8icKvzrpeLGRBTcSxyxONJTQ",
  authDomain: "weekexam-667fb.firebaseapp.com",
  projectId: "weekexam-667fb",
  storageBucket: "weekexam-667fb.appspot.com",
  messagingSenderId: "933813170263",
  appId: "1:933813170263:web:d689e90f4b956793333312",
  measurementId: "G-N7R02858KY"
};

const app = initializeApp(firebaseConfig);

// Auth (wrapper compatible with existing code)
const authInstance = getAuth(app);

export const auth = {
  currentUser: authInstance.currentUser,
  signInWithEmailAndPassword: (email: string, password: string) => signInWithEmailAndPassword(authInstance, email, password),
  signOut: () => signOut(authInstance),
  onAuthStateChanged: (callback: (user: any) => void) => onAuthStateChanged(authInstance, callback)
};

// Firestore (wrapper with API surface similar to old code)
const firestore = getFirestore(app);

export const db = {
  collection: (name: string) => ({
    doc: (id: string) => ({
      set: (data: any) => setDoc(doc(firestore, name, id), data),
      get: () => getDoc(doc(firestore, name, id)),
      update: (data: any) => setDoc(doc(firestore, name, id), data, { merge: true }),
      onSnapshot: (callback: (docSnap: any) => void) => onSnapshot(doc(firestore, name, id), callback)
    }),
    add: async (data: any) => {
      // Keep simple: use generated doc id
      const newDoc = doc(collection(firestore, name));
      await setDoc(newDoc, data);
      return newDoc;
    },
    where: () => ({
      get: async () => ({ docs: [] })
    })
  })
};

// Storage (wrapper compatible with existing code usage)
const storage = getStorage(app);

export const storageApi = {
  ref: (path: string) => ({
    put: async (file: File, metadata?: any) => {
      const r = storageRef(storage, path);
      const res = await uploadBytes(r, file, metadata);
      return {
        ref: {
          getDownloadURL: async () => getDownloadURL(res.ref)
        }
      };
    },
    getDownloadURL: async () => getDownloadURL(storageRef(storage, path))
  }),
  uploadWithProgress: async (
    path: string,
    file: File,
    metadata?: any,
    onProgress?: (bytesTransferred: number, totalBytes: number) => void,
    stallMs: number = 30000
  ): Promise<{ url: string }> => {
    const r = storageRef(storage, path);
    return new Promise((resolve, reject) => {
      const task = uploadBytesResumable(r, file, metadata);
      let lastBytes = 0;
      let stallTimer: any = null;

      const resetStallTimer = () => {
        if (stallTimer) clearTimeout(stallTimer);
        stallTimer = setTimeout(() => {
          try { task.cancel(); } catch {}
          reject(new Error('Upload stalled (no progress). Check network or Storage rules.'));
        }, stallMs);
      };
      resetStallTimer();

      task.on(
        'state_changed',
        (snapshot) => {
          if (onProgress) onProgress(snapshot.bytesTransferred, snapshot.totalBytes);
          if (snapshot.bytesTransferred > lastBytes) {
            lastBytes = snapshot.bytesTransferred;
            resetStallTimer();
          }
        },
        (error) => {
          if (stallTimer) clearTimeout(stallTimer);
          reject(error);
        },
        async () => {
          try {
            if (stallTimer) clearTimeout(stallTimer);
            const url = await getDownloadURL(task.snapshot.ref);
            resolve({ url });
          } catch (e) {
            reject(e);
          }
        }
      );
    });
  }
};
