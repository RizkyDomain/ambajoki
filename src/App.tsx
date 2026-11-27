import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  setDoc,
  getDocs
} from 'firebase/firestore';
import { 
  Gamepad2, Shield, LayoutDashboard, ShoppingBag, CreditCard, 
  History, Users, Plus, Edit3, Trash2, CheckCircle2, Clock, 
  XCircle, Search, Filter, LogIn, LogOut, Sparkles, TrendingUp, 
  Wallet, Smartphone, ArrowRight, Eye, EyeOff, AlertCircle, 
  Check, RefreshCw, Monitor, ShieldAlert, Award, Zap, ChevronRight,
  Menu, X, Receipt, DollarSign, Sliders, Compass, Swords, Scroll, 
  Gem, Star, Server, UserCheck
} from 'lucide-react';

// ==========================================
// KONFIGURASI & INISIALISASI FIREBASE
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyAPn_qmaWMFB7mqr5LCt7gWKNR3hrNCXTw",
  authDomain: "ambajoki-26832.firebaseapp.com",
  projectId: "ambajoki-26832",
  storageBucket: "ambajoki-26832.firebasestorage.app",
  messagingSenderId: "750832641428",
  appId: "1:750832641428:web:5ec8614b8f995586a31b81",
  measurementId: "G-6LE77W9HFT"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'ambajoki-genshin-id';

// ==========================================
// DATA AWAL KHUSUS GENSHIN IMPACT (SEED DATA)
// ==========================================
const INITIAL_SERVICES = [
  {
    name: 'Genshin Impact',
    packageName: 'Rawat Akun Full 1 Bulan (30 Hari)',
    category: 'Rawat Akun',
    price: 125000,
    estimatedTime: '30 Hari',
    active: true,
    badge: 'Best Seller',
    description: 'Daily Commission, habiskan Original Resin (Domain/Leyline), Serenitea Pot, ekspedisi, dan klaim BP harian.'
  },
  {
    name: 'Genshin Impact',
    packageName: 'Spiral Abyss Floor 9 - 12 (36 Stars)',
    category: 'Endgame & Combat',
    price: 45000,
    estimatedTime: '30 - 60 Menit',
    active: true,
    badge: 'Kilat',
    description: 'Full 36 Bintang dijamin! Optimasi rotasi artefak & tim tanpa mengubah build permanen akunmu.'
  },
  {
    name: 'Genshin Impact',
    packageName: 'Imaginarium Theater (Visionary Mode Full Stella)',
    category: 'Endgame & Combat',
    price: 55000,
    estimatedTime: '1 - 2 Jam',
    active: true,
    badge: 'Populer',
    description: 'Menyelesaikan seluruh Act hingga stage akhir dengan maksimal Stella dan klaim semua Primogem.'
  },
  {
    name: 'Genshin Impact',
    packageName: 'Eksplorasi Natlan / Fontaine 100% + All Oculus',
    category: 'Eksplorasi Map',
    price: 175000,
    estimatedTime: '2 - 4 Hari',
    active: true,
    badge: 'Primogem Hunter',
    description: 'Buka semua Teleport Waypoint, Statue of The Seven, Shrine of Depths, Chest, dan kumpulkan seluruh Oculus.'
  },
  {
    name: 'Genshin Impact',
    packageName: 'Full Archon Quest (1 Chapter Lengkap)',
    category: 'Quest & Event',
    price: 65000,
    estimatedTime: '3 - 6 Jam',
    active: true,
    badge: 'Story Ready',
    description: 'Selesaikan alur cerita utama Archon Quest agar siap mengikuti event terbaru atau membuka domain mingguan.'
  },
  {
    name: 'Genshin Impact',
    packageName: 'Paket Farming Ascension & Talent Level 1-90 (1 Karakter)',
    category: 'Farming Material',
    price: 95000,
    estimatedTime: '1 - 3 Hari',
    active: true,
    badge: 'Hemat Waktu',
    description: 'Farming Boss Material, Local Specialty (168 biji), Mob Drops, hingga buku Talent sesuai jadwal domain.'
  }
];

const INITIAL_PAYMENTS = [
  {
    name: 'QRIS ambajoki.id (GoPay / OVO / DANA / ShopeePay / M-Banking)',
    type: 'QRIS',
    accountNumber: 'NMID: ID2026881920441 (AMBAJOKI OFFICIAL)',
    accountHolder: 'AMBAJOKI DIGITAL INDONESIA',
    instructions: 'Scan QRIS menggunakan aplikasi E-Wallet atau Mobile Banking apa saja. Konfirmasi instan.',
    active: true
  },
  {
    name: 'Transfer Bank BCA',
    type: 'Bank',
    accountNumber: '8820192834',
    accountHolder: 'Amba Pratama (Admin ambajoki.id)',
    instructions: 'Transfer sesuai nominal tagihan. Simpan bukti transfer untuk konfirmasi cepat.',
    active: true
  },
  {
    name: 'SeaBank / Bank Mandiri',
    type: 'Bank',
    accountNumber: '901283746512',
    accountHolder: 'Amba Pratama',
    instructions: 'Bebas biaya admin dari ShopeePay / sesama SeaBank. Langsung diproses.',
    active: true
  },
  {
    name: 'DANA / GoPay / OVO',
    type: 'E-Wallet',
    accountNumber: '0812-9900-4455',
    accountHolder: 'ambajoki.id Admin',
    instructions: 'Kirim ke nomor E-Wallet resmi ambajoki.id dan cantumkan kode invoice di catatan transfer.',
    active: true
  }
];

// ==========================================
// HELPER FORMATTER
// ==========================================
const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(number || 0);
};

