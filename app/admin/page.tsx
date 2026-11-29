'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  WebsiteData,
  Project,
  SkillCategory,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  Social,
  Metric,
  NavLink,
  PhotoItem,
  VideoItem,
  PhotographySettings,
  FeaturedAssignment,
  CADModelItem,
} from '@/types/content';
import { BrandLogo } from '@/components/BrandLogo';
import {
  Box,
  Shield,
  Save,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  CheckCircle2,
  AlertCircle,
  FileText,
  Briefcase,
  Layers,
  Settings,
  Share2,
  Lock,
  Download,
  Upload,
  ArrowLeft,
  Sparkles,
  GraduationCap,
  Award,
  Eye,
  Code,
  Sliders,
  Type,
  Terminal,
  MessageSquare,
  Compass,
  Inbox,
  Mail,
  Reply,
  RefreshCw,
  Check,
  Clock,
  Globe,
  Database,
  KeyRound,
  Fingerprint,
  Search,
  Camera,
  EyeOff,
  Star,
  MapPin,
  Instagram,
  Film,
  Play,
  Video,
  Trophy,
  Zap,
  ImageIcon,
  LayoutDashboard,
  Activity,
  ChevronRight,
  ChevronDown,
  X,
} from 'lucide-react';

interface InboxMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WebsiteData | null>(null);
  const [rawJsonText, setRawJsonText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(null);
  const [hasRegisteredBiometrics, setHasRegisteredBiometrics] = useState(false);
  const [biometricsStatus, setBiometricsStatus] = useState('');
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'profile'
    | 'navigation'
    | 'headings'
    | 'projects'
    | 'skills'
    | 'experience'
    | 'education'
    | 'certifications'
    | 'terminal'
    | 'contact'
    | 'inbox'
    | 'photography'
    | 'cad'
    | 'flow'
    | 'socials'
    | 'footer'
    | 'settings'
    | 'rawjson'
    | 'backup'
  >('overview');
  const [sidebarFilter, setSidebarFilter] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [syncingPexels, setSyncingPexels] = useState(false);
  const [pexelsSyncStatus, setPexelsSyncStatus] = useState('');
  const [syncingBehold, setSyncingBehold] = useState(false);
  const [beholdSyncStatus, setBeholdSyncStatus] = useState('');
  const [syncingAlamy, setSyncingAlamy] = useState(false);
  const [alamySyncStatus, setAlamySyncStatus] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [showMasterPin, setShowMasterPin] = useState(false);
  const [showPexelsApiKey, setShowPexelsApiKey] = useState(false);
  const [photoSearchQuery, setPhotoSearchQuery] = useState('');
  const [photoCategoryFilter, setPhotoCategoryFilter] = useState('all');
  const [videoSearchQuery, setVideoSearchQuery] = useState('');
  const [videoCategoryFilter, setVideoCategoryFilter] = useState('all');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [modelSearchQuery, setModelSearchQuery] = useState('');
  const [modelCategoryFilter, setModelCategoryFilter] = useState('all');
  const [uploadingCadIndex, setUploadingCadIndex] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error' | ''; message: string }>({
    type: '',
    message: '',
  });

  // Autosave engine states and refs
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());
  const lastSavedDataStringRef = useRef<string>('');
  const isInitialLoadRef = useRef(true);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isSavingRef = useRef(false);
  const pendingSavePayloadRef = useRef<WebsiteData | null>(null);

  // Drag & drop state for 3D CAD files
  const [isDraggingCad, setIsDraggingCad] = useState(false);
  const [cadUploadProgress, setCadUploadProgress] = useState<{
    uploading: boolean;
    fileName: string;
    progressPercent: number;
    error?: string;
  }>({
    uploading: false,
    fileName: '',
    progressPercent: 0,
  });

  // Live timer tick to keep relative save time accurate
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Global Keyboard Shortcuts (Cmd+S / Ctrl+S to save, Cmd+K / Ctrl+K to filter navigation)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        if (data) {
          if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
          }
          handleSave(data, false);
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [data]);

  const getRelativeSavedTime = (date: Date | null) => {
    if (!date) return 'Autosave Active';
    const diffSec = Math.max(0, Math.floor((nowTick - date.getTime()) / 1000));
    if (diffSec < 4) return 'Saved just now';
    if (diffSec < 60) return `Saved ${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `Saved ${diffMin}m ago`;
    return `Saved at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  useEffect(() => {
    checkAuthAndLoad();
    checkBiometricsStatus();
    if (typeof window !== 'undefined') {
      const savedPref = localStorage.getItem('sv7_admin_autosave');
      if (savedPref === 'false') {
        setAutoSaveEnabled(false);
      }
    }
  }, []);

  // Prevent accidental navigation if unsaved changes are pending
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (autoSaveStatus === 'unsaved' || autoSaveStatus === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [autoSaveStatus]);

  // Keep Raw JSON Editor text synced with latest in-memory edits when user opens the tab
  useEffect(() => {
    if (activeTab === 'rawjson' && data) {
      setRawJsonText(JSON.stringify(data, null, 2));
      setJsonError('');
    }
  }, [activeTab]);

  const getAuthHeaders = (extra: Record<string, string> = {}) => {
    const headers: Record<string, string> = { ...extra };
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('sv7_admin_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  };

  const getRpId = () => {
    if (typeof window === 'undefined') return 'localhost';
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') return 'localhost';
    if (hostname.endsWith('sv7.dev')) return 'sv7.dev';
    return hostname;
  };

  const checkBiometricsStatus = async () => {
    try {
      const res = await fetch('/api/auth/biometrics');
      if (res.ok) {
        const json = await res.json();
        const storedId = typeof window !== 'undefined' ? localStorage.getItem('sv7_biometric_id') : null;
        setHasRegisteredBiometrics(!!json.isConfigured || !!storedId);
      }
    } catch {
      // ignore
    }
  };

  const handleRegisterBiometrics = async () => {
    if (typeof window === 'undefined' || !window.PublicKeyCredential) {
      alert('Touch ID / Biometric authentication is not supported on this device/browser.');
      return;
    }
    setLoading(true);
    setBiometricsStatus('Scanning Touch ID / fingerprint sensor...');
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userId = new Uint8Array([115, 118, 55, 95, 97, 100, 109, 105, 110]); // 'sv7_admin'

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: 'sv7.dev Admin Console',
            id: getRpId(),
          },
          user: {
            id: userId,
            name: 'admin@sv7.dev',
            displayName: 'sv7.dev Administrator',
          },
          pubKeyCredParams: [
            { alg: -7, type: 'public-key' },
            { alg: -257, type: 'public-key' },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred',
          },
          timeout: 60000,
        },
      })) as PublicKeyCredential;

      if (!credential || !credential.id) {
        throw new Error('No credential generated');
      }

      const res = await fetch('/api/auth/biometrics/register', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'include',
        body: JSON.stringify({ credentialId: credential.id }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        localStorage.setItem('sv7_biometric_id', credential.id);
        setHasRegisteredBiometrics(true);
        setBiometricsStatus('Fingerprint registered successfully! You can now log in with Touch ID.');
        setTimeout(() => setBiometricsStatus(''), 5000);
      } else {
        setBiometricsStatus(json.error || 'Failed to save biometric passkey.');
      }
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        setBiometricsStatus('Touch ID registration cancelled.');
      } else {
        setBiometricsStatus(err.message || 'Touch ID setup encountered an error.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setLoading(true);
    setLoginError('');
    try {
      if (typeof window === 'undefined' || !window.PublicKeyCredential) {
        setLoginError('Biometric passkeys are not supported on this browser.');
        return;
      }

      const statusRes = await fetch('/api/auth/biometrics');
      const { credentialIds } = await statusRes.json();
      const storedId = localStorage.getItem('sv7_biometric_id');
      const allowIds =
        credentialIds && credentialIds.length > 0
          ? credentialIds
          : storedId
          ? [storedId]
          : [];

      if (allowIds.length === 0) {
        setLoginError(
          'No fingerprint registered yet. Please log in with your Master Passkey first, then click "Register Fingerprint" in Site Settings.'
        );
        return;
      }

      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      const assertion = (await navigator.credentials.get({
        publicKey: {
          challenge,
          rpId: getRpId(),
          userVerification: 'required',
          timeout: 60000,
        },
      })) as PublicKeyCredential;

      if (!assertion || !assertion.id) {
        throw new Error('Biometric verification cancelled');
      }

      const verifyRes = await fetch('/api/auth/biometrics/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ credentialId: assertion.id }),
      });

      const verifyJson = await verifyRes.json();
      if (verifyRes.ok && verifyJson.success) {
        if (verifyJson.token) {
          localStorage.setItem('sv7_admin_token', verifyJson.token);
        }
        setIsAuthenticated(true);
        setPasswordInput('');
        fetchContent();
        fetchMessages();
      } else {
        setLoginError(verifyJson.error || 'Biometric authentication failed.');
      }
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        setLoginError('Touch ID verification cancelled or timed out.');
      } else {
        setLoginError(err.message || 'Biometric verification failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearBiometrics = async () => {
    if (!confirm('Remove all registered biometric passkeys for this console?')) return;
    try {
      const res = await fetch('/api/auth/biometrics', {
        method: 'DELETE',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        localStorage.removeItem('sv7_biometric_id');
        setHasRegisteredBiometrics(false);
        setBiometricsStatus('Biometric passkeys removed.');
        setTimeout(() => setBiometricsStatus(''), 4000);
      }
    } catch {
      alert('Failed to remove biometric passkeys');
    }
  };

  const checkAuthAndLoad = async () => {
    try {
      const authRes = await fetch('/api/auth', {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      const authJson = await authRes.json();

      if (authJson.authenticated) {
        setIsAuthenticated(true);
        fetchContent();
        fetchMessages();
      } else {
        setIsAuthenticated(false);
      }
    } catch (e) {
      setIsAuthenticated(false);
    }
  };

  const fetchContent = async () => {
    try {
      const res = await fetch('/api/content', {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        setIsDatabaseConnected(!!json.isDatabaseConnected);
        setData(json);
        setRawJsonText(JSON.stringify(json, null, 2));
        lastSavedDataStringRef.current = JSON.stringify(json);
        isInitialLoadRef.current = false;
        setAutoSaveStatus('saved');
      } else if (res.status === 401) {
        setIsAuthenticated(false);
      }
    } catch (e) {
      console.error('Failed to load content', e);
    }
  };

  const fetchMessages = async () => {
    setLoadingMessages(true);
    try {
      const res = await fetch('/api/contact', {
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        setMessages(json.messages || []);
      }
    } catch (e) {
      console.error('Failed to load messages', e);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (selectedMessage?.id === id) {
          setSelectedMessage(null);
        }
      }
    } catch (e) {
      console.error('Failed to delete message', e);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      const res = await fetch('/api/contact', {
        method: 'PATCH',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'include',
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, read: true } : m))
        );
        if (selectedMessage?.id === id) {
          setSelectedMessage((prev) => (prev ? { ...prev, read: true } : null));
        }
      }
    } catch (e) {
      console.error('Failed to mark message as read', e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ passkey: passwordInput }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        if (json.token && typeof window !== 'undefined') {
          localStorage.setItem('sv7_admin_token', json.token);
        }
        setIsAuthenticated(true);
        setPasswordInput('');
        fetchContent();
        fetchMessages();
      } else {
        setLoginError(json.error || 'Invalid master passkey');
      }
    } catch (e) {
      setLoginError('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sv7_admin_token');
      }
      await fetch('/api/auth', { method: 'DELETE', credentials: 'include' });
      setIsAuthenticated(false);
      setData(null);
      isInitialLoadRef.current = true;
      lastSavedDataStringRef.current = '';
    } catch (e) {
      console.error('Failed to logout', e);
    }
  };

  const handleSave = async (overrideData?: WebsiteData, isAutoSave = false) => {
    const payload = overrideData || data;
    if (!payload) return;

    if (isSavingRef.current) {
      pendingSavePayloadRef.current = payload;
      return;
    }

    isSavingRef.current = true;
    if (isAutoSave) {
      setAutoSaveStatus('saving');
    } else {
      setLoading(true);
      setAutoSaveStatus('saving');
      setSaveStatus({ type: '', message: '' });
    }

    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setIsDatabaseConnected(!!json.isDatabaseConnected);
        if (json.data?.version) {
          setData((prev) => (prev ? { ...prev, version: json.data.version } : prev));
        }
        lastSavedDataStringRef.current = JSON.stringify(payload);
        setAutoSaveStatus('saved');
        setLastSavedTime(new Date());
        setSaveStatus({
          type: 'success',
          message: json.isDatabaseConnected
            ? `Saved v${json.data?.version || data?.version} to Cloud Database (Live Globally)!`
            : `Saved v${json.data?.version || data?.version} to Storage!`,
        });
        setRawJsonText(JSON.stringify(payload, null, 2));
        setTimeout(() => setSaveStatus({ type: '', message: '' }), 4000);
      } else {
        if (res.status === 401) {
          setIsAuthenticated(false);
          setLoginError('Session expired or unauthorized. Please re-enter your master passkey.');
        }
        setAutoSaveStatus('error');
        setSaveStatus({ type: 'error', message: json.error || 'Failed to save changes.' });
      }
    } catch (e) {
      setAutoSaveStatus('error');
      setSaveStatus({ type: 'error', message: 'Network error saving content.' });
    } finally {
      isSavingRef.current = false;
      setLoading(false);

      if (pendingSavePayloadRef.current) {
        const nextPayload = pendingSavePayloadRef.current;
        pendingSavePayloadRef.current = null;
        if (JSON.stringify(nextPayload) !== lastSavedDataStringRef.current) {
          handleSave(nextPayload, true);
        }
      }
    }
  };

  // Debounced Autosave on every modification
  useEffect(() => {
    if (!data || !isAuthenticated || !autoSaveEnabled) return;

    const currentString = JSON.stringify(data);

    // Initial load guard - do not autosave fresh initial state
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      lastSavedDataStringRef.current = currentString;
      setAutoSaveStatus('saved');
      return;
    }

    // Unchanged from last saved state
    if (currentString === lastSavedDataStringRef.current) {
      setAutoSaveStatus('saved');
      return;
    }

    // Mark as unsaved
    setAutoSaveStatus('unsaved');

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Debounce saving by 1200ms
    autoSaveTimerRef.current = setTimeout(() => {
      handleSave(data, true);
    }, 1200);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [data, isAuthenticated, autoSaveEnabled]);

  const handleApplyRawJson = () => {
    try {
      const parsed = JSON.parse(rawJsonText);
      setData(parsed);
      setJsonError('');
      handleSave(parsed);
      alert('Raw JSON applied and saved successfully!');
    } catch (err: any) {
      setJsonError(err.message || 'Invalid JSON syntax');
    }
  };

  const handleSyncPexels = async () => {
    if (!data) return;
    setSyncingPexels(true);
    setPexelsSyncStatus('Connecting to Pexels and fetching photography portfolio...');
    try {
      const res = await fetch('/api/photography/sync', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          pexelsApiKey: data.photographySettings?.pexelsApiKey,
          pexelsProfileUrl: data.photographySettings?.pexelsProfileUrl,
          pexelsUsername: data.photographySettings?.pexelsUsername,
          pexelsCollectionId: data.photographySettings?.pexelsCollectionId,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                photos: result.photos,
                photographySettings: {
                  ...prev.photographySettings,
                  ...result.photographySettings,
                },
              }
            : prev
        );
        setPexelsSyncStatus(result.message || `Successfully synced ${result.count} photos!`);
      } else {
        setPexelsSyncStatus(`Sync error: ${result.error || 'Failed to sync with Pexels'}`);
      }
    } catch (err: any) {
      setPexelsSyncStatus(`Network error: ${err?.message || 'Sync failed'}`);
    } finally {
      setSyncingPexels(false);
    }
  };

  const handleSyncBehold = async () => {
    if (!data) return;
    setSyncingBehold(true);
    setBeholdSyncStatus('Connecting to Behold.so and pulling @sv.snap Reels...');
    try {
      const res = await fetch('/api/photography/reels-sync', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          beholdFeedUrl:
            data.photographySettings?.beholdFeedUrl ||
            'https://feeds.behold.so/1lkLZszNd2q0wm55agTN',
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                videos: result.videos,
                photographySettings: {
                  ...prev.photographySettings,
                  ...(result.photographySettings || {}),
                },
              }
            : prev
        );
        setBeholdSyncStatus(result.message || `Successfully synced ${result.count} reels!`);
      } else {
        setBeholdSyncStatus(`Sync error: ${result.error || 'Failed to sync Reels'}`);
      }
    } catch (err: any) {
      setBeholdSyncStatus(`Network error: ${err?.message || 'Sync failed'}`);
    } finally {
      setSyncingBehold(false);
    }
  };

  const handleSyncAlamy = async () => {
    if (!data) return;
    setSyncingAlamy(true);
    setAlamySyncStatus('Connecting to Alamy and fetching editorial frames...');
    try {
      const res = await fetch('/api/photography/alamy-sync', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          alamyProfileUrl: data.photographySettings?.alamyProfileUrl,
          alamyCollectionUrl: data.photographySettings?.alamyCollectionUrl,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                photos: result.photos || prev.photos,
                photographySettings: {
                  ...prev.photographySettings,
                  title: prev.photographySettings?.title || 'Visual Archive & Cinematography',
                  subtitle: prev.photographySettings?.subtitle || '',
                },
              }
            : prev
        );
        setAlamySyncStatus(result.message || 'Alamy frames synchronized!');
        setTimeout(() => setAlamySyncStatus(''), 6000);
      } else {
        setAlamySyncStatus(result.error || 'Failed to sync with Alamy.');
      }
    } catch (e) {
      setAlamySyncStatus('Error connecting to Alamy.');
    } finally {
      setSyncingAlamy(false);
    }
  };

  const handleAddManualPhoto = () => {
    if (!data) return;
    const cleanUrl = newPhotoUrl.trim();
    if (!cleanUrl) return;

    const pexelsIdMatch = cleanUrl.match(/pexels\.com\/photo\/[^\/]*?(\d+)/i) || cleanUrl.match(/photos\/(\d+)/i);
    const id = pexelsIdMatch ? pexelsIdMatch[1] : String(Date.now());

    const isDirectImage = cleanUrl.startsWith('http') && (cleanUrl.includes('.jpeg') || cleanUrl.includes('.jpg') || cleanUrl.includes('.png') || cleanUrl.includes('images.pexels.com'));

    const displayUrl = isDirectImage
      ? cleanUrl
      : pexelsIdMatch
      ? `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`
      : cleanUrl;

    const newPhoto: PhotoItem = {
      id,
      title: `Pexels Capture #${id}`,
      description: '',
      category: 'Aerospace & Aviation',
      src: {
        original: displayUrl,
        large2x: displayUrl,
        large: displayUrl,
        medium: displayUrl,
        small: displayUrl,
      },
      width: 4000,
      height: 3000,
      url: pexelsIdMatch ? `https://www.pexels.com/photo/${id}/` : cleanUrl,
      photographer: data.profile?.name || 'Shreyaan Vashishtha',
      photographerUrl: data.photographySettings?.pexelsProfileUrl || 'https://www.pexels.com/@shreyaan-vashishtha',
      camera: 'Sony Alpha 7 IV',
      lens: 'FE 24-70mm f/2.8 GM',
      focalLength: '50mm',
      aperture: 'f/2.8',
      shutterSpeed: '1/500s',
      iso: '100',
      featured: false,
    };

    setData({
      ...data,
      photos: [newPhoto, ...(data.photos || [])],
    });
    setNewPhotoUrl('');
  };

  const handleMovePhoto = (index: number, direction: 'up' | 'down') => {
    if (!data || !data.photos) return;
    const newPhotos = [...data.photos];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newPhotos.length) return;
    const temp = newPhotos[index];
    newPhotos[index] = newPhotos[targetIndex];
    newPhotos[targetIndex] = temp;
    setData({
      ...data,
      photos: newPhotos,
    });
  };

  const handleUpdatePhoto = (index: number, patch: Partial<PhotoItem>) => {
    if (!data || !data.photos) return;
    const updated = [...data.photos];
    updated[index] = { ...updated[index], ...patch };
    setData({
      ...data,
      photos: updated,
    });
  };

  const handleDeletePhoto = (index: number) => {
    if (!data || !data.photos) return;
    const title = data.photos[index]?.title || 'this photo';
    if (!window.confirm(`Are you sure you want to remove "${title}" from your curated photography archive?`)) return;
    const updated = data.photos.filter((_, i) => i !== index);
    setData({
      ...data,
      photos: updated,
    });
  };

  const handleAddVideo = () => {
    if (!data) return;
    const cleanUrl = newVideoUrl.trim();
    const isInstagram = cleanUrl.includes('instagram.com');
    const newVid: VideoItem = {
      id: `vid-${Date.now()}`,
      title: 'New Motion Reel (@sv.snap)',
      description: 'Aviation and mechanical cinematography study for @sv.snap.',
      category: 'Aerospace & Aviation',
      videoUrl: cleanUrl || 'https://images.pexels.com/videos/3045163/free-video-3045163.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=1200&auto=format&fit=crop&q=80',
      instagramUrl: isInstagram ? cleanUrl : `https://www.instagram.com/${data.photographySettings?.instagramHandle || 'sv.snap'}/`,
      duration: '0:30',
      aspectRatio: '9:16',
      resolution: '4K 60fps',
      camera: 'Sony Alpha 7 IV',
      lens: 'FE 24-70mm f/2.8 GM',
      fps: '60fps',
      location: 'Hong Kong SAR (HKG)',
      date: new Date().getFullYear().toString(),
      featured: false,
      hidden: false,
    };
    setData({
      ...data,
      videos: [newVid, ...(data.videos || [])],
    });
    setNewVideoUrl('');
  };

  const handleUpdateVideo = (index: number, patch: Partial<VideoItem>) => {
    if (!data || !data.videos) return;
    const updated = [...data.videos];
    updated[index] = { ...updated[index], ...patch };
    setData({
      ...data,
      videos: updated,
    });
  };

  const handleMoveVideo = (index: number, direction: 'up' | 'down') => {
    if (!data || !data.videos) return;
    const newVideos = [...data.videos];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newVideos.length) return;
    const temp = newVideos[index];
    newVideos[index] = newVideos[targetIndex];
    newVideos[targetIndex] = temp;
    setData({
      ...data,
      videos: newVideos,
    });
  };

  const handleDeleteVideo = (index: number) => {
    if (!data || !data.videos) return;
    const title = data.videos[index]?.title || 'this video';
    if (!window.confirm(`Are you sure you want to remove "${title}" from your curated motion archive?`)) return;
    const updated = data.videos.filter((_, i) => i !== index);
    setData({
      ...data,
      videos: updated,
    });
  };

  const handleAddModel = () => {
    if (!data) return;
    const newMod: CADModelItem = {
      id: `cad-${Date.now()}`,
      title: 'New CAD Mechanical Assembly',
      description: 'Precision mechanical assembly engineered for aerospace / robotics applications.',
      category: 'Aerospace & Rocketry',
      modelUrl: 'procedural:avionics-bay',
      format: 'stl',
      cadSoftware: 'Autodesk Fusion 360',
      material: '6061-T6 Aluminum',
      manufacturing: 'CNC Milling',
      tolerances: '±0.05 mm',
      mass: '250 g',
      dimensions: '100 × 50 × 40 mm',
      downloadUrl: '',
      printablesUrl: '',
      upAxis: 'z',
      featured: false,
      hidden: false,
    };
    setData({
      ...data,
      models: [newMod, ...(data.models || [])],
    });
  };

  const handleUploadCadFile = async (index: number, file: File) => {
    setUploadingCadIndex(index);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const token = typeof window !== 'undefined' ? localStorage.getItem('sv7_admin_token') : '';
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/cad/upload', {
        method: 'POST',
        headers,
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.success) {
        const isStl = json.format === 'stl';
        handleUpdateModel(index, {
          modelUrl: json.url,
          format: isStl ? 'stl' : 'glb',
          cadSoftware:
            isStl && (!data?.models?.[index]?.cadSoftware || data?.models?.[index]?.cadSoftware === 'SolidWorks 2024')
              ? 'Autodesk Fusion 360'
              : data?.models?.[index]?.cadSoftware,
          upAxis: isStl ? 'z' : 'y',
        });
      } else {
        alert(`Upload error: ${json.error || 'Failed to upload CAD file'}`);
      }
    } catch (err: any) {
      alert(`Upload error: ${err?.message || 'Failed to upload CAD file'}`);
    } finally {
      setUploadingCadIndex(null);
    }
  };

  const handleDropCadFiles = async (files: FileList | File[], targetIndex?: number) => {
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1].toLowerCase() : '';

      if (!['stl', 'glb', 'gltf', 'step', 'stp'].includes(ext)) {
        alert(`"${file.name}" is not a recognized CAD format. Please upload .stl, .glb, or .gltf files.`);
        continue;
      }

      setCadUploadProgress({
        uploading: true,
        fileName: file.name,
        progressPercent: 30,
      });

      try {
        const formData = new FormData();
        formData.append('file', file);
        const token = typeof window !== 'undefined' ? localStorage.getItem('sv7_admin_token') : '';
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        setCadUploadProgress((prev) => ({ ...prev, progressPercent: 65 }));

        const res = await fetch('/api/cad/upload', {
          method: 'POST',
          headers,
          body: formData,
        });
        const json = await res.json();

        if (res.ok && json.success) {
          setCadUploadProgress((prev) => ({ ...prev, progressPercent: 100 }));
          const isStl = json.format === 'stl';
          const formattedTitle = file.name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

          if (targetIndex !== undefined && data?.models && data.models[targetIndex]) {
            // Update an existing model
            handleUpdateModel(targetIndex, {
              modelUrl: json.url,
              format: isStl ? 'stl' : 'glb',
              cadSoftware: isStl ? 'Autodesk Fusion 360' : 'SolidWorks 2024',
              upAxis: isStl ? 'z' : 'y',
            });
          } else {
            // Insert a new 3D CAD model item
            const newModel: CADModelItem = {
              id: `cad-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title: formattedTitle || 'New CAD Assembly',
              description: `Precision 3D mechanical assembly uploaded directly (${(file.size / 1024).toFixed(0)} KB ${json.format.toUpperCase()}).`,
              category: 'Mechanical & CAD',
              modelUrl: json.url,
              format: isStl ? 'stl' : 'glb',
              cadSoftware: isStl ? 'Autodesk Fusion 360' : 'SolidWorks 2024',
              material: '6061-T6 Aluminum / PETG',
              manufacturing: 'CNC Milling / Precision FDM',
              tolerances: '±0.05 mm',
              mass: '—',
              dimensions: '—',
              downloadUrl: json.url,
              printablesUrl: '',
              upAxis: isStl ? 'z' : 'y',
              featured: (data?.models || []).length === 0,
              hidden: false,
              order: (data?.models || []).length + 1,
            };

            setData((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                models: [newModel, ...(prev.models || [])],
              };
            });
          }
        } else {
          alert(`Upload error for "${file.name}": ${json.error || 'Failed to upload CAD model'}`);
        }
      } catch (err: any) {
        alert(`Upload error for "${file.name}": ${err?.message || 'Network error'}`);
      } finally {
        setTimeout(() => {
          setCadUploadProgress({ uploading: false, fileName: '', progressPercent: 0 });
        }, 1200);
      }
    }
  };

  const handleUpdateModel = (index: number, patch: Partial<CADModelItem>) => {
    if (!data || !data.models) return;
    const updated = [...data.models];
    updated[index] = { ...updated[index], ...patch };
    setData({
      ...data,
      models: updated,
    });
  };

  const handleMoveModel = (index: number, direction: 'up' | 'down') => {
    if (!data || !data.models) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= data.models.length) return;
    const updated = [...data.models];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setData({
      ...data,
      models: updated,
    });
  };

  const handleDeleteModel = (index: number) => {
    if (!data || !data.models) return;
    const title = data.models[index]?.title || 'this 3D model';
    if (!window.confirm(`Are you sure you want to remove "${title}"?`)) return;
    const updated = data.models.filter((_, i) => i !== index);
    setData({
      ...data,
      models: updated,
    });
  };

  // Section Order reordering
  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    if (!data) return;
    const currentOrder = (data.settings?.sectionOrder && data.settings.sectionOrder.length > 0)
      ? data.settings.sectionOrder
      : ['projects', 'skills', 'experience', 'education', 'terminalCard', 'contact'];
    const newOrder = [...currentOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;
    setData({
      ...data,
      settings: { ...data.settings, sectionOrder: newOrder },
    });
  };

  // Project reordering
  const handleMoveProject = (index: number, direction: 'up' | 'down') => {
    if (!data) return;
    const newProjects = [...data.projects];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newProjects.length) return;
    const temp = newProjects[index];
    newProjects[index] = newProjects[targetIndex];
    newProjects[targetIndex] = temp;
    setData({ ...data, projects: newProjects });
  };

  // Experience reordering
  const handleMoveExperience = (index: number, direction: 'up' | 'down') => {
    if (!data || !data.experience) return;
    const newExperience = [...data.experience];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newExperience.length) return;
    const temp = newExperience[index];
    newExperience[index] = newExperience[targetIndex];
    newExperience[targetIndex] = temp;
    setData({ ...data, experience: newExperience });
  };

  // Education reordering
  const handleMoveEducation = (index: number, direction: 'up' | 'down') => {
    if (!data || !data.education) return;
    const newEducation = [...data.education];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newEducation.length) return;
    const temp = newEducation[index];
    newEducation[index] = newEducation[targetIndex];
    newEducation[targetIndex] = temp;
    setData({ ...data, education: newEducation });
  };

  // Certification reordering
  const handleMoveCertification = (index: number, direction: 'up' | 'down') => {
    if (!data || !data.certifications) return;
    const newCerts = [...data.certifications];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newCerts.length) return;
    const temp = newCerts[index];
    newCerts[index] = newCerts[targetIndex];
    newCerts[targetIndex] = temp;
    setData({ ...data, certifications: newCerts });
  };

  const handleExportBackup = () => {
    if (!data) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `sv7-content-backup-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object' && parsed.profile && parsed.projects) {
          const normalized: WebsiteData = {
            ...parsed,
            profile: {
              name: 'Shreyaan Vashishtha',
              title: 'Mechanical & Aerospace Engineering @ HKUST',
              email: 'contact@sv7.dev',
              bio: '',
              status: { text: 'Available for technical projects', available: true },
              metrics: [],
              ...(parsed.profile || {}),
            },
            projects: Array.isArray(parsed.projects) ? parsed.projects : [],
            skills: Array.isArray(parsed.skills) ? parsed.skills : [],
            experience: Array.isArray(parsed.experience) ? parsed.experience : [],
            education: Array.isArray(parsed.education) ? parsed.education : [],
            certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
            photos: Array.isArray(parsed.photos) ? parsed.photos : [],
            videos: Array.isArray(parsed.videos) ? parsed.videos : [],
            models: Array.isArray(parsed.models) ? parsed.models : [],
            socials: Array.isArray(parsed.socials) ? parsed.socials : [],
            settings: {
              ...(data?.settings || {}),
              ...(parsed.settings || {}),
              showProjectImages: parsed.settings?.showProjectImages !== false,
              sectionVisibility: {
                heroMetrics: true,
                projects: true,
                skills: true,
                experience: true,
                education: true,
                certifications: true,
                terminalCard: false,
                contact: true,
                ...(parsed.settings?.sectionVisibility || {}),
              },
            },
          };
          setData(normalized);
          setRawJsonText(JSON.stringify(normalized, null, 2));
          alert('Backup loaded into editor! Click "Save All Changes" to make it live.');
        } else {
          alert('Invalid JSON structure: missing profile or projects fields.');
        }
      } catch (err) {
        alert('Failed to parse uploaded JSON file.');
      }
    };
    reader.readAsText(file);
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center font-mono text-xs text-zinc-500">
        Authenticating session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6 bg-mesh">
        <div className="w-full max-w-md p-8 rounded-3xl bg-zinc-900/70 border border-white/10 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center mb-4 shadow-sm">
              <KeyRound className="w-5 h-5 text-zinc-900" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">sv7.dev Master Admin</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Authenticate via Biometric Passkey or Master Key.
            </p>
          </div>

          {/* FINGERPRINT / TOUCH ID FAST UNLOCK */}
          <div className="mb-5">
            <button
              type="button"
              onClick={handleBiometricLogin}
              disabled={loading}
              className="w-full relative group overflow-hidden bg-gradient-to-r from-zinc-800 to-zinc-900 hover:from-zinc-700/80 hover:to-zinc-800 text-white font-medium text-xs py-3.5 px-4 rounded-2xl border border-white/10 hover:border-emerald-500/50 transition-all shadow-lg flex items-center justify-between disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    Sign in with Fingerprint
                    <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold">
                      Touch ID
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    Instant biometric hardware unlock
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-mono text-zinc-400 group-hover:text-emerald-400 transition-colors">
                Tap →
              </span>
            </button>
          </div>

          <div className="relative flex items-center justify-center mb-5">
            <div className="border-t border-white/10 w-full"></div>
            <span className="bg-zinc-900/90 px-3 text-[10px] font-mono text-zinc-500 uppercase tracking-wider relative">
              Or Master Passkey
            </span>
            <div className="border-t border-white/10 w-full"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-mono text-zinc-400 uppercase">
                  Master Passkey
                </label>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium">
                  &apos;admin&apos; Disabled
                </span>
              </div>
              <input
                type="password"
                placeholder="Enter master passkey..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50 text-sm font-mono transition-colors"
                required
                autoFocus
              />
            </div>

            {loginError && (
              <div className="flex items-start gap-2.5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 rounded-xl font-mono leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-semibold text-xs py-3 rounded-xl hover:bg-zinc-200 transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{loading ? 'Verifying Passkey...' : 'Authenticate with Passkey'}</span>
            </button>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-zinc-500">
              <Link href="/" className="hover:text-zinc-300 flex items-center gap-1 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Homepage</span>
              </Link>
              <span className="font-mono text-[11px] text-zinc-400 flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-emerald-400" />
                <span>Passkey Protected</span>
              </span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center font-mono text-xs text-zinc-500">
        Loading configuration...
      </div>
    );
  }

  // Safe accessor helper objects
  const settings = data.settings;
  const header = settings.header || {
    logoBadge: 'sv7',
    brandTitle: 'sv7.dev',
    badgeSubtitle: '',
    logoStyle: 'tc1-balanced',
    navLinks: [],
    ctaText: 'Get in Touch',
    ctaHref: '#contact',
    resumeButtonText: 'Resume / CV',
    showResumeButton: true,
  };
  const hero = settings.hero || {
    showStatusBadge: false,
    statusBadgePrefix: 'Status',
    exploreButtonText: 'Explore Work',
    exploreButtonHref: '#projects',
    copyEmailText: 'Copy email',
    showAvatar: false,
    avatarUrl: '',
  };
  const headings = settings.headings || {
    projectsEyebrow: 'Selected Works',
    projectsTitle: 'Featured Projects & Systems',
    projectsSubtitle: '',
    skillsEyebrow: 'Core Capabilities',
    skillsTitle: 'Engineering Stack & Disciplines',
    skillsSubtitle: '',
    experienceEyebrow: 'Track Record',
    experienceTitle: 'Experience & Milestones',
    experienceSubtitle: '',
    educationEyebrow: 'Academic Background',
    educationTitle: 'Education & Honors',
    educationSubtitle: '',
    certificationsEyebrow: 'Standardized Credentials',
    certificationsTitle: 'Standardized Exams & Certifications',
    contactEyebrow: 'Initiate Contact',
    contactTitle: "Let's Build Something Meaningful",
    contactSubtitle: '',
  };
  const terminal = settings.terminal || {
    windowTitle: 'bash — sv7.dev',
    commandPrompt: 'curl -s https://sv7.dev/api/content | jq .profile',
    customOutput: '',
    copyButtonText: 'Copy',
    copiedText: 'Copied',
    expandText: 'View JSON response',
    collapseText: 'Hide JSON response',
  };
  const contact = settings.contact || {
    formTitle: 'Send a Message',
    subjectLabel: 'Subject / Topic',
    subjectPlaceholder: '',
    messageLabel: 'Brief Overview',
    messagePlaceholder: '',
    submitButtonText: 'Compose in Email Client',
    directTitle: 'Direct Inquiries',
    responseDisclaimer: '',
    copyAddressText: 'Copy Address',
  };
  const footer = settings.footer || {
    copyrightName: 'Shreyaan Vashishtha',
    footerNote: '',
    customLinks: [],
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  interface NavCategory {
    title: string;
    items: {
      id: typeof activeTab;
      label: string;
      icon: any;
      badge?: string;
      badgeColor?: 'emerald' | 'zinc' | 'cyan';
      description?: string;
    }[];
  }

  const navCategories: NavCategory[] = [
    {
      title: 'Mission Control',
      items: [
        {
          id: 'overview',
          label: 'Dashboard Overview',
          icon: LayoutDashboard,
          description: 'Telemetry, rapid toggles & health metrics',
        },
      ],
    },
    {
      title: 'Content & Works',
      items: [
        {
          id: 'projects',
          label: `Engineering Projects (${data.projects.length})`,
          icon: Briefcase,
          badge: `${data.projects.length}`,
          description: `${data.projects.length} featured engineering cases`,
        },
        {
          id: 'cad',
          label: `3D CAD Lab (${data.models?.length || 0})`,
          icon: Box,
          badge: data.models?.length ? `${data.models.length}` : undefined,
          description: 'Interactive Three.js assemblies',
        },
        {
          id: 'photography',
          label: `Photography & Reels (${(data.photos?.length || 0) + (data.videos?.length || 0)})`,
          icon: Camera,
          badge:
            (data.photos?.length || 0) + (data.videos?.length || 0)
              ? `${(data.photos?.length || 0) + (data.videos?.length || 0)}`
              : undefined,
          description: 'Visual media & motion clips',
        },
        {
          id: 'skills',
          label: `Skills Matrix (${data.skills.length})`,
          icon: Layers,
          badge: `${data.skills.length}`,
        },
        {
          id: 'experience',
          label: `Experience & Roles (${data.experience.length})`,
          icon: Sparkles,
          badge: `${data.experience.length}`,
        },
        {
          id: 'education',
          label: `Education (${data.education?.length || 0})`,
          icon: GraduationCap,
          badge: data.education?.length ? `${data.education.length}` : undefined,
        },
        {
          id: 'certifications',
          label: `Certifications (${data.certifications?.length || 0})`,
          icon: Award,
          badge: data.certifications?.length ? `${data.certifications.length}` : undefined,
        },
      ],
    },
    {
      title: 'Structure & Flow',
      items: [
        {
          id: 'flow',
          label: 'Section Flow & Toggles',
          icon: Eye,
          description: 'Visibility & ordering of page blocks',
        },
        {
          id: 'headings',
          label: 'Section Headings',
          icon: Type,
        },
        {
          id: 'navigation',
          label: 'Header & Brand Nav',
          icon: Compass,
        },
        {
          id: 'footer',
          label: 'Footer & Links',
          icon: Sliders,
        },
      ],
    },
    {
      title: 'Communications',
      items: [
        {
          id: 'inbox',
          label: 'Inquiries Inbox',
          icon: Inbox,
          badge: unreadCount > 0 ? `${unreadCount} new` : messages.length > 0 ? `${messages.length}` : undefined,
          badgeColor: unreadCount > 0 ? 'emerald' : 'zinc',
        },
        {
          id: 'contact',
          label: 'Contact Settings',
          icon: MessageSquare,
        },
        {
          id: 'socials',
          label: 'Social Channels',
          icon: Share2,
        },
        {
          id: 'terminal',
          label: 'Terminal Widget',
          icon: Terminal,
        },
      ],
    },
    {
      title: 'System & Security',
      items: [
        {
          id: 'profile',
          label: 'Profile & Bio',
          icon: FileText,
        },
        {
          id: 'settings',
          label: 'Site Settings & SEO',
          icon: Settings,
        },
        {
          id: 'rawjson',
          label: 'Raw JSON Editor',
          icon: Code,
        },
        {
          id: 'backup',
          label: 'Backup & Restore',
          icon: Download,
        },
      ],
    },
  ];

  const query = sidebarFilter.trim().toLowerCase();
  const filteredCategories = navCategories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          !query ||
          item.label.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query))
      ),
    }))
    .filter((cat) => cat.items.length > 0);

  const allNavItems = navCategories.flatMap((c) => c.items);
  const currentActiveItem = allNavItems.find((i) => i.id === activeTab) || allNavItems[0];
  const CurrentActiveIcon = currentActiveItem.icon;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-white selection:text-black">
      {/* Top Header Bar */}
      <header className="glass-nav sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white text-black font-mono font-bold text-xs flex items-center justify-center shadow-sm">
            sv7
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-white">SV7 Admin</h1>
              <span className="text-[10px] font-mono text-zinc-300 bg-zinc-800/80 px-2.5 py-0.5 rounded-full border border-white/10 font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                v{String(data.version || '2.1.0').replace(/^v/i, '')}
              </span>
              {isDatabaseConnected ? (
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Cloud DB Active
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-white/5 px-2 py-0.5 rounded-full">
                  <Database className="w-2.5 h-2.5 text-zinc-500" />
                  File Storage
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Autosave Status Indicator */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next = !autoSaveEnabled;
              setAutoSaveEnabled(next);
              if (typeof window !== 'undefined') {
                localStorage.setItem('sv7_admin_autosave', String(next));
              }
            }}
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-mono transition-all border ${
              autoSaveEnabled
                ? autoSaveStatus === 'saving'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-sm'
                  : autoSaveStatus === 'unsaved'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  : autoSaveStatus === 'error'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-zinc-900 text-zinc-500 border-white/5 opacity-80 hover:opacity-100'
            }`}
            title={
              autoSaveEnabled
                ? 'Autosave is ON: edits save automatically. Click to pause.'
                : 'Autosave is OFF: click to re-enable automatic saving.'
            }
          >
            {autoSaveEnabled ? (
              <>
                {autoSaveStatus === 'saving' && (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-amber-400 shrink-0" />
                    <span className="hidden sm:inline">Autosaving...</span>
                    <span className="sm:hidden text-[10px]">Saving</span>
                  </>
                )}
                {autoSaveStatus === 'unsaved' && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                    <span className="hidden sm:inline">Unsaved edits</span>
                    <span className="sm:hidden text-[10px]">Unsaved</span>
                  </>
                )}
                {autoSaveStatus === 'saved' && (
                  <>
                    <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="hidden sm:inline">{getRelativeSavedTime(lastSavedTime)}</span>
                    <span className="sm:hidden text-[10px]">Saved</span>
                  </>
                )}
                {autoSaveStatus === 'error' && (
                  <>
                    <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                    <span className="hidden sm:inline">Save error</span>
                    <span className="sm:hidden text-[10px]">Error</span>
                  </>
                )}
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0" />
                <span className="hidden sm:inline">Autosave Paused</span>
                <span className="sm:hidden text-[10px]">Paused</span>
              </>
            )}
          </button>

          {saveStatus.message && (
            <div
              className={`hidden md:flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-full font-mono transition-all animate-fadeIn ${
                saveStatus.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}
            >
              {saveStatus.type === 'success' ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" />
              )}
              <span>{saveStatus.message}</span>
            </div>
          )}
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 transition-all bg-zinc-900/60"
          >
            <span>Preview Live</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => {
              if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
              }
              handleSave(data || undefined, false);
            }}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold bg-white text-black px-3.5 py-1.5 rounded-xl hover:bg-zinc-200 transition-all shadow-sm disabled:opacity-50"
            title="Force immediate save (⌘S)"
          >
            {autoSaveStatus === 'saving' || loading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {loading || autoSaveStatus === 'saving'
                ? 'Saving...'
                : autoSaveStatus === 'unsaved'
                ? 'Save Now'
                : 'Save Changes'}
            </span>
            <kbd className="hidden lg:inline-block text-[10px] font-mono px-1.5 py-0.5 bg-black/10 rounded font-normal text-zinc-700">
              ⌘S
            </kbd>
          </button>

          <button
            onClick={handleLogout}
            className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-xl hover:bg-white/5 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Sticky Navigation Switcher */}
      <div className="md:hidden sticky top-[57px] z-30 px-4 py-2.5 bg-zinc-950/90 backdrop-blur-md border-b border-white/5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="flex items-center gap-2 text-xs font-medium text-white px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 w-full justify-between"
        >
          <div className="flex items-center gap-2 truncate">
            <CurrentActiveIcon className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="truncate">{currentActiveItem.label}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] shrink-0 font-mono">
            <span>Change</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileNavOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>
      </div>

      {/* Mobile Drawer Dropdown Popover */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-x-0 top-[105px] bottom-0 z-30 bg-black/80 backdrop-blur-md p-4 overflow-y-auto space-y-4">
          <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={sidebarFilter}
                onChange={(e) => setSidebarFilter(e.target.value)}
                placeholder="Filter sections..."
                className="w-full bg-zinc-900/80 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {filteredCategories.map((category) => (
                <div key={category.title} className="space-y-1">
                  <div className="text-[10px] uppercase tracking-wider font-mono font-semibold text-zinc-500 px-2 py-1">
                    {category.title}
                  </div>
                  {category.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left ${
                          active
                            ? 'bg-white text-black font-semibold'
                            : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="w-full py-2 rounded-xl bg-zinc-900 text-xs text-zinc-400 hover:text-white border border-white/5"
            >
              Close Menu
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col md:flex-row gap-6 lg:gap-8">
        {/* Navigation Sidebar Tabs (Desktop) */}
        <aside className="hidden md:block w-64 shrink-0 space-y-4">
          {/* Quick Filter Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={sidebarFilter}
              onChange={(e) => setSidebarFilter(e.target.value)}
              placeholder="Filter sections... (⌘K)"
              className="w-full bg-zinc-900/60 border border-white/10 rounded-xl pl-8 pr-7 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 transition-all font-mono"
            />
            {sidebarFilter ? (
              <button
                type="button"
                onClick={() => setSidebarFilter('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-600 border border-white/5 px-1 rounded">
                ⌘K
              </span>
            )}
          </div>

          {/* Categorized Navigation Groupings */}
          <div className="space-y-4">
            {filteredCategories.length === 0 ? (
              <div className="p-4 rounded-2xl bg-zinc-900/30 border border-white/5 text-center space-y-2">
                <p className="text-xs text-zinc-500">No matching sections.</p>
                <button
                  type="button"
                  onClick={() => setSidebarFilter('')}
                  className="text-xs text-cyan-400 hover:underline font-mono"
                >
                  Clear filter
                </button>
              </div>
            ) : (
              filteredCategories.map((category) => (
                <div key={category.title} className="space-y-1">
                  <div className="text-[10px] uppercase tracking-wider font-mono font-semibold text-zinc-500 px-2.5 py-1">
                    {category.title}
                  </div>
                  <div className="space-y-0.5">
                    {category.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left group ${
                            active
                              ? 'bg-white text-black shadow-sm font-semibold'
                              : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <Icon
                              className={`w-4 h-4 shrink-0 transition-colors ${
                                active
                                  ? 'text-black'
                                  : 'text-zinc-500 group-hover:text-zinc-300'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </div>
                          {item.badge && (
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold shrink-0 ${
                                active
                                  ? 'bg-black text-white'
                                  : item.badgeColor === 'emerald'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Content Editor Panel */}
        <main className="flex-1 min-w-0">
          {/* TAB: MISSION CONTROL OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fadeIn">
              {/* Executive Welcome & Health Banner */}
              <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-zinc-900/90 via-zinc-900/50 to-zinc-950 border border-white/10 shadow-2xl backdrop-blur-xl">
                <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-zinc-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>SV7 System Online</span>
                      <span className="text-zinc-600">&bull;</span>
                      <span className="text-zinc-300 font-mono font-medium">Content Version #v{String(data.version || '2.1.0').replace(/^v/i, '')}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      Mission Control & Overview
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Welcome back, Shreyaan. All portfolio systems, 3D CAD models, visual media, and dynamic routes are synchronized and serving live from this unified CMS.
                    </p>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
                    <Link
                      href="/"
                      target="_blank"
                      className="flex items-center gap-2 text-xs font-medium px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20 transition-all shadow-sm"
                    >
                      <Globe className="w-4 h-4 text-cyan-400" />
                      <span>Open sv7.dev</span>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                    </Link>
                    <button
                      onClick={() => handleSave(data, false)}
                      disabled={loading}
                      className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      <span>Sync All Changes</span>
                    </button>
                  </div>
                </div>

                {/* Background ambient decorative grid glow */}
                <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
                <div className="absolute right-40 -top-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
              </div>

              {/* 4 Interactive KPI Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Projects KPI */}
                <button
                  type="button"
                  onClick={() => setActiveTab('projects')}
                  className="group text-left p-5 rounded-2xl bg-zinc-900/40 hover:bg-zinc-900/80 border border-white/10 hover:border-white/20 transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 flex items-center gap-1 transition-colors">
                      Manage <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    {data.projects.length}
                  </div>
                  <div className="text-xs font-medium text-zinc-300 mt-0.5">Projects</div>
                  <div className="text-[11px] text-zinc-500 mt-2 font-mono flex items-center gap-2">
                    <span>{data.projects.filter((p) => p.featured).length} Featured</span>
                    <span>&bull;</span>
                    <span className={data.settings?.showProjectImages !== false ? 'text-emerald-400' : 'text-zinc-400'}>
                      Images {data.settings?.showProjectImages !== false ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </button>

                {/* 3D CAD Lab KPI */}
                <button
                  type="button"
                  onClick={() => setActiveTab('cad')}
                  className="group text-left p-5 rounded-2xl bg-zinc-900/40 hover:bg-zinc-900/80 border border-white/10 hover:border-white/20 transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform">
                      <Box className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 flex items-center gap-1 transition-colors">
                      Manage <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    {data.models?.length || 0}
                  </div>
                  <div className="text-xs font-medium text-zinc-300 mt-0.5">3D CAD Assemblies</div>
                  <div className="text-[11px] text-zinc-500 mt-2 font-mono flex items-center gap-2">
                    <span>{(data.models || []).filter((m) => m.featured).length} Featured</span>
                    <span>&bull;</span>
                    <span className="text-violet-400">WebGL Interactive</span>
                  </div>
                </button>

                {/* Photography & Cinema KPI */}
                <button
                  type="button"
                  onClick={() => setActiveTab('photography')}
                  className="group text-left p-5 rounded-2xl bg-zinc-900/40 hover:bg-zinc-900/80 border border-white/10 hover:border-white/20 transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                      <Camera className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 flex items-center gap-1 transition-colors">
                      Manage <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    {(data.photos?.length || 0) + (data.videos?.length || 0)}
                  </div>
                  <div className="text-xs font-medium text-zinc-300 mt-0.5">Visual Media Assets</div>
                  <div className="text-[11px] text-zinc-500 mt-2 font-mono flex items-center gap-2">
                    <span>{data.photos?.length || 0} Photos</span>
                    <span>&bull;</span>
                    <span>{data.videos?.length || 0} Motion Reels</span>
                  </div>
                </button>

                {/* Inquiries & Messages KPI */}
                <button
                  type="button"
                  onClick={() => setActiveTab('inbox')}
                  className={`group text-left p-5 rounded-2xl bg-zinc-900/40 hover:bg-zinc-900/80 border transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5 ${
                    unreadCount > 0
                      ? 'border-emerald-500/40 ring-1 ring-emerald-500/20'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${
                      unreadCount > 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                    }`}>
                      <Inbox className="w-4 h-4" />
                    </div>
                    {unreadCount > 0 ? (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                        {unreadCount} NEW
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 flex items-center gap-1 transition-colors">
                        Inbox <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    {messages.length}
                  </div>
                  <div className="text-xs font-medium text-zinc-300 mt-0.5">Contact Inquiries</div>
                  <div className="text-[11px] text-zinc-500 mt-2 font-mono">
                    {unreadCount > 0 ? `${unreadCount} unread submission(s)` : 'All inquiries up to date'}
                  </div>
                </button>
              </div>

              {/* Quick Controls & Switches Station */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-white/5">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      Executive Quick Switches
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Instant toggles that modify high-visibility homepage features in real-time.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('flow')}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono transition-colors"
                  >
                    Section Flow Editor &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Switch 1: Homepage Project Images */}
                  <div className="p-4 rounded-2xl bg-zinc-950/60 border border-white/5 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                          Homepage Project Images
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            data.settings?.showProjectImages !== false
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {data.settings?.showProjectImages !== false ? 'Visible' : 'Hidden'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-snug">
                        When toggled off, project cards render with pure minimalist engineering typography and clean metric badges.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const current = data.settings?.showProjectImages !== false;
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            showProjectImages: !current,
                          },
                        });
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 ${
                        data.settings?.showProjectImages !== false
                          ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20'
                          : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20'
                      }`}
                    >
                      {data.settings?.showProjectImages !== false ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide Project Images</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Show Project Images</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Switch 2: Interactive Terminal Widget */}
                  <div className="p-4 rounded-2xl bg-zinc-950/60 border border-white/5 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                          Interactive Terminal
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            data.settings?.sectionVisibility?.terminalCard !== false
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {data.settings?.sectionVisibility?.terminalCard !== false ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-snug">
                        Enables the Unix-like interactive terminal widget allowing visitors to run commands and explore your portfolio.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const current = data.settings?.sectionVisibility?.terminalCard !== false;
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            sectionVisibility: {
                              ...(data.settings?.sectionVisibility || {
                                heroMetrics: true,
                                projects: true,
                                skills: true,
                                experience: true,
                                education: true,
                                certifications: true,
                                terminalCard: true,
                                contact: true,
                              }),
                              terminalCard: !current,
                            },
                          },
                        });
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 ${
                        data.settings?.sectionVisibility?.terminalCard !== false
                          ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/5'
                          : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20'
                      }`}
                    >
                      {data.settings?.sectionVisibility?.terminalCard !== false ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Disable Terminal</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Enable Terminal</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Switch 3: Autosave Continuous Engine */}
                  <div className="p-4 rounded-2xl bg-zinc-950/60 border border-white/5 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-amber-400" />
                          Continuous Autosave
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            autoSaveEnabled
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {autoSaveEnabled ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-snug">
                        Continuous 1.5s background synchronization straight to Redis cloud database.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !autoSaveEnabled;
                        setAutoSaveEnabled(next);
                        if (typeof window !== 'undefined') {
                          localStorage.setItem('sv7_admin_autosave', String(next));
                        }
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 ${
                        autoSaveEnabled
                          ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/5'
                          : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20'
                      }`}
                    >
                      {autoSaveEnabled ? 'Pause Autosave' : 'Resume Autosave'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Inquiries Preview Section */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Recent Inquiries Inbox</h3>
                      <p className="text-xs text-zinc-400">
                        {messages.length === 0
                          ? 'No messages received yet.'
                          : `${messages.length} message(s) stored in database.`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inbox')}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono transition-colors"
                  >
                    Open Full Inbox ({messages.length}) &rarr;
                  </button>
                </div>

                {messages.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 text-xs">
                    No pending inquiries. Submissions from the contact form will appear here and trigger email alerts.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {messages.slice(0, 3).map((msg) => (
                      <div
                        key={msg.id}
                        onClick={() => {
                          setSelectedMessage(msg);
                          setActiveTab('inbox');
                        }}
                        className="p-3.5 rounded-2xl bg-zinc-950/60 border border-white/5 hover:border-white/20 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              !msg.read ? 'bg-emerald-400' : 'bg-zinc-700'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-white truncate">{msg.name}</span>
                              <span className="text-[11px] text-zinc-500 truncate">&lt;{msg.email}&gt;</span>
                            </div>
                            <p className="text-xs text-zinc-400 truncate mt-0.5 max-w-md">
                              {msg.message}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto text-xs text-zinc-500 font-mono">
                          <span>{msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'Recent'}</span>
                          <span className="text-zinc-400 group-hover:text-white transition-colors">View &rarr;</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section Directory & Quick Jump Matrix */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Full CMS Directory</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Jump directly to any administrative configuration panel.</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {allNavItems
                    .filter((item) => item.id !== 'overview')
                    .map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className="p-3.5 rounded-2xl bg-zinc-950/60 hover:bg-zinc-950 border border-white/5 hover:border-white/20 transition-all text-left flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <div className="w-7 h-7 rounded-lg bg-white/5 group-hover:bg-white/10 flex items-center justify-center text-zinc-300 group-hover:text-white transition-colors shrink-0">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-medium text-zinc-300 group-hover:text-white truncate">
                              {item.label}
                            </span>
                          </div>
                          {item.badge && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROFILE & BIO */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <h2 className="text-base font-bold text-white mb-2">Core Profile Information</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Full Name</label>
                    <input
                      type="text"
                      value={data.profile.name}
                      onChange={(e) =>
                        setData({
                          ...data,
                          profile: { ...data.profile, name: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Handle / Slug</label>
                    <input
                      type="text"
                      value={data.profile.handle}
                      onChange={(e) =>
                        setData({
                          ...data,
                          profile: { ...data.profile, handle: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Professional Headline</label>
                  <input
                    type="text"
                    value={data.profile.title}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, title: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Tagline / Mission</label>
                  <textarea
                    rows={2}
                    value={data.profile.tagline}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, tagline: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Primary Contact Email</label>
                    <input
                      type="email"
                      value={data.profile.email}
                      onChange={(e) =>
                        setData({
                          ...data,
                          profile: { ...data.profile, email: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Location</label>
                    <input
                      type="text"
                      value={data.profile.location}
                      onChange={(e) =>
                        setData({
                          ...data,
                          profile: { ...data.profile, location: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                    />
                  </div>
                </div>

                {/* Avatar Controls */}
                <div className="pt-2 border-t border-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400 uppercase">Profile Photo / Avatar</span>
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={hero.showAvatar}
                        onChange={(e) =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              hero: { ...hero, showAvatar: e.target.checked },
                            },
                          })
                        }
                        className="w-4 h-4 rounded accent-white"
                      />
                      <span>Show Avatar in Hero</span>
                    </label>
                  </div>

                  <input
                    type="url"
                    value={hero.avatarUrl || data.profile.avatar || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, avatar: e.target.value },
                        settings: {
                          ...data.settings,
                          hero: { ...hero, avatarUrl: e.target.value },
                        },
                      })
                    }
                    placeholder="https://images.unsplash.com/... or image URL"
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                  />
                </div>

                {/* Bio Paragraphs */}
                <div className="pt-4 border-t border-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono text-zinc-400 uppercase">
                      Detailed Bio Paragraphs
                    </label>
                    <button
                      onClick={() =>
                        setData({
                          ...data,
                          profile: {
                            ...data.profile,
                            bio: [...data.profile.bio, 'New bio paragraph...'],
                          },
                        })
                      }
                      className="flex items-center gap-1 text-xs text-zinc-300 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Paragraph</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {data.profile.bio.map((paragraph, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={paragraph}
                          onChange={(e) => {
                            const newBio = [...data.profile.bio];
                            newBio[pIdx] = e.target.value;
                            setData({
                              ...data,
                              profile: { ...data.profile, bio: newBio },
                            });
                          }}
                          className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white resize-none"
                        />
                        <button
                          onClick={() => {
                            const newBio = [...data.profile.bio];
                            newBio.splice(pIdx, 1);
                            setData({
                              ...data,
                              profile: { ...data.profile, bio: newBio },
                            });
                          }}
                          className="p-1.5 text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status Beacon & Hero Buttons */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <h2 className="text-base font-bold text-white">Live Availability Beacon & Hero Buttons</h2>
                    <p className="text-xs text-zinc-400">Configure status announcement pill and action buttons on your homepage.</p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 bg-zinc-950 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 transition-all">
                    <input
                      type="checkbox"
                      checked={Boolean(hero.showStatusBadge)}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            hero: { ...hero, showStatusBadge: e.target.checked },
                          },
                        })
                      }
                      className="w-4 h-4 rounded accent-emerald-500"
                    />
                    <span>Show Status Badge on Hero</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2 pt-6">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={data.profile.status.available}
                        onChange={(e) =>
                          setData({
                            ...data,
                            profile: {
                              ...data.profile,
                              status: { ...data.profile.status, available: e.target.checked },
                            },
                          })
                        }
                        className="w-4 h-4 rounded accent-emerald-500"
                      />
                      <span>Active Beacon (Pulsing)</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Badge Category Label
                    </label>
                    <input
                      type="text"
                      value={hero.statusBadgePrefix || 'Status'}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            hero: { ...hero, statusBadgePrefix: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      placeholder="Status / Notice / Focus"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Status Message
                    </label>
                    <input
                      type="text"
                      value={data.profile.status.text}
                      onChange={(e) =>
                        setData({
                          ...data,
                          profile: {
                            ...data.profile,
                            status: { ...data.profile.status, text: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/5">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Primary CTA Text
                    </label>
                    <input
                      type="text"
                      value={hero.exploreButtonText || 'Explore Work'}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            hero: { ...hero, exploreButtonText: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Primary CTA Target
                    </label>
                    <input
                      type="text"
                      value={hero.exploreButtonHref || '#projects'}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            hero: { ...hero, exploreButtonHref: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Copy Email Button Text
                    </label>
                    <input
                      type="text"
                      value={hero.copyEmailText || 'Copy email'}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            hero: { ...hero, copyEmailText: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Metrics Editor */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white">Metrics Counters Row</h2>
                    <p className="text-xs text-zinc-400">Add, edit, or remove statistical highlight cards.</p>
                  </div>
                  <button
                    onClick={() => {
                      const newMetric: Metric = { label: 'New Metric', value: '100%' };
                      setData({
                        ...data,
                        profile: { ...data.profile, metrics: [...data.profile.metrics, newMetric] },
                      });
                    }}
                    className="flex items-center gap-1 text-xs bg-white text-black font-semibold px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Metric</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.profile.metrics.map((metric, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-zinc-950 border border-white/5 space-y-2 relative group">
                      <button
                        onClick={() => {
                          const updated = [...data.profile.metrics];
                          updated.splice(i, 1);
                          setData({
                            ...data,
                            profile: { ...data.profile, metrics: updated },
                          });
                        }}
                        className="absolute top-2 right-2 p-1 text-zinc-600 hover:text-rose-400"
                        title="Delete Metric"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase">Value</label>
                        <input
                          type="text"
                          value={metric.value}
                          onChange={(e) => {
                            const newMetrics = [...data.profile.metrics];
                            newMetrics[i].value = e.target.value;
                            setData({
                              ...data,
                              profile: { ...data.profile, metrics: newMetrics },
                            });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-sm font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase">Label</label>
                        <input
                          type="text"
                          value={metric.label}
                          onChange={(e) => {
                            const newMetrics = [...data.profile.metrics];
                            newMetrics[i].label = e.target.value;
                            setData({
                              ...data,
                              profile: { ...data.profile, metrics: newMetrics },
                            });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-zinc-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: HEADER & NAVIGATION */}
          {activeTab === 'navigation' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Header & Navigation Customizer</h2>
                <p className="text-xs text-zinc-400">
                  Configure your logo badge, navigation links, header button text, and resume toggle.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Logo Monogram</label>
                  <input
                    type="text"
                    value={header.logoBadge}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          header: { ...header, logoBadge: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                    placeholder="sv7"
                  />
                  <span className="text-[11px] text-zinc-500 mt-1 block">
                    Rendered in the navbar badge and synced as your default browser tab favicon.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Brand Title</label>
                  <input
                    type="text"
                    value={header.brandTitle}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          header: { ...header, brandTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                    placeholder="sv7.dev"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Sub-Brand Beacon Text</label>
                  <input
                    type="text"
                    value={header.badgeSubtitle || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          header: { ...header, badgeSubtitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                    placeholder="Leave blank to hide"
                  />
                  <span className="text-[11px] text-zinc-500 mt-1 block">
                    Optional beacon subtitle beside your brand title. Leave blank to hide.
                  </span>
                </div>
              </div>

              {/* Brand Logo Style Selection */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <label className="block text-xs font-mono text-zinc-300 uppercase font-semibold">
                      Brand Mark &amp; Logo Style
                    </label>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Select which logo is rendered in the global navbar, favicon, and mobile icon.
                    </p>
                  </div>
                  <Link
                    href="/brand"
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-mono"
                  >
                    <span>Brand Guidelines &amp; Assets</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    {
                      id: 'tc1-balanced',
                      name: 'TC-1 Balanced (Official)',
                      desc: 'Clean geometric mark with balanced chevrons',
                    },
                    {
                      id: 'tc2-choke',
                      name: 'TC-2 Deep Choke',
                      desc: 'Compressed central throat gap',
                    },
                    {
                      id: 'tc3-heavy',
                      name: 'TC-3 Heavy Mass',
                      desc: 'Bolder apex weight and thickness',
                    },
                    {
                      id: 'classic',
                      name: 'Classic Text Badge',
                      desc: 'White square with [sv7] monogram',
                    },
                  ].map((styleOption) => {
                    const isSelected = (header.logoStyle || 'tc1-balanced') === styleOption.id;
                    return (
                      <button
                        key={styleOption.id}
                        type="button"
                        onClick={() =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              header: { ...header, logoStyle: styleOption.id as any },
                            },
                          })
                        }
                        className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                          isSelected
                            ? 'bg-zinc-800/90 border-white text-white shadow-md ring-1 ring-white/20'
                            : 'bg-zinc-950/60 border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                        }`}
                      >
                        <BrandLogo
                          style={styleOption.id as any}
                          badgeText={header.logoBadge}
                          className="w-10 h-10 rounded-xl shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-white truncate">
                              {styleOption.name}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          </div>
                          <span className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5 leading-snug">
                            {styleOption.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons in Header */}
              <div className="p-4 rounded-2xl bg-zinc-950 border border-white/5 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase font-mono">Header Action Buttons</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Right CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={header.ctaText}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            header: { ...header, ctaText: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Right CTA Target Href
                    </label>
                    <input
                      type="text"
                      value={header.ctaHref}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            header: { ...header, ctaHref: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={header.showResumeButton !== false}
                        onChange={(e) =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              header: { ...header, showResumeButton: e.target.checked },
                            },
                          })
                        }
                        className="w-4 h-4 rounded accent-white"
                      />
                      <span>Show Resume / CV Button</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Resume Button Label
                    </label>
                    <input
                      type="text"
                      value={header.resumeButtonText || 'Resume / CV'}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            header: { ...header, resumeButtonText: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Navigation Links list */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-400 uppercase">
                    Navigation Menu Items
                  </span>
                  <button
                    onClick={() => {
                      const updated = [
                        ...(header.navLinks || []),
                        { name: 'New Link', href: '#section', enabled: true },
                      ];
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          header: { ...header, navLinks: updated },
                        },
                      });
                    }}
                    className="flex items-center gap-1 text-xs text-zinc-300 hover:text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Nav Link</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {(header.navLinks || []).map((link, lIdx) => (
                    <div
                      key={lIdx}
                      className="flex items-center gap-3 p-3 rounded-xl bg-zinc-950 border border-white/5"
                    >
                      <input
                        type="checkbox"
                        checked={link.enabled !== false}
                        onChange={(e) => {
                          const updated = [...(header.navLinks || [])];
                          updated[lIdx].enabled = e.target.checked;
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              header: { ...header, navLinks: updated },
                            },
                          });
                        }}
                        className="w-4 h-4 rounded accent-white"
                        title="Enable/Disable link"
                      />
                      <input
                        type="text"
                        value={link.name}
                        onChange={(e) => {
                          const updated = [...(header.navLinks || [])];
                          updated[lIdx].name = e.target.value;
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              header: { ...header, navLinks: updated },
                            },
                          });
                        }}
                        className="w-36 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white"
                        placeholder="Link Name"
                      />
                      <input
                        type="text"
                        value={link.href}
                        onChange={(e) => {
                          const updated = [...(header.navLinks || [])];
                          updated[lIdx].href = e.target.value;
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              header: { ...header, navLinks: updated },
                            },
                          });
                        }}
                        className="flex-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                        placeholder="#projects or https://..."
                      />
                      <button
                        onClick={() => {
                          const updated = [...(header.navLinks || [])];
                          updated.splice(lIdx, 1);
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              header: { ...header, navLinks: updated },
                            },
                          });
                        }}
                        className="p-1.5 text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SECTION HEADINGS */}
          {activeTab === 'headings' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Section Titles & Eyebrows</h2>
                <p className="text-xs text-zinc-400">
                  Full control over the headline, eyebrow badge, and subtitle text for each homepage section.
                </p>
              </div>

              {[
                {
                  key: 'projects',
                  name: 'Projects Section',
                  eyebrow: 'projectsEyebrow',
                  title: 'projectsTitle',
                  subtitle: 'projectsSubtitle',
                },
                {
                  key: 'skills',
                  name: 'Skills Section',
                  eyebrow: 'skillsEyebrow',
                  title: 'skillsTitle',
                  subtitle: 'skillsSubtitle',
                },
                {
                  key: 'experience',
                  name: 'Experience Section',
                  eyebrow: 'experienceEyebrow',
                  title: 'experienceTitle',
                  subtitle: 'experienceSubtitle',
                },
                {
                  key: 'education',
                  name: 'Education Section',
                  eyebrow: 'educationEyebrow',
                  title: 'educationTitle',
                  subtitle: 'educationSubtitle',
                },
                {
                  key: 'contact',
                  name: 'Contact Section',
                  eyebrow: 'contactEyebrow',
                  title: 'contactTitle',
                  subtitle: 'contactSubtitle',
                },
              ].map((sec) => (
                <div key={sec.key} className="p-4 rounded-2xl bg-zinc-950 border border-white/5 space-y-3">
                  <h3 className="text-xs font-bold text-white uppercase font-mono">{sec.name}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Eyebrow Badge Text
                      </label>
                      <input
                        type="text"
                        value={(headings as any)[sec.eyebrow] || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              headings: {
                                ...headings,
                                [sec.eyebrow]: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Main Section Title
                      </label>
                      <input
                        type="text"
                        value={(headings as any)[sec.title] || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              headings: {
                                ...headings,
                                [sec.title]: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Subtitle / Section Intro
                    </label>
                    <textarea
                      rows={2}
                      value={(headings as any)[sec.subtitle] || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            headings: {
                              ...headings,
                              [sec.subtitle]: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Project Showcase</h2>
                  <p className="text-xs text-zinc-400">Add, edit, reorder, or delete engineering projects.</p>
                </div>
                <button
                  onClick={() => {
                    const newProj: Project = {
                      id: `proj-${Date.now()}`,
                      title: 'New Engineering System',
                      category: 'Aerospace & Systems',
                      description: 'Project summary and engineering design focus.',
                      longDescription: 'Technical details, aerodynamic models, and mechanism design.',
                      featured: false,
                      tags: ['SolidWorks', 'Python'],
                      demoUrl: 'https://sv7.dev',
                      githubUrl: 'https://github.com',
                    };
                    setData({ ...data, projects: [newProj, ...data.projects] });
                  }}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-3 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              {/* Homepage Project Images Display Control */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/60 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-white mt-0.5">
                    <ImageIcon className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">Project Card Images</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          data.settings?.showProjectImages !== false
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-zinc-800 border-white/10 text-zinc-400'
                        }`}
                      >
                        {data.settings?.showProjectImages !== false ? 'Visible on Homepage' : 'Hidden on Homepage'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Toggle project visual image banners on the front page. Turning this off switches the section to a clean, text-focused engineering card layout.
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0 self-end sm:self-center">
                  <input
                    type="checkbox"
                    checked={data.settings?.showProjectImages !== false}
                    onChange={(e) => {
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          showProjectImages: e.target.checked,
                        },
                      });
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white peer-checked:after:bg-black"></div>
                </label>
              </div>

              <div className="space-y-4">
                {data.projects.map((project, index) => (
                  <div
                    key={project.id}
                    className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4 transition-all"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-zinc-500">#{index + 1}</span>
                        <input
                          type="text"
                          value={project.title}
                          onChange={(e) => {
                            const updated = [...data.projects];
                            updated[index].title = e.target.value;
                            setData({ ...data, projects: updated });
                          }}
                          className="font-bold text-base text-white bg-transparent border-b border-transparent hover:border-white/20 focus:border-white/40 focus:outline-none px-1"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMoveProject(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveProject(index, 'down')}
                          disabled={index === data.projects.length - 1}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this project?')) {
                              setData({
                                ...data,
                                projects: data.projects.filter((p) => p.id !== project.id),
                              });
                            }
                          }}
                          className="p-1.5 text-zinc-400 hover:text-rose-400 rounded hover:bg-white/5 ml-2"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Category
                        </label>
                        <input
                          type="text"
                          value={project.category}
                          onChange={(e) => {
                            const updated = [...data.projects];
                            updated[index].category = e.target.value;
                            setData({ ...data, projects: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                        />
                      </div>

                      <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 pb-2">
                          <input
                            type="checkbox"
                            checked={project.featured}
                            onChange={(e) => {
                              const updated = [...data.projects];
                              updated[index].featured = e.target.checked;
                              setData({ ...data, projects: updated });
                            }}
                            className="w-4 h-4 rounded accent-amber-400"
                          />
                          <span>Mark as Featured Project</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Short Summary (Card View)
                      </label>
                      <textarea
                        rows={2}
                        value={project.description}
                        onChange={(e) => {
                          const updated = [...data.projects];
                          updated[index].description = e.target.value;
                          setData({ ...data, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Architecture & Engineering Notes (Modal View)
                      </label>
                      <textarea
                        rows={2}
                        value={project.longDescription || ''}
                        onChange={(e) => {
                          const updated = [...data.projects];
                          updated[index].longDescription = e.target.value;
                          setData({ ...data, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white resize-none font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Live Demo / Documentation Link
                        </label>
                        <input
                          type="url"
                          value={project.demoUrl || ''}
                          onChange={(e) => {
                            const updated = [...data.projects];
                            updated[index].demoUrl = e.target.value;
                            setData({ ...data, projects: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          GitHub Repository URL
                        </label>
                        <input
                          type="url"
                          value={project.githubUrl || ''}
                          onChange={(e) => {
                            const updated = [...data.projects];
                            updated[index].githubUrl = e.target.value;
                            setData({ ...data, projects: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-2">
                        Technologies &amp; Disciplines Tags
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-zinc-950 border border-white/10 min-h-[42px]">
                        {(project.tags || []).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-xs font-mono text-white"
                          >
                            <span>{tag}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...data.projects];
                                updated[index].tags = (project.tags || []).filter((_, i) => i !== tIdx);
                                setData({ ...data, projects: updated });
                              }}
                              className="text-zinc-500 hover:text-rose-400"
                              title={`Remove ${tag}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          placeholder="Type tag &amp; press Enter..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ',') {
                              e.preventDefault();
                              const val = (e.currentTarget.value || '').trim().replace(/,/g, '');
                              if (val && !(project.tags || []).includes(val)) {
                                const updated = [...data.projects];
                                updated[index].tags = [...(project.tags || []), val];
                                setData({ ...data, projects: updated });
                                e.currentTarget.value = '';
                              }
                            }
                          }}
                          className="flex-1 min-w-[140px] px-2 py-1 bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none font-mono"
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500 mt-1 block">
                        Press Enter or comma to add a tag. Click × to remove.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Skills Matrix & Categories</h2>
                  <p className="text-xs text-zinc-400">Configure engineering disciplines and proficiency levels.</p>
                </div>
                <button
                  onClick={() => {
                    const newCat: SkillCategory = {
                      category: 'New Domain',
                      items: [{ name: 'Skill item', level: 'Proficient' }],
                    };
                    setData({ ...data, skills: [...data.skills, newCat] });
                  }}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-3 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="space-y-6">
                {data.skills.map((categoryGroup, catIdx) => (
                  <div
                    key={catIdx}
                    className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/5">
                      <input
                        type="text"
                        value={categoryGroup.category}
                        onChange={(e) => {
                          const updated = [...data.skills];
                          updated[catIdx].category = e.target.value;
                          setData({ ...data, skills: updated });
                        }}
                        className="font-bold text-base text-white bg-transparent border-b border-transparent hover:border-white/20 focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = data.skills.map((cat, cIdx) => {
                              if (cIdx !== catIdx) return cat;
                              return {
                                ...cat,
                                items: [...cat.items, { name: 'New Skill', level: 'Proficient' }],
                              };
                            });
                            setData({ ...data, skills: updated });
                          }}
                          className="flex items-center gap-1 text-[11px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-2.5 py-1 rounded-lg border border-white/10"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Skill</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = data.skills.filter((_, cIdx) => cIdx !== catIdx);
                            setData({ ...data, skills: updated });
                          }}
                          className="p-1 text-zinc-500 hover:text-rose-400"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {categoryGroup.items.map((skill, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="flex items-center gap-2 p-2 rounded-xl bg-zinc-950 border border-white/5"
                        >
                          <input
                            type="text"
                            value={skill.name}
                            onChange={(e) => {
                              const updated = data.skills.map((cat, cIdx) => {
                                if (cIdx !== catIdx) return cat;
                                return {
                                  ...cat,
                                  items: cat.items.map((item, iIdx) =>
                                    iIdx === itemIdx ? { ...item, name: e.target.value } : item
                                  ),
                                };
                              });
                              setData({ ...data, skills: updated });
                            }}
                            className="flex-1 px-2 py-1 bg-transparent text-xs text-white focus:outline-none"
                            placeholder="Skill name"
                          />
                          <input
                            type="text"
                            value={skill.level || ''}
                            onChange={(e) => {
                              const updated = data.skills.map((cat, cIdx) => {
                                if (cIdx !== catIdx) return cat;
                                return {
                                  ...cat,
                                  items: cat.items.map((item, iIdx) =>
                                    iIdx === itemIdx ? { ...item, level: e.target.value } : item
                                  ),
                                };
                              });
                              setData({ ...data, skills: updated });
                            }}
                            className="w-28 px-2 py-1 bg-zinc-900 border border-white/5 rounded text-[11px] font-mono text-zinc-400 focus:outline-none"
                            placeholder="Level / Domain"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = data.skills.map((cat, cIdx) => {
                                if (cIdx !== catIdx) return cat;
                                return {
                                  ...cat,
                                  items: cat.items.filter((_, iIdx) => iIdx !== itemIdx),
                                };
                              });
                              setData({ ...data, skills: updated });
                            }}
                            className="p-1 text-zinc-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: EXPERIENCE */}
          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Experience & Career Track</h2>
                  <p className="text-xs text-zinc-400">Manage rocketry teams, tutoring, and leadership roles.</p>
                </div>
                <button
                  onClick={() => {
                    const newExp: ExperienceItem = {
                      id: `exp-${Date.now()}`,
                      role: 'Junior Engineer',
                      company: 'Organization',
                      period: '2026 — Present',
                      description: 'Role overview and contributions.',
                      highlights: ['Achievement 1', 'Achievement 2'],
                    };
                    setData({ ...data, experience: [newExp, ...data.experience] });
                  }}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-3 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Role</span>
                </button>
              </div>

              <div className="space-y-4">
                {data.experience.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/5 gap-3">
                      <div className="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                        <span className="font-mono text-xs text-zinc-500 px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
                          #{index + 1}
                        </span>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) => {
                            const updated = [...data.experience];
                            updated[index].role = e.target.value;
                            setData({ ...data, experience: updated });
                          }}
                          className="font-bold text-base text-white bg-transparent border-b border-transparent hover:border-white/20 focus:outline-none"
                        />
                        <span className="text-xs text-zinc-500">at</span>
                        <input
                          type="text"
                          value={item.company}
                          onChange={(e) => {
                            const updated = [...data.experience];
                            updated[index].company = e.target.value;
                            setData({ ...data, experience: updated });
                          }}
                          className="text-sm font-semibold text-zinc-300 bg-transparent border-b border-transparent hover:border-white/20 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleMoveExperience(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveExperience(index, 'down')}
                          disabled={index === data.experience.length - 1}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this role?')) {
                              setData({
                                ...data,
                                experience: data.experience.filter((e) => e.id !== item.id),
                              });
                            }
                          }}
                          className="p-1.5 text-zinc-400 hover:text-rose-400 rounded hover:bg-white/5 ml-2"
                          title="Delete Role"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Period / Timeline
                      </label>
                      <input
                        type="text"
                        value={item.period}
                        onChange={(e) => {
                          const updated = [...data.experience];
                          updated[index].period = e.target.value;
                          setData({ ...data, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Role Summary
                      </label>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...data.experience];
                          updated[index].description = e.target.value;
                          setData({ ...data, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Highlights & Contributions (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={item.highlights ? item.highlights.join('\n') : ''}
                        onChange={(e) => {
                          const updated = [...data.experience];
                          updated[index].highlights = e.target.value.split('\n');
                          setData({ ...data, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: EDUCATION */}
          {activeTab === 'education' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Education & Degrees</h2>
                  <p className="text-xs text-zinc-400">Manage undergraduate programs and secondary diplomas.</p>
                </div>
                <button
                  onClick={() => {
                    const newEdu: EducationItem = {
                      id: `edu-${Date.now()}`,
                      degree: 'Degree Program',
                      institution: 'University / School',
                      period: '2025 — 2029',
                      location: 'Hong Kong',
                      score: '',
                      highlights: ['Key course or focus'],
                    };
                    setData({
                      ...data,
                      education: [newEdu, ...(data.education || [])],
                    });
                  }}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-3 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Degree</span>
                </button>
              </div>

              <div className="space-y-4">
                {data.education?.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/5 gap-3">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="font-mono text-xs text-zinc-500 px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
                          #{index + 1}
                        </span>
                        <input
                          type="text"
                          value={item.degree}
                          onChange={(e) => {
                            const updated = [...data.education];
                            updated[index].degree = e.target.value;
                            setData({ ...data, education: updated });
                          }}
                          placeholder="Degree Title"
                          className="font-bold text-base text-white bg-transparent border-b border-transparent hover:border-white/20 focus:outline-none flex-1"
                        />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleMoveEducation(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveEducation(index, 'down')}
                          disabled={index === (data.education?.length || 0) - 1}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this education entry?')) {
                              setData({
                                ...data,
                                education: data.education.filter((e) => e.id !== item.id),
                              });
                            }
                          }}
                          className="p-1.5 text-zinc-400 hover:text-rose-400 rounded hover:bg-white/5 ml-2"
                          title="Delete Degree"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Institution / School
                        </label>
                        <input
                          type="text"
                          value={item.institution}
                          onChange={(e) => {
                            const updated = [...data.education];
                            updated[index].institution = e.target.value;
                            setData({ ...data, education: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Timeline / Dates
                        </label>
                        <input
                          type="text"
                          value={item.period}
                          onChange={(e) => {
                            const updated = [...data.education];
                            updated[index].period = e.target.value;
                            setData({ ...data, education: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Location
                        </label>
                        <input
                          type="text"
                          value={item.location || ''}
                          onChange={(e) => {
                            const updated = [...data.education];
                            updated[index].location = e.target.value;
                            setData({ ...data, education: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Score / Status Badge
                        </label>
                        <input
                          type="text"
                          value={item.score || ''}
                          onChange={(e) => {
                            const updated = [...data.education];
                            updated[index].score = e.target.value;
                            setData({ ...data, education: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Key Subjects & Coursework Highlights (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={item.highlights ? item.highlights.join('\n') : ''}
                        onChange={(e) => {
                          const updated = [...(data.education || [])];
                          updated[index].highlights = e.target.value.split('\n');
                          setData({ ...data, education: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CERTIFICATIONS */}
          {activeTab === 'certifications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Certifications & Standardized Exams</h2>
                  <p className="text-xs text-zinc-400">Manage IELTS, GCSE, MYP, and professional credentials.</p>
                </div>
                <button
                  onClick={() => {
                    const newCert: CertificationItem = {
                      id: `cert-${Date.now()}`,
                      title: 'Certificate Name',
                      issuer: 'Issuer Organization',
                      date: '2026',
                      score: '',
                      details: '',
                    };
                    setData({
                      ...data,
                      certifications: [newCert, ...(data.certifications || [])],
                    });
                  }}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-3 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Certificate</span>
                </button>
              </div>

              <div className="space-y-4">
                {data.certifications?.map((cert, index) => (
                  <div
                    key={cert.id}
                    className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/5 gap-3">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="font-mono text-xs text-zinc-500 px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
                          #{index + 1}
                        </span>
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) => {
                            const updated = [...(data.certifications || [])];
                            updated[index].title = e.target.value;
                            setData({ ...data, certifications: updated });
                          }}
                          className="font-bold text-base text-white bg-transparent border-b border-transparent hover:border-white/20 focus:outline-none flex-1"
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveCertification(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCertification(index, 'down')}
                          disabled={index === (data.certifications || []).length - 1}
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setData({
                              ...data,
                              certifications: (data.certifications || []).filter((c) => c.id !== cert.id),
                            });
                          }}
                          className="p-1.5 text-zinc-400 hover:text-rose-400 rounded hover:bg-white/5 ml-1"
                          title="Delete Certificate"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Issuer
                        </label>
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) => {
                            const updated = [...(data.certifications || [])];
                            updated[index].issuer = e.target.value;
                            setData({ ...data, certifications: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Date
                        </label>
                        <input
                          type="text"
                          value={cert.date}
                          onChange={(e) => {
                            const updated = [...(data.certifications || [])];
                            updated[index].date = e.target.value;
                            setData({ ...data, certifications: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                          Score / Result
                        </label>
                        <input
                          type="text"
                          value={cert.score || ''}
                          onChange={(e) => {
                            const updated = [...(data.certifications || [])];
                            updated[index].score = e.target.value;
                            setData({ ...data, certifications: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Sub-scores / Breakdown Details
                      </label>
                      <input
                        type="text"
                        value={cert.details || ''}
                        onChange={(e) => {
                          const updated = [...(data.certifications || [])];
                          updated[index].details = e.target.value;
                          setData({ ...data, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: TERMINAL WIDGET */}
          {activeTab === 'terminal' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Interactive CLI Terminal Widget</h2>
                <p className="text-xs text-zinc-400">
                  Customize the terminal window title, command prompt, copy feedback, and JSON response preview.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Window Title</label>
                  <input
                    type="text"
                    value={terminal.windowTitle}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          terminal: { ...terminal, windowTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Command Prompt</label>
                  <input
                    type="text"
                    value={terminal.commandPrompt}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          terminal: { ...terminal, commandPrompt: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Copy Button Label</label>
                  <input
                    type="text"
                    value={terminal.copyButtonText}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          terminal: { ...terminal, copyButtonText: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Copied Feedback Text</label>
                  <input
                    type="text"
                    value={terminal.copiedText}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          terminal: { ...terminal, copiedText: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                  Custom Terminal Output Payload (JSON / Plaintext)
                </label>
                <textarea
                  rows={8}
                  value={terminal.customOutput}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: {
                        ...data.settings,
                        terminal: { ...terminal, customOutput: e.target.value },
                      },
                    })
                  }
                  className="w-full p-4 rounded-xl bg-zinc-950 border border-white/10 text-xs text-zinc-300 font-mono leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB: CONTACT & FORM */}
          {activeTab === 'contact' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Contact Dispatch & Form Labels</h2>
                <p className="text-xs text-zinc-400">
                  Granularly edit every field label, input placeholder, and button text on the contact section.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Form Header Title</label>
                  <input
                    type="text"
                    value={contact.formTitle}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, formTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Submit Button Label</label>
                  <input
                    type="text"
                    value={contact.submitButtonText}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, submitButtonText: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Subject Field Label</label>
                  <input
                    type="text"
                    value={contact.subjectLabel}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, subjectLabel: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Subject Placeholder</label>
                  <input
                    type="text"
                    value={contact.subjectPlaceholder}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, subjectPlaceholder: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Message Field Label</label>
                  <input
                    type="text"
                    value={contact.messageLabel}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, messageLabel: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Message Placeholder</label>
                  <input
                    type="text"
                    value={contact.messagePlaceholder}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, messagePlaceholder: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Direct Inquiries Card Title</label>
                  <input
                    type="text"
                    value={contact.directTitle}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, directTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Response Time Note</label>
                  <input
                    type="text"
                    value={contact.responseDisclaimer}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          contact: { ...contact, responseDisclaimer: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              {/* CLOUDFLARE EMAIL PRIVACY SHIELD SETTINGS */}
              <div className="pt-6 border-t border-white/5 space-y-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Cloudflare Email Privacy & Anti-Scraping Shield</h3>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-medium text-white block">
                        Hide Personal Email From Web Scrapers
                      </span>
                      <span className="text-[11px] text-zinc-400 block mt-0.5">
                        When enabled, your private email is never rendered in public HTML or mailto links. Visitors use the on-site dispatch form, keeping you 100% spam-free.
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
                      <input
                        type="checkbox"
                        checked={contact.hideEmailAddress !== false}
                        onChange={(e) => {
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              contact: {
                                ...contact,
                                hideEmailAddress: e.target.checked,
                              },
                            },
                          });
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-black"></div>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Notification Alert Email (Where you receive inquiries)
                      </label>
                      <input
                        type="email"
                        placeholder="your-personal@gmail.com"
                        value={contact.notificationEmail || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              contact: { ...contact, notificationEmail: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                      <span className="text-[10px] text-zinc-500 block mt-1">
                        Requires <code className="text-zinc-300">RESEND_API_KEY</code> in Vercel for automated email alerts.
                      </span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                        Public Display Alias (Never reveals real email)
                      </label>
                      <input
                        type="text"
                        placeholder="contact@sv7.dev"
                        value={contact.publicDisplayEmail || 'contact@sv7.dev'}
                        onChange={(e) =>
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              contact: { ...contact, publicDisplayEmail: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Optional Instant Webhook (Discord / Slack / Telegram)
                    </label>
                    <input
                      type="text"
                      placeholder="https://discord.com/api/webhooks/..."
                      value={contact.webhookUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            contact: { ...contact, webhookUrl: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                    />
                  </div>

                  {/* Cloudflare Routing Quick Info */}
                  <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-xs text-zinc-300 space-y-1.5">
                    <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Cloudflare Email Routing Protection</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      With Cloudflare Email Routing enabled for <strong>sv7.dev</strong>, all incoming emails sent to <code className="text-zinc-200">contact@sv7.dev</code> are forwarded to your personal Gmail inbox seamlessly. Neither scrapers nor public crawlers can ever see your real address in DNS or webpage code.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: INQUIRIES INBOX */}
          {activeTab === 'inbox' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <Inbox className="w-5 h-5 text-zinc-300" />
                      <span>Inquiries Inbox & Visitor Dispatches</span>
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Messages received directly from your sv7.dev contact form. Private, spam-protected, and stored securely.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={fetchMessages}
                      disabled={loadingMessages}
                      className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 transition-all bg-zinc-900/60"
                      title="Refresh messages"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingMessages ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                    <span className="text-[11px] font-mono text-zinc-400 bg-zinc-950 border border-white/5 px-2.5 py-1 rounded-lg">
                      Total: {messages.length} ({unreadCount} new)
                    </span>
                  </div>
                </div>

                {messages.length === 0 ? (
                  <div className="text-center py-16 px-4 rounded-2xl bg-zinc-950/60 border border-white/5">
                    <Inbox className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                    <h3 className="text-sm font-semibold text-zinc-300 mb-1">No Inquiries Received Yet</h3>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                      When visitors send a dispatch through the contact form on sv7.dev, you will see their message right here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Message List */}
                    <div className="lg:col-span-5 space-y-2 max-h-[600px] overflow-y-auto pr-1">
                      {messages.map((msg) => {
                        const isSelected = selectedMessage?.id === msg.id;
                        return (
                          <div
                            key={msg.id}
                            onClick={() => {
                              setSelectedMessage(msg);
                              if (!msg.read) {
                                handleMarkRead(msg.id);
                              }
                            }}
                            className={`p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                              isSelected
                                ? 'bg-zinc-800/80 border-white/30 shadow-md'
                                : msg.read
                                ? 'bg-zinc-950/50 border-white/5 hover:border-white/10 hover:bg-zinc-950'
                                : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/30'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-xs font-bold text-white truncate max-w-[150px]">
                                {msg.name}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                {!msg.read && (
                                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                                )}
                                <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(msg.createdAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs font-medium text-zinc-200 truncate mb-1">
                              {msg.subject}
                            </p>
                            <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                              {msg.message}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Selected Message Viewer */}
                    <div className="lg:col-span-7">
                      {selectedMessage ? (
                        <div className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-5 h-full flex flex-col justify-between">
                          <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/5 gap-2">
                              <div>
                                <h3 className="text-sm font-bold text-white">
                                  {selectedMessage.subject}
                                </h3>
                                <div className="flex items-center gap-2 mt-1 text-xs text-zinc-400">
                                  <span>From:</span>
                                  <span className="text-white font-medium">{selectedMessage.name}</span>
                                  <a
                                    href={`mailto:${selectedMessage.email}`}
                                    className="text-zinc-400 hover:text-white underline font-mono text-[11px]"
                                  >
                                    &lt;{selectedMessage.email}&gt;
                                  </a>
                                </div>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                                {new Date(selectedMessage.createdAt).toLocaleString()}
                              </span>
                            </div>

                            <div className="p-4 rounded-xl bg-zinc-900/60 border border-white/5 text-xs text-zinc-200 font-sans leading-relaxed whitespace-pre-wrap selection:bg-white selection:text-black">
                              {selectedMessage.message}
                            </div>
                          </div>

                          <div className="pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <a
                                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                                  'Re: ' + selectedMessage.subject
                                )}`}
                                className="flex items-center gap-1.5 text-xs font-semibold bg-white text-black px-3.5 py-1.5 rounded-lg hover:bg-zinc-200 transition-all shadow-sm"
                              >
                                <Reply className="w-3.5 h-3.5" />
                                <span>Reply to {selectedMessage.name}</span>
                              </a>

                              {!selectedMessage.read && (
                                <button
                                  onClick={() => handleMarkRead(selectedMessage.id)}
                                  className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 transition-all"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Mark Read</span>
                                </button>
                              )}
                            </div>

                            <button
                              onClick={() => handleDeleteMessage(selectedMessage.id)}
                              className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-lg border border-rose-500/20 hover:bg-rose-500/10 transition-all"
                              title="Delete dispatch"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center rounded-2xl bg-zinc-950/40 border border-dashed border-white/10">
                          <Mail className="w-8 h-8 text-zinc-600 mb-2" />
                          <p className="text-xs font-medium text-zinc-400">
                            Select an inquiry on the left to read and reply.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: PHOTOGRAPHY & PEXELS */}
          {activeTab === 'photography' && (
            <div className="space-y-6">
              {/* Header card */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <Camera className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h2 className="text-base font-bold text-white">Photography &amp; Pexels Synchronization</h2>
                      <p className="text-xs text-zinc-400">
                        Showcase your photography gallery at <code className="text-zinc-200">/photography</code> and auto-pull from Pexels.com.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="/photography"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-semibold transition-all shadow-sm"
                    >
                      <span>Preview Live Gallery</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Pexels Integration Config Box */}
                <div className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                        Pexels Account Integration
                      </h3>
                    </div>
                    <a
                      href="https://www.pexels.com/api/new/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] font-mono text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <span>Get Free Pexels API Key</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Pexels Profile URL
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.pexelsProfileUrl || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Photography',
                              subtitle: data.photographySettings?.subtitle || '',
                              pexelsProfileUrl: e.target.value,
                            },
                          })
                        }
                        placeholder="https://www.pexels.com/@your-username"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Pexels Username / Handle
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.pexelsUsername || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Photography',
                              subtitle: data.photographySettings?.subtitle || '',
                              pexelsUsername: e.target.value,
                            },
                          })
                        }
                        placeholder="your-username"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-mono text-zinc-400 uppercase">
                          Pexels API Key (Free)
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowPexelsApiKey(!showPexelsApiKey)}
                          className="flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-white transition-colors"
                        >
                          {showPexelsApiKey ? (
                            <>
                              <EyeOff className="w-3 h-3 text-emerald-400" />
                              <span>Hide Key</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3 h-3 text-zinc-400" />
                              <span>Reveal Key</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPexelsApiKey ? "text" : "password"}
                          value={data.photographySettings?.pexelsApiKey || ''}
                          onChange={(e) =>
                            setData({
                              ...data,
                              photographySettings: {
                                ...data.photographySettings,
                                title: data.photographySettings?.title || 'Visual Archive & Photography',
                                subtitle: data.photographySettings?.subtitle || '',
                                pexelsApiKey: e.target.value,
                              },
                            })
                          }
                          placeholder="Paste your Pexels API key (or set PEXELS_API_KEY in Vercel)..."
                          className="w-full px-3.5 py-2 pr-10 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500 mt-1 block">
                        Get your API key instantly in 30 seconds at pexels.com/api/new.
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Pexels Collection Link or ID
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.pexelsCollectionId || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Photography',
                              subtitle: data.photographySettings?.subtitle || '',
                              pexelsCollectionId: e.target.value,
                            },
                          })
                        }
                        placeholder="https://www.pexels.com/collections/... or collection ID"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">
                        Paste the full link to your Pexels collection (or leave blank to sync all collections in your account).
                      </span>
                    </div>
                  </div>

                  {/* Sync Action Button */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleSyncPexels}
                      disabled={syncingPexels}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all disabled:opacity-50 shadow-sm"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingPexels ? 'animate-spin' : ''}`} />
                      <span>{syncingPexels ? 'Pulling from Pexels Collection...' : 'Pull & Sync Collection (portfolio-je8myyb)'}</span>
                    </button>

                    {pexelsSyncStatus && (
                      <div className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
                        {pexelsSyncStatus}
                      </div>
                    )}
                  </div>
                </div>

                {/* Page Presentation Settings */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                    Gallery Presentation Settings
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Page Title
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.title || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: e.target.value,
                              subtitle: data.photographySettings?.subtitle || '',
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Tagline / Subtitle
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.subtitle || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Photography',
                              subtitle: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                      Curator Bio / Artist Statement
                    </label>
                    <textarea
                      rows={2}
                      value={data.photographySettings?.bio || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photographySettings: {
                            ...data.photographySettings,
                            title: data.photographySettings?.title || 'Visual Archive & Photography',
                            subtitle: data.photographySettings?.subtitle || '',
                            bio: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* INSTAGRAM & MOTION SHOWCASE SETTINGS */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center text-white shadow-sm">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">Instagram Cinematography &amp; Motion (@sv.snap)</h2>
                      <p className="text-xs text-zinc-400">
                        Showcase your aviation reels, high-speed videos, and motion cinematography on your gallery.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 bg-zinc-950 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 transition-all">
                      <input
                        type="checkbox"
                        checked={data.photographySettings?.enableVideos !== false}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              enableVideos: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 rounded accent-pink-500"
                      />
                      <span>Enable Videos on Gallery</span>
                    </label>

                    {data.photographySettings?.instagramProfileUrl && (
                      <a
                        href={data.photographySettings.instagramProfileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 hover:border-pink-500/40 text-xs text-pink-400 font-mono transition-all"
                      >
                        <span>@{data.photographySettings.instagramHandle || 'sv.snap'}</span>
                        <ExternalLink className="w-3 h-3 text-pink-400" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Instagram Handle</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">@</span>
                      <input
                        type="text"
                        value={data.photographySettings?.instagramHandle || ''}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              instagramHandle: e.target.value.replace(/^@/, ''),
                            },
                          })
                        }
                        placeholder="sv.snap"
                        className="w-full pl-7 pr-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Instagram Profile Link</label>
                    <input
                      type="text"
                      value={data.photographySettings?.instagramProfileUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photographySettings: {
                            ...data.photographySettings,
                            title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                            subtitle: data.photographySettings?.subtitle || '',
                            instagramProfileUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://www.instagram.com/sv.snap/"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Motion Channel Tagline / Bio</label>
                  <input
                    type="text"
                    value={data.photographySettings?.instagramBio || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        photographySettings: {
                          ...data.photographySettings,
                          title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                          subtitle: data.photographySettings?.subtitle || '',
                          instagramBio: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Aviation reels, vertical cinema, and high-speed motion studies."
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                  />
                </div>

                <div className="pt-2 border-t border-white/5 space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase flex items-center justify-between">
                      <span>Behold.so Live Reels Feed (JSON Endpoint or Feed ID)</span>
                      <a
                        href="https://behold.so"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-pink-400 hover:underline flex items-center gap-1 font-sans"
                      >
                        <span>Manage on Behold.so</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </label>
                    <input
                      type="text"
                      value={data.photographySettings?.beholdFeedUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photographySettings: {
                            ...data.photographySettings,
                            title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                            subtitle: data.photographySettings?.subtitle || '',
                            beholdFeedUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://feeds.behold.so/1lkLZszNd2q0wm55agTN"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                    />
                    <span className="text-[10px] text-zinc-500 mt-1 block">
                      Connects directly to your Behold Instagram feed to pull full HD MP4 video streams and high-res posters from @sv.snap.
                    </span>
                  </div>

                  {/* Sync Action Button */}
                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleSyncBehold}
                      disabled={syncingBehold}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95 text-white font-semibold text-xs transition-all disabled:opacity-50 shadow-sm"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingBehold ? 'animate-spin' : ''}`} />
                      <span>{syncingBehold ? 'Pulling from Behold.so...' : 'Pull & Sync Reels from Behold (@sv.snap)'}</span>
                    </button>

                    {beholdSyncStatus && (
                      <div className="text-xs font-mono text-pink-400 bg-pink-500/10 border border-pink-500/20 px-3 py-1.5 rounded-xl">
                        {beholdSyncStatus}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ALAMY EDITORIAL PRESS & STOCK SETTINGS */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-amber-400 text-black font-mono font-bold text-xs flex items-center justify-center">
                        a
                      </span>
                      <span>Alamy Editorial Stock &amp; HK Sixes Archive</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Connect your published Alamy collection or contributor portfolio to license tournament frames and pull matchday captures.
                    </p>
                  </div>

                  {data.photographySettings?.alamyProfileUrl && (
                    <a
                      href={data.photographySettings.alamyProfileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-mono bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl self-start sm:self-auto"
                    >
                      <span>Open Alamy Portfolio</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                      Alamy Contributor Portfolio URL
                    </label>
                    <input
                      type="text"
                      value={data.photographySettings?.alamyProfileUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photographySettings: {
                            ...data.photographySettings,
                            title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                            subtitle: data.photographySettings?.subtitle || '',
                            alamyProfileUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://www.alamy.com/portfolio/your-portfolio"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-amber-500/50"
                    />
                    <span className="text-[10px] text-zinc-500 mt-1 block">
                      Direct link to your Alamy agency/contributor profile page.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                      Alamy HK Sixes Collection / Set URL
                    </label>
                    <input
                      type="text"
                      value={data.photographySettings?.alamyCollectionUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photographySettings: {
                            ...data.photographySettings,
                            title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                            subtitle: data.photographySettings?.subtitle || '',
                            alamyCollectionUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://www.alamy.com/search.html?..."
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-amber-500/50"
                    />
                    <span className="text-[10px] text-zinc-500 mt-1 block">
                      Direct link to your Hong Kong Sixes photoset or search link on Alamy.
                    </span>
                  </div>
                </div>

                {/* Alamy Sync Action Button */}
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleSyncAlamy}
                    disabled={syncingAlamy}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-semibold text-xs transition-all disabled:opacity-50 shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingAlamy ? 'animate-spin' : ''}`} />
                    <span>{syncingAlamy ? 'Connecting to Alamy...' : 'Pull & Ingest Frames from Alamy Set'}</span>
                  </button>

                  {alamySyncStatus && (
                    <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
                      {alamySyncStatus}
                    </div>
                  )}
                </div>
              </div>

              {/* FEATURED EDITORIAL ASSIGNMENT & TOURNAMENT COVERAGE (HK SIXES) */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-amber-500/30 space-y-5 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-white">Featured Assignment Showcase (HK Sixes)</h2>
                        <span className="text-[10px] font-mono uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-medium">
                          Editorial &amp; Sports
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Configure the high-visibility tournament spotlight banner, field specs log, and action reels promo at <code className="text-zinc-200">/photography</code>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 bg-zinc-950 px-3.5 py-2 rounded-xl border border-white/10 hover:border-amber-500/40 transition-all">
                      <input
                        type="checkbox"
                        checked={data.photographySettings?.featuredAssignment?.enabled !== false}
                        onChange={(e) => {
                          const currentFa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: {
                                ...currentFa,
                                enabled: e.target.checked,
                              },
                            },
                          });
                        }}
                        className="w-4 h-4 rounded accent-amber-500"
                      />
                      <span className="font-medium text-white">Display on /photography</span>
                    </label>

                    <a
                      href="/photography"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-zinc-300 hover:text-white transition-all"
                    >
                      <span>Preview</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Sub-section: Badges & Headings */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-amber-400 uppercase font-mono tracking-wider flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Hero Badges &amp; Identity</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Hero Metric Chip Text
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.heroChipText ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, heroChipText: e.target.value },
                            },
                          });
                        }}
                        placeholder="Hong Kong Sixes Coverage"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">Badge pill shown in top stats counter.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Eyebrow Label
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.eyebrow ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, eyebrow: e.target.value },
                            },
                          });
                        }}
                        placeholder="Editorial Assignment • Tournament Coverage"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">Top pulsating badge line.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Tournament / Badge Name
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.badge ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, badge: e.target.value },
                            },
                          });
                        }}
                        placeholder="Hong Kong Cricket Sixes"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">Right badge highlight with trophy icon.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Venue / Ground Pill
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.venue ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, venue: e.target.value },
                            },
                          });
                        }}
                        placeholder="Tin Kwong Road Ground"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">Location tag next to tournament badge.</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Tagline Subheading
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.tagline ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, tagline: e.target.value },
                            },
                          });
                        }}
                        placeholder="High-Speed Sports Action • Vertical Cinema"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Showcase Headline Title
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.title ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, title: e.target.value },
                            },
                          });
                        }}
                        placeholder="Pitch-Side Action & Tournament Cinematography: Hong Kong Sixes"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                      Assignment Narrative &amp; Editorial Context
                    </label>
                    <textarea
                      rows={3}
                      value={data.photographySettings?.featuredAssignment?.description ?? ''}
                      onChange={(e) => {
                        const fa = data.photographySettings?.featuredAssignment || {};
                        setData({
                          ...data,
                          photographySettings: {
                            ...data.photographySettings,
                            title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                            subtitle: data.photographySettings?.subtitle || '',
                            featuredAssignment: { ...fa, description: e.target.value },
                          },
                        });
                      }}
                      placeholder="Comprehensive pitch-side coverage of the international Hong Kong Cricket Sixes..."
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white resize-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Sub-section: 4 Highlight Callouts */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <h3 className="text-xs font-bold text-amber-400 uppercase font-mono tracking-wider flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Four Feature Highlight Cards</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Highlight 1 */}
                    <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-2">
                      <span className="text-[10px] font-mono uppercase text-amber-400/80 font-semibold">Highlight 1 (Shutter / Action)</span>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.highlight1Title ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight1Title: e.target.value },
                            },
                          });
                        }}
                        placeholder="1/2500s Action Burst"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white font-medium"
                      />
                      <textarea
                        rows={2}
                        value={data.photographySettings?.featuredAssignment?.highlight1Desc ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight1Desc: e.target.value },
                            },
                          });
                        }}
                        placeholder="Freezing high-velocity bat impact, seam spin, and boundary clearances in direct sunlight."
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-zinc-300 resize-none text-[11px]"
                      />
                    </div>

                    {/* Highlight 2 */}
                    <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-2">
                      <span className="text-[10px] font-mono uppercase text-pink-400/80 font-semibold">Highlight 2 (Cinema / Video)</span>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.highlight2Title ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight2Title: e.target.value },
                            },
                          });
                        }}
                        placeholder="4K 60fps Vertical Cinema"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white font-medium"
                      />
                      <textarea
                        rows={2}
                        value={data.photographySettings?.featuredAssignment?.highlight2Desc ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight2Desc: e.target.value },
                            },
                          });
                        }}
                        placeholder="Matchday reels capturing tournament pace and team dynamics."
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-zinc-300 resize-none text-[11px]"
                      />
                    </div>

                    {/* Highlight 3 */}
                    <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-2">
                      <span className="text-[10px] font-mono uppercase text-sky-400/80 font-semibold">Highlight 3 (Glass / Optics)</span>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.highlight3Title ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight3Title: e.target.value },
                            },
                          });
                        }}
                        placeholder="Super-Telephoto Tracking"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white font-medium"
                      />
                      <textarea
                        rows={2}
                        value={data.photographySettings?.featuredAssignment?.highlight3Desc ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight3Desc: e.target.value },
                            },
                          });
                        }}
                        placeholder="Sony Full-Frame system with FE 200–600mm G OSS & 70–200mm f/2.8 GM glass."
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-zinc-300 resize-none text-[11px]"
                      />
                    </div>

                    {/* Highlight 4 */}
                    <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-2">
                      <span className="text-[10px] font-mono uppercase text-emerald-400/80 font-semibold">Highlight 4 (Field Access / Scope)</span>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.highlight4Title ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight4Title: e.target.value },
                            },
                          });
                        }}
                        placeholder="Pitch-Side Field Access"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white font-medium"
                      />
                      <textarea
                        rows={2}
                        value={data.photographySettings?.featuredAssignment?.highlight4Desc ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, highlight4Desc: e.target.value },
                            },
                          });
                        }}
                        placeholder="Accredited field position delivering high-speed tournament coverage."
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-zinc-300 resize-none text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Sub-section: Technical Field Log Specs */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <h3 className="text-xs font-bold text-amber-400 uppercase font-mono tracking-wider flex items-center gap-2">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Technical Field Assignment Specs (Right Log Card)</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Tournament</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.tournament ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, tournament: e.target.value } },
                            },
                          });
                        }}
                        placeholder="Hong Kong Cricket Sixes"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Venue / Ground</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.venue ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, venue: e.target.value } },
                            },
                          });
                        }}
                        placeholder="Tin Kwong Road Ground, HK"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Camera Body</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.camera ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, camera: e.target.value } },
                            },
                          });
                        }}
                        placeholder="Sony Alpha 7 IV (Full-Frame)"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Action Optics</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.optics ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, optics: e.target.value } },
                            },
                          });
                        }}
                        placeholder="FE 200–600mm & 70–200mm GM"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Peak Shutter</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.shutter ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, shutter: e.target.value } },
                            },
                          });
                        }}
                        placeholder="1/2500s Hi+ Continuous"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Cinematography</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.cinematography ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, cinematography: e.target.value } },
                            },
                          });
                        }}
                        placeholder="4K 60fps S-Cinetone / S-Log3"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Stock Licensing</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.licensing ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, licensing: e.target.value } },
                            },
                          });
                        }}
                        placeholder="Alamy Editorial Archive"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Media Scope</label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.specs?.scope ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          const specs = fa.specs || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, specs: { ...specs, scope: e.target.value } },
                            },
                          });
                        }}
                        placeholder="Pitch-side Stills & Vertical Reels"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Sub-section: Action Buttons & Filter Target */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <h3 className="text-xs font-bold text-amber-400 uppercase font-mono tracking-wider flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Action Buttons &amp; Filter Destination</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Filter Button Label
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.filterButtonText ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, filterButtonText: e.target.value },
                            },
                          });
                        }}
                        placeholder="Filter HK Sixes & Sports Media"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Target Filter Category
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.filterCategory ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, filterCategory: e.target.value },
                            },
                          });
                        }}
                        placeholder="Sports & Live Action"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">Category to activate when clicking the filter button.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Instagram Action Button Text
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.instagramButtonText ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, instagramButtonText: e.target.value },
                            },
                          });
                        }}
                        placeholder="Watch Reels on @sv.snap"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Alamy Licensing Button Text
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.alamyButtonText ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, alamyButtonText: e.target.value },
                            },
                          });
                        }}
                        placeholder="License on Alamy"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                        Custom Alamy Assignment URL (Optional Override)
                      </label>
                      <input
                        type="text"
                        value={data.photographySettings?.featuredAssignment?.alamyUrl ?? ''}
                        onChange={(e) => {
                          const fa = data.photographySettings?.featuredAssignment || {};
                          setData({
                            ...data,
                            photographySettings: {
                              ...data.photographySettings,
                              title: data.photographySettings?.title || 'Visual Archive & Cinematography',
                              subtitle: data.photographySettings?.subtitle || '',
                              featuredAssignment: { ...fa, alamyUrl: e.target.value },
                            },
                          });
                        }}
                        placeholder="https://www.alamy.com/portfolio/shreyaan (leave blank to inherit Alamy collection URL)"
                        className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* PHOTOS CURATION & REORDER LIST */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Camera className="w-4 h-4 text-emerald-400" />
                      <span>Curated Photographs ({data.photos?.length || 0})</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Full control over every frame: edit titles, stories, EXIF metadata, categories, hero features, and visibility.
                    </p>
                  </div>

                  {/* Quick Add photo input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="Paste Pexels photo URL or ID..."
                      className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white min-w-[220px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddManualPhoto}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-semibold transition-all shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Frame</span>
                    </button>
                  </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                  <div className="flex flex-1 items-center gap-2">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={photoSearchQuery}
                        onChange={(e) => setPhotoSearchQuery(e.target.value)}
                        placeholder="Search photos by title, story, category, camera, location..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white placeholder-zinc-500 focus:border-emerald-500/50"
                      />
                      {photoSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setPhotoSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-white"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <select
                      value={photoCategoryFilter}
                      onChange={(e) => setPhotoCategoryFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-zinc-300 font-mono"
                    >
                      <option value="all">All Categories</option>
                      {Array.from(
                        new Set(
                          (data.photos || [])
                            .map((p) => p.category)
                            .filter((c): c is string => Boolean(c))
                        )
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-3">
                    <span>
                      Showing{' '}
                      <strong className="text-white">
                        {(data.photos || []).filter((p) => {
                          if (
                            photoCategoryFilter !== 'all' &&
                            (p.category || '').toLowerCase() !== photoCategoryFilter.toLowerCase()
                          ) {
                            return false;
                          }
                          if (photoSearchQuery.trim()) {
                            const q = photoSearchQuery.toLowerCase();
                            const match =
                              (p.title || '').toLowerCase().includes(q) ||
                              (p.description || '').toLowerCase().includes(q) ||
                              (p.category || '').toLowerCase().includes(q) ||
                              (p.camera || '').toLowerCase().includes(q) ||
                              (p.location || '').toLowerCase().includes(q);
                            if (!match) return false;
                          }
                          return true;
                        }).length}
                      </strong>{' '}
                      of {data.photos?.length || 0} frames
                    </span>
                    {(data.photos || []).some((p) => p.hidden) && (
                      <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full text-[10px]">
                        {(data.photos || []).filter((p) => p.hidden).length} hidden
                      </span>
                    )}
                  </div>
                </div>

                {/* Photos List */}
                {(!data.photos || data.photos.length === 0) ? (
                  <div className="text-center py-12 text-xs text-zinc-500 font-mono">
                    No photographs in the archive yet. Click &quot;Pull &amp; Sync Collection&quot; above to import your library.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(data.photos || [])
                      .map((photo, originalIndex) => ({ photo, originalIndex }))
                      .filter(({ photo }) => {
                        if (
                          photoCategoryFilter !== 'all' &&
                          (photo.category || '').toLowerCase() !== photoCategoryFilter.toLowerCase()
                        ) {
                          return false;
                        }
                        if (photoSearchQuery.trim()) {
                          const q = photoSearchQuery.toLowerCase();
                          const match =
                            (photo.title || '').toLowerCase().includes(q) ||
                            (photo.description || '').toLowerCase().includes(q) ||
                            (photo.category || '').toLowerCase().includes(q) ||
                            (photo.camera || '').toLowerCase().includes(q) ||
                            (photo.location || '').toLowerCase().includes(q);
                          if (!match) return false;
                        }
                        return true;
                      })
                      .map(({ photo, originalIndex }) => (
                        <div
                          key={photo.id || originalIndex}
                          className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                            photo.hidden
                              ? 'bg-zinc-950/60 border-white/5 opacity-70'
                              : 'bg-zinc-950 border-white/10 shadow-sm'
                          }`}
                        >
                          <div className="flex flex-col lg:flex-row gap-5 items-start">
                            {/* Thumbnail & Quick Action Column */}
                            <div className="w-full lg:w-48 shrink-0 space-y-2">
                              <div className="w-full h-36 rounded-xl overflow-hidden bg-zinc-900 border border-white/10 relative group">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo.src?.small || photo.src?.medium || photo.src?.original}
                                  alt={photo.title}
                                  className="w-full h-full object-cover"
                                />

                                {/* Top Badges */}
                                <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                                  <span className="px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-md text-white text-[9px] font-mono font-bold">
                                    #{originalIndex + 1}
                                  </span>
                                  {photo.featured && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[9px] font-bold font-mono uppercase flex items-center gap-1 shadow-sm">
                                      <Star className="w-2.5 h-2.5 fill-black" />
                                      <span>Cover</span>
                                    </span>
                                  )}
                                  {photo.hidden && (
                                    <span className="px-1.5 py-0.5 rounded bg-zinc-800/90 text-zinc-300 text-[9px] font-bold font-mono uppercase flex items-center gap-1 border border-white/10">
                                      <EyeOff className="w-2.5 h-2.5" />
                                      <span>Hidden</span>
                                    </span>
                                  )}
                                </div>

                                {/* Dimension Badge */}
                                {photo.width && photo.height && (
                                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-md text-[9px] font-mono text-zinc-300">
                                    {photo.width}×{photo.height}
                                  </span>
                                )}
                              </div>

                              {/* Quick Toggles below thumbnail */}
                              <div className="grid grid-cols-2 gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdatePhoto(originalIndex, { featured: !photo.featured })
                                  }
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center gap-1 transition-all border ${
                                    photo.featured
                                      ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                                      : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                                  }`}
                                  title="Feature on Hero Cover Carousel"
                                >
                                  <Star
                                    className={`w-3 h-3 ${
                                      photo.featured ? 'fill-amber-400 text-amber-400' : 'text-zinc-500'
                                    }`}
                                  />
                                  <span>{photo.featured ? 'Featured' : 'Feature'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdatePhoto(originalIndex, { hidden: !photo.hidden })
                                  }
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center gap-1 transition-all border ${
                                    photo.hidden
                                      ? 'bg-zinc-900 border-white/10 text-zinc-500 hover:text-zinc-300'
                                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  }`}
                                  title={photo.hidden ? 'Click to Publish' : 'Click to Hide from Gallery'}
                                >
                                  {photo.hidden ? (
                                    <>
                                      <EyeOff className="w-3 h-3 text-zinc-500" />
                                      <span>Hidden</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3 h-3 text-emerald-400" />
                                      <span>Published</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {photo.url && (
                                <a
                                  href={photo.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="w-full px-2 py-1 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 text-[10px] font-mono text-zinc-400 hover:text-white transition-colors flex items-center justify-center gap-1 border border-white/5"
                                >
                                  <span>View on Pexels</span>
                                  <ExternalLink className="w-2.5 h-2.5 text-zinc-500" />
                                </a>
                              )}
                            </div>

                            {/* Full Photo Information Editor */}
                            <div className="flex-1 space-y-3.5 w-full">
                              {/* Row 1: Title and Date */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Title / Frame Headline
                                  </label>
                                  <input
                                    type="text"
                                    value={photo.title || ''}
                                    onChange={(e) =>
                                      handleUpdatePhoto(originalIndex, { title: e.target.value })
                                    }
                                    placeholder="e.g. Cathay Pacific A350-1000 Final Approach"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-medium focus:border-emerald-500/50"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Date / Year Taken
                                  </label>
                                  <input
                                    type="text"
                                    value={photo.date || ''}
                                    onChange={(e) =>
                                      handleUpdatePhoto(originalIndex, { date: e.target.value })
                                    }
                                    placeholder="e.g. Oct 2024"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-emerald-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 2: Story / Narrative Description */}
                              <div>
                                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center justify-between">
                                  <span>Story / Narrative / Composition Notes</span>
                                  <span className="text-[9px] text-zinc-500 lowercase">shown in lightbox</span>
                                </label>
                                <textarea
                                  rows={2}
                                  value={photo.description || ''}
                                  onChange={(e) =>
                                    handleUpdatePhoto(originalIndex, { description: e.target.value })
                                  }
                                  placeholder="Describe the moment, technical lighting context, aircraft registration, or architectural story..."
                                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white leading-relaxed resize-none focus:border-emerald-500/50"
                                />
                              </div>

                              {/* Row 3: Category & Location */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Category
                                  </label>
                                  <div className="space-y-1.5">
                                    <input
                                      type="text"
                                      value={photo.category || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { category: e.target.value })
                                      }
                                      placeholder="e.g. Aerospace & Aviation"
                                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:border-emerald-500/50"
                                    />
                                    {/* Quick category suggestion pills */}
                                    <div className="flex flex-wrap gap-1">
                                      {[
                                        'Sports & Live Action',
                                        'Aerospace & Aviation',
                                        'Architecture & Geometry',
                                        'Urban & Nocturne',
                                        'Nature & Textures',
                                      ].map((catPreset) => (
                                        <button
                                          key={catPreset}
                                          type="button"
                                          onClick={() =>
                                            handleUpdatePhoto(originalIndex, { category: catPreset })
                                          }
                                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                                            photo.category === catPreset
                                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                              : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-white/5'
                                          }`}
                                        >
                                          {catPreset.split('&')[0].trim()}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-amber-400" />
                                    <span>Location</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={photo.location || ''}
                                    onChange={(e) =>
                                      handleUpdatePhoto(originalIndex, { location: e.target.value })
                                    }
                                    placeholder="e.g. Hong Kong SAR (HKG)"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:border-emerald-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 4: Camera & EXIF details */}
                              <div className="pt-2 border-t border-white/5">
                                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-2">
                                  Camera EXIF & Optical Details
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Camera</label>
                                    <input
                                      type="text"
                                      value={photo.camera || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { camera: e.target.value })
                                      }
                                      placeholder="Sony A7 IV"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Lens</label>
                                    <input
                                      type="text"
                                      value={photo.lens || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { lens: e.target.value })
                                      }
                                      placeholder="FE 24-70 GM"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Focal</label>
                                    <input
                                      type="text"
                                      value={photo.focalLength || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { focalLength: e.target.value })
                                      }
                                      placeholder="50mm"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200 font-mono"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Aperture</label>
                                    <input
                                      type="text"
                                      value={photo.aperture || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { aperture: e.target.value })
                                      }
                                      placeholder="f/2.8"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200 font-mono"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Shutter</label>
                                    <input
                                      type="text"
                                      value={photo.shutterSpeed || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { shutterSpeed: e.target.value })
                                      }
                                      placeholder="1/500s"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200 font-mono"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">ISO</label>
                                    <input
                                      type="text"
                                      value={photo.iso || ''}
                                      onChange={(e) =>
                                        handleUpdatePhoto(originalIndex, { iso: e.target.value })
                                      }
                                      placeholder="100"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200 font-mono"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Card Action Controls & Status */}
                              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                                <div className="text-[11px] font-mono flex items-center gap-2">
                                  {photo.hidden ? (
                                    <span className="text-zinc-500 flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
                                      <span>Hidden from Public Gallery</span>
                                    </span>
                                  ) : (
                                    <span className="text-emerald-400 flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                      <span>Published on Public Gallery</span>
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleMovePhoto(originalIndex, 'up')}
                                    disabled={originalIndex === 0}
                                    className="p-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-20 hover:border-white/20 transition-all"
                                    title="Move Earlier in Gallery"
                                  >
                                    <MoveUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMovePhoto(originalIndex, 'down')}
                                    disabled={originalIndex === (data.photos?.length || 0) - 1}
                                    className="p-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-20 hover:border-white/20 transition-all"
                                    title="Move Later in Gallery"
                                  >
                                    <MoveDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePhoto(originalIndex)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 ml-1.5 transition-all"
                                    title="Delete Photo Frame"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* CURATED MOTION & VIDEOS SECTION */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Film className="w-4 h-4 text-pink-400" />
                      <span>Curated Videos &amp; Reels (@sv.snap) ({data.videos?.length || 0})</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Showcase aviation reels, MP4 videos, Instagram links, and cinematic footage alongside your photos.
                    </p>
                  </div>

                  {/* Quick Actions: Sync Behold & Quick Add Video */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncBehold}
                      disabled={syncingBehold}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-pink-500/30 hover:border-pink-500 text-pink-400 hover:text-pink-300 text-xs font-semibold transition-all disabled:opacity-50 shrink-0 shadow-sm"
                      title="Sync Reels directly from Behold.so (@sv.snap)"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingBehold ? 'animate-spin' : ''}`} />
                      <span>{syncingBehold ? 'Syncing...' : 'Sync from Behold'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newVideoUrl}
                        onChange={(e) => setNewVideoUrl(e.target.value)}
                        placeholder="Paste Instagram Reel or MP4 URL..."
                        className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white min-w-[200px]"
                      />
                      <button
                        type="button"
                        onClick={handleAddVideo}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 text-white text-xs font-semibold transition-all shrink-0 shadow-md"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Video Frame</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Filter and Search Bar for Videos */}
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                  <div className="flex flex-1 items-center gap-2">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={videoSearchQuery}
                        onChange={(e) => setVideoSearchQuery(e.target.value)}
                        placeholder="Search videos by title, story, category, camera, location..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white placeholder-zinc-500 focus:border-pink-500/50"
                      />
                      {videoSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setVideoSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-white"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <select
                      value={videoCategoryFilter}
                      onChange={(e) => setVideoCategoryFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-zinc-300 font-mono"
                    >
                      <option value="all">All Video Categories</option>
                      {Array.from(
                        new Set(
                          (data.videos || [])
                            .map((v) => v.category)
                            .filter((c): c is string => Boolean(c))
                        )
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-3">
                    <span>
                      Showing{' '}
                      <strong className="text-white">
                        {(data.videos || []).filter((v) => {
                          if (
                            videoCategoryFilter !== 'all' &&
                            (v.category || '').toLowerCase() !== videoCategoryFilter.toLowerCase()
                          ) {
                            return false;
                          }
                          if (videoSearchQuery.trim()) {
                            const q = videoSearchQuery.toLowerCase();
                            const match =
                              (v.title || '').toLowerCase().includes(q) ||
                              (v.description || '').toLowerCase().includes(q) ||
                              (v.category || '').toLowerCase().includes(q) ||
                              (v.camera || '').toLowerCase().includes(q) ||
                              (v.location || '').toLowerCase().includes(q);
                            if (!match) return false;
                          }
                          return true;
                        }).length}
                      </strong>{' '}
                      of {data.videos?.length || 0} videos
                    </span>
                    {(data.videos || []).some((v) => v.hidden) && (
                      <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full text-[10px]">
                        {(data.videos || []).filter((v) => v.hidden).length} hidden
                      </span>
                    )}
                  </div>
                </div>

                {/* Videos List */}
                {(!data.videos || data.videos.length === 0) ? (
                  <div className="text-center py-12 text-xs text-zinc-500 font-mono">
                    No videos added yet. Click &quot;Add Video Frame&quot; above to link your first Instagram Reel or MP4 motion piece.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(data.videos || [])
                      .map((video, originalIndex) => ({ video, originalIndex }))
                      .filter(({ video }) => {
                        if (
                          videoCategoryFilter !== 'all' &&
                          (video.category || '').toLowerCase() !== videoCategoryFilter.toLowerCase()
                        ) {
                          return false;
                        }
                        if (videoSearchQuery.trim()) {
                          const q = videoSearchQuery.toLowerCase();
                          const match =
                            (video.title || '').toLowerCase().includes(q) ||
                            (video.description || '').toLowerCase().includes(q) ||
                            (video.category || '').toLowerCase().includes(q) ||
                            (video.camera || '').toLowerCase().includes(q) ||
                            (video.location || '').toLowerCase().includes(q);
                          if (!match) return false;
                        }
                        return true;
                      })
                      .map(({ video, originalIndex }) => (
                        <div
                          key={video.id || originalIndex}
                          className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                            video.hidden
                              ? 'bg-zinc-950/60 border-white/5 opacity-70'
                              : 'bg-zinc-950 border-white/10 shadow-sm'
                          }`}
                        >
                          <div className="flex flex-col lg:flex-row gap-5 items-start">
                            {/* Poster / Video Preview */}
                            <div className="w-full lg:w-48 shrink-0 space-y-2">
                              <div className="w-full h-36 rounded-xl overflow-hidden bg-zinc-900 border border-white/10 relative group">
                                {video.posterUrl ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={video.posterUrl}
                                    alt={video.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-zinc-950 flex items-center justify-center">
                                    <Film className="w-8 h-8 text-zinc-700" />
                                  </div>
                                )}

                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <div className="w-9 h-9 rounded-full bg-white/90 text-black flex items-center justify-center shadow-lg">
                                    <Play className="w-4 h-4 fill-black ml-0.5" />
                                  </div>
                                </div>

                                {/* Top Badges */}
                                <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                                  <span className="px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-md text-white text-[9px] font-mono font-bold">
                                    #{originalIndex + 1}
                                  </span>
                                  {video.featured && (
                                    <span className="px-1.5 py-0.5 rounded bg-pink-500 text-white text-[9px] font-bold font-mono uppercase flex items-center gap-1 shadow-sm">
                                      <Star className="w-2.5 h-2.5 fill-white" />
                                      <span>Cover</span>
                                    </span>
                                  )}
                                  {video.hidden && (
                                    <span className="px-1.5 py-0.5 rounded bg-zinc-800/90 text-zinc-300 text-[9px] font-bold font-mono uppercase flex items-center gap-1 border border-white/10">
                                      <EyeOff className="w-2.5 h-2.5" />
                                      <span>Hidden</span>
                                    </span>
                                  )}
                                </div>

                                {video.duration && (
                                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-md text-[9px] font-mono text-zinc-300">
                                    {video.duration}
                                  </span>
                                )}
                              </div>

                              {/* Toggles below thumbnail */}
                              <div className="grid grid-cols-2 gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateVideo(originalIndex, { featured: !video.featured })
                                  }
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center gap-1 transition-all border ${
                                    video.featured
                                      ? 'bg-pink-500/15 border-pink-500/40 text-pink-300'
                                      : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                                  }`}
                                  title="Feature on Hero Cover"
                                >
                                  <Star
                                    className={`w-3 h-3 ${
                                      video.featured ? 'fill-pink-400 text-pink-400' : 'text-zinc-500'
                                    }`}
                                  />
                                  <span>{video.featured ? 'Featured' : 'Feature'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateVideo(originalIndex, { hidden: !video.hidden })
                                  }
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center gap-1 transition-all border ${
                                    video.hidden
                                      ? 'bg-zinc-900 border-white/10 text-zinc-500 hover:text-zinc-300'
                                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  }`}
                                  title={video.hidden ? 'Click to Publish' : 'Click to Hide'}
                                >
                                  {video.hidden ? (
                                    <>
                                      <EyeOff className="w-3 h-3 text-zinc-500" />
                                      <span>Hidden</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3 h-3 text-emerald-400" />
                                      <span>Published</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {video.instagramUrl && (
                                <a
                                  href={video.instagramUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="w-full px-2 py-1 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 text-[10px] font-mono text-zinc-400 hover:text-pink-400 transition-colors flex items-center justify-center gap-1 border border-white/5"
                                >
                                  <Instagram className="w-3 h-3 text-pink-400" />
                                  <span>Open on @sv.snap</span>
                                  <ExternalLink className="w-2.5 h-2.5 text-zinc-500" />
                                </a>
                              )}
                            </div>

                            {/* Full Video Information Editor */}
                            <div className="flex-1 space-y-3.5 w-full">
                              {/* Row 1: Title, Aspect Ratio & Duration */}
                              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Video Title / Headline
                                  </label>
                                  <input
                                    type="text"
                                    value={video.title || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { title: e.target.value })
                                    }
                                    placeholder="e.g. A350-1000 High-Speed Flare & Touchdown"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-medium focus:border-pink-500/50"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Aspect Ratio
                                  </label>
                                  <select
                                    value={video.aspectRatio || '9:16'}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, {
                                        aspectRatio: e.target.value as any,
                                      })
                                    }
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                                  >
                                    <option value="9:16">9:16 Vertical Reel</option>
                                    <option value="16:9">16:9 Cinema Widescreen</option>
                                    <option value="1:1">1:1 Square</option>
                                    <option value="4:5">4:5 Portrait</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Duration / Timestamp
                                  </label>
                                  <input
                                    type="text"
                                    value={video.duration || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { duration: e.target.value })
                                    }
                                    placeholder="0:30 or Reel"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-pink-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 2: Stream URLs */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center justify-between">
                                    <span>Video Stream URL (MP4, WebM, or Video Link)</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={video.videoUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { videoUrl: e.target.value })
                                    }
                                    placeholder="https://.../video.mp4 or Instagram Reel URL"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-pink-500/50"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center gap-1">
                                    <Instagram className="w-3 h-3 text-pink-400" />
                                    <span>Direct Instagram Reel Link (@sv.snap)</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={video.instagramUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { instagramUrl: e.target.value })
                                    }
                                    placeholder="https://www.instagram.com/reel/..."
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-pink-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 3: Poster & Story Description */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Cover Poster Image URL
                                  </label>
                                  <input
                                    type="text"
                                    value={video.posterUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { posterUrl: e.target.value })
                                    }
                                    placeholder="https://.../cover.jpg"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-pink-500/50"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Story &amp; Cinematography Notes
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={video.description || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { description: e.target.value })
                                    }
                                    placeholder="Story behind the clip, audio grading, technical approach..."
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white leading-relaxed resize-none focus:border-pink-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 4: Category, Location, Date */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Category
                                  </label>
                                  <input
                                    type="text"
                                    value={video.category || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { category: e.target.value })
                                    }
                                    placeholder="Aerospace & Aviation"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:border-pink-500/50"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-amber-400" />
                                    <span>Location</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={video.location || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { location: e.target.value })
                                    }
                                    placeholder="Hong Kong SAR (HKG)"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:border-pink-500/50"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Date Taken
                                  </label>
                                  <input
                                    type="text"
                                    value={video.date || ''}
                                    onChange={(e) =>
                                      handleUpdateVideo(originalIndex, { date: e.target.value })
                                    }
                                    placeholder="Oct 2024"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-pink-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 5: Specs strip (Camera, Lens, Resolution, FPS) */}
                              <div className="pt-2 border-t border-white/5">
                                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-2">
                                  Camera Optics &amp; Video Specs
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Camera</label>
                                    <input
                                      type="text"
                                      value={video.camera || ''}
                                      onChange={(e) =>
                                        handleUpdateVideo(originalIndex, { camera: e.target.value })
                                      }
                                      placeholder="Sony A7 IV"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Lens</label>
                                    <input
                                      type="text"
                                      value={video.lens || ''}
                                      onChange={(e) =>
                                        handleUpdateVideo(originalIndex, { lens: e.target.value })
                                      }
                                      placeholder="FE 200-600 GM"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">Resolution</label>
                                    <input
                                      type="text"
                                      value={video.resolution || ''}
                                      onChange={(e) =>
                                        handleUpdateVideo(originalIndex, { resolution: e.target.value })
                                      }
                                      placeholder="4K 60fps"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200 font-mono"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-mono text-zinc-500 uppercase">FPS / Mode</label>
                                    <input
                                      type="text"
                                      value={video.fps || ''}
                                      onChange={(e) =>
                                        handleUpdateVideo(originalIndex, { fps: e.target.value })
                                      }
                                      placeholder="60fps Log"
                                      className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] text-zinc-200 font-mono"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Card Action Controls & Status */}
                              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                                <div className="text-[11px] font-mono flex items-center gap-2">
                                  {video.hidden ? (
                                    <span className="text-zinc-500 flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
                                      <span>Hidden from Public Gallery</span>
                                    </span>
                                  ) : (
                                    <span className="text-pink-400 flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-pink-400"></span>
                                      <span>Published on Motion Gallery</span>
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleMoveVideo(originalIndex, 'up')}
                                    disabled={originalIndex === 0}
                                    className="p-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-20 hover:border-white/20 transition-all"
                                    title="Move Earlier in Gallery"
                                  >
                                    <MoveUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveVideo(originalIndex, 'down')}
                                    disabled={originalIndex === (data.videos?.length || 0) - 1}
                                    className="p-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-20 hover:border-white/20 transition-all"
                                    title="Move Later in Gallery"
                                  >
                                    <MoveDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteVideo(originalIndex)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 ml-1.5 transition-all"
                                    title="Delete Video Frame"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: 3D CAD MODELS & LAB */}
          {activeTab === 'cad' && (
            <div className="space-y-6">
              {/* Header & Global Settings Card */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Box className="w-4 h-4 text-cyan-400" />
                      <span>3D CAD Models &amp; Assemblies ({data.models?.length || 0})</span>
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Manage interactive 3D WebGL models, SolidWorks / Fusion 360 assemblies, and engineering specs.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="/cad"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 hover:border-cyan-500/40 text-xs text-cyan-400 font-mono transition-all"
                    >
                      <span>View Live 3D Lab</span>
                      <ExternalLink className="w-3 h-3 text-cyan-400" />
                    </a>

                    <button
                      type="button"
                      onClick={handleAddModel}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white text-xs font-semibold transition-all shrink-0 shadow-md"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add 3D Model</span>
                    </button>
                  </div>
                </div>

                {/* Settings inputs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">CAD Page Headline</label>
                    <input
                      type="text"
                      value={data.cadSettings?.title || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          cadSettings: {
                            ...data.cadSettings,
                            title: e.target.value,
                            subtitle: data.cadSettings?.subtitle || '',
                          },
                        })
                      }
                      placeholder="CAD Lab & Mechanical Assemblies"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">CAD Page Subtitle</label>
                    <input
                      type="text"
                      value={data.cadSettings?.subtitle || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          cadSettings: {
                            ...data.cadSettings,
                            title: data.cadSettings?.title || 'CAD Lab & Mechanical Assemblies',
                            subtitle: e.target.value,
                          },
                        })
                      }
                      placeholder="Interactive 3D WebGL models, rocketry recovery modules, and precision aerospace hardware..."
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#fa6400] mb-1 uppercase font-bold flex items-center justify-between">
                      <span>Printables Maker Profile</span>
                    </label>
                    <input
                      type="text"
                      value={data.cadSettings?.printablesProfileUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          cadSettings: {
                            ...data.cadSettings,
                            title: data.cadSettings?.title || 'CAD Lab & Mechanical Assemblies',
                            subtitle: data.cadSettings?.subtitle || '',
                            printablesProfileUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://www.printables.com/@shreyaan"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:border-orange-500/50"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.cadSettings?.enableDownloads !== false}
                      onChange={(e) =>
                        setData({
                          ...data,
                          cadSettings: {
                            title: data.cadSettings?.title || 'CAD Lab & Mechanical Assemblies',
                            subtitle: data.cadSettings?.subtitle || '',
                            enableDownloads: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded accent-cyan-500"
                    />
                    <span>Allow Visitors to Download CAD Files (when link is provided)</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(data.cadSettings?.wireframeDefault)}
                      onChange={(e) =>
                        setData({
                          ...data,
                          cadSettings: {
                            title: data.cadSettings?.title || 'CAD Lab & Mechanical Assemblies',
                            subtitle: data.cadSettings?.subtitle || '',
                            enableDownloads: data.cadSettings?.enableDownloads ?? true,
                            wireframeDefault: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 rounded accent-cyan-500"
                    />
                    <span>Default Viewport to CAD Wireframe Topology Mode</span>
                  </label>
                </div>
              </div>

              {/* Direct STL / GLTF Drag & Drop Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDraggingCad(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDraggingCad(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDraggingCad(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleDropCadFiles(e.dataTransfer.files);
                  }
                }}
                className={`relative rounded-3xl p-6 sm:p-8 transition-all border-2 border-dashed text-center flex flex-col items-center justify-center gap-3 cursor-pointer group ${
                  isDraggingCad
                    ? 'border-cyan-400 bg-cyan-500/15 scale-[1.01] shadow-[0_0_30px_rgba(6,182,212,0.25)]'
                    : 'border-white/10 hover:border-cyan-500/40 bg-zinc-950/60 hover:bg-zinc-900/50'
                }`}
              >
                <input
                  type="file"
                  accept=".stl,.glb,.gltf,.step,.stp"
                  multiple
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleDropCadFiles(e.target.files);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />

                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isDraggingCad
                      ? 'bg-cyan-400 text-black scale-110 shadow-lg shadow-cyan-500/50'
                      : 'bg-zinc-900 text-cyan-400 border border-white/10 group-hover:scale-105 group-hover:border-cyan-500/40'
                  }`}
                >
                  {cadUploadProgress.uploading ? (
                    <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>

                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-semibold text-white">
                    {cadUploadProgress.uploading
                      ? `Uploading ${cadUploadProgress.fileName}...`
                      : isDraggingCad
                      ? 'Release to upload & initialize 3D CAD model'
                      : 'Drag & Drop 3D CAD files (.STL, .GLB, .GLTF) here'}
                  </p>
                  <p className="text-xs text-zinc-400 font-mono">
                    {cadUploadProgress.uploading
                      ? 'Processing geometry and saving model to CMS...'
                      : 'or click to browse directly from Autodesk Fusion 360 / SolidWorks (multi-file supported)'}
                  </p>
                </div>

                {cadUploadProgress.uploading && (
                  <div className="w-full max-w-xs h-1.5 rounded-full bg-zinc-800 overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300 rounded-full"
                      style={{ width: `${cadUploadProgress.progressPercent}%` }}
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[10px] font-mono text-zinc-500">
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-cyan-300">.STL (Binary/ASCII)</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-purple-300">.GLB (Binary glTF)</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-emerald-300">.GLTF</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-amber-300">Instant Live Preview</span>
                </div>
              </div>

              {/* Filter and Search Bar for Models */}
              <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                  <div className="flex flex-1 items-center gap-2">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={modelSearchQuery}
                        onChange={(e) => setModelSearchQuery(e.target.value)}
                        placeholder="Search 3D models by title, material, software, category..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white placeholder-zinc-500 focus:border-cyan-500/50"
                      />
                      {modelSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setModelSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-white"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <select
                      value={modelCategoryFilter}
                      onChange={(e) => setModelCategoryFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-zinc-300 font-mono"
                    >
                      <option value="all">All CAD Categories</option>
                      {Array.from(
                        new Set(
                          (data.models || [])
                            .map((m) => m.category)
                            .filter((c): c is string => Boolean(c))
                        )
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-[11px] font-mono text-zinc-400">
                    Showing <strong className="text-white">{(data.models || []).length}</strong> models
                  </div>
                </div>

                {/* Models List */}
                {(!data.models || data.models.length === 0) ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingCad(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingCad(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingCad(false);
                      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        handleDropCadFiles(e.dataTransfer.files);
                      }
                    }}
                    className={`text-center py-12 px-4 rounded-2xl transition-all border space-y-4 ${
                      isDraggingCad
                        ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                        : 'bg-zinc-950/40 border-white/5'
                    }`}
                  >
                    <Box className="w-10 h-10 text-cyan-400 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">No 3D models added yet.</p>
                      <p className="text-xs text-zinc-400 font-mono">
                        Drag &amp; drop an .stl or .glb file anywhere into this box, or load sample assemblies.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleAddModel}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white text-xs font-semibold shadow-md transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add 3D Model</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const sampleModels: CADModelItem[] = [
                            {
                              id: 'cad-1',
                              title: 'Astrix Dual-Deploy Recovery Avionics Module',
                              description: 'Precision dual-deployment parachute ejection bay engineered for the Astrix Rocketry vehicle.',
                              category: 'Aerospace & Rocketry',
                              modelUrl: 'procedural:avionics-bay',
                              format: 'glb',
                              thumbnailUrl: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?w=800&auto=format&fit=crop&q=80',
                              cadSoftware: 'SolidWorks 2024',
                              material: 'Carbon Fiber / 6061-T6 Al Standoffs',
                              manufacturing: 'CNC Turning & Waterjet Bulkheads',
                              tolerances: '±0.05 mm',
                              mass: '340 g',
                              dimensions: 'Ø 98 mm × 220 mm',
                              downloadUrl: '',
                              printablesUrl: '',
                              upAxis: 'y',
                              featured: true,
                              hidden: false,
                              order: 1,
                            },
                            {
                              id: 'cad-2',
                              title: 'Supersonic Aerodynamic Fin Can Assembly',
                              description: 'Structural fin can assembly with slotted 4-fin retention sleeves and motor casing retaining ring.',
                              category: 'Aerospace & Rocketry',
                              modelUrl: 'procedural:fin-can',
                              format: 'glb',
                              thumbnailUrl: 'https://images.unsplash.com/photo-1517976487502-5f657a8bf606?w=800&auto=format&fit=crop&q=80',
                              cadSoftware: 'SolidWorks & ANSYS Fluent',
                              material: '6061-T6 Billet Aluminum & G10 Fins',
                              manufacturing: '4-Axis CNC Milling',
                              tolerances: '±0.02 mm',
                              mass: '580 g',
                              dimensions: 'Ø 102 mm × 310 mm',
                              downloadUrl: '',
                              printablesUrl: '',
                              upAxis: 'y',
                              featured: false,
                              hidden: false,
                              order: 2,
                            },
                            {
                              id: 'cad-3',
                              title: 'Two-Axis Precision Sensor Gimbal',
                              description: 'Ultra-compact, low-backlash dual-axis gimbal mechanism engineered for high-g vibration isolation.',
                              category: 'Robotics & Mechanisms',
                              modelUrl: 'procedural:sensor-gimbal',
                              format: 'stl',
                              thumbnailUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
                              cadSoftware: 'Autodesk Fusion 360',
                              material: 'Anodized 7075-T6 Al & Titanium Fasteners',
                              manufacturing: '5-Axis CNC & Wire EDM',
                              tolerances: '±0.015 mm',
                              mass: '165 g',
                              dimensions: '85 × 72 × 55 mm',
                              downloadUrl: '',
                              printablesUrl: 'https://www.printables.com',
                              upAxis: 'z',
                              featured: false,
                              hidden: false,
                              order: 3,
                            },
                            {
                              id: 'cad-4-frame',
                              title: 'Structural Airframe & Electronics Chassis',
                              description: 'High-precision aerospace airframe frame engineered in Autodesk Fusion 360 with internal mounting bulkheads.',
                              category: 'Aerospace & Rocketry',
                              modelUrl: '/models/Frame.stl',
                              format: 'stl',
                              thumbnailUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
                              cadSoftware: 'Autodesk Fusion 360',
                              material: 'PETG-CF / Carbon Reinforced',
                              manufacturing: 'High-Precision 3D Slicing & Direct Additive',
                              tolerances: '±0.1 mm',
                              mass: '185 g',
                              dimensions: '140 × 140 × 65 mm',
                              downloadUrl: '/models/Frame.stl',
                              printablesUrl: '',
                              upAxis: 'z',
                              featured: false,
                              hidden: false,
                              order: 4,
                            },
                          ];
                          setData({
                            ...data,
                            models: sampleModels,
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 hover:border-white/20 text-xs font-mono text-zinc-300 hover:text-white transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Load Sample Rocketry Models</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(data.models || [])
                      .map((model, originalIndex) => ({ model, originalIndex }))
                      .filter(({ model }) => {
                        if (
                          modelCategoryFilter !== 'all' &&
                          (model.category || '').toLowerCase() !== modelCategoryFilter.toLowerCase()
                        ) {
                          return false;
                        }
                        if (modelSearchQuery.trim()) {
                          const q = modelSearchQuery.toLowerCase();
                          const match =
                            (model.title || '').toLowerCase().includes(q) ||
                            (model.description || '').toLowerCase().includes(q) ||
                            (model.category || '').toLowerCase().includes(q) ||
                            (model.cadSoftware || '').toLowerCase().includes(q) ||
                            (model.material || '').toLowerCase().includes(q);
                          if (!match) return false;
                        }
                        return true;
                      })
                      .map(({ model, originalIndex }) => (
                        <div
                          key={model.id || originalIndex}
                          className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                            model.hidden
                              ? 'bg-zinc-950/60 border-white/5 opacity-70'
                              : 'bg-zinc-950 border-white/10 shadow-sm'
                          }`}
                        >
                          <div className="flex flex-col lg:flex-row gap-5 items-start">
                            {/* Model Thumbnail Badge & Actions */}
                            <div className="w-full lg:w-44 shrink-0 space-y-2">
                              <div className="w-full h-32 rounded-xl overflow-hidden bg-zinc-900 border border-white/10 relative group flex items-center justify-center">
                                {model.thumbnailUrl ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={model.thumbnailUrl}
                                    alt={model.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-[#07090e] flex flex-col items-center justify-center gap-1.5 text-zinc-500">
                                    <Box className="w-8 h-8 text-cyan-400" />
                                    <span className="text-[10px] font-mono text-zinc-400 uppercase">3D CAD Model</span>
                                  </div>
                                )}

                                {/* Top Badges */}
                                <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
                                  <span className="px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-md text-white text-[9px] font-mono font-bold">
                                    #{originalIndex + 1}
                                  </span>
                                  {model.featured && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-black text-[9px] font-bold font-mono uppercase flex items-center gap-0.5 shadow-sm">
                                      <Star className="w-2.5 h-2.5 fill-black" />
                                      <span>Cover</span>
                                    </span>
                                  )}
                                  {model.hidden && (
                                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[9px] font-bold font-mono uppercase flex items-center gap-1">
                                      <EyeOff className="w-2.5 h-2.5" />
                                      <span>Hidden</span>
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Toggles below thumbnail */}
                              <div className="grid grid-cols-2 gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateModel(originalIndex, { featured: !model.featured })
                                  }
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center gap-1 transition-all border ${
                                    model.featured
                                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                      : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                                  }`}
                                  title="Feature as hero 3D model"
                                >
                                  <Star
                                    className={`w-3 h-3 ${
                                      model.featured ? 'fill-amber-400 text-amber-400' : 'text-zinc-500'
                                    }`}
                                  />
                                  <span>{model.featured ? 'Featured' : 'Feature'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateModel(originalIndex, { hidden: !model.hidden })
                                  }
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center gap-1 transition-all border ${
                                    model.hidden
                                      ? 'bg-zinc-900 border-white/10 text-zinc-500 hover:text-zinc-300'
                                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  }`}
                                  title={model.hidden ? 'Click to Publish' : 'Click to Hide'}
                                >
                                  {model.hidden ? (
                                    <>
                                      <EyeOff className="w-3 h-3 text-zinc-500" />
                                      <span>Hidden</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3 h-3 text-emerald-400" />
                                      <span>Published</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Full Model Information Editor */}
                            <div className="flex-1 space-y-3.5 w-full">
                              {/* Row 1: Title, Category, CAD Software */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Assembly Title / Headline
                                  </label>
                                  <input
                                    type="text"
                                    value={model.title || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { title: e.target.value })
                                    }
                                    placeholder="e.g. Astrix Dual-Deploy Recovery Avionics Bay"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-medium focus:border-cyan-500/50"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Category
                                  </label>
                                  <input
                                    type="text"
                                    value={model.category || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { category: e.target.value })
                                    }
                                    placeholder="Aerospace & Rocketry"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:border-cyan-500/50"
                                  />
                                </div>
                              </div>

                              {/* Row 2: Model URL, Quick Upload, 3D Format & Orientation */}
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-6">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center justify-between">
                                    <span>3D Model URL (.glb, .stl, or procedural:identifier)</span>
                                  </label>
                                  <div
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                        handleDropCadFiles([e.dataTransfer.files[0]], originalIndex);
                                      }
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <input
                                      type="text"
                                      value={model.modelUrl || ''}
                                      onChange={(e) =>
                                        handleUpdateModel(originalIndex, { modelUrl: e.target.value })
                                      }
                                      placeholder="/models/part.stl or procedural:avionics-bay"
                                      className="flex-1 px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-cyan-500/50"
                                    />
                                    <label
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-mono text-cyan-300 cursor-pointer transition-all shrink-0"
                                      title="Upload or drag & drop an .stl or .glb file from Fusion 360 directly"
                                    >
                                      <Upload className="w-3.5 h-3.5" />
                                      <span>
                                        {uploadingCadIndex === originalIndex ? 'Uploading...' : 'Upload STL'}
                                      </span>
                                      <input
                                        type="file"
                                        accept=".stl,.glb,.gltf,.step,.stp"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) handleUploadCadFile(originalIndex, file);
                                        }}
                                        className="hidden"
                                      />
                                    </label>
                                  </div>
                                  <p className="text-[10px] text-zinc-500 font-mono mt-1">
                                    Tip: Drag &amp; drop an STL directly here, select a file, or place files in <code className="text-zinc-400">public/models/</code>.
                                  </p>
                                </div>

                                <div className="sm:col-span-3">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Format
                                  </label>
                                  <select
                                    value={model.format || 'stl'}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, {
                                        format: e.target.value as any,
                                      })
                                    }
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                                  >
                                    <option value="stl">STL (Raw Fusion 360 Mesh)</option>
                                    <option value="glb">GLB / glTF (PBR Assembly)</option>
                                    <option value="gltf">glTF JSON</option>
                                  </select>
                                </div>

                                <div className="sm:col-span-3">
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Coordinate Orientation
                                  </label>
                                  <select
                                    value={model.upAxis || 'z'}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, {
                                        upAxis: e.target.value as any,
                                      })
                                    }
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                                  >
                                    <option value="z">Z-Up (Autodesk Fusion 360)</option>
                                    <option value="y">Y-Up (SolidWorks / Standard)</option>
                                  </select>
                                </div>
                              </div>

                              {/* Row 3: Material, Manufacturing, Tolerances */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    CAD Software
                                  </label>
                                  <input
                                    type="text"
                                    value={model.cadSoftware || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { cadSoftware: e.target.value })
                                    }
                                    placeholder="Autodesk Fusion 360"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Material Specification
                                  </label>
                                  <input
                                    type="text"
                                    value={model.material || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { material: e.target.value })
                                    }
                                    placeholder="Carbon Fiber / 6061-T6 Al"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Tolerances
                                  </label>
                                  <input
                                    type="text"
                                    value={model.tolerances || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { tolerances: e.target.value })
                                    }
                                    placeholder="±0.05 mm"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                                  />
                                </div>
                              </div>

                              {/* Row 4: Manufacturing, Mass, Dimensions */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Manufacturing
                                  </label>
                                  <input
                                    type="text"
                                    value={model.manufacturing || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { manufacturing: e.target.value })
                                    }
                                    placeholder="FDM 3D Printing / CNC Milling"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Mass
                                  </label>
                                  <input
                                    type="text"
                                    value={model.mass || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { mass: e.target.value })
                                    }
                                    placeholder="340 g"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                    Dimensions
                                  </label>
                                  <input
                                    type="text"
                                    value={model.dimensions || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { dimensions: e.target.value })
                                    }
                                    placeholder="Ø 98 mm × 220 mm"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                                  />
                                </div>
                              </div>

                              {/* Row 5: Printables Listing URL & Direct CAD Download Link */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-orange-500/[0.04] border border-orange-500/20">
                                <div>
                                  <label className="block text-[10px] font-mono text-[#fa6400] font-bold uppercase mb-1 flex items-center justify-between">
                                    <span className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#fa6400]" />
                                      <span>Printables.com Listing URL</span>
                                    </span>
                                    {model.printablesUrl && (
                                      <a
                                        href={model.printablesUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[10px] text-orange-400 hover:underline flex items-center gap-1 normal-case font-normal"
                                      >
                                        <span>Test Listing</span>
                                        <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    )}
                                  </label>
                                  <input
                                    type="text"
                                    value={model.printablesUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { printablesUrl: e.target.value })
                                    }
                                    placeholder="https://www.printables.com/model/12345-rocket-avionics-bay"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-orange-500/50"
                                  />
                                  <p className="text-[10px] text-zinc-500 mt-1">
                                    When provided, the &quot;Download&quot; button on the CAD showcase links directly to this Printables release.
                                  </p>
                                </div>

                                <div>
                                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1 flex items-center justify-between">
                                    <span>Direct CAD File Link (Optional STEP / STL)</span>
                                    {model.downloadUrl && (
                                      <a
                                        href={model.downloadUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 normal-case font-normal"
                                      >
                                        <span>Test Link</span>
                                        <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    )}
                                  </label>
                                  <input
                                    type="text"
                                    value={model.downloadUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateModel(originalIndex, { downloadUrl: e.target.value })
                                    }
                                    placeholder="https://.../assembly.step or /models/part.stl"
                                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-mono focus:border-cyan-500/50"
                                  />
                                  <p className="text-[10px] text-zinc-500 mt-1">
                                    Direct file download fallback or secondary CAD package link.
                                  </p>
                                </div>
                              </div>

                              {/* Row 5: Description */}
                              <div>
                                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                                  Engineering Design Description &amp; Notes
                                </label>
                                <textarea
                                  rows={2}
                                  value={model.description || ''}
                                  onChange={(e) =>
                                    handleUpdateModel(originalIndex, { description: e.target.value })
                                  }
                                  placeholder="Mechanism kinematics, flight aerodynamic requirements, dual-deploy altimeter housing..."
                                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white leading-relaxed resize-none focus:border-cyan-500/50"
                                />
                              </div>

                              {/* Card Action Controls & Status */}
                              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleMoveModel(originalIndex, 'up')}
                                    disabled={originalIndex === 0}
                                    className="p-1 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                                    title="Move Model Up"
                                  >
                                    <MoveUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveModel(originalIndex, 'down')}
                                    disabled={originalIndex === (data.models || []).length - 1}
                                    className="p-1 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                                    title="Move Model Down"
                                  >
                                    <MoveDown className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="text-[10px] font-mono text-zinc-500 pl-1">
                                    ID: {model.id}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteModel(originalIndex)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Remove Assembly</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: SECTION FLOW & TOGGLES */}
          {activeTab === 'flow' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Homepage Flow & Order</h2>
                <p className="text-xs text-zinc-400">
                  Reorder which sections appear first, second, or third, and toggle their visibility.
                </p>
              </div>

              {/* Section Visibility Toggles */}
              <div className="space-y-3">
                <span className="text-xs font-mono text-zinc-400 uppercase">Section Visibility Toggles</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: 'heroMetrics', label: 'Hero Metrics Counters' },
                    { key: 'projects', label: 'Selected Works & Projects' },
                    { key: 'skills', label: 'Technical Capabilities Matrix' },
                    { key: 'experience', label: 'Experience & Milestones' },
                    { key: 'education', label: 'Education & Academics' },
                    { key: 'certifications', label: 'Certifications & Honors' },
                    { key: 'terminalCard', label: 'Interactive Terminal CLI' },
                    { key: 'contact', label: 'Contact & Inquiries' },
                  ].map((sec) => (
                    <div
                      key={sec.key}
                      className="p-3.5 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-between"
                    >
                      <span className="text-xs font-medium text-white">{sec.label}</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(settings.sectionVisibility as any)?.[sec.key] !== false}
                          onChange={(e) => {
                            setData({
                              ...data,
                              settings: {
                                ...data.settings,
                                sectionVisibility: {
                                  ...data.settings.sectionVisibility,
                                  [sec.key]: e.target.checked,
                                },
                              },
                            });
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white peer-checked:after:bg-black"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section-Specific Display Options */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <span className="text-xs font-mono text-zinc-400 uppercase">
                  Section Presentation Options
                </span>
                <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Projects: Show Card Images
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      Display visual image banners on project cards on the homepage.
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={data.settings?.showProjectImages !== false}
                      onChange={(e) => {
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            showProjectImages: e.target.checked,
                          },
                        });
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white peer-checked:after:bg-black"></div>
                  </label>
                </div>
              </div>

              {/* Section Sequence Order */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <span className="text-xs font-mono text-zinc-400 uppercase">
                  Homepage Section Vertical Sequence (Drag / Up & Down)
                </span>
                <div className="space-y-2">
                  {(settings.sectionOrder || ['projects', 'skills', 'experience', 'education', 'terminalCard', 'contact']).map(
                    (secKey, idx, arr) => (
                      <div
                        key={secKey}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-zinc-500">#{idx + 1}</span>
                          <span className="text-xs font-semibold text-white capitalize">
                            {secKey.replace('Card', ' CLI')}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveSection(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          >
                            <MoveUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleMoveSection(idx, 'down')}
                            disabled={idx === arr.length - 1}
                            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-white/5"
                          >
                            <MoveDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SOCIALS */}
          {activeTab === 'socials' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Social Channels & Links</h2>
                  <p className="text-xs text-zinc-400">Manage external profiles, LinkedIn, and contact channels.</p>
                </div>
                <button
                  onClick={() => {
                    const newSocial: Social = { name: 'New Link', url: 'https://', icon: 'link' };
                    setData({ ...data, socials: [...data.socials, newSocial] });
                  }}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-3 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Link</span>
                </button>
              </div>

              <div className="space-y-3">
                {data.socials.map((social, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-900/40 border border-white/10"
                  >
                    <input
                      type="text"
                      value={social.name}
                      onChange={(e) => {
                        const updated = [...data.socials];
                        updated[idx].name = e.target.value;
                        setData({ ...data, socials: updated });
                      }}
                      className="w-36 px-3 py-1.5 rounded-lg bg-zinc-950 border border-white/10 text-xs text-white"
                      placeholder="Platform"
                    />
                    <input
                      type="url"
                      value={social.url}
                      onChange={(e) => {
                        const updated = [...data.socials];
                        updated[idx].url = e.target.value;
                        setData({ ...data, socials: updated });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-950 border border-white/10 text-xs text-white font-mono"
                      placeholder="https://..."
                    />
                    <button
                      onClick={() => {
                        const updated = [...data.socials];
                        updated.splice(idx, 1);
                        setData({ ...data, socials: updated });
                      }}
                      className="p-1.5 text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: FOOTER & CUSTOM LINKS */}
          {activeTab === 'footer' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Footer Configuration & Custom Links</h2>
                <p className="text-xs text-zinc-400">
                  Manage footer copyright holder name, credit disclaimer, and custom external links.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Copyright Holder</label>
                  <input
                    type="text"
                    value={footer.copyrightName}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          footer: { ...footer, copyrightName: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">Footer Tagline</label>
                  <input
                    type="text"
                    value={footer.footerNote}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          footerNote: e.target.value,
                          footer: { ...footer, footerNote: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              {/* Display Legal Links Toggle */}
              <div className="pt-2">
                <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={footer.showLegalLinks !== false}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          footer: { ...footer, showLegalLinks: e.target.checked },
                        },
                      })
                    }
                    className="w-4 h-4 rounded accent-emerald-500"
                  />
                  <span>Display Legal Pages (Terms of Service, Privacy Policy, Legal Notice)</span>
                </label>
                <p className="text-[11px] text-zinc-500 mt-1 pl-6">
                  Automatically links /terms, /privacy, and /legal in the site footer.
                </p>
              </div>

              {/* Custom Footer Links */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-400 uppercase">Custom Footer Links</span>
                  <button
                    onClick={() => {
                      const updated = [...(footer.customLinks || []), { name: 'Privacy', url: '/privacy' }];
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          footer: { ...footer, customLinks: updated },
                        },
                      });
                    }}
                    className="flex items-center gap-1 text-xs text-zinc-300 hover:text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {(footer.customLinks || []).map((link, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 p-2 rounded-xl bg-zinc-950 border border-white/5">
                      <input
                        type="text"
                        value={link.name}
                        onChange={(e) => {
                          const updated = [...(footer.customLinks || [])];
                          updated[fIdx].name = e.target.value;
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              footer: { ...footer, customLinks: updated },
                            },
                          });
                        }}
                        className="w-32 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={link.url}
                        onChange={(e) => {
                          const updated = [...(footer.customLinks || [])];
                          updated[fIdx].url = e.target.value;
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              footer: { ...footer, customLinks: updated },
                            },
                          });
                        }}
                        className="flex-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-xs text-white font-mono"
                      />
                      <button
                        onClick={() => {
                          const updated = [...(footer.customLinks || [])];
                          updated.splice(fIdx, 1);
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              footer: { ...footer, customLinks: updated },
                            },
                          });
                        }}
                        className="p-1 text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SITE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h2 className="text-base font-bold text-white">SEO &amp; Social Link Previews</h2>
                    <p className="text-xs text-zinc-400">
                      Fine-tune search engine ranking, rich link unfurls, and Google crawler indexing.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full font-bold">
                  Auto-Synced with sitemap.xml &amp; robots.txt
                </span>
              </div>

              {/* LIVE PREVIEW CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Google Search Result Preview */}
                <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 uppercase tracking-wider pb-1 border-b border-white/5">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <Search className="w-3.5 h-3.5 text-sky-400" />
                      Google Search Result Preview
                    </span>
                    <span className="text-[10px] text-zinc-500">Google SERP</span>
                  </div>

                  <div className="pt-2 space-y-1 font-sans">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <div className="w-4 h-4 rounded-md bg-white border border-white/20 flex items-center justify-center text-[7px] font-archivo font-black text-black uppercase tracking-tight overflow-hidden shadow-xs">
                        {data.settings.faviconUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={data.settings.faviconUrl}
                            alt="Favicon"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span>{data.settings?.header?.logoBadge || 'sv7'}</span>
                        )}
                      </div>
                      <span className="text-zinc-300 text-xs">
                        {data.settings.canonicalUrl || 'https://sv7.dev'}
                      </span>
                      <span className="text-zinc-600">&rsaquo;</span>
                      <span className="text-zinc-500 text-xs">portfolio</span>
                    </div>

                    <h3 className="text-sm font-medium text-sky-400 hover:underline cursor-pointer line-clamp-1 leading-snug">
                      {data.settings.metaTitle || 'sv7.dev — Engineering & Systems'}
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {data.settings.metaDescription ||
                        'Official portfolio and systems engineering showcase of Shreyaan Vashishtha.'}
                    </p>
                  </div>
                </div>

                {/* Social Card Preview */}
                <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 uppercase tracking-wider pb-1 border-b border-white/5">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                      Social Media Card Preview
                    </span>
                    <span className="text-[10px] text-zinc-500">X / iMessage / Discord</span>
                  </div>

                  <div className="pt-2 rounded-xl overflow-hidden border border-white/10 bg-zinc-900/80">
                    {data.settings.ogImageUrl ? (
                      <div className="h-32 w-full bg-zinc-950 relative overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={data.settings.ogImageUrl}
                          alt="Social preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-32 w-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 p-3.5 flex flex-col justify-between border-b border-white/5 relative">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            {data.settings.siteName || 'sv7.dev'}
                          </div>
                          {data.settings?.header?.badgeSubtitle ? (
                            <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-wider">
                              {data.settings.header.badgeSubtitle}
                            </span>
                          ) : null}
                        </div>

                        <div>
                          <div className="text-sm font-bold text-white tracking-tight">
                            {data.profile?.name || 'Shreyaan Vashishtha'}
                          </div>
                          <div className="text-[11px] text-sky-400 font-medium line-clamp-1">
                            {data.profile?.title || 'Mechanical & Aerospace Engineering'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {['Descent Control', 'SolidWorks CAD', 'Python'].map((pill) => (
                            <span
                              key={pill}
                              className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-zinc-300"
                            >
                              {pill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="p-2.5 bg-zinc-900 space-y-0.5">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                        {(data.settings.canonicalUrl || 'https://sv7.dev').replace(/^https?:\/\//, '')}
                      </div>
                      <div className="text-xs font-semibold text-white line-clamp-1">
                        {data.settings.metaTitle || 'sv7.dev'}
                      </div>
                      <div className="text-[11px] text-zinc-400 line-clamp-1">
                        {data.settings.metaDescription || ''}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* INPUT FIELDS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                    Site Brand Name
                  </label>
                  <input
                    type="text"
                    value={data.settings.siteName}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, siteName: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                    placeholder="sv7.dev"
                  />
                  <span className="text-[11px] text-zinc-500 mt-0.5 block">
                    Displays in title template and Knowledge Graph
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                    Semantic Release Version
                  </label>
                  <input
                    type="text"
                    value={String(data.version || '2.1.0').replace(/^v/i, '')}
                    onChange={(e) =>
                      setData({
                        ...data,
                        version: e.target.value.trim(),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                    placeholder="2.1.0"
                  />
                  <span className="text-[11px] text-zinc-500 mt-0.5 block">
                    SemVer release tag (Major.Minor.Patch)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                    Canonical Base URL
                  </label>
                  <input
                    type="text"
                    value={data.settings.canonicalUrl || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, canonicalUrl: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                    placeholder="https://sv7.dev"
                  />
                  <span className="text-[11px] text-zinc-500 mt-0.5 block">
                    Used for sitemap.xml, robots.txt, and canonical tags
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-mono text-zinc-400 uppercase">
                    SEO Title Tag
                  </label>
                  <span
                    className={`text-[10px] font-mono ${
                      (data.settings.metaTitle || '').length > 60
                        ? 'text-amber-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    {(data.settings.metaTitle || '').length} / 60 chars (ideal: 50-60)
                  </span>
                </div>
                <input
                  type="text"
                  value={data.settings.metaTitle}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: { ...data.settings, metaTitle: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-mono text-zinc-400 uppercase">
                    SEO Meta Description
                  </label>
                  <span
                    className={`text-[10px] font-mono ${
                      (data.settings.metaDescription || '').length > 160
                        ? 'text-amber-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    {(data.settings.metaDescription || '').length} / 160 chars (ideal: 140-160)
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={data.settings.metaDescription}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: { ...data.settings, metaDescription: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white resize-none"
                />
              </div>

              {/* KEYWORDS MANAGER */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-mono text-zinc-400 uppercase">
                    Search Engine Keywords &amp; Topics
                  </label>
                  <span className="text-[10px] font-mono text-zinc-500">
                    {(data.settings.keywords || []).length} keywords
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-zinc-950 border border-white/10 min-h-[48px] items-center">
                  {(data.settings.keywords || []).map((keyword, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 text-xs text-zinc-200 border border-white/10 font-sans"
                    >
                      <span>{keyword}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (data.settings.keywords || []).filter((_, i) => i !== idx);
                          setData({
                            ...data,
                            settings: { ...data.settings, keywords: updated },
                          });
                        }}
                        className="text-zinc-400 hover:text-rose-400 text-sm leading-none"
                        title="Remove keyword"
                      >
                        &times;
                      </button>
                    </span>
                  ))}

                  <input
                    type="text"
                    placeholder="Add keyword (press Enter or comma)..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const val = e.currentTarget.value.trim().replace(/,/g, '');
                        if (val && !(data.settings.keywords || []).includes(val)) {
                          setData({
                            ...data,
                            settings: {
                              ...data.settings,
                              keywords: [...(data.settings.keywords || []), val],
                            },
                          });
                          e.currentTarget.value = '';
                        }
                      }
                    }}
                    className="flex-1 min-w-[200px] bg-transparent text-xs text-white placeholder-zinc-500 outline-none px-2 py-1"
                  />
                </div>
                <p className="text-[11px] text-zinc-500">
                  Keywords are embedded into HTML meta tags and Schema.org metadata for search indexing.
                </p>
              </div>

              {/* TWITTER HANDLE & SOCIAL IMAGE OVERRIDE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                    Twitter / X Creator Handle
                  </label>
                  <input
                    type="text"
                    value={data.settings.twitterHandle || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, twitterHandle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                    placeholder="@shreyaanv"
                  />
                  <span className="text-[11px] text-zinc-500 mt-0.5 block">
                    Used for twitter:creator and twitter:site cards
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                    Resume / CV File Path
                  </label>
                  <input
                    type="text"
                    value={data.settings.cvUrl || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, cvUrl: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                    placeholder="/CV-Shreyaan-Vashishtha.pdf"
                  />
                  <span className="text-[11px] text-zinc-500 mt-0.5 block">
                    Target link for the Header &amp; Hero CV buttons
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                  Custom Social Sharing Image URL (Optional Override)
                </label>
                <input
                  type="text"
                  value={data.settings.ogImageUrl || ''}
                  onChange={(e) =>
                    setData({
                      ...data,
                      settings: { ...data.settings, ogImageUrl: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                  placeholder="https://... (leave empty to use dynamic Next.js card)"
                />
                <span className="text-[11px] text-zinc-500 mt-0.5 block">
                  Leave blank to automatically use the high-resolution dynamic dark-mode card generated by <code className="text-zinc-300">/opengraph-image</code>.
                </span>
              </div>

              <div className="pt-4 border-t border-white/5 space-y-2">
                <label className="block text-xs font-mono text-zinc-400 mb-1 uppercase">
                  Website Favicon &amp; Browser Tab Icon
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-zinc-950 border border-zinc-700 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                    {data.settings.faviconUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={data.settings.faviconUrl}
                        alt="Favicon preview"
                        className="w-full h-full object-contain p-1"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <BrandLogo
                        style={data.settings?.header?.logoStyle || 'tc1-balanced'}
                        badgeText={data.settings?.header?.logoBadge || 'sv7'}
                        className="w-full h-full"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      value={data.settings.faviconUrl || ''}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, faviconUrl: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                      placeholder="https://... or /icon.svg (leave blank for the site's badge)"
                    />
                    <span className="text-[11px] text-zinc-500 mt-1 block">
                      Currently using: <strong className="text-zinc-300 font-mono">{data.settings.faviconUrl ? 'Custom Image URL' : `Site Monogram (${data.settings?.header?.logoBadge || 'sv7'})`}</strong>. Leave blank to default to your live site badge, or enter an image URL to customize.
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-emerald-400" />
                    <label className="block text-xs font-mono text-zinc-300 uppercase font-semibold">
                      Master Passkey Security
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMasterPin(!showMasterPin)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[11px] font-mono text-zinc-300 hover:text-white hover:border-white/20 transition-all"
                      title={showMasterPin ? "Hide master passkey" : "Reveal master passkey"}
                    >
                      {showMasterPin ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Hide Key</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Reveal Key</span>
                        </>
                      )}
                    </button>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                      &apos;admin&apos; Disabled
                    </span>
                  </div>
                </div>
                <div className="relative">
                  <input
                    type={showMasterPin ? "text" : "password"}
                    value={data.settings.adminPasskey || ''}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          adminPasskey: e.target.value,
                          adminPassword: e.target.value,
                        },
                      })
                    }
                    placeholder="Enter new master passkey (e.g. sv7-passkey-2026)..."
                    className="w-full px-3.5 py-2 pr-10 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono focus:border-emerald-500/50"
                  />
                </div>
                <div className="text-[11px] text-zinc-400 leading-relaxed space-y-1">
                  <p>
                    The default password <code className="text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded font-mono">&apos;admin&apos;</code> is permanently disabled and rejected for your security.
                  </p>
                  <p>
                    Set your custom passkey above and click <strong>Save All Changes</strong>. You can also permanently enforce it in Vercel using the <code className="text-zinc-200 bg-zinc-900 px-1.5 py-0.5 rounded border border-white/10 font-mono">ADMIN_PASSKEY</code> environment variable.
                  </p>
                </div>
              </div>

              {/* BIOMETRIC / TOUCH ID PASSKEY CARD */}
              <div className="pt-6 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-emerald-400" />
                    <label className="block text-xs font-mono text-zinc-300 uppercase font-semibold">
                      Biometric Passkey (Touch ID / Fingerprint)
                    </label>
                  </div>
                  {hasRegisteredBiometrics ? (
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Touch ID Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-zinc-500 bg-zinc-800 border border-white/10 px-2 py-0.5 rounded-full">
                      Not Configured
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Register your device&apos;s fingerprint sensor (Apple Touch ID, Android Biometrics, or Windows Hello) to sign in to this admin console with a single tap.
                </p>

                {biometricsStatus && (
                  <div className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
                    {biometricsStatus}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleRegisterBiometrics}
                    disabled={loading}
                    className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all shadow-sm disabled:opacity-50"
                  >
                    <Fingerprint className="w-3.5 h-3.5 text-zinc-900" />
                    <span>{hasRegisteredBiometrics ? 'Add / Re-register This Device' : 'Register Fingerprint / Touch ID'}</span>
                  </button>

                  {hasRegisteredBiometrics && (
                    <button
                      type="button"
                      onClick={handleClearBiometrics}
                      disabled={loading}
                      className="text-xs font-mono text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-3 py-2.5 rounded-xl border border-rose-500/20 transition-all"
                    >
                      Remove Biometrics
                    </button>
                  )}
                </div>
              </div>

              {/* CLOUD DATABASE INTEGRATION CARD */}
              <div className="pt-6 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">Instant Cloud Database (Free Vercel KV)</h3>
                  </div>
                  {isDatabaseConnected ? (
                    <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Connected &amp; Live
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                      Not Connected (Using Local File)
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Connect a free cloud database to make your website <strong>100% editable from anywhere with instant global updates</strong> (no git commits required).
                  </p>

                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-2">
                    <span className="text-[11px] font-mono text-zinc-400 uppercase font-bold block">
                      Quick 1-Click Setup in Vercel:
                    </span>
                    <ol className="text-xs text-zinc-400 space-y-1.5 list-decimal list-inside leading-relaxed">
                      <li>Go to your <strong>Vercel Dashboard</strong> and click your <strong>sv7</strong> project.</li>
                      <li>Click the <strong>Storage</strong> tab at the top &rarr; click <strong>Create Database</strong>.</li>
                      <li>Select <strong>KV</strong> (free tier: 30,000 commands/day).</li>
                      <li>Click <strong>Create</strong>, then click <strong>Connect to Project</strong>.</li>
                    </ol>
                    <p className="text-[11px] text-emerald-400/90 pt-1">
                      That&apos;s it! Vercel automatically links the credentials. Edits in this panel will be live to every visitor within 10 milliseconds.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: RAW JSON EDITOR */}
          {activeTab === 'rawjson' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white mb-1">Direct Raw JSON Configuration</h2>
                  <p className="text-xs text-zinc-400">
                    Live raw JSON editor. Edit or paste configuration directly with syntax checking.
                  </p>
                </div>
                <button
                  onClick={handleApplyRawJson}
                  className="flex items-center gap-1.5 text-xs bg-white text-black font-semibold px-4 py-2 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Apply & Save JSON</span>
                </button>
              </div>

              {jsonError && (
                <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{jsonError}</span>
                </div>
              )}

              <textarea
                rows={24}
                value={rawJsonText}
                onChange={(e) => {
                  setRawJsonText(e.target.value);
                  setJsonError('');
                }}
                className="w-full p-4 rounded-2xl bg-zinc-950 border border-white/10 text-xs text-zinc-200 font-mono focus:outline-none focus:border-white/30 resize-y leading-relaxed"
                spellCheck={false}
              />
            </div>
          )}

          {/* TAB: BACKUP & RESTORE */}
          {activeTab === 'backup' && (
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Data Storage & Portability</h2>
                <p className="text-xs text-zinc-400">
                  Export snapshot backups or restore from an uploaded JSON file anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-zinc-950 border border-white/5 space-y-3">
                  <h3 className="text-sm font-semibold text-white">Export Snapshot</h3>
                  <p className="text-xs text-zinc-400">
                    Download the entire site configuration as a clean, portable JSON file.
                  </p>
                  <button
                    onClick={handleExportBackup}
                    className="flex items-center gap-2 bg-zinc-800 text-zinc-200 hover:text-white px-4 py-2 rounded-xl text-xs font-medium border border-white/10 hover:bg-zinc-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JSON Backup</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950 border border-white/5 space-y-3">
                  <h3 className="text-sm font-semibold text-white">Restore from Backup</h3>
                  <p className="text-xs text-zinc-400">
                    Upload a previously exported JSON file to populate all editor fields.
                  </p>
                  <label className="inline-flex items-center gap-2 bg-zinc-800 text-zinc-200 hover:text-white px-4 py-2 rounded-xl text-xs font-medium border border-white/10 hover:bg-zinc-700 transition-colors cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Choose JSON File</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Floating Ambient Autosave Status Indicator */}
      {isAuthenticated && (
        <aside
          aria-label="Autosave status"
          className="fixed bottom-5 right-5 z-40 hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-zinc-950/90 border border-white/10 backdrop-blur-md shadow-2xl text-xs font-mono transition-all animate-fadeIn"
        >
          {autoSaveEnabled ? (
            <>
              {autoSaveStatus === 'saving' && (
                <div className="flex items-center gap-2 text-amber-400">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span className="font-medium">Saving edits to Cloud...</span>
                </div>
              )}
              {autoSaveStatus === 'unsaved' && (
                <div className="flex items-center gap-2 text-amber-300">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>Unsaved edits</span>
                  <button
                    type="button"
                    onClick={() => handleSave(data || undefined, false)}
                    className="ml-1 px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 text-[10px] font-bold transition-all"
                  >
                    Save Now
                  </button>
                </div>
              )}
              {autoSaveStatus === 'saved' && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-zinc-300">{getRelativeSavedTime(lastSavedTime)}</span>
                  <span className="text-[10px] text-zinc-500 hidden md:inline">
                    &bull; {isDatabaseConnected ? 'Cloud DB Live' : 'Disk Storage'}
                  </span>
                </div>
              )}
              {autoSaveStatus === 'error' && (
                <div className="flex items-center gap-2 text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Save error</span>
                  <button
                    type="button"
                    onClick={() => handleSave(data || undefined, false)}
                    className="ml-1 px-2 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 text-[10px] font-bold"
                  >
                    Retry
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-zinc-600" />
              <span>Autosave Paused</span>
              <button
                type="button"
                onClick={() => setAutoSaveEnabled(true)}
                className="ml-1 text-[10px] text-cyan-400 hover:underline font-bold"
              >
                Enable
              </button>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
