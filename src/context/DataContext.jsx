import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as api from '../services/api';
import { DEFAULT_SETTINGS } from '../services/constants';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [bookings, setBookings] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [directoryState, setDirectoryState] = useState('loading');
  const directoryRequest = useRef(0);
  const [toasts, setToasts] = useState([]);

  // Auth: null while we haven't checked yet, then true/false.
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  const bookingRequest = useRef(0);

  const clearSession = useCallback(() => {
    bookingRequest.current += 1;
    directoryRequest.current += 1;
    setSettings(DEFAULT_SETTINGS);
    setDirectoryState('loading');
    setIsAuthenticated(false);
    setBookings([]);
    setBookingsLoaded(false);
  }, []);

  const pushToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const refreshSettings = useCallback(async (admin = false) => {
    const id = ++directoryRequest.current;
    try {
      const next = await api.fetchSettings(admin);
      if (!Array.isArray(next?.farms)) throw new Error('Invalid directory.');
      if (id === directoryRequest.current) {
        setSettings(next);
        setDirectoryState('ready');
      }
      return next;
    } catch (error) {
      if (id === directoryRequest.current) {
        if (error.status === 401) clearSession();
        setDirectoryState('error');
      }
      return null;
    }
  }, [clearSession]);

  useEffect(() => { refreshSettings(isAuthenticated === true); }, [isAuthenticated, refreshSettings]);

  // Only refresh guest views. Never replace the draft an editor is working on.
  useEffect(() => {
    if (isAuthenticated !== false || !settings.directoryVersion || directoryState !== 'ready') return;
    let active = true, busy = false;
    const refresh = async () => {
      if (busy || document.hidden || !navigator.onLine) return;
      busy = true;
      const id = directoryRequest.current;
      try {
        const next = await api.fetchSettings(false, settings.directoryVersion);
        if (active && id === directoryRequest.current && Array.isArray(next?.farms)) setSettings(next);
      } catch {
        // Preserve the last loaded directory through a temporary network outage.
      } finally {
        busy = false;
      }
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [isAuthenticated, settings.directoryVersion, directoryState]);

  const refreshBookings = useCallback(async () => {
    const requestId = ++bookingRequest.current;
    try {
      const b = await api.fetchBookings();
      if (requestId !== bookingRequest.current) return [];
      setBookings(Array.isArray(b) ? b : []);
      setBookingsLoaded(true);
      return b;
    } catch (err) {
      if (requestId !== bookingRequest.current) return [];
      if (err.status === 401) {
        clearSession();
      } else {
        console.error('Failed to load bookings', err);
        setBookingsLoaded(true);
      }
      return [];
    }
  }, [clearSession]);

  const checkAuth = useCallback(async () => {
    try {
      const { authenticated } = await api.me();
      setIsAuthenticated(authenticated);
      setAuthChecked(true);
      if (authenticated) refreshBookings();
      return authenticated;
    } catch {
      setIsAuthenticated(false);
      setAuthChecked(true);
      return false;
    }
  }, [refreshBookings]);

  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (password) => {
      await api.login(password);
      setIsAuthenticated(true);
      await refreshBookings();
    },
    [refreshBookings]
  );

  const logout = useCallback(async () => {
    await api.logout();
    clearSession();
  }, [clearSession]);

  const addOrUpdateBooking = useCallback(
    async (payload, { isEditing } = {}) => {
      const saved = isEditing ? await api.updateBooking(payload) : await api.createBooking(payload);
      await refreshBookings();
      return saved;
    },
    [refreshBookings]
  );

  const removeBooking = useCallback(
    async (id) => {
      await api.deleteBooking(id);
      await refreshBookings();
    },
    [refreshBookings]
  );

  const importBookings = useCallback(
    async (newBookings) => {
      await api.restoreBackup(newBookings);
      await refreshBookings();
    },
    [refreshBookings]
  );

  const clearAll = useCallback(async () => {
    await api.clearAllBookings();
    await refreshBookings();
  }, [refreshBookings]);

  const updateSettings = useCallback(
    async (next) => {
      const saved = await api.saveSettings(next);
      directoryRequest.current += 1;
      setSettings(saved);
      return saved;
    },
    []
  );

  // Duplicate check now runs against whatever bookings are currently loaded
  // in admin state (kept fresh by refreshBookings after every mutation) —
  // the server re-checks this authoritatively on save regardless, this is
  // just for instant UI feedback before the request round-trips.
  const checkConflict = useCallback(
    ({ farmId, date, slot, excludeId }) => bookings.find((b) => b.id !== excludeId && (b.farmId || 'al-hadi') === farmId && b.date === date && b.slot === slot),
    [bookings]
  );

  const value = {
    bookings,
    settings,
    directoryState,
    toasts,
    pushToast,
    isAuthenticated,
    authChecked,
    bookingsLoaded,
    login,
    logout,
    checkAuth,
    refreshBookings,
    refreshSettings,
    addOrUpdateBooking,
    removeBooking,
    importBookings,
    clearAll,
    updateSettings,
    checkConflict
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within a DataProvider');
  return ctx;
}
