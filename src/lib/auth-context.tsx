import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User as FbUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, usernameToEmail, withSecondaryFirebase, type AppUser, type UserRole } from "./firebase";

interface AuthCtx {
  user: AppUser | null;
  fbUser: FbUser | null;
  loading: boolean;
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
}

const Ctx = createContext<AuthCtx | null>(null);

// NOTE: Privileged roles (ceo/admin) MUST NOT be inferred from a username on
// the client. Firestore security rules forbid clients from self-assigning
// these roles. The initial CEO account must be promoted manually in the
// Firestore console (set users/{uid}.role = "ceo") or via an admin action.
function buildFallbackUser(fb: FbUser): AppUser {
  const username = (fb.email ?? "").split("@")[0] || "user";
  return {
    uid: fb.uid,
    username,
    role: "team",
    displayName: username,
    createdAt: Date.now(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [fbUser, setFbUser] = useState<FbUser | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  const syncUserProfile = useCallback(async (fb: FbUser) => {
    const fallback = buildFallbackUser(fb);

    try {
      const ref = doc(db, "users", fb.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data() as Omit<AppUser, "uid">;
        const profile: AppUser = { uid: fb.uid, ...data };
        setUser(profile);
        return profile;
      }

      try {
        await setDoc(
          ref,
          {
            username: fallback.username,
            role: fallback.role,
            displayName: fallback.displayName,
            createdAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (err) {
        console.warn("[auth] failed to create user profile doc", err);
      }

      setUser(fallback);
      return fallback;
    } catch (err) {
      console.warn("[auth] syncUserProfile error", err);
      setUser(fallback);
      return fallback;
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fb) => {
      setFbUser(fb);
      setLoading(true);

      if (fb) {
        await syncUserProfile(fb);
      } else {
        setUser(null);
      }

      setLoading(false);
      setReady(true);
    });
    return () => unsub();
  }, [syncUserProfile]);

  const login = async (username: string, password: string) => {
    const normalizedUsername = username.toLowerCase().trim();
    const email = usernameToEmail(normalizedUsername);
    // No client-side auto-provisioning: accounts (especially privileged ones)
    // must be created by an existing admin via createManagedUserAccount.
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await syncUserProfile(credential.user);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const hasRole = useMemo(() => (...roles: UserRole[]) => !!user && roles.includes(user.role), [user]);

  return (
    <Ctx.Provider value={{ user, fbUser, loading, ready, login, logout, hasRole }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export async function createManagedUserAccount(input: {
  username: string;
  password: string;
  role: UserRole;
  displayName?: string;
}) {
  const username = input.username.toLowerCase().trim();
  const email = usernameToEmail(username);

  return withSecondaryFirebase(async ({ auth: isolatedAuth, db: isolatedDb }) => {
    const credential = await createUserWithEmailAndPassword(isolatedAuth, email, input.password);
    const role = input.role;
    const profile: Omit<AppUser, "uid"> = {
      username,
      role,
      displayName: input.displayName?.trim() || username,
      createdAt: Date.now(),
    };

    await setDoc(doc(isolatedDb, "users", credential.user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
    });

    return { uid: credential.user.uid, ...profile };
  });
}