const formatDateTime = (isoString) => {
  if (!isoString) return '-';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

const getBrowserInfo = () => {
  const ua = navigator.userAgent;
  let browser = "Browser Web";
  if (ua.includes("Chrome") && !ua.includes("Edg")) browser = "Google Chrome";
  else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Apple Safari";
  else if (ua.includes("Firefox")) browser = "Mozilla Firefox";
  else if (ua.includes("Edg")) browser = "Microsoft Edge";

  let os = "Desktop";
  if (/Android/i.test(ua)) os = "Android Mobile";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS Device";
  else if (/Windows/i.test(ua)) os = "Windows PC";
  else if (/Mac/i.test(ua)) os = "macOS";

  return `${browser} • ${os}`;
};

// ==========================================
// KOMPONEN UTAMA APLIKASI
// ==========================================
export default function App() {
  // Auth & Role State
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [appUser, setAppUser] = useState({
    name: 'Traveler Tamu',
    email: 'traveler@ambajoki.id',
    role: 'Pelanggan' // 'Admin' | 'Penjoki' | 'Pelanggan'
  });
  const [viewMode, setViewMode] = useState('public'); // 'public' | 'admin'
  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'services' | 'transactions' | 'payments' | 'logs'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Firestore Collections State
  const [services, setServices] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Notification Toast State (Pengganti alert)
  const [toast, setToast] = useState(null);

  // Modal States
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  // Admin Form Modals
  const [serviceFormModal, setServiceFormModal] = useState({ open: false, data: null });
  const [paymentFormModal, setPaymentFormModal] = useState({ open: false, data: null });
  const [manualTxModalOpen, setManualTxModalOpen] = useState(false);

  // Filter States (Public & Admin)
  const [publicCategoryFilter, setPublicCategoryFilter] = useState('Semua');
  const [publicSearch, setPublicSearch] = useState('');
  const [txSearch, setTxSearch] = useState('');
  const [txStatusFilter, setTxStatusFilter] = useState('Semua');
  const [txProgressFilter, setTxProgressFilter] = useState('Semua');
  const [logRoleFilter, setLogRoleFilter] = useState('Semua');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  // 1. INISIALISASI AUTENTIKASI FIREBASE
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribe();
  }, []);

  // 2. SINKRONISASI DATA REAL-TIME FIRESTORE & SEEDING AWAL
  useEffect(() => {
    if (!firebaseUser) return;

    const servicesRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_services');
    const txRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_transactions');
    const paymentsRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_payments');
    const logsRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_login_logs');

    // Seed initial data if empty
    const seedIfEmpty = async () => {
      try {
        const srvSnap = await getDocs(servicesRef);
        if (srvSnap.empty) {
          for (const item of INITIAL_SERVICES) {
            await addDoc(servicesRef, { ...item, createdAt: new Date().toISOString() });
          }
        }
        const paySnap = await getDocs(paymentsRef);
        if (paySnap.empty) {
          for (const item of INITIAL_PAYMENTS) {
            await addDoc(paymentsRef, { ...item, createdAt: new Date().toISOString() });
          }
        }
        const logSnap = await getDocs(logsRef);
        if (logSnap.empty) {
          await addDoc(logsRef, {
            userName: 'Sistem ambajoki.id',
            email: 'admin@ambajoki.id',
            role: 'Admin',
            timestamp: new Date().toISOString(),
            device: getBrowserInfo(),
            status: 'Berhasil',
            note: 'Sesi sistem ambajoki.id diinisialisasi'
          });
        }
      } catch (err) {
        console.error("Seed error:", err);
      }
    };
    seedIfEmpty();

    // Listeners (Tanpa orderBy kompleks sesuai aturan, sort di memory)
    const unsubServices = onSnapshot(servicesRef, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setServices(list);
      setIsLoadingData(false);
    }, (err) => console.error("Services listener error:", err));

    const unsubTx = onSnapshot(txRef, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setTransactions(list);
    }, (err) => console.error("Transactions listener error:", err));

    const unsubPayments = onSnapshot(paymentsRef, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
      setPayments(list);
    }, (err) => console.error("Payments listener error:", err));

    const unsubLogs = onSnapshot(logsRef, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
      setLoginLogs(list);
    }, (err) => console.error("Logs listener error:", err));

    return () => {
      unsubServices();
      unsubTx();
      unsubPayments();
      unsubLogs();
    };
  }, [firebaseUser]);

  // ==========================================
  // FUNGSI PENCATATAN LOG LOGIN
  // ==========================================
  const recordLoginActivity = async ({ userName, email, role, status = 'Berhasil', note = '' }) => {
    if (!firebaseUser) return;
    try {
      const logsRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_login_logs');
      await addDoc(logsRef, {
        userName,
        email,
        role,
        timestamp: new Date().toISOString(),
        device: getBrowserInfo(),
        status,
        note
      });
    } catch (err) {
      console.error("Gagal mencatat log login:", err);
    }
  };

  // Handle Login User (Demo / Custom)
  const handleUserLogin = async (userData) => {
    if (userData.simulateFailed) {
      await recordLoginActivity({
        userName: userData.name || 'Percobaan Login',
        email: userData.email,
        role: userData.role,
        status: 'Gagal',
        note: 'Kata sandi atau kredensial salah'
      });
      showToast('Simulasi login gagal tercatat di Log Audit Admin!', 'error');
      return;
    }

    setAppUser({
      name: userData.name,
      email: userData.email,
      role: userData.role
    });

    await recordLoginActivity({
      userName: userData.name,
      email: userData.email,
      role: userData.role,
      status: 'Berhasil',
      note: `Masuk sebagai ${userData.role}`
    });

    setLoginModalOpen(false);
    if (userData.role === 'Admin' || userData.role === 'Penjoki') {
      setViewMode('admin');
    } else {
      setViewMode('public');
    }
    showToast(`Selamat datang, ${userData.name} (${userData.role})!`);
  };

  // Quick Switch ke Mode Admin (Untuk kemudahan demo)
  const handleQuickSwitchMode = async () => {
    if (viewMode === 'public') {
      if (appUser.role === 'Pelanggan') {
        const adminProfile = {
          name: 'Admin Utama ambajoki',
          email: 'admin@ambajoki.id',
          role: 'Admin'
        };
        setAppUser(adminProfile);
        await recordLoginActivity({
          userName: adminProfile.name,
          email: adminProfile.email,
          role: 'Admin',
          status: 'Berhasil',
          note: 'Masuk cepat ke Dashboard Admin ambajoki.id'
        });
      }
      setViewMode('admin');
      showToast('Beralih ke Dashboard Admin ambajoki.id');
    } else {
      setViewMode('public');
      showToast('Beralih ke Katalog Publik ambajoki.id');
    }
  };

  // ==========================================
  // STATISTIK DASHBOARD ADMIN
  // ==========================================
  const stats = useMemo(() => {
    const paidTx = transactions.filter(t => t.paymentStatus === 'Lunas');
    const totalRevenue = paidTx.reduce((sum, t) => sum + (Number(t.price) || 0), 0);
    const completedOrders = transactions.filter(t => t.jokiStatus === 'Selesai').length;
    const activeOrders = transactions.filter(t => t.jokiStatus === 'Proses' || t.jokiStatus === 'Antrean').length;

    const todayStr = new Date().toISOString().slice(0, 10);
    const loginsToday = loginLogs.filter(l => (l.timestamp || '').startsWith(todayStr) && l.status === 'Berhasil').length;

    return {
      totalRevenue,
      completedOrders,
      activeOrders,
      loginsToday,
      totalTransactions: transactions.length
    };
  }, [transactions, loginLogs]);

  // ==========================================
  // CRUD LAYANAN JOKI (ADMIN)
  // ==========================================
  const handleSaveService = async (formData) => {
    if (!firebaseUser) return;
    try {
      const servicesRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_services');
      if (formData.id) {
        const { id, ...updateData } = formData;
        await updateDoc(doc(servicesRef, id), {
          ...updateData,
          name: 'Genshin Impact',
          price: Number(updateData.price)
        });
        showToast('Paket joki Genshin berhasil diperbarui!');
      } else {
        await addDoc(servicesRef, {
          ...formData,
          name: 'Genshin Impact',
          price: Number(formData.price),
          createdAt: new Date().toISOString()
        });
        showToast('Paket joki Genshin baru ditambahkan!');
      }
      setServiceFormModal({ open: false, data: null });
    } catch (err) {
      console.error(err);
      showToast('Gagal menyimpan layanan.', 'error');
    }
  };

  const handleToggleServiceActive = async (service) => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_services', service.id);
      await updateDoc(ref, { active: !service.active });
      showToast(`Layanan ${service.packageName} ${!service.active ? 'diaktifkan' : 'dinonaktifkan'}.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteService = async (id) => {
    if (!firebaseUser) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_services', id));
      showToast('Paket layanan berhasil dihapus.');
    } catch (err) {
      console.error(err);
    }
  };

  // ==========================================
  // TRANSAKSI & PEMESANAN (PUBLIC & ADMIN)
  // ==========================================
  const handleCreateOrder = async (orderPayload) => {
    if (!firebaseUser) return;
    try {
      const txRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_transactions');
      const invoiceCode = `AMBA-${Math.floor(100000 + Math.random() * 900000)}`;
      await addDoc(txRef, {
        invoiceCode,
        ...orderPayload,
        createdAt: new Date().toISOString()
      });
      setOrderModalOpen(false);
      setManualTxModalOpen(false);
      showToast(`Order ${invoiceCode} berhasil dicatat! Im about to joki!`);
    } catch (err) {
      console.error(err);
      showToast('Gagal membuat transaksi.', 'error');
    }
  };

  const handleUpdateTransactionField = async (txId, field, value) => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_transactions', txId);
      await updateDoc(ref, { [field]: value });
      showToast(`Data transaksi diperbarui (${value})`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTransaction = async (txId) => {
    if (!firebaseUser) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_transactions', txId));
      showToast('Catatan transaksi dihapus.');
    } catch (err) {
      console.error(err);
    }
  };

  // ==========================================
  // PENGATURAN AKSES PEMBAYARAN (ADMIN)
  // ==========================================
  const handleSavePaymentMethod = async (payData) => {
    if (!firebaseUser) return;
    try {
      const payRef = collection(db, 'artifacts', appId, 'public', 'data', 'ambajoki_payments');
      if (payData.id) {
        const { id, ...rest } = payData;
        await updateDoc(doc(payRef, id), rest);
        showToast('Akses pembayaran diperbarui!');
      } else {
        await addDoc(payRef, {
          ...payData,
          createdAt: new Date().toISOString()
        });
        showToast('Akses pembayaran baru ditambahkan!');
      }
      setPaymentFormModal({ open: false, data: null });
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePaymentActive = async (payment) => {
    if (!firebaseUser) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_payments', payment.id);
      await updateDoc(ref, { active: !payment.active });
      showToast(`Akses pembayaran ${payment.name} ${!payment.active ? 'diaktifkan' : 'dinonaktifkan'}.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePayment = async (id) => {
    if (!firebaseUser) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_payments', id));
      showToast('Metode pembayaran dihapus.');
    } catch (err) {
      console.error(err);
    }
  };

  // ==========================================
  // BERSIHKAN LOG LOGIN LAMA
  // ==========================================
  const handleClearOldLogs = async () => {
    if (!firebaseUser || loginLogs.length <= 5) {
      showToast('Log sudah ringkas (menyimpan 5 aktivitas terbaru).', 'info');
      return;
    }
    try {
      const logsToDelete = loginLogs.slice(5);
      for (const l of logsToDelete) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ambajoki_login_logs', l.id));
      }
      showToast(`${logsToDelete.length} riwayat log lama berhasil dibersihkan.`);
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered Lists
  const activePublicServices = useMemo(() => {
    return services.filter(s => {
      if (!s.active) return false;
      const matchCat = publicCategoryFilter === 'Semua' || s.category === publicCategoryFilter;
      const matchSearch = 
        (s.packageName || '').toLowerCase().includes(publicSearch.toLowerCase()) ||
        (s.description || '').toLowerCase().includes(publicSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [services, publicCategoryFilter, publicSearch]);

  const activePaymentMethods = useMemo(() => {
    return payments.filter(p => p.active);
  }, [payments]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchStatus = txStatusFilter === 'Semua' || t.paymentStatus === txStatusFilter;
      const matchProgress = txProgressFilter === 'Semua' || t.jokiStatus === txProgressFilter;
      const q = txSearch.toLowerCase();
      const matchSearch = 
        (t.invoiceCode || '').toLowerCase().includes(q) ||
        (t.customerName || '').toLowerCase().includes(q) ||
        (t.serviceName || '').toLowerCase().includes(q) ||
        (t.gameAccount || '').toLowerCase().includes(q);
      return matchStatus && matchProgress && matchSearch;
    });
  }, [transactions, txStatusFilter, txProgressFilter, txSearch]);

  const filteredLogs = useMemo(() => {
    return loginLogs.filter(l => logRoleFilter === 'Semua' || l.role === logRoleFilter);
  }, [loginLogs, logRoleFilter]);

  const categories = ['Semua', 'Rawat Akun', 'Eksplorasi Map', 'Endgame & Combat', 'Quest & Event', 'Farming Material'];

  // ==========================================
  // RENDER UI UTAMA
  // ==========================================
  return (
    <div className="min-h-screen bg-[#07080f] text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md ${
            toast.type === 'error' 
              ? 'bg-red-950/90 border-red-500/50 text-red-200' 
              : 'bg-amber-950/90 border-amber-400/50 text-amber-100'
          }`}>
            {toast.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-400" /> : <Sparkles className="w-5 h-5 text-amber-400" />}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#0b0d18]/90 backdrop-blur-xl border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo */}
            <div 
              onClick={() => setViewMode('public')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-sky-400 p-[2px] shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#0b0d18] rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-lg tracking-tight bg-gradient-to-r from-amber-200 via-yellow-300 to-sky-300 bg-clip-text text-transparent">
                    ambajoki<span className="text-amber-400">.id</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Genshin Specialist
                  </span>
                </div>
                <p className="text-[11px] text-amber-200/70 italic font-medium hidden sm:block">
                  "Im about to joki"
                </p>
              </div>
            </div>

            {/* Desktop Controls */}
            <div className="hidden md:flex items-center gap-3">
              {/* Role & Active User Badge */}
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
                <div className={`w-2 h-2 rounded-full animate-pulse ${
                  appUser.role === 'Admin' ? 'bg-amber-400' : appUser.role === 'Penjoki' ? 'bg-sky-400' : 'bg-emerald-400'
                }`} />
                <div className="text-xs">
                  <span className="text-slate-400">Traveler: </span>
                  <span className="font-semibold text-white">{appUser.name}</span>
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    appUser.role === 'Admin' 
                      ? 'bg-amber-500/20 text-amber-300' 
                      : appUser.role === 'Penjoki'
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {appUser.role}
                  </span>
                </div>
              </div>

              {/* Login / Ganti Akun Button */}
              <button
                onClick={() => setLoginModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-amber-400" />
                <span>Login / Ganti Akun</span>
              </button>

              {/* Quick Switch Public <-> Admin */}
              <button
                onClick={handleQuickSwitchMode}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg cursor-pointer ${
                  viewMode === 'public'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 shadow-amber-500/20'
                    : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-500/20'
                }`}
              >
                {viewMode === 'public' ? (
                  <>
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Panel Admin</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Katalog Publik</span>
                  </>
                )}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={handleQuickSwitchMode}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950"
              >
                {viewMode === 'public' ? 'Admin' : 'Katalog'}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg bg-slate-800 text-slate-200"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0e1120] border-b border-slate-800 px-4 py-4 space-y-3">
            <div className="flex items-center justify-between text-xs bg-slate-900 p-3 rounded-xl border border-slate-800">
              <div>
                <p className="text-slate-400">Akun Aktif</p>
                <p className="font-bold text-white">{appUser.name} ({appUser.role})</p>
              </div>
              <button
                onClick={() => {
                  setLoginModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold"
              >
                Login / Ganti
              </button>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================================
          MODE 1: HALAMAN PUBLIK / KATALOG JOKI GENSHIN IMPACT
         ===================================================================== */}
      {viewMode === 'public' && (
        <main className="pb-20">
          {/* HERO SECTION CELESTIA / TEYVAT */}
          <section className="relative overflow-hidden border-b border-amber-500/15 bg-gradient-to-b from-[#11152b] via-[#0a0c18] to-[#07080f]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.16),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(56,189,248,0.14),transparent_45%)] pointer-events-none" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-5">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>ambajoki.id • Im about to joki — Spesialis Genshin Impact Indonesia</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight mb-4">
                  Jelajahi Teyvat & Panen Primogem Tanpa Ribet Bersama{' '}
                  <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-sky-300 bg-clip-text text-transparent">
                    ambajoki.id
                  </span>
                </h1>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-2xl">
                  Dari Rawat Akun harian, Eksplorasi 100% Natlan hingga Mondstadt, sampai Spiral Abyss 36 Bintang. Dikerjakan manual 100% tanpa program ilegal, aman & transparan.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a 
                    href="#katalog-genshin"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-xl shadow-amber-500/20 transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Pilih Paket Joki Genshin</span>
                  </a>
                  <button
                    onClick={() => setLoginModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-sky-400" />
                    <span>Login Traveler / Penjoki</span>
                  </button>
                </div>
              </div>

              {/* Trust Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-800/80">
                <div className="bg-slate-900/50 border border-amber-500/15 rounded-2xl p-4">
                  <p className="text-2xl font-black text-amber-400">100% Manual</p>
                  <p className="text-xs text-slate-400 mt-0.5">Anti-Banned & Tanpa Cheat</p>
                </div>
                <div className="bg-slate-900/50 border border-sky-500/15 rounded-2xl p-4">
                  <p className="text-2xl font-black text-sky-400">All Servers</p>
                  <p className="text-xs text-slate-400 mt-0.5">Asia, America, Europe, TW/HK</p>
                </div>
                <div className="bg-slate-900/50 border border-amber-500/15 rounded-2xl p-4">
                  <p className="text-2xl font-black text-white">{services.filter(s => s.active).length} Paket</p>
                  <p className="text-xs text-slate-400 mt-0.5">Layanan Genshin Tersedia</p>
                </div>
                <div className="bg-slate-900/50 border border-sky-500/15 rounded-2xl p-4">
                  <p className="text-2xl font-black text-emerald-400">{activePaymentMethods.length} Metode</p>
                  <p className="text-xs text-slate-400 mt-0.5">QRIS, Bank & E-Wallet Aktif</p>
                </div>
              </div>
            </div>
          </section>

          {/* KATALOG LAYANAN JOKI GENSHIN IMPACT */}
          <section id="katalog-genshin" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  <Compass className="w-6 h-6 text-amber-400" />
                  <span>Katalog Layanan Joki Genshin Impact</span>
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Pilih kategori layanan Teyvat yang kamu butuhkan. Harga & status diperbarui langsung oleh Admin.
                </p>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari paket (Abyss, Natlan, Resin...)"
                  value={publicSearch}
                  onChange={(e) => setPublicSearch(e.target.value)}
                  className="w-full sm:w-72 pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPublicCategoryFilter(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    publicCategoryFilter === cat
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/25'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Services Grid */}
            {isLoadingData ? (
              <div className="text-center py-16 text-slate-400">Memuat paket joki Genshin Impact...</div>
            ) : activePublicServices.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
                <p className="text-slate-400">Tidak ada paket joki Genshin yang sesuai pencarianmu.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activePublicServices.map((srv) => (
                  <div 
                    key={srv.id}
                    className="group relative bg-[#0e101d] hover:bg-[#131627] border border-slate-800/90 hover:border-amber-500/50 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 shadow-lg hover:shadow-amber-900/10"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/20">
                          {srv.category}
                        </span>
                        {srv.badge && (
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/25">
                            ✦ {srv.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] font-bold text-amber-400/90 uppercase tracking-wider mb-1">
                        Genshin Impact
                      </p>
                      <h3 className="text-lg font-extrabold text-white group-hover:text-amber-200 transition-colors mb-2">
                        {srv.packageName}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed mb-5">
                        {srv.description || 'Pengerjaan manual 100% aman, menjaga privasi akun Traveler.'}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-[11px] text-slate-400">Biaya Paket</p>
                          <p className="text-xl font-black text-amber-400">{formatRupiah(srv.price)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-slate-400">Estimasi Selesai</p>
                          <p className="text-xs font-semibold text-slate-200 flex items-center justify-end gap-1 mt-0.5">
                            <Clock className="w-3.5 h-3.5 text-sky-400" />
                            {srv.estimatedTime}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedService(srv);
                          setOrderModalOpen(true);
                        }}
                        className="w-full py-3 px-4 rounded-xl font-extrabold text-sm bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 flex items-center justify-center gap-2 shadow-md shadow-amber-500/15 transition-all cursor-pointer"
                      >
                        <span>Order Joki Sekarang</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CEK STATUS PESANAN TERBARU (TRANSPARANSI PUBLIK) */}
            <div className="mt-16 bg-[#0e101d] border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-amber-400" />
                    <span>Antrean & Transaksi Terbaru ambajoki.id (Live)</span>
                  </h3>
                  <p className="text-xs text-slate-400">Pantau status pembayaran dan progres pengerjaan akun Genshin secara real-time.</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                      <th className="py-3 px-3">Kode Invoice</th>
                      <th className="py-3 px-3">Paket Joki Genshin</th>
                      <th className="py-3 px-3">Server</th>
                      <th className="py-3 px-3">Status Bayar</th>
                      <th className="py-3 px-3">Progres Joki</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs">
                    {transactions.slice(0, 5).map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-900/40">
                        <td className="py-3 px-3 font-mono font-bold text-amber-300">{tx.invoiceCode}</td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-white">{tx.serviceName}</p>
                          <p className="text-[11px] text-slate-400">{tx.category}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[11px] font-semibold">
                            {tx.gameServer || 'Asia'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge type="payment" status={tx.paymentStatus} />
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge type="joki" status={tx.jokiStatus} />
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-6 text-center text-slate-500">
                          Belum ada antrean pesanan. Klik "Order Joki Sekarang" untuk mulai!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          MODE 2: DASHBOARD ADMIN LENGKAP (AMBAJOKI.ID ADMIN PANEL)
         ===================================================================== */}
      {viewMode === 'admin' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Admin Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#15182e] to-[#0f1324] border border-amber-500/25 rounded-2xl p-6 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Admin Control Center • ambajoki.id ("Im about to joki")
                </span>
              </div>
              <h1 className="text-2xl font-black text-white">Dashboard Manajemen Joki Genshin Impact</h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Atur katalog paket joki Genshin, pantau transaksi & pembayaran masuk, kelola rekening/QRIS, dan audit siapa saja yang login.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setManualTxModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Catat Transaksi Manual</span>
              </button>
              <button
                onClick={() => setServiceFormModal({ open: true, data: null })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Paket Joki</span>
              </button>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-slate-800">
            {[
              { id: 'overview', label: 'Ringkasan Statistik', icon: LayoutDashboard },
              { id: 'services', label: `Paket Joki Genshin (${services.length})`, icon: Sparkles },
              { id: 'transactions', label: `Transaksi & Pembayaran (${transactions.length})`, icon: Receipt },
              { id: 'payments', label: `Akses Pembayaran (${payments.length})`, icon: Wallet },
              { id: 'logs', label: `Riwayat Login (${loginLogs.length})`, icon: History }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* -----------------------------------------------------------------
              TAB 1: RINGKASAN STATISTIK (OVERVIEW)
             ----------------------------------------------------------------- */}
          {adminTab === 'overview' && (
            <div className="space-y-8">
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Total Pendapatan (Lunas)</span>
                    <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-emerald-400">{formatRupiah(stats.totalRevenue)}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Dari {transactions.filter(t => t.paymentStatus === 'Lunas').length} transaksi lunas</p>
                </div>

                <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Antrean / Proses Joki</span>
                    <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white">{stats.activeOrders} Akun</p>
                  <p className="text-[11px] text-slate-500 mt-1">Sedang dikerjakan / menunggu giliran</p>
                </div>

                <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Pesanan Joki Selesai</span>
                    <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-amber-400">{stats.completedOrders} Selesai</p>
                  <p className="text-[11px] text-slate-500 mt-1">Dari total {stats.totalTransactions} order masuk</p>
                </div>

                <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">Aktivitas Login Hari Ini</span>
                    <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-purple-300">{stats.loginsToday} Sesi</p>
                  <p className="text-[11px] text-slate-500 mt-1">Total tercatat: {loginLogs.length} riwayat login</p>
                </div>
              </div>

              {/* Grafik Tren & Aktivitas Terbaru */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[#0e101d] border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-amber-400" />
                        <span>Distribusi Order per Kategori Layanan Genshin</span>
                      </h3>
                      <p className="text-xs text-slate-400">Volume pesanan berdasarkan jenis layanan Teyvat</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {['Rawat Akun', 'Eksplorasi Map', 'Endgame & Combat', 'Quest & Event', 'Farming Material'].map((cat) => {
                      const count = transactions.filter(t => t.category === cat).length;
                      const maxVal = Math.max(transactions.length, 1);
                      const pct = Math.round((count / maxVal) * 100);
                      return (
                        <div key={cat}>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-slate-200">{cat}</span>
                            <span className="text-amber-300">{count} Transaksi ({pct}%)</span>
                          </div>
                          <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                            <div 
                              className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-sky-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(pct, 6)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Ringkasan Status Pembayaran */}
                  <div className="grid grid-cols-3 gap-3 mt-8 pt-6 border-t border-slate-800">
                    <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-3 text-center">
                      <p className="text-lg font-black text-emerald-400">
                        {transactions.filter(t => t.paymentStatus === 'Lunas').length}
                      </p>
                      <p className="text-[11px] text-emerald-200/80">Pembayaran Lunas</p>
                    </div>
                    <div className="bg-amber-950/30 border border-amber-500/20 rounded-xl p-3 text-center">
                      <p className="text-lg font-black text-amber-400">
                        {transactions.filter(t => t.paymentStatus === 'Pending').length}
                      </p>
                      <p className="text-[11px] text-amber-200/80">Menunggu Konfirmasi</p>
                    </div>
                    <div className="bg-red-950/30 border border-red-500/20 rounded-xl p-3 text-center">
                      <p className="text-lg font-black text-red-400">
                        {transactions.filter(t => t.paymentStatus === 'Gagal').length}
                      </p>
                      <p className="text-[11px] text-red-200/80">Dibatalkan / Gagal</p>
                    </div>
                  </div>
                </div>

                {/* Log Login Terakhir (Mini Audit Feed) */}
                <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <History className="w-5 h-5 text-sky-400" />
                        <span>Siapa yang Login</span>
                      </h3>
                      <button 
                        onClick={() => setAdminTab('logs')}
                        className="text-xs text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
                      >
                        Semua Log →
                      </button>
                    </div>
                    <div className="space-y-3">
                      {loginLogs.slice(0, 5).map((log) => (
                        <div key={log.id} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-white">{log.userName}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.role === 'Admin' ? 'bg-amber-500/20 text-amber-300' :
                              log.role === 'Penjoki' ? 'bg-sky-500/20 text-sky-300' :
                              'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {log.role}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">{log.device}</p>
                          <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-500">
                            <span>{formatDateTime(log.timestamp)}</span>
                            <span className={log.status === 'Berhasil' ? 'text-emerald-400' : 'text-red-400'}>
                              ● {log.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              TAB 2: MANAJEMEN PAKET JOKI GENSHIN IMPACT (CRUD LENGKAP)
             ----------------------------------------------------------------- */}
          {adminTab === 'services' && (
            <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white">Manajemen Paket Joki Genshin Impact</h2>
                  <p className="text-xs text-slate-400">
                    Tambah paket joki baru, ubah harga, nonaktifkan sementara, atau hapus layanan. Perubahan otomatis sinkron ke halaman pelanggan.
                  </p>
                </div>
                <button
                  onClick={() => setServiceFormModal({ open: true, data: null })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Paket Genshin</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                      <th className="py-3 px-4">Kategori Layanan</th>
                      <th className="py-3 px-4">Nama Paket Joki</th>
                      <th className="py-3 px-4">Harga</th>
                      <th className="py-3 px-4">Estimasi</th>
                      <th className="py-3 px-4">Status Publik</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {services.map((srv) => (
                      <tr key={srv.id} className="hover:bg-slate-900/50">
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/20">
                            {srv.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-white">{srv.packageName}</p>
                          <p className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">{srv.description}</p>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-amber-400">
                          {formatRupiah(srv.price)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{srv.estimatedTime}</td>
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => handleToggleServiceActive(srv)}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                              srv.active
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {srv.active ? '● Aktif' : '○ Nonaktif'}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => setServiceFormModal({ open: true, data: srv })}
                              title="Edit Paket"
                              className="p-2 rounded-lg bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteService(srv.id)}
                              title="Hapus Paket"
                              className="p-2 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              TAB 3: CATATAN TRANSAKSI & RIWAYAT PEMBAYARAN
             ----------------------------------------------------------------- */}
          {adminTab === 'transactions' && (
            <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white">Catatan Transaksi & Riwayat Pembayaran</h2>
                  <p className="text-xs text-slate-400">
                    Kelola verifikasi pembayaran pelanggan, tugaskan worker/penjoki, dan perbarui progres pengerjaan akun Genshin.
                  </p>
                </div>
                <button
                  onClick={() => setManualTxModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Transaksi Manual</span>
                </button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari Invoice / Nama / UID Genshin..."
                    value={txSearch}
                    onChange={(e) => setTxSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <select
                  value={txStatusFilter}
                  onChange={(e) => setTxStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Semua">Semua Status Pembayaran</option>
                  <option value="Lunas">Lunas</option>
                  <option value="Pending">Pending (Menunggu Konfirmasi)</option>
                  <option value="Gagal">Gagal / Dibatalkan</option>
                </select>

                <select
                  value={txProgressFilter}
                  onChange={(e) => setTxProgressFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Semua">Semua Progres Joki</option>
                  <option value="Antrean">Antrean</option>
                  <option value="Proses">Proses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                      <th className="py-3 px-3">Invoice & Waktu</th>
                      <th className="py-3 px-3">Traveler & WA</th>
                      <th className="py-3 px-3">Paket & UID Genshin</th>
                      <th className="py-3 px-3">Nominal & Metode</th>
                      <th className="py-3 px-3">Status Bayar</th>
                      <th className="py-3 px-3">Progres & Penjoki</th>
                      <th className="py-3 px-3 text-right">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-900/50">
                        <td className="py-3.5 px-3">
                          <p className="font-mono font-bold text-amber-300">{tx.invoiceCode}</p>
                          <p className="text-[11px] text-slate-400">{formatDateTime(tx.createdAt)}</p>
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="font-bold text-white">{tx.customerName}</p>
                          <p className="text-[11px] text-emerald-400">{tx.whatsapp || '-'}</p>
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="font-semibold text-slate-200">{tx.serviceName}</p>
                          <p className="text-[11px] text-slate-400">
                            <span className="text-sky-300 font-semibold">{tx.gameServer || 'Asia'}</span> • UID: <span className="font-mono text-white">{tx.gameAccount}</span>
                          </p>
                          {tx.loginCredential && (
                            <p className="text-[10px] text-amber-300/90 mt-0.5 font-mono bg-amber-950/30 px-1.5 py-0.5 rounded inline-block">
                              Login ({tx.loginMethod || 'HoYoverse'}): {tx.loginCredential}
                            </p>
                          )}
                          {tx.notes && (
                            <p className="text-[10px] text-slate-400 italic mt-0.5">Note: {tx.notes}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="font-bold text-emerald-400">{formatRupiah(tx.price)}</p>
                          <p className="text-[11px] text-slate-400">{tx.paymentMethod}</p>
                        </td>
                        <td className="py-3.5 px-3">
                          <select
                            value={tx.paymentStatus}
                            onChange={(e) => handleUpdateTransactionField(tx.id, 'paymentStatus', e.target.value)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer focus:outline-none ${
                              tx.paymentStatus === 'Lunas'
                                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                                : tx.paymentStatus === 'Pending'
                                ? 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                                : 'bg-red-950/70 text-red-300 border-red-500/40'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Lunas">Lunas</option>
                            <option value="Gagal">Gagal</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-3 space-y-1.5">
                          <select
                            value={tx.jokiStatus}
                            onChange={(e) => handleUpdateTransactionField(tx.id, 'jokiStatus', e.target.value)}
                            className={`block w-full px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer focus:outline-none ${
                              tx.jokiStatus === 'Selesai'
                                ? 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                                : tx.jokiStatus === 'Proses'
                                ? 'bg-sky-950/70 text-sky-300 border-sky-500/40'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            <option value="Antrean">Antrean</option>
                            <option value="Proses">Proses</option>
                            <option value="Selesai">Selesai</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Assign Penjoki..."
                            defaultValue={tx.assignedWorker || ''}
                            onBlur={(e) => {
                              if (e.target.value !== (tx.assignedWorker || '')) {
                                handleUpdateTransactionField(tx.id, 'assignedWorker', e.target.value);
                              }
                            }}
                            className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700/80 text-[10px] text-slate-300 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                          />
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="p-2 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 cursor-pointer"
                            title="Hapus Transaksi"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredTransactions.length === 0 && (
                      <tr>
                        <td colSpan="7" className="py-8 text-center text-slate-500">
                          Tidak ada catatan transaksi yang sesuai filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              TAB 4: PENGATURAN AKSES PEMBAYARAN (PAYMENT GATEWAY & REKENING)
             ----------------------------------------------------------------- */}
          {adminTab === 'payments' && (
            <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white">Pengaturan Akses Pembayaran ambajoki.id</h2>
                  <p className="text-xs text-slate-400">
                    Kelola nomor rekening bank, SeaBank, E-Wallet, atau QRIS. Metode yang dinonaktifkan tidak akan muncul pada form order pelanggan.
                  </p>
                </div>
                <button
                  onClick={() => setPaymentFormModal({ open: true, data: null })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Akses Pembayaran</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {payments.map((pay) => (
                  <div 
                    key={pay.id}
                    className={`rounded-2xl p-5 border transition-all ${
                      pay.active 
                        ? 'bg-slate-900/70 border-amber-500/30' 
                        : 'bg-slate-950/60 border-slate-800/80 opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-sky-500/15 text-sky-300 border border-sky-500/20">
                          {pay.type}
                        </span>
                        <h3 className="text-base font-bold text-white mt-1.5">{pay.name}</h3>
                      </div>

                      <button
                        onClick={() => handleTogglePaymentActive(pay)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          pay.active
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {pay.active ? 'Aktif di Checkout' : 'Nonaktif'}
                      </button>
                    </div>

                    <div className="bg-[#080a14] border border-slate-800 rounded-xl p-3 mb-3">
                      <p className="text-[11px] text-slate-400">Nomor Rekening / Tujuan</p>
                      <p className="font-mono text-sm font-bold text-amber-400 mt-0.5">{pay.accountNumber}</p>
                      <p className="text-xs text-slate-300 mt-0.5">a.n. {pay.accountHolder}</p>
                    </div>

                    <p className="text-xs text-slate-400 mb-4">{pay.instructions}</p>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800/80">
                      <button
                        onClick={() => setPaymentFormModal({ open: true, data: pay })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeletePayment(pay.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/15 text-red-300 hover:bg-red-500/25 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              TAB 5: LOG AKTIVITAS & RIWAYAT LOGIN (LOGIN AUDIT LOG)
             ----------------------------------------------------------------- */}
          {adminTab === 'logs' && (
            <div className="bg-[#0e101d] border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white">Log Aktivitas & Riwayat Login ambajoki.id</h2>
                  <p className="text-xs text-slate-400">
                    Mencatat otomatis setiap kali Admin, Penjoki (Worker), maupun Pelanggan masuk ke sistem beserta informasi perangkat.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setLoginModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Simulasi Login Baru</span>
                  </button>
                  <button
                    onClick={handleClearOldLogs}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Bersihkan Log Lama</span>
                  </button>
                </div>
              </div>

              {/* Role Filter Pills */}
              <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2">
                {['Semua', 'Admin', 'Penjoki', 'Pelanggan'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setLogRoleFilter(r)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      logRoleFilter === r
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                      <th className="py-3 px-4">Waktu Login</th>
                      <th className="py-3 px-4">Nama & Email Pengguna</th>
                      <th className="py-3 px-4">Role / Hak Akses</th>
                      <th className="py-3 px-4">Perangkat & Browser</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-900/50">
                        <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                          {formatDateTime(log.timestamp)}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-white">{log.userName}</p>
                          <p className="text-[11px] text-slate-400">{log.email}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            log.role === 'Admin'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : log.role === 'Penjoki'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}>
                            {log.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Monitor className="w-3.5 h-3.5 text-slate-400" />
                            {log.device}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            log.status === 'Berhasil'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-red-500/15 text-red-400'
                          }`}>
                            {log.status === 'Berhasil' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            {log.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{log.note || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODAL 1: FORM PEMESANAN JOKI GENSHIN IMPACT (CUSTOMER CHECKOUT)
         ===================================================================== */}
      {orderModalOpen && selectedService && (
        <OrderCheckoutModal
          service={selectedService}
          payments={activePaymentMethods}
          currentUser={appUser}
          onClose={() => setOrderModalOpen(false)}
          onSubmitOrder={handleCreateOrder}
        />
      )}

      {/* =====================================================================
          MODAL 2: SIMULASI LOGIN PELANGGAN / PENJOKI / ADMIN
         ===================================================================== */}
      {loginModalOpen && (
        <LoginSimulationModal
          onClose={() => setLoginModalOpen(false)}
          onLogin={handleUserLogin}
        />
      )}

      {/* =====================================================================
          MODAL 3: TAMBAH / EDIT PAKET JOKI GENSHIN (ADMIN)
         ===================================================================== */}
      {serviceFormModal.open && (
        <ServiceFormModal
          initialData={serviceFormModal.data}
          onClose={() => setServiceFormModal({ open: false, data: null })}
          onSave={handleSaveService}
        />
      )}

      {/* =====================================================================
          MODAL 4: TAMBAH / EDIT AKSES PEMBAYARAN (ADMIN)
         ===================================================================== */}
      {paymentFormModal.open && (
        <PaymentFormModal
          initialData={paymentFormModal.data}
          onClose={() => setPaymentFormModal({ open: false, data: null })}
          onSave={handleSavePaymentMethod}
        />
      )}

      {/* =====================================================================
          MODAL 5: CATAT TRANSAKSI MANUAL (ADMIN)
         ===================================================================== */}
      {manualTxModalOpen && (
        <ManualTransactionModal
          services={services}
          payments={payments}
          onClose={() => setManualTxModalOpen(false)}
          onSubmit={handleCreateOrder}
        />
      )}
    </div>
  );
}

// ============================================================================
// SUB-KOMPONEN BADGE STATUS
// ============================================================================
function StatusBadge({ type, status }) {
  if (type === 'payment') {
    if (status === 'Lunas') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" /> Lunas
        </span>
      );
    }
    if (status === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Clock className="w-3 h-3" /> Pending
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/15 text-red-400 border border-red-500/30">
        <XCircle className="w-3 h-3" /> Gagal
      </span>
    );
  }

  // Progres Joki
  if (status === 'Selesai') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
        <Award className="w-3 h-3" /> Selesai
      </span>
    );
  }
  if (status === 'Proses') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
        <Zap className="w-3 h-3" /> Diproses
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
      Antrean
    </span>
  );
}

// ============================================================================
// MODAL PEMESANAN JOKI GENSHIN IMPACT (PELANGGAN)
// ============================================================================
function OrderCheckoutModal({ service, payments, currentUser, onClose, onSubmitOrder }) {
  const [customerName, setCustomerName] = useState(
    currentUser.name !== 'Traveler Tamu' ? currentUser.name : ''
  );
  const [whatsapp, setWhatsapp] = useState('');
  const [gameAccount, setGameAccount] = useState('');
  const [gameServer, setGameServer] = useState('Asia');
  const [loginMethod, setLoginMethod] = useState('HoYoverse (Email/Username)');
  const [loginCredential, setLoginCredential] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedPaymentId, setSelectedPaymentId] = useState(payments[0]?.id || '');
  const [instantPaySim, setInstantPaySim] = useState(true);

  const chosenPayment = payments.find(p => p.id === selectedPaymentId) || payments[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName || !whatsapp || !gameAccount) return;

    onSubmitOrder({
      customerName,
      whatsapp,
      gameName: 'Genshin Impact',
      category: service.category,
      serviceName: service.packageName,
      price: service.price,
      gameAccount,
      gameServer,
      loginMethod,
      loginCredential,
      notes,
      paymentMethod: chosenPayment ? chosenPayment.name : 'QRIS ambajoki.id',
      paymentStatus: instantPaySim ? 'Lunas' : 'Pending',
      jokiStatus: 'Antrean'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#0e101d] border border-amber-500/30 rounded-2xl w-full max-w-xl p-6 shadow-2xl my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase">Genshin Impact • {service.category}</span>
            <h3 className="text-lg font-extrabold text-white">{service.packageName}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Pemesan *</label>
              <input
                type="text"
                required
                placeholder="Contoh: Aether / Lumine"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nomor WhatsApp (Untuk OTP/Laporan) *</label>
              <input
                type="text"
                required
                placeholder="Contoh: 081234567890"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">UID Genshin Impact (9 Digit) *</label>
              <input
                type="text"
                required
                placeholder="Contoh: 800123456"
                value={gameAccount}
                onChange={(e) => setGameAccount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Server Akun *</label>
              <select
                value={gameServer}
                onChange={(e) => setGameServer(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Asia">Asia (UID Awal 8)</option>
                <option value="America">America (UID Awal 6)</option>
                <option value="Europe">Europe (UID Awal 7)</option>
                <option value="TW, HK, MO">TW, HK, MO (UID Awal 9)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Metode Login Akun</label>
              <select
                value={loginMethod}
                onChange={(e) => setLoginMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                <option value="HoYoverse (Email/Username)">HoYoverse (Email / Username)</option>
                <option value="Akun Google">Akun Google (Gmail)</option>
                <option value="Facebook / Twitter">Facebook / X (Twitter)</option>
                <option value="Via WhatsApp (Privasi)">Kirim Langsung via WA Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email / Username Login</label>
              <input
                type="text"
                placeholder="traveler@hoyoverse.com"
                value={loginCredential}
                onChange={(e) => setLoginCredential(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Catatan Khusus untuk Penjoki (Opsional)</label>
            <input
              type="text"
              placeholder="Contoh: Jangan pakai Fragile Resin, Primogem simpan buat banner Mavuika..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Pilihan Metode Pembayaran (Dinamis dari Pengaturan Admin) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Pilih Metode Pembayaran *</label>
            {payments.length === 0 ? (
              <p className="text-xs text-red-400 bg-red-950/30 p-3 rounded-xl border border-red-500/30">
                Saat ini belum ada metode pembayaran yang diaktifkan oleh Admin.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    onClick={() => setSelectedPaymentId(pay.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedPaymentId === pay.id
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <p className="text-xs font-bold">{pay.name}</p>
                    <p className="text-[11px] font-mono text-amber-400 mt-0.5">{pay.accountNumber}</p>
                  </div>
                ))}
              </div>
            )}

            {chosenPayment && (
              <div className="mt-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <p className="text-slate-300 font-semibold">
                  Tujuan: <span className="text-amber-400 font-mono">{chosenPayment.accountNumber}</span> (a.n. {chosenPayment.accountHolder})
                </p>
                <p className="text-[11px] text-slate-400 mt-1">{chosenPayment.instructions}</p>
              </div>
            )}
          </div>

          {/* Opsi Simulasi Status Bayar */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
            <div>
              <p className="text-xs font-bold text-emerald-300">Simulasi Bayar Instan (Otomatis Lunas)</p>
              <p className="text-[11px] text-slate-400">Matikan jika ingin menguji verifikasi manual "Pending" di Admin</p>
            </div>
            <input
              type="checkbox"
              checked={instantPaySim}
              onChange={(e) => setInstantPaySim(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Total & Submit */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <div>
              <p className="text-xs text-slate-400">Total Pembayaran</p>
              <p className="text-xl font-black text-amber-400">{formatRupiah(service.price)}</p>
            </div>
            <button
              type="submit"
              disabled={payments.length === 0}
              className="px-6 py-3 rounded-xl font-extrabold text-sm bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-lg disabled:opacity-50 cursor-pointer"
            >
              Konfirmasi Order Joki
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL SIMULASI LOGIN (PELANGGAN / PENJOKI / ADMIN)
// ============================================================================
function LoginSimulationModal({ onClose, onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Pelanggan');

  const quickAccounts = [
    { name: 'Amba Admin', email: 'admin@ambajoki.id', role: 'Admin', desc: 'Akses penuh semua fitur' },
    { name: 'Worker Neuvillette', email: 'worker.neuvi@ambajoki.id', role: 'Penjoki', desc: 'Tim joki Spiral Abyss & Map' },
    { name: 'Traveler Furina', email: 'furina.fontaine@gmail.com', role: 'Pelanggan', desc: 'Akun pemesan joki Genshin' }
  ];

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!name || !email) return;
    onLogin({ name, email, role, simulateFailed: false });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0e101d] border border-amber-500/30 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <LogIn className="w-5 h-5 text-amber-400" />
            <span>Login ambajoki.id</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mt-3 mb-4">
          Setiap sesi masuk otomatis dicatat di <span className="text-amber-300 font-semibold">Riwayat Login</span> Dashboard Admin lengkap dengan waktu dan perangkat.
        </p>

        {/* Akun Demo 1-Klik */}
        <div className="space-y-2 mb-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Login Cepat Akun Demo:</p>
          {quickAccounts.map((acc) => (
            <button
              key={acc.email}
              onClick={() => onLogin({ ...acc, simulateFailed: false })}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-left transition-all cursor-pointer"
            >
              <div>
                <p className="text-xs font-bold text-white">{acc.name}</p>
                <p className="text-[11px] text-slate-400">{acc.email} • {acc.desc}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                acc.role === 'Admin' ? 'bg-amber-500/20 text-amber-300' :
                acc.role === 'Penjoki' ? 'bg-sky-500/20 text-sky-300' :
                'bg-emerald-500/20 text-emerald-300'
              }`}>
                {acc.role}
              </span>
            </button>
          ))}
        </div>

        {/* Form Login Custom */}
        <form onSubmit={handleCustomSubmit} className="space-y-3 pt-4 border-t border-slate-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Atau Masuk dengan Nama Kustom:</p>
          <input
            type="text"
            required
            placeholder="Nama Lengkap / Nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          <input
            type="email"
            required
            placeholder="Alamat Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="Pelanggan">Role: Pelanggan</option>
            <option value="Penjoki">Role: Penjoki (Worker)</option>
            <option value="Admin">Role: Admin</option>
          </select>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl font-extrabold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
            >
              Login Berhasil
            </button>
            <button
              type="button"
              onClick={() => onLogin({ name: name || 'Anonim', email: email || 'unknown@ambajoki.id', role, simulateFailed: true })}
              className="px-3 py-2.5 rounded-xl font-semibold text-xs bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 cursor-pointer"
              title="Uji pencatatan percobaan login gagal"
            >
              Simulasi Gagal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL TAMBAH / EDIT PAKET JOKI GENSHIN IMPACT (ADMIN)
// ============================================================================
function ServiceFormModal({ initialData, onClose, onSave }) {
  const [packageName, setPackageName] = useState(initialData?.packageName || '');
  const [category, setCategory] = useState(initialData?.category || 'Rawat Akun');
  const [price, setPrice] = useState(initialData?.price || '');
  const [estimatedTime, setEstimatedTime] = useState(initialData?.estimatedTime || '1 - 2 Hari');
  const [badge, setBadge] = useState(initialData?.badge || 'Best Seller');
  const [description, setDescription] = useState(initialData?.description || '');
  const [active, setActive] = useState(initialData?.active ?? true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!packageName || !price) return;
    onSave({
      ...(initialData?.id ? { id: initialData.id } : {}),
      name: 'Genshin Impact',
      packageName,
      category,
      price: Number(price),
      estimatedTime,
      badge,
      description,
      active
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0e101d] border border-amber-500/30 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-lg font-extrabold text-white">
            {initialData ? 'Edit Paket Joki Genshin' : 'Tambah Paket Joki Genshin Baru'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Kategori Layanan Genshin *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            >
              <option value="Rawat Akun">Rawat Akun (Daily, Resin, BP)</option>
              <option value="Eksplorasi Map">Eksplorasi Map (Natlan, Fontaine, Sumeru, dll)</option>
              <option value="Endgame & Combat">Endgame & Combat (Spiral Abyss, Imaginarium Theater)</option>
              <option value="Quest & Event">Quest & Event (Archon Quest, World Quest, Event)</option>
              <option value="Farming Material">Farming Material (Ascension, Talent, Artifact, Fishing)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Paket Joki *</label>
            <input
              type="text"
              required
              placeholder="Contoh: Spiral Abyss Floor 9 - 12 (36 Bintang)"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Harga (Rp) *</label>
              <input
                type="number"
                required
                min="1000"
                placeholder="45000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Estimasi Waktu</label>
              <input
                type="text"
                placeholder="30 - 60 Menit"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Label Badge</label>
              <input
                type="text"
                placeholder="Best Seller / Kilat"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Deskripsi Detail Paket</label>
            <textarea
              rows="2"
              placeholder="Jelaskan apa saja yang didapatkan pelanggan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              <span>Tampilkan langsung di Katalog Publik</span>
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl font-extrabold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
            >
              Simpan Paket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL TAMBAH / EDIT METODE PEMBAYARAN (ADMIN)
// ============================================================================
function PaymentFormModal({ initialData, onClose, onSave }) {
  const [name, setName] = useState(initialData?.name || '');
  const [type, setType] = useState(initialData?.type || 'Bank');
  const [accountNumber, setAccountNumber] = useState(initialData?.accountNumber || '');
  const [accountHolder, setAccountHolder] = useState(initialData?.accountHolder || '');
  const [instructions, setInstructions] = useState(initialData?.instructions || '');
  const [active, setActive] = useState(initialData?.active ?? true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !accountNumber || !accountHolder) return;
    onSave({
      ...(initialData?.id ? { id: initialData.id } : {}),
      name,
      type,
      accountNumber,
      accountHolder,
      instructions,
      active
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0e101d] border border-amber-500/30 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-lg font-extrabold text-white">
            {initialData ? 'Edit Akses Pembayaran' : 'Tambah Metode Pembayaran'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Metode *</label>
              <input
                type="text"
                required
                placeholder="Contoh: SeaBank / ShopeePay"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tipe *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              >
                <option value="Bank">Transfer Bank</option>
                <option value="E-Wallet">E-Wallet</option>
                <option value="QRIS">QRIS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nomor Rekening / Nomor HP / NMID *</label>
            <input
              type="text"
              required
              placeholder="Contoh: 0987654321"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Atas Nama (Pemilik Rekening) *</label>
            <input
              type="text"
              required
              placeholder="Contoh: AMBAJOKI DIGITAL INDONESIA"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Instruksi Pembayaran</label>
            <textarea
              rows="2"
              placeholder="Petunjuk transfer untuk pelanggan..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-4 h-4 accent-emerald-500"
              />
              <span>Aktifkan di Checkout</span>
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
            >
              Simpan Metode
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL CATAT TRANSAKSI MANUAL (ADMIN)
// ============================================================================
function ManualTransactionModal({ services, payments, onClose, onSubmit }) {
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || '');
  const [gameAccount, setGameAccount] = useState('');
  const [gameServer, setGameServer] = useState('Asia');
  const [paymentMethod, setPaymentMethod] = useState(payments[0]?.name || 'Transfer Bank BCA');
  const [paymentStatus, setPaymentStatus] = useState('Lunas');
  const [jokiStatus, setJokiStatus] = useState('Proses');

  const chosenService = services.find(s => s.id === selectedServiceId) || services[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName || !chosenService) return;
    onSubmit({
      customerName,
      whatsapp,
      gameName: 'Genshin Impact',
      category: chosenService.category,
      serviceName: chosenService.packageName,
      price: chosenService.price,
      gameAccount: gameAccount || '800000000',
      gameServer,
      loginMethod: 'Order Manual WA/IG',
      loginCredential: 'Input Manual Admin',
      paymentMethod,
      paymentStatus,
      jokiStatus
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0e101d] border border-emerald-500/30 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-lg font-extrabold text-white">Catat Transaksi Manual (Genshin)</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Pelanggan *</label>
            <input
              type="text"
              required
              placeholder="Nama pemesan (WA / Instagram / Discord)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Pilih Paket Joki Genshin *</label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            >
              {services.map(s => (
                <option key={s.id} value={s.id}>
                  [{s.category}] {s.packageName} ({formatRupiah(s.price)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">UID Genshin</label>
              <input
                type="text"
                placeholder="800123456"
                value={gameAccount}
                onChange={(e) => setGameAccount(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Server</label>
              <select
                value={gameServer}
                onChange={(e) => setGameServer(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              >
                <option value="Asia">Asia</option>
                <option value="America">America</option>
                <option value="Europe">Europe</option>
                <option value="TW, HK, MO">TW, HK, MO</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">No. WhatsApp</label>
              <input
                type="text"
                placeholder="0812..."
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Metode Pembayaran</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              >
                {payments.map(p => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Status Bayar</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              >
                <option value="Lunas">Lunas</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Progres Joki</label>
              <select
                value={jokiStatus}
                onChange={(e) => setJokiStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              >
                <option value="Antrean">Antrean</option>
                <option value="Proses">Proses</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 mt-2 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            Simpan Catatan Transaksi
          </button>
        </form>
      </div>
    </div>
  );
}
