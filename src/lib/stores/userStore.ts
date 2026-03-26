/**
 * userStore – Persistencia por usuario.
 *
 * - Lectura/escritura síncrona en localStorage (siempre disponible).
 * - Sincronización asíncrona con Firebase Firestore cuando está configurado.
 *   Si Firebase no está configurado, la app funciona solo con localStorage.
 */

import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface UserGameData {
  userXP: number;
  userPoints: number;
  visitedLocations: string[];
  completedRoutes: string[];
  streak: number;
  lastVisitDate: string | null;
  unlockedAchievements: string[];
}

const DEFAULT_DATA: UserGameData = {
  userXP: 0,
  userPoints: 0,
  visitedLocations: [],
  completedRoutes: [],
  streak: 0,
  lastVisitDate: null,
  unlockedAchievements: [],
};

function storageKey(userId: string): string {
  return `turismo-go:user:${userId}`;
}

// ── Firestore helpers (no-op si db === null) ──────────────────────────────────

async function loadFromFirestore(userId: string): Promise<UserGameData | null> {
  if (!db) return null;
  try {
    const ref = doc(db, 'users', userId, 'gameData', 'data');
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { ...DEFAULT_DATA, ...(snap.data() as Partial<UserGameData>) };
  } catch {
    return null;
  }
}

async function saveToFirestore(userId: string, data: UserGameData): Promise<void> {
  if (!db) return;
  try {
    const ref = doc(db, 'users', userId, 'gameData', 'data');
    await setDoc(ref, data);
  } catch {
    // silently ignore – localStorage ya tiene los datos
  }
}

// ── API pública ───────────────────────────────────────────────────────────────

export const userStore = {
  /** Lee datos guardados (localStorage). Llama loadFromCloud() para hidratación desde Firestore. */
  load(userId: string): UserGameData {
    if (typeof window === 'undefined') return { ...DEFAULT_DATA };
    try {
      const raw = localStorage.getItem(storageKey(userId));
      if (!raw) return { ...DEFAULT_DATA };
      return { ...DEFAULT_DATA, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_DATA };
    }
  },

  /** Persiste en localStorage y dispara sincronización en segundo plano a Firestore. */
  save(userId: string, data: UserGameData): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(data));
    } catch {
      // storage might be full – silently ignore
    }
    // fire-and-forget hacia Firestore
    saveToFirestore(userId, data);
  },

  /** Actualiza un subconjunto de los datos. */
  update(userId: string, partial: Partial<UserGameData>): UserGameData {
    const current = userStore.load(userId);
    const next = { ...current, ...partial };
    userStore.save(userId, next);
    return next;
  },

  /**
   * Carga los datos desde Firestore y los combina con localStorage.
   * Debe llamarse en un useEffect cuando el usuario inicia sesión.
   * Devuelve null si Firebase no está configurado o no hay datos en la nube.
   */
  async loadFromCloud(userId: string): Promise<UserGameData | null> {
    return loadFromFirestore(userId);
  },
};
