import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, doc, deleteDoc, onSnapshot, query, serverTimestamp, updateDoc, orderBy } from "firebase/firestore";
import { createManagedUserAccount, useAuth } from "@/lib/auth-context";
import { db, PROTECTED_CEO_USERNAME, TEAM_ROLE_OPTIONS, type TeamMember, type TeamRole, type UserRole } from "@/lib/firebase";

export const Route = createFileRoute("/admin/users")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const [{ auth, waitForAuthReady }] = await Promise.all([import("@/lib/firebase")]);
    await waitForAuthReady();
    if (!auth.currentUser) throw redirect({ to: "/login" });
  },
  component: UsersPage,
});

interface Row { id: string; username: string; role: UserRole; displayName?: string; avatarUrl?: string }
const emptyMember = {
  name: "",
  role: "Team member" as TeamRole,
  tagline: "",
  bio: "",
  email: "",
  phone: "",
  website: "",
  instagram: "",
  github: "",
  linkedin: "",
  discord: "",
  avatarUrl: "",
  order: 10,
  visible: true,
};

function UsersPage() {
  const { hasRole, loading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<Row[]>([]);
  const [newUser, setNewUser] = useState({ username: "", password: "", role: "team" as UserRole });
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [memberDraft, setMemberDraft] = useState(emptyMember);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!loading && !hasRole("ceo")) navigate({ to: "/admin" });
  }, [loading, hasRole, navigate]);

  useEffect(() => {
    if (!hasRole("ceo")) return;
    const q = query(collection(db, "users"), orderBy("username"));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Row, "id">) })));
    });
    return () => unsub();
  }, [hasRole]);

  useEffect(() => {
    if (!hasRole("ceo")) return;
    const q = query(collection(db, "teamMembers"), orderBy("order"));
    const unsub = onSnapshot(q, (snap) => {
      setTeamMembers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeamMember, "id">) })));
    });
    return () => unsub();
  }, [hasRole]);

  const changeRole = async (id: string, role: UserRole) => {
    await updateDoc(doc(db, "users", id), { role });
  };

  const removeUser = async (row: Row) => {
    if (row.username === PROTECTED_CEO_USERNAME) {
      alert("Účet itz_andilek nelze smazat.");
      return;
    }
    if (!confirm(`Opravdu smazat uživatele "${row.username}"? Ztratí přístup do admin panelu.`)) return;
    try {
      await deleteDoc(doc(db, "users", row.id));
      setMsg(`✓ Uživatel ${row.username} odebrán z admin panelu. (Firebase Auth účet zůstane existovat, ale bez profilu nebude mít přístup.)`);
    } catch (e) {
      setMsg("Chyba: " + ((e as Error).message ?? "neznámá"));
    }
  };

  const create = async () => {
    setMsg("");
    if (!newUser.username.trim() || newUser.password.length < 6) {
      setMsg("Username + heslo (min 6 znaků) povinné.");
      return;
    }
    try {
      await createManagedUserAccount(newUser);
      setMsg("✓ Uživatel vytvořen bez přepnutí aktuální CEO session.");
      setNewUser({ username: "", password: "", role: "team" });
    } catch (e: unknown) {
      setMsg("Chyba: " + ((e as { message?: string }).message ?? "neznámá"));
    }
  };

  const saveTeamMember = async () => {
    if (!memberDraft.name.trim()) {
      setMsg("Člen týmu musí mít jméno.");
      return;
    }
    await addDoc(collection(db, "teamMembers"), {
      ...memberDraft,
      name: memberDraft.name.trim(),
      tagline: memberDraft.tagline.trim(),
      bio: memberDraft.bio.trim(),
      createdAt: serverTimestamp(),
    });
    setMemberDraft(emptyMember);
    setMsg("✓ Člen týmu přidán.");
  };

  const updateMember = async (id: string, patch: Partial<TeamMember>) => {
    await updateDoc(doc(db, "teamMembers", id), patch);
  };

  const removeMember = async (id: string) => {
    if (!confirm("Smazat tohoto člena týmu?")) return;
    await deleteDoc(doc(db, "teamMembers", id));
  };

  if (!hasRole("ceo")) return null;

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl mb-2"><span className="text-gradient">Uživatelé</span></h1>
      <p className="text-muted-foreground mb-8">Správa týmu. Pouze CEO.</p>

      <div className="glass-strong rounded-2xl p-6 mb-8">
        <h2 className="font-display text-xl mb-4">Přidat uživatele</h2>
        <div className="grid md:grid-cols-4 gap-3">
          <input placeholder="username" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 font-mono text-sm" />
          <input type="password" placeholder="heslo" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 font-mono text-sm" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm">
            <option value="team">Team member</option>
            <option value="admin">Admin</option>
          </select>
          <button onClick={create} className="px-4 py-2 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Vytvořit</button>
        </div>
        {msg && <p className="text-sm mt-3 text-[var(--neon-cyan)]">{msg}</p>}
      </div>

      <div className="glass-strong rounded-2xl overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50">
            <tr>
              <th className="text-left px-4 py-3 font-mono uppercase text-xs tracking-widest">Username</th>
              <th className="text-left px-4 py-3 font-mono uppercase text-xs tracking-widest">Role</th>
              <th className="text-left px-4 py-3 font-mono uppercase text-xs tracking-widest">Změnit roli</th>
              <th className="text-left px-4 py-3 font-mono uppercase text-xs tracking-widest">Přístup</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isProtected = u.username === PROTECTED_CEO_USERNAME;
              return (
              <tr key={u.id} className="border-t border-border/50">
                <td className="px-4 py-3 font-mono flex items-center gap-2">
                  {u.avatarUrl ? <img src={u.avatarUrl} alt="" className="h-7 w-7 rounded-lg object-cover" /> : <div className="h-7 w-7 rounded-lg bg-[var(--gradient-hero)]" />}
                  {u.username}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono uppercase tracking-widest text-[var(--neon-cyan)]">{u.role}</span>
                </td>
                <td className="px-4 py-3">
                  {u.role === "ceo" ? (
                    <span className="text-xs text-muted-foreground">CEO</span>
                  ) : (
                    <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value as UserRole)} className="bg-input/50 border border-border rounded px-2 py-1 text-xs">
                      <option value="team">team</option>
                      <option value="admin">admin</option>
                    </select>
                  )}
                </td>
                <td className="px-4 py-3">
                  {isProtected ? (
                    <span className="text-xs text-muted-foreground">🔒 chráněný účet</span>
                  ) : (
                    <button onClick={() => removeUser(u)} className="text-xs px-3 py-1.5 rounded glass hover:bg-destructive/20">Odebrat přístup</button>
                  )}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl">Tým na veřejném webu</h2>
            <p className="text-sm text-muted-foreground">CEO zde přidává a upravuje kompletní seznam členů, odkazy i kontakty.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3 mb-6">
          <input placeholder="Jméno" value={memberDraft.name} onChange={(e) => setMemberDraft({ ...memberDraft, name: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <select value={memberDraft.role} onChange={(e) => setMemberDraft({ ...memberDraft, role: e.target.value as TeamRole })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm">
            {TEAM_ROLE_OPTIONS.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
          <input placeholder="Tagline / specializace" value={memberDraft.tagline} onChange={(e) => setMemberDraft({ ...memberDraft, tagline: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Web" value={memberDraft.website} onChange={(e) => setMemberDraft({ ...memberDraft, website: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Email" value={memberDraft.email} onChange={(e) => setMemberDraft({ ...memberDraft, email: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Telefon" value={memberDraft.phone} onChange={(e) => setMemberDraft({ ...memberDraft, phone: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Instagram" value={memberDraft.instagram} onChange={(e) => setMemberDraft({ ...memberDraft, instagram: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="GitHub" value={memberDraft.github} onChange={(e) => setMemberDraft({ ...memberDraft, github: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="LinkedIn" value={memberDraft.linkedin} onChange={(e) => setMemberDraft({ ...memberDraft, linkedin: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Discord" value={memberDraft.discord} onChange={(e) => setMemberDraft({ ...memberDraft, discord: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="URL fotky (https://…)" value={(memberDraft as { avatarUrl?: string }).avatarUrl ?? ""} onChange={(e) => setMemberDraft({ ...memberDraft, avatarUrl: e.target.value } as typeof memberDraft)} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
          <textarea placeholder="Bio" value={memberDraft.bio} onChange={(e) => setMemberDraft({ ...memberDraft, bio: e.target.value })} rows={3} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" />
          <div className="flex items-center gap-3 md:col-span-2">
            <button onClick={saveTeamMember} className="px-4 py-2 rounded-lg bg-[var(--gradient-hero)] font-semibold text-primary-foreground text-sm">Přidat člena</button>
          </div>
        </div>

        <div className="space-y-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="rounded-xl border border-border/60 bg-card/60 p-4 grid md:grid-cols-2 gap-3">
              <input value={member.name} onChange={(e) => updateMember(member.id, { name: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
              <select value={member.role} onChange={(e) => updateMember(member.id, { role: e.target.value as TeamRole })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm">
                {TEAM_ROLE_OPTIONS.map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
              <input value={member.tagline} onChange={(e) => updateMember(member.id, { tagline: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="Tagline" />
              <input value={member.website} onChange={(e) => updateMember(member.id, { website: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="Web" />
              <input value={member.email} onChange={(e) => updateMember(member.id, { email: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="Email" />
              <input value={member.phone} onChange={(e) => updateMember(member.id, { phone: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="Telefon" />
              <input value={member.instagram} onChange={(e) => updateMember(member.id, { instagram: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="Instagram" />
              <input value={member.github} onChange={(e) => updateMember(member.id, { github: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="GitHub" />
              <input value={member.linkedin} onChange={(e) => updateMember(member.id, { linkedin: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="LinkedIn" />
              <input value={member.discord} onChange={(e) => updateMember(member.id, { discord: e.target.value })} className="bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="Discord" />
              <input value={member.avatarUrl ?? ""} onChange={(e) => updateMember(member.id, { avatarUrl: e.target.value })} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" placeholder="URL fotky (https://…)" />
              <textarea value={member.bio} onChange={(e) => updateMember(member.id, { bio: e.target.value })} rows={2} className="md:col-span-2 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm resize-none" placeholder="Bio" />
              <div className="md:col-span-2 flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={member.visible} onChange={(e) => updateMember(member.id, { visible: e.target.checked })} />
                  Viditelný na webu
                </label>
                <div className="flex items-center gap-2">
                  <input type="number" value={member.order} onChange={(e) => updateMember(member.id, { order: Number(e.target.value) })} className="w-20 bg-input/50 border border-border rounded-lg px-3 py-2 text-sm" />
                  <button onClick={() => removeMember(member.id)} className="text-xs px-3 py-1.5 rounded glass hover:bg-destructive/20">Smazat</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
