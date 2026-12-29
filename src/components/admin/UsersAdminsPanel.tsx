import { useMemo, useState } from 'react';
import { Plus, Search, Shield, Trash2, Users } from 'lucide-react';
import {
  AdminRecord,
  Currency,
  Locale,
  OrderRecord,
  UserProfile,
} from '../../types/astrani';
import { BOOTSTRAPPED_ADMIN_EMAILS } from '../../lib/firebase';
import { formatPrice } from '../../utils/format';

interface UsersAdminsPanelProps {
  locale: Locale;
  currency: Currency;
  currencyRates: Record<Currency, number>;
  users: UserProfile[];
  admins: AdminRecord[];
  orders: OrderRecord[];
  currentUserEmail?: string | null;
  onDeleteUser: (uid: string) => Promise<void>;
  onAddAdmin: (uid: string, email: string) => Promise<void>;
  onRemoveAdmin: (uid: string) => Promise<void>;
}

export function UsersAdminsPanel({
  locale,
  currency,
  currencyRates,
  users,
  admins,
  orders,
  currentUserEmail,
  onDeleteUser,
  onAddAdmin,
  onRemoveAdmin,
}: UsersAdminsPanelProps) {
  const L = (fr: string, en: string) => (locale === 'fr' ? fr : en);
  const [search, setSearch] = useState('');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const bootstrappedSet = useMemo(
    () => new Set(BOOTSTRAPPED_ADMIN_EMAILS.map((e) => e.toLowerCase())),
    []
  );

  const dynamicAdmins = useMemo(
    () => admins.filter((adm) => !bootstrappedSet.has(adm.email.trim().toLowerCase())),
    [admins, bootstrappedSet]
  );

  const orderStatsByUser = useMemo(() => {
    const map = new Map<string, { count: number; totalEur: number }>();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      const key = o.userId || o.customerEmail.toLowerCase();
      const prev = map.get(key) || { count: 0, totalEur: 0 };
      map.set(key, { count: prev.count + 1, totalEur: prev.totalEur + (o.totalEur || 0) });
      if (o.customerEmail) {
        const eKey = o.customerEmail.toLowerCase();
        if (eKey !== key) {
          const ePrev = map.get(eKey) || { count: 0, totalEur: 0 };
          map.set(eKey, { count: ePrev.count + 1, totalEur: ePrev.totalEur + (o.totalEur || 0) });
        }
      }
    }
    return map;
  }, [orders]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.firstname} ${u.lastname} ${u.email} ${u.phone} ${u.uid}`.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    setSubmitting(true);
    try {
      await onAddAdmin(newAdminUid.trim(), newAdminEmail.trim());
      setNewAdminUid('');
      setNewAdminEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[30px] text-[#38251A]">
          {L('Comptes utilisateurs & Admins', 'User Accounts & Admins')}
        </h1>
        <p className="text-[13px] text-[#63554A]">
          {L(
            'Consultez les comptes clients enregistrés dans Firestore et gérez les droits d’accès administrateur.',
            'Browse customer accounts stored in Firestore and manage administrator access rights.'
          )}
        </p>
      </div>

      {/* Admins Whitelist */}
      <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#965A2B]" />
          <h2 className="font-display text-[22px] text-[#38251A]">
            {L('Administrateurs autorisés', 'Authorized administrators')} (
            {BOOTSTRAPPED_ADMIN_EMAILS.length + dynamicAdmins.length})
          </h2>
        </div>

        <form onSubmit={handleAddAdminSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]">
          <input
            required
            placeholder={L('UID Firebase de l’utilisateur', 'User Firebase UID')}
            value={newAdminUid}
            onChange={(e) => setNewAdminUid(e.target.value)}
            className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
          />
          <input
            required
            type="email"
            placeholder={L('Email de l’administrateur', 'Administrator email')}
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#38251A] text-[#FAF6EE] px-4 py-2 font-medium hover:bg-[#965A2B] cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{L('Ajouter un admin', 'Add admin')}</span>
          </button>
        </form>

        <div className="divide-y divide-[#38251A]/8 text-[13px]">
          {BOOTSTRAPPED_ADMIN_EMAILS.map((email) => (
            <div key={email} className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#38251A]">{email}</p>
                <p className="text-[11.5px] text-[#965A2B]">
                  {L('Administrateur principal (protégé)', 'Primary administrator (protected)')}
                </p>
              </div>
              <span className="text-[11.5px] px-2.5 py-1 rounded-full bg-[#EFE8DC] text-[#38251A] font-medium">
                {L('Super-admin', 'Super-admin')}
              </span>
            </div>
          ))}
          {dynamicAdmins.map((adm) => (
            <div key={adm.uid} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-[#38251A] truncate">{adm.email}</p>
                <p className="text-[11px] font-mono text-[#63554A] truncate">{adm.uid}</p>
              </div>
              {adm.email.toLowerCase() !== (currentUserEmail || '').toLowerCase() && (
                <button
                  type="button"
                  onClick={() => onRemoveAdmin(adm.uid)}
                  className="p-2 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                  title={L('Révoquer les droits admin', 'Revoke admin rights')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Customer Accounts */}
      <div className="bg-cream-soft rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#965A2B]" />
            <h2 className="font-display text-[22px] text-[#38251A]">
              {L('Comptes clients', 'Customer accounts')} ({users.length})
            </h2>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#63554A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={L('Rechercher nom, email, UID…', 'Search name, email, UID…')}
              className="pl-8 pr-3 py-2 rounded-full border border-[#38251A]/15 bg-[#FCF9F4] text-[12.5px] w-64"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <p className="text-[13px] text-[#63554A] py-4">
            {L('Aucun compte client trouvé.', 'No customer accounts found.')}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#FAF6EE] text-[11px] uppercase tracking-wider text-[#63554A]">
                <tr>
                  <th className="px-4 py-3 font-medium">{L('Client', 'Customer')}</th>
                  <th className="px-4 py-3 font-medium">{L('Contact', 'Contact')}</th>
                  <th className="px-4 py-3 font-medium text-right">{L('Adresses', 'Addresses')}</th>
                  <th className="px-4 py-3 font-medium text-right">{L('Commandes', 'Orders')}</th>
                  <th className="px-4 py-3 font-medium text-right">{L('Total dépensé', 'Total spent')}</th>
                  <th className="px-4 py-3 font-medium text-right">{L('Actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#38251A]/8">
                {filteredUsers.map((u) => {
                  const st =
                    orderStatsByUser.get(u.uid) ||
                    orderStatsByUser.get(u.email.toLowerCase()) ||
                    { count: 0, totalEur: 0 };
                  const isConfirming = confirmDeleteUid === u.uid;
                  return (
                    <tr key={u.uid} className="hover:bg-bone/40 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#38251A]">
                          {`${u.firstname} ${u.lastname}`.trim() || L('Sans nom', 'Unnamed')}
                        </p>
                        <p className="text-[11px] font-mono text-[#63554A] truncate max-w-[180px]">
                          {u.uid}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[#38251A]">{u.email}</p>
                        <p className="text-[11.5px] text-[#63554A]">{u.phone || '—'}</p>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{u.addresses.length}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{st.count}</td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium">
                        {formatPrice(st.totalEur, currency, locale, currencyRates)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteUser(u.uid);
                                setConfirmDeleteUid(null);
                              }}
                              className="px-2.5 py-1 rounded-full bg-red-700 text-white text-[11px] font-medium cursor-pointer"
                            >
                              {L('Confirmer', 'Confirm')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(null)}
                              className="px-2.5 py-1 rounded-full border border-[#38251A]/15 text-[11px] cursor-pointer"
                            >
                              {L('Annuler', 'Cancel')}
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setNewAdminUid(u.uid);
                                setNewAdminEmail(u.email);
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#EFE8DC] text-[#38251A] text-[11px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
                            >
                              → Admin
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(u.uid)}
                              className="p-1.5 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              title={L('Supprimer le profil', 'Delete profile')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
