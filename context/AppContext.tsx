import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { initializeDatabase } from '@/db/database';
import { getProfile } from '@/services/profileService';
import { UserProfile } from '@/types';

interface AppContextValue {
  ready: boolean;
  profile: UserProfile | null;
  reloadProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const reloadProfile = useCallback(async () => {
    setProfile(await getProfile());
  }, []);

  useEffect(() => {
    let mounted = true;
    initializeDatabase()
      .then(() => getProfile())
      .then((storedProfile) => {
        if (!mounted) return;
        setProfile(storedProfile);
        setReady(true);
      })
      .catch((error) => {
        console.error('LiftLoop database failed to initialize', error);
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(() => ({ ready, profile, reloadProfile }), [ready, profile, reloadProfile]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
