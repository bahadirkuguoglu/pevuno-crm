import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Users, ShoppingBag, PlusCircle, Calendar, RefreshCw, 
  TrendingUp, CheckCircle2, Clock, MapPin, Phone, 
  MessageSquare, DollarSign, Edit3, Trash2, Search, Download,
  FileText, Star, Settings, Percent, Tag, LogOut, ChevronRight, Lock, ShieldCheck, UserPlus, Cloud, BookOpen, Send, UserCheck, LayoutDashboard, UserCheck2, Navigation, Building2, ArrowUp, ArrowDown, RotateCcw, Image, ExternalLink
} from 'lucide-react';

const SUPABASE_URL = "https://esmmpztgmkeuyhzubbaf.supabase.co";
const SUPABASE_KEY = "sb_publishable_506jwPoEvILEUO7Xad7zEA_ywR6FixZ";
const CORPORATE_WHATSAPP = "905402281201";

const fetchWithTimeout = async (url, options = {}, timeoutMs = 15000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return response;
  } catch (error) {
    clearTimeout(timer);
    if (error.name === 'AbortError') {
      throw new Error('Bağlantı zaman aşımına uğradı.');
    }
    throw error;
  }
};

async function fetchSupabaseData(key, defaultVal) {
  try {
    const encodedKey = encodeURIComponent(key);
    const res = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/app_data?key=eq.${encodedKey}&select=value`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    if (!res.ok) return defaultVal;
    const data = await res.json();
    if (data && data.length > 0 && data[0].value !== undefined) return data[0].value;
    return defaultVal;
  } catch (err) {
    return defaultVal;
  }
}

async function saveSupabaseData(key, value) {
  try {
    const res = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/app_data?on_conflict=key`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates,return=representation'
      },
      body: JSON.stringify({ key, value })
    });
    if (!res.ok) {
      const encodedKey = encodeURIComponent(key);
      await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/app_data?key=eq.${encodedKey}`, {
        method: 'PATCH',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({ value })
      });
    }
    return true;
  } catch (err) {
    console.error("Supabase kaydetme hatası:", err);
    return false;
  }
}

const DEFAULT_CATEGORIES = [
  'Çocuk Yatak Odası',
  'Salon / Oturma Odası',
  'Yatak Odası',
  'Mutfak / Yemek Alanı',
  'Banyo / Hijyen',
  'Genel Alanlar'
];

const DEFAULT_SERVICES = [
  { id: '1', category: 'Çocuk Yatak Odası', name: 'Essential | Tek Kişilik Yatak Yıkama', price: 750, unit: 'adet', durationMinutes: 30 },
  { id: '2', category: 'Çocuk Yatak Odası', name: 'Comfort | Tek Kişilik Yatak Yıkama', price: 1000, unit: 'adet', durationMinutes: 35 },
  { id: '3', category: 'Genel Alanlar', name: 'Premium | Tek Kişilik Yatak Yıkama', price: 1250, unit: 'adet', durationMinutes: 40 },
];

const DEFAULT_PORTAL_BANNER = "https://i.ibb.co/wZnLyNBT/PVN-FL-10-11-2026.png";

const DEFAULT_KVKK_TEMPLATE = `Merhaba *[Müşteri Adı]* (ID: *[Müşteri No]*),\nEvinizde/iş yerinizde hijyeni her zaman üst düzeyde tutabilmeniz için, son profesyonel temizliğinizin üzerinden geçecek olan *6 aylık periyotlarda size özel hatırlatma yapmamızı ve randevu oluşturmamızı ister misiniz?* 🧼✨\nPeriyodik hatırlatmaların yapılabilmesi ve KVKK kapsamındaki bilgilendirmeyi kabul ediyorsanız, bu mesaja hemen *"ONAYLIYORUM"* yazarak yanıt verebilirsiniz.\nSağlıklı ve hijyenik günler dileriz.\nPevuno Solution`;

const DEFAULT_REMINDER_TEMPLATE = `Merhaba *[Müşteri Adı]* (ID: *[Müşteri No]*),\nPevuno Solution ailesi olarak son profesyonel temizlik hizmetimizin üzerinden yaklaşık 6 ay geçtiğini fark ettik. Evinizde/iş yerinizde hijyeni tazelemek ve periyodik bakım randevusu oluşturmak ister misiniz? 🧼✨\nSağlıklı günler dileriz!`;

const DEFAULT_APPOINTMENT_TEMPLATE = `Merhaba *[Müşteri Adı]*,\n\n✨ *PEVUNO SOLUTION* [İş Kolları] randevunuz başarıyla oluşturulmuştur! 🌿\n📋 *İş No:* [İş No]\n📅 *Tarih / Saat:* [Tarih] - [Saat]\n📍 *Adres:* [Adres]\n👷 *Görevli Ekip:* [Ekip]\n\n[İndirim Detayı]💳 *Toplam Tutar:* [Tutar] TL\n\nBelirtilen saatte görüşmek üzere iyi günler dileriz! 🌿`;

const DEFAULT_ON_THE_WAY_TEMPLATE = `Merhaba *[Müşteri Adı]*,\n\n🚗 *PEVUNO SOLUTION* ekibimiz (*[Ekip]*) adresinize doğru yola çıkmıştır.\n📋 *İş No:* [İş No]\n📍 *Adres:* [Adres]\n\nGörüşmek üzere! 🧼✨`;

const DEFAULT_COMPLETION_TEMPLATE = `Merhaba *[Müşteri Adı]*,\n\n✨ *PEVUNO SOLUTION* [İş Kolları] hizmetimiz ve ödeme işleminiz tamamlanmıştır.\n📋 *İş No:* [İş No]\n👷 Ekibimiz: *[Ekip]*\n[İndirim Detayı]💳 *Tahsil Edilen Tutar:* [Tutar] TL ([Ödeme Türü])\n\nBizi tercih ettiğiniz için teşekkür ederiz! 🌿`;

const DEFAULT_WORKER_ASSIGN_TEMPLATE = `Merhaba *[Personel Adı]*,\n\nYeni bir iş ataması yapılmıştır! 🧼\n📋 *İş No:* [İş No]\n👤 *Müşteri:* [Müşteri Adı] ([Telefon])\n📍 *Adres:* [Adres]\n📅 *Tarih/Saat:* [Tarih] - [Saat]\n🛠️ *Hizmetler:* [Hizmetler]\n💵 *Hakedişiniz:* [Hakediş] TL\n\nİyi çalışmalar!`;

const formatDateTR = (dateStr) => {
  if (!dateStr) return '--.--.----';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }
  return dateStr;
};
const DEFAULT_BRANCHES = [
{ id: 'koltuk', label: 'Koltuk Yıkama', icon: '🛋️', iconUrl: '', reminderEnabled: true, reminderMonths: 6 },
  { id: 'pet', label: 'Pet Taşıma', icon: '🐾', iconUrl: '', reminderEnabled: false, reminderMonths: 6 },
];

const normalizePhoneKey = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

const getServiceBranchId = (srv, branches = DEFAULT_BRANCHES) => {
  if (srv?.branchId) return srv.branchId;
  const cat = String(srv?.category || '').toLowerCase();
  if (cat.includes('pet') || cat.includes('taşıma') || cat.includes('transfer')) {
    return branches.some((b) => b.id === 'pet') ? 'pet' : 'koltuk';
  }
  return 'koltuk';
};

function BranchIconBadge({ branch, className = 'w-5 h-5' }) {
  const [imgFailed, setImgFailed] = React.useState(false);
  React.useEffect(() => {
    setImgFailed(false);
  }, [branch?.iconUrl]);

  if (branch?.iconUrl && !imgFailed) {
    return (
      <img
        src={branch.iconUrl}
        alt={branch.label || 'İş kolu'}
        onError={() => setImgFailed(true)}
        className={`${className} rounded-md object-cover shrink-0`}
      />
    );
  }
  return <span className="text-base leading-none shrink-0">{branch?.icon || '📦'}</span>;
}
const getAddressFields = (record) => {
  const line1 = (record?.addressLine1 ?? record?.address ?? '').trim();
  const line2 = (record?.addressLine2 ?? '').trim();
  const locationUrl = (record?.locationUrl ?? '').trim();
  return { line1, line2, locationUrl };
};

const getMapLinks = (record) => {
  const { line1, locationUrl } = getAddressFields(record);
  if (locationUrl) {
    return { google: locationUrl, yandex: locationUrl };
  }
  const query = encodeURIComponent(line1 || record?.address || '');
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${query}`,
    yandex: `https://yandex.com.tr/harita/?text=${query}`,
  };
};
const getJobFinancialBreakdown = (job) => {
  if (!job) {
    return { subtotal: 0, discountAmount: 0, discountLabel: '', kdvAmount: 0, totalAmount: 0 };
  }
  const itemsTotal = Array.isArray(job.items)
    ? job.items.reduce((sum, item) => sum + ((Number(item.qty) || 0) * (Number(item.unitPrice) || 0)), 0)
    : 0;
  const totalAmount = Number(job.totalAmount) || 0;
  const subtotal = Number(job.subtotal) || itemsTotal || totalAmount;
  const explicitDiscount = Number(job.discountAmount) || 0;
  const kdvAmount = job.includeKdv ? (Number(job.kdvAmount) || 0) : 0;
  let discountAmount = explicitDiscount;
  if (discountAmount <= 0 && !job.includeKdv && subtotal > totalAmount) {
    discountAmount = subtotal - totalAmount;
  }
  let discountLabel = '';
  if (discountAmount > 0) {
    if (job.discountType === 'percent' && Number(job.discountValue) > 0) {
      discountLabel = `%${Number(job.discountValue)}`;
    } else if (subtotal > 0) {
      const approxPercent = Math.round((discountAmount / subtotal) * 100);
      if (approxPercent > 0 && Math.abs((subtotal * approxPercent) / 100 - discountAmount) < 1) {
        discountLabel = `%${approxPercent}`;
      }
    }
  }
  return { subtotal, discountAmount, discountLabel, kdvAmount, totalAmount };
};
const calculateUpdatedJobTotals = (job, nextItems) => {
  const items = Array.isArray(nextItems) ? nextItems : [];
  const subtotal = items.reduce(
    (sum, item) => sum + ((Number(item.qty) || 0) * (Number(item.unitPrice) || 0)),
    0
  );
  const discountAmount = Number(job?.discountAmount) || 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const kdvRate = Number(job?.kdvRate) || 0;
  const kdvAmount = job?.includeKdv
    ? Number((discountedSubtotal * (kdvRate / 100)).toFixed(2))
    : 0;
  const totalAmount = Number((discountedSubtotal + kdvAmount).toFixed(2));
  const estimatedDurationMinutes = items.reduce(
    (sum, item) => sum + ((Number(item.qty) || 0) * (Number(item.durationMinutes) || 0)),
    0
  );

  return {
    subtotal,
    discountAmount,
    kdvAmount,
    totalAmount,
    estimatedDurationMinutes,
  };
};
const formatWhatsAppPhone = (rawPhone = '') => {
  let digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('90')) return digits;
  if (digits.startsWith('0')) return `90${digits.slice(1)}`;
  if (digits.length === 10) return `90${digits}`;
  return digits;
};
const buildOrderUpdateWhatsAppUrl = (job, totals) => {
  const phone = formatWhatsAppPhone(job?.phone);
  const lines = (job?.items || [])
    .map((it) => {
      const itemName = it?.name || it?.serviceName || 'Hizmet';
      const qty = Number(it?.qty) || 1;
      return ` - ${itemName} x${qty}`;
    })
    .join('\n');

  const workerCount = Math.max(1, Array.isArray(job?.assignedWorkers) ? job.assignedWorkers.length : 1);
  const rawMinutes = Number(totals?.estimatedDurationMinutes || job?.durationMinutes || job?.estimatedDurationMinutes || 0) || 0;
  const setupMinutes = Math.min(20, Math.round(rawMinutes * 0.15));
  const factor = workerCount === 1 ? 1 : workerCount === 2 ? 0.65 : workerCount === 3 ? 0.5 : 0.42;
  const adjustedMinutes = rawMinutes > 0
    ? Math.max(30, Math.ceil((setupMinutes + Math.max(0, rawMinutes - setupMinutes) * factor) / 15) * 15)
    : 0;

  const h = Math.floor(adjustedMinutes / 60);
  const m = adjustedMinutes % 60;
  const durationText = adjustedMinutes > 0
    ? (h === 0 ? `${m} dk` : (m === 0 ? `${h} saat` : `${h} saat ${m} dk`))
    : '';

  const text = [
    `Merhaba ${job?.customerName || 'Değerli Müşterimiz'},`,
    `#${job?.id} numaralı randevu/siparişiniz güncellenmiştir.`,
    lines ? `Kalemler:\n${lines}` : '',
    durationText ? `Tahmini Süre: ${durationText} (${adjustedMinutes} dk)` : '',
    `Net Tutar: ${totals?.totalAmount ?? ''} TL`,
  ]
    .filter(Boolean)
    .join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

const buildOrderCancelWhatsAppUrl = (job) => {
  const phone = formatWhatsAppPhone(job?.phone);
  const text = [
    `Merhaba ${job?.customerName || 'Değerli Müşterimiz'},`,
    `#${job?.id} numaralı randevunuzun iptal edildiğini bilgilerinize sunarız.`,
    'Yeni bir tarih veya hizmet talebiniz olursa memnuniyetle yardımcı olabiliriz. PEVUNO SOLUTION',
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('pevuno_logged_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [showPortalDirectly, setShowPortalDirectly] = useState(false);
  const [isSynced, setIsSynced] = useState(true);
  const receiptRef = useRef(null);
  const isMutatingRef = useRef(false);
const [calendarWeekOffset, setCalendarWeekOffset] = useState(0);
const [selectedCalendarDay, setSelectedCalendarDay] = useState('');
  const [branches, setBranches] = useState(() => {
    try {
      const saved = localStorage.getItem('pevuno_branches');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BRANCHES;
    } catch {
      return DEFAULT_BRANCHES;
    }
  });
  const [activeBranchId, setActiveBranchId] = useState('koltuk');
  const [newBranchLabel, setNewBranchLabel] = useState('');
  const [newBranchIcon, setNewBranchIcon] = useState('🌿');
  const [newBranchIconUrl, setNewBranchIconUrl] = useState('');
  const [showNewBranchForm, setShowNewBranchForm] = useState(false);
  const [branchBanners, setBranchBanners] = useState(() => { try { return JSON.parse(localStorage.getItem('pevuno_branch_banners') || '{}'); } catch { return {}; } });
const [portalTopBannerUrl, setPortalTopBannerUrl] = useState(() => localStorage.getItem('pevuno_portal_top_banner') || '');
const [portalBranchSelected, setPortalBranchSelected] = useState(false);
  // --- 2 HAFTALIK 30 DK SLOT, EKİP HIZI & EKİP TALEPLERİ (ADIM 1) ---
const [branchCapacities, setBranchCapacities] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('pevuno_branch_capacities') || '{}');
  } catch {
    return {};
  }
});

const getBranchCapacity = (branchId) => {
  const raw = Number(branchCapacities?.[branchId] ?? 1);
  return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
};

const setBranchCapacity = (branchId, count) => {
  const safe = Math.max(1, Math.min(20, Number(count) || 1));
  const next = { ...branchCapacities, [branchId]: safe };
  setBranchCapacities(next);
  localStorage.setItem('pevuno_branch_capacities', JSON.stringify(next));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('branch_capacities', next);
};
  const [promoCodes, setPromoCodes] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('pevuno_promo_codes') || '{}');
  } catch {
    return {};
  }
});
const [promoCodeInput, setPromoCodeInput] = useState('');
const [appliedPromoCode, setAppliedPromoCode] = useState(null);
  const [quickQuotes, setQuickQuotes] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('pevuno_quick_quotes') || '[]');
  } catch {
    return [];
  }
});
const [quotePhone, setQuotePhone] = useState('');
const [quoteCustomerName, setQuoteCustomerName] = useState('');
const [quoteServiceId, setQuoteServiceId] = useState('');
const [quoteDiscountType, setQuoteDiscountType] = useState('percent');
const [quoteDiscountValue, setQuoteDiscountValue] = useState('');
  const [quoteItems, setQuoteItems] = useState([]);
const [quoteQty, setQuoteQty] = useState(1);
  const [companyExpenses, setCompanyExpenses] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('pevuno_company_expenses') || '[]');
  } catch {
    return [];
  }
});
const [expenseForm, setExpenseForm] = useState({
  date: new Date().toISOString().slice(0, 10),
  category: 'Akaryakıt',
  branchId: '',
  paymentMethod: 'Nakit',
  amount: '',
  description: '',
});
const [manualBlockedDays, setManualBlockedDays] = useState(() => {
  try { return JSON.parse(localStorage.getItem('pevuno_blocked_days') || '[]'); } catch { return []; }
});
const [manualBlockedSlots, setManualBlockedSlots] = useState(() => {
  try { return JSON.parse(localStorage.getItem('pevuno_blocked_slots') || '[]'); } catch { return []; }
});
const [selectedSlotDate, setSelectedSlotDate] = useState('');
const [selectedSlotTime, setSelectedSlotTime] = useState('');

const [staffAvailabilityRequests, setStaffAvailabilityRequests] = useState(() => {
  try { return JSON.parse(localStorage.getItem('pevuno_staff_avail_reqs') || '[]'); } catch { return []; }
});
const [staffReqDate, setStaffReqDate] = useState('');
const [staffReqSlots, setStaffReqSlots] = useState([]);
const [staffReqNote, setStaffReqNote] = useState('');

// 1 kişi = senin girdiğin süre; ekip arttıkça minimum taban sürenin altına inmeyecek şekilde kısalır
const getEffectiveDurationMinutes = (baseMinutes, teamSize = 1) => {
  const safeBase = Math.max(30, Number(baseMinutes) || 30);
  const count = Math.max(1, Number(teamSize) || 1);
  if (count === 1) return safeBase;

  const factors = { 2: 2 / 3, 3: 0.5, 4: 0.4 };
  const factor = factors[count] ?? Math.max(0.28, 1 / (1 + (count - 1) * 0.65));

  const floorMinutes = Math.min(safeBase, Math.max(30, Math.round(safeBase * 0.35)));
  const scaled = Math.round(safeBase * factor);
  const clamped = Math.max(floorMinutes, scaled);

  return Math.ceil(clamped / 30) * 30;
};
const getBranchBlockKey = (branchId, dateIso, slotTime = '') => {
  const b = branchId || 'koltuk';
  return slotTime ? `${b}|${dateIso}|${slotTime}` : `${b}|${dateIso}`;
};

const isDayBlockedForBranch = (dateIso, branchId, blockedDays = []) => {
  const b = branchId || 'koltuk';
  return (
    blockedDays.includes(`${b}|${dateIso}`) ||
    blockedDays.includes(dateIso)
  );
};

const isSlotBlockedForBranch = (dateIso, slotTime, branchId, blockedSlots = []) => {
  const b = branchId || 'koltuk';
  return (
    blockedSlots.includes(`${b}|${dateIso}|${slotTime}`) ||
    blockedSlots.includes(`${dateIso}|${slotTime}`)
  );
};

const getWorkerBranches = (worker) => {
  if (Array.isArray(worker?.branchIds) && worker.branchIds.length > 0) {
    return worker.branchIds;
  }
  return null;
};

const pickAvailableWorkersForJob = ({
  workersList,
  jobsList,
  branchId,
  dateIso,
  startTime,
  durationMinutes,
  capacity,
}) => {
  const b = branchId || 'koltuk';
  const startMin = slotToMinutes(startTime || '10:00');
  const endMin = startMin + Math.max(30, Number(durationMinutes) || 30);

  const busyNames = new Set();
  (jobsList || []).forEach((j) => {
    if (!j || j.date !== dateIso) return;
    if (isCompletedStatus(j.status)) return;
    const jStart = slotToMinutes(j.time || j.startTime || '10:00');
    const jDur = Number(j.estimatedDurationMinutes || j.durationMinutes) || 60;
    const jEnd = jStart + jDur;
    if (startMin < jEnd && endMin > jStart) {
      (j.assignedWorkers || []).forEach((wName) => busyNames.add(String(wName).trim()));
    }
  });

  const eligible = (workersList || []).filter((w) => {
    const wBranches = getWorkerBranches(w);
    if (!wBranches) return true;
    return wBranches.includes(b);
  });

  const free = eligible.filter((w) => !busyNames.has(String(w.name || '').trim()));
  const limit = Math.max(1, Number(capacity) || 1);
  return free.slice(0, limit).map((w) => w.name);
};

  const canFitSlotForBranch = (
  dateIso,
  slotTime,
  requiredMinutes,
  branchId,
  bookedRanges = []
) => {
  if (isDayBlockedForBranch(dateIso, branchId, manualBlockedDays)) return false;

  const neededSlots = Math.max(1, Math.ceil((Number(requiredMinutes) || 30) / 30));
  const startIdx = DAY_30MIN_SLOTS.indexOf(slotTime);
  if (startIdx === -1 || startIdx + neededSlots > DAY_30MIN_SLOTS.length) return false;

  const candStart = slotToMinutes(slotTime);
  const candEnd = candStart + neededSlots * 30;

  for (let i = startIdx; i < startIdx + neededSlots; i++) {
    if (manualBlockedSlots.includes(`${dateIso}|${DAY_30MIN_SLOTS[i]}`)) return false;
  }

  const capacity = getBranchCapacity(branchId);

  for (let i = startIdx; i < startIdx + neededSlots; i++) {
    const sliceStart = slotToMinutes(DAY_30MIN_SLOTS[i]);
    const sliceEnd = sliceStart + 30;
    const overlappingJobs = bookedRanges.filter(
      (r) =>
        r.date === dateIso &&
        (r.branchId || 'koltuk') === (branchId || 'koltuk') &&
        sliceStart < r.endMin &&
        sliceEnd > r.startMin
    ).length;

    if (overlappingJobs >= capacity) return false;
  }

  return candEnd <= slotToMinutes('20:30');
};
// Pazartesi bazlı 14 gün
const getNext14DaysMondayBased = (baseDate = new Date()) => {
  const d = new Date(baseDate);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMonday);

  return Array.from({ length: 14 }, (_, i) => {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    const iso = cur.toISOString().slice(0, 10);
    return {
      iso,
      label: cur.toLocaleDateString('tr-TR', { weekday: 'short', day: '2-digit', month: '2-digit' }),
      isPast: cur < d,
    };
  });
};

// 08:30 - 20:30 arası 30 dakikalık slotlar
const DAY_30MIN_SLOTS = (() => {
  const list = [];
  for (let m = 8 * 60 + 30; m < 20 * 60 + 30; m += 30) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    list.push(`${hh}:${mm}`);
  }
  return list;
})();

const slotToMinutes = (t) => {
  const [h, m] = String(t || '00:00').split(':').map(Number);
  return h * 60 + m;
};

// Ekip talebi gönderme (Saha/Ekip tarafı)
const submitStaffAvailabilityRequest = (e) => {
  e?.preventDefault?.();
  if (!staffReqDate) return;
  const newReq = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    staffId: currentUser?.id || 'staff',
    staffName: currentUser?.name || currentUser?.email || 'Ekip Üyesi',
    dateIso: staffReqDate,
    slots: staffReqSlots,
    note: staffReqNote.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const next = [newReq, ...staffAvailabilityRequests];
  setStaffAvailabilityRequests(next);
  localStorage.setItem('pevuno_staff_avail_reqs', JSON.stringify(next));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('staff_availability_requests', next);
  setStaffReqSlots([]);
  setStaffReqNote('');
};

// Yönetici onay / red
const updateStaffAvailabilityStatus = (reqId, status) => {
  const next = staffAvailabilityRequests.map((r) => (r.id === reqId ? { ...r, status } : r));
  setStaffAvailabilityRequests(next);
  localStorage.setItem('pevuno_staff_avail_reqs', JSON.stringify(next));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('staff_availability_requests', next);
};

// Manuel gün / slot kilitleme
const toggleManualDayBlock = (dateIso, branchId = activeBranchId || 'koltuk') => {
  const key = getBranchBlockKey(branchId, dateIso);
  const exists = manualBlockedDays.includes(key);
  const next = exists
    ? manualBlockedDays.filter((d) => d !== key && d !== dateIso)
    : [...manualBlockedDays, key];
  setManualBlockedDays(next);
  localStorage.setItem('pevuno_blocked_days', JSON.stringify(next));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('blocked_days', next);
};

const toggleManualSlotBlock = (dateIso, slotTime, branchId = activeBranchId || 'koltuk') => {
  const key = getBranchBlockKey(branchId, dateIso, slotTime);
  const legacyKey = `${dateIso}|${slotTime}`;
  const exists = manualBlockedSlots.includes(key);
  const next = exists
    ? manualBlockedSlots.filter((k) => k !== key && k !== legacyKey)
    : [...manualBlockedSlots, key];
  setManualBlockedSlots(next);
  localStorage.setItem('pevuno_blocked_slots', JSON.stringify(next));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('blocked_slots', next);
};

// Onaylı ekip taleplerinden o gün/saatte kaç kişi hazır görünüyor (müşteriye gösterilmez)
const getApprovedStaffCountAt = (dateIso, slotTime) => {
  const approved = staffAvailabilityRequests.filter((r) => {
    if (r.status !== 'approved' || r.dateIso !== dateIso) return false;
    if (!r.slots || r.slots.length === 0) return true;
    return r.slots.includes(slotTime);
  });
  return approved.length;
};

// Mevcut işler + manuel kilitler + seçili sürenin arkasında boş slot kontrolü
const canFitSlotForCustomer = (dateIso, slotTime, requiredMinutes, bookedRanges = []) => {
  if (manualBlockedDays.includes(dateIso)) return false;

  const neededSlots = Math.max(1, Math.ceil((Number(requiredMinutes) || 30) / 30));
  const startIdx = DAY_30MIN_SLOTS.indexOf(slotTime);
  if (startIdx === -1 || startIdx + neededSlots > DAY_30MIN_SLOTS.length) return false;

  const candStart = slotToMinutes(slotTime);
  const candEnd = candStart + neededSlots * 30;

  for (let i = startIdx; i < startIdx + neededSlots; i++) {
    if (manualBlockedSlots.includes(`${dateIso}|${DAY_30MIN_SLOTS[i]}`)) return false;
  }

  return !bookedRanges.some(
    (r) => r.date === dateIso && candStart < r.endMin && candEnd > r.startMin
  );
};
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('pevuno_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });
  const [services, setServices] = useState(() => {
    const saved = localStorage.getItem('pevuno_services');
    return saved ? JSON.parse(saved) : DEFAULT_SERVICES;
  });
  const [portalBannerUrl, setPortalBannerUrl] = useState(() => {
    return localStorage.getItem('pevuno_portal_banner') || DEFAULT_PORTAL_BANNER;
  });
  const [tempBannerInput, setTempBannerInput] = useState(portalBannerUrl);
  const [workers, setWorkers] = useState(() => {
    const saved = localStorage.getItem('pevuno_workers');
    return saved ? JSON.parse(saved) : [
      { id: 'admin-1', username: 'bahadirkuguoglu', name: 'Bahadır Kuğuoğlu', pin: '1201', role: 'admin', phone: '5402281201' }
    ];
  });
  const [jobs, setJobs] = useState(() => {
    const saved = localStorage.getItem('pevuno_jobs');
    return saved ? JSON.parse(saved) : [];
  });
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('pevuno_customers');
    return saved ? JSON.parse(saved) : [];
  });
  const [nextCustIdNum, setNextCustIdNum] = useState(() => Number(localStorage.getItem('pevuno_next_cust_id')) || 1234);
  const [nextJobIdNum, setNextJobIdNum] = useState(() => Number(localStorage.getItem('pevuno_next_job_id')) || 2345);
  
  const [kvkkTemplate, setKvkkTemplate] = useState(() => localStorage.getItem('pevuno_kvkk') || DEFAULT_KVKK_TEMPLATE);
  const [tempKvkkInput, setTempKvkkInput] = useState(kvkkTemplate);
  const [reminderTemplate, setReminderTemplate] = useState(() => localStorage.getItem('pevuno_reminder_template') || DEFAULT_REMINDER_TEMPLATE);
  const [tempReminderInput, setTempReminderInput] = useState(reminderTemplate);
  const [appointmentTemplate, setAppointmentTemplate] = useState(() => localStorage.getItem('pevuno_app_template') || DEFAULT_APPOINTMENT_TEMPLATE);
  const [tempAppointmentInput, setTempAppointmentInput] = useState(appointmentTemplate);
  const [onTheWayTemplate, setOnTheWayTemplate] = useState(() => localStorage.getItem('pevuno_ontheway_template') || DEFAULT_ON_THE_WAY_TEMPLATE);
  const [tempOnTheWayInput, setTempOnTheWayInput] = useState(onTheWayTemplate);
  const [completionTemplate, setCompletionTemplate] = useState(() => localStorage.getItem('pevuno_completion_template') || DEFAULT_COMPLETION_TEMPLATE);
  const [tempCompletionInput, setTempCompletionInput] = useState(completionTemplate);
  const [workerAssignTemplate, setWorkerAssignTemplate] = useState(() => localStorage.getItem('pevuno_assign_template') || DEFAULT_WORKER_ASSIGN_TEMPLATE);
  
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [completedJobsSearchQuery, setCompletedJobsSearchQuery] = useState('');
  const [clientSelectedItems, setClientSelectedItems] = useState({});
  const [clientCustomerName, setClientCustomerName] = useState('');
  const [clientCustomerPhone, setClientCustomerPhone] = useState('');
  const [clientCustomerAddress, setClientCustomerAddress] = useState('');
  
  const [clientSelectedVariants, setClientSelectedVariants] = useState({});
  const [adminSelectedVariants, setAdminSelectedVariants] = useState({});
  const [adminSelectedItems, setAdminSelectedItems] = useState({});
  
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const syncWithCloud = useCallback(async (force = false) => {
    if (!force && isMutatingRef.current) return;
    setIsSynced(false);
    try {
      const [
        cloudCats,
        cloudServices,
        cloudBanner,
        cloudWorkers,
        cloudJobs,
        cloudCustomers,
        cloudCustId,
        cloudJobId,
        cloudKvkk,
        cloudRem,
        cloudApp,
        cloudOTW,
        cloudComp, cloudBranches,
        cloudBranchBanners,
cloudTopBanner,
      ] = await Promise.all([
        fetchSupabaseData('categories', null),
        fetchSupabaseData('services', null),
        fetchSupabaseData('portal_banner', null),
        fetchSupabaseData('workers', null),
        fetchSupabaseData('jobs', null),
        fetchSupabaseData('customers', null),
        fetchSupabaseData('next_cust_id', null),
        fetchSupabaseData('next_job_id', null),
        fetchSupabaseData('kvkk_template', null),
        fetchSupabaseData('reminder_template', null),
        fetchSupabaseData('appointment_template', null),
        fetchSupabaseData('ontheway_template', null),
        fetchSupabaseData('completion_template', null),
        fetchSupabaseData('branches', null),
        fetchSupabaseData('branch_banners', null),
      fetchSupabaseData('portal_top_banner', null),
      ]);

      if (cloudCats && Array.isArray(cloudCats)) { setCategories(cloudCats); localStorage.setItem('pevuno_categories', JSON.stringify(cloudCats)); }
      if (cloudServices && Array.isArray(cloudServices)) { setServices(cloudServices); localStorage.setItem('pevuno_services', JSON.stringify(cloudServices)); }
      if (cloudBanner) { setPortalBannerUrl(cloudBanner); setTempBannerInput(cloudBanner); localStorage.setItem('pevuno_portal_banner', cloudBanner); }
      if (cloudBranches && Array.isArray(cloudBranches) && cloudBranches.length > 0) { setBranches(cloudBranches); localStorage.setItem('pevuno_branches', JSON.stringify(cloudBranches)); }
      if (cloudBranchBanners && typeof cloudBranchBanners === 'object') { setBranchBanners(cloudBranchBanners); localStorage.setItem('pevuno_branch_banners', JSON.stringify(cloudBranchBanners)); }
      if (cloudTopBanner) { setPortalTopBannerUrl(cloudTopBanner); localStorage.setItem('pevuno_portal_top_banner', cloudTopBanner); }
      if (cloudWorkers && Array.isArray(cloudWorkers)) { 
        setWorkers(prevWorkers => {
          const merged = [...cloudWorkers];
          prevWorkers.forEach(pw => {
            if (!merged.some(mw => mw.username?.toLowerCase() === pw.username?.toLowerCase())) {
              merged.push(pw);
            }
          });
          localStorage.setItem('pevuno_workers', JSON.stringify(merged));
          return merged;
        });
      }
      syncWorkersWindow(cloudWorkers);
      if (cloudJobs && Array.isArray(cloudJobs)) { 
        setJobs(prevJobs => {
          if (isMutatingRef.current) return prevJobs;
          const merged = [...cloudJobs];
          prevJobs.forEach(pj => {
            if (!merged.some(mj => mj.id === pj.id)) {
              merged.push(pj);
            }
          });
          localStorage.setItem('pevuno_jobs', JSON.stringify(merged));
          return merged;
        }); 
      }
      
      if (cloudCustomers && Array.isArray(cloudCustomers)) { 
        setCustomers(prevCusts => {
          if (isMutatingRef.current) return prevCusts;
          const merged = [...cloudCustomers];
          prevCusts.forEach(pc => {
            if (!merged.some(mc => mc.id === pc.id || mc.phone === pc.phone)) {
              merged.push(pc);
            }
          });
          localStorage.setItem('pevuno_customers', JSON.stringify(merged));
          return merged;
        }); 
      }
      
      if (cloudCustId) { setNextCustIdNum(Number(cloudCustId)); localStorage.setItem('pevuno_next_cust_id', cloudCustId); }
      if (cloudJobId) { setNextJobIdNum(Number(cloudJobId)); localStorage.setItem('pevuno_next_job_id', cloudJobId); }
      if (cloudKvkk) { setKvkkTemplate(cloudKvkk); setTempKvkkInput(cloudKvkk); localStorage.setItem('pevuno_kvkk', cloudKvkk); }
      if (cloudRem) { setReminderTemplate(cloudRem); setTempReminderInput(cloudRem); localStorage.setItem('pevuno_reminder_template', cloudRem); }
      if (cloudApp) { setAppointmentTemplate(cloudApp); setTempAppointmentInput(cloudApp); localStorage.setItem('pevuno_app_template', cloudApp); }
      if (cloudOTW) { setOnTheWayTemplate(cloudOTW); setTempOnTheWayInput(cloudOTW); localStorage.setItem('pevuno_ontheway_template', cloudOTW); }
      if (cloudComp) { setCompletionTemplate(cloudComp); setTempCompletionInput(cloudComp); localStorage.setItem('pevuno_completion_template', cloudComp); }
    } catch (err) {
      console.error("Senkronizasyon hatası:", err);
    }
    setIsSynced(true);
  }, []);

  useEffect(() => {
    syncWithCloud(true);
    const interval = setInterval(() => { syncWithCloud(false); }, 5000);
    const handleFocus = () => syncWithCloud(true);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') syncWithCloud(true);
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [syncWithCloud]);

  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newNote, setNewNote] = useState('');
  const [hiddenWorkerNote, setHiddenWorkerNote] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const [customerType, setCustomerType] = useState('bireysel');
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickAddress, setQuickAddress] = useState('');
  const [quickTaxOffice, setQuickTaxOffice] = useState('');
  const [quickTaxNumber, setQuickTaxNumber] = useState('');
  
  const [discountType, setDiscountType] = useState('none');
  const [discountValue, setDiscountValue] = useState(0);
  const [includeKdv, setIncludeKdv] = useState(false);
  const [jobDate, setJobDate] = useState(new Date().toISOString().split('T')[0]);
  const [jobTime, setJobTime] = useState('10:00');
  const [selectedWorkerDetails, setSelectedWorkerDetails] = useState([]);
  
  const [newWorkerUsername, setNewWorkerUsername] = useState('');
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerPin, setNewWorkerPin] = useState('');
  const [newWorkerRole, setNewWorkerRole] = useState('worker');
  const [newWorkerPhone, setNewWorkerPhone] = useState('');
  const [editingWorkerId, setEditingWorkerId] = useState(null);
  const [newWorkerBranches, setNewWorkerBranches] = useState([]);
  const [newCategoryCustomInput, setNewCategoryCustomInput] = useState('');
  const [showCustomCategoryInput, setShowCustomCategoryInput] = useState(false);
  const [newService, setNewService] = useState({ category: DEFAULT_CATEGORIES[0], name: '', price: '', unit: 'adet', durationMinutes: 30 });
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [selectedJobForReceipt, setSelectedJobForReceipt] = useState(null);
  
  useEffect(() => { localStorage.setItem('pevuno_logged_user', JSON.stringify(currentUser)); }, [currentUser]);
  
  const commitChange = async (key, newValue, setter, storageKey) => {
    isMutatingRef.current = true;
    setter(newValue);
    localStorage.setItem(storageKey, JSON.stringify(newValue));
    if (key === 'workers') syncWorkersWindow(newValue);
    try {
      await saveSupabaseData(key, newValue);
    } finally {
      setTimeout(() => { isMutatingRef.current = false; }, 3000);
    }
  };

  const updateCategories = (newCats) => commitChange('categories', newCats, setCategories, 'pevuno_categories');
  const updateServices = (newServ) => commitChange('services', newServ, setServices, 'pevuno_services');
  const updateWorkers = (newWork) => commitChange('workers', newWork, setWorkers, 'pevuno_workers');
  const updateJobs = (newJbs) => commitChange('jobs', newJbs, setJobs, 'pevuno_jobs');
  useEffect(() => {
  const onJobUpdated = async (e) => {
    const updatedJob = e?.detail;
    if (!updatedJob?.id) return;
    isMutatingRef.current = true;
    try {
      let nextList = [];
      setJobs((prev) => {
        nextList = prev.map((j) => (j.id === updatedJob.id ? { ...j, ...updatedJob } : j));
        localStorage.setItem('pevuno_jobs', JSON.stringify(nextList));
        return nextList;
      });
      await saveSupabaseData('jobs', nextList);
    } finally {
      setTimeout(() => { isMutatingRef.current = false; }, 3500);
    }
  };
  window.addEventListener('pevuno-job-updated', onJobUpdated);
  return () => window.removeEventListener('pevuno-job-updated', onJobUpdated);
}, []);
  const syncWorkersWindow = (list) => {
  if (typeof window !== 'undefined' && Array.isArray(list)) {
    window.__CRM_USERS__ = list
      .map((w) => (typeof w === 'string' ? w : (w?.name || w?.fullName || w?.username || '')))
      .filter(Boolean);
  }
};
  const updateCustomers = (newCust) => commitChange('customers', newCust, setCustomers, 'pevuno_customers');
  const updateNextCustId = (newVal) => commitChange('next_cust_id', newVal, setNextCustIdNum, 'pevuno_next_cust_id');
  const updateNextJobId = (newVal) => commitChange('next_job_id', newVal, setNextJobIdNum, 'pevuno_next_job_id');
  const updateBranches = (newBranches) => commitChange('branches', newBranches, setBranches, 'pevuno_branches');

  const handleSaveTemplates = async (e, type) => {
    e.preventDefault();
    isMutatingRef.current = true;
    try {
      if (type === 'kvkk') { setKvkkTemplate(tempKvkkInput); localStorage.setItem('pevuno_kvkk', tempKvkkInput); await saveSupabaseData('kvkk_template', tempKvkkInput); }
      if (type === 'reminder') { setReminderTemplate(tempReminderInput); localStorage.setItem('pevuno_reminder_template', tempReminderInput); await saveSupabaseData('reminder_template', tempReminderInput); }
      if (type === 'appointment') { setAppointmentTemplate(tempAppointmentInput); localStorage.setItem('pevuno_app_template', tempAppointmentInput); await saveSupabaseData('appointment_template', tempAppointmentInput); }
      if (type === 'ontheway') { setOnTheWayTemplate(tempOnTheWayInput); localStorage.setItem('pevuno_ontheway_template', tempOnTheWayInput); await saveSupabaseData('ontheway_template', tempOnTheWayInput); }
      if (type === 'completion') { setCompletionTemplate(tempCompletionInput); localStorage.setItem('pevuno_completion_template', tempCompletionInput); await saveSupabaseData('completion_template', tempCompletionInput); }
      if (type === 'banner') { setPortalBannerUrl(tempBannerInput); localStorage.setItem('pevuno_portal_banner', tempBannerInput); await saveSupabaseData('portal_banner', tempBannerInput); }
      alert('Şablon ve ayarlar başarıyla güncellendi!');
    } finally {
      setTimeout(() => { isMutatingRef.current = false; }, 3000);
    }
  };

  const formatWorkerNameMasked = (workerList) => {
    if (!workerList || workerList.length === 0) return 'Ekip';
    return workerList.map(w => {
      const parts = w.trim().split(' ');
      if (parts.length < 2) return w;
      return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
    }).join(', ');
  };

  const getDaysSinceLastJob = (lastJobDate) => {
    if (!lastJobDate || lastJobDate === 'Yeni' || lastJobDate === 'Yeni Eklenen') return null;
    const lastDate = new Date(lastJobDate);
    if (isNaN(lastDate.getTime())) return null;
    const today = new Date();
    const diffTime = Math.abs(today - lastDate);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateEstimatedEndTime = (startTimeStr, durationMinutes) => {
    if (!startTimeStr) return '--:--';
    const [hours, mins] = startTimeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(mins)) return '--:--';
    const startDate = new Date();
    startDate.setHours(hours, mins, 0, 0);
    startDate.setMinutes(startDate.getMinutes() + (durationMinutes || 0));
    const endHours = String(startDate.getHours()).padStart(2, '0');
    const endMins = String(startDate.getMinutes()).padStart(2, '0');
    return `${endHours}:${endMins}`;
  };
const getMondayOfWeek = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
};

const toIsoDateKey = (dateInput) => {
  const d = new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
  const groupedAdminServicesByBaseName = services.reduce((acc, srv) => {
    const cat = srv.category || 'Genel Alanlar';
    if (!acc[cat]) acc[cat] = {};
    const baseName = srv.name.replace(/^(Essential|Comfort|Premium|Ekonomik|Standart|Lüks)\s*\|\s*/i, '').trim();
    if (!acc[cat][baseName]) acc[cat][baseName] = [];
    acc[cat][baseName].push(srv);
    return acc;
  }, {});

  let adminSubtotal = 0;
  let adminTotalDuration = 0;
  const adminActiveSelectedList = [];
  Object.entries(adminSelectedItems).forEach(([baseKey, qty]) => {
    if (qty <= 0) return;
    const [catName, baseName] = baseKey.split('__');
    const variants = groupedAdminServicesByBaseName[catName]?.[baseName] || [];
    const chosenVariantName = adminSelectedVariants[baseKey] || variants[0]?.name;
    const selectedSrv = variants.find(v => v.name === chosenVariantName) || variants[0];
    if (selectedSrv) {
      adminSubtotal += selectedSrv.price * qty;
      adminTotalDuration += (selectedSrv.durationMinutes || 30) * qty;
      adminActiveSelectedList.push({
        baseKey,
        serviceId: selectedSrv.id,
        serviceName: selectedSrv.name,
        qty,
        unitPrice: selectedSrv.price,
        durationMinutes: selectedSrv.durationMinutes || 30
      });
    }
  });

  const calculateAdminDiscount = () => {
    if (discountType === 'amount') return Number(discountValue) || 0;
    if (discountType === 'percent') return (adminSubtotal * (Number(discountValue) || 0)) / 100;
    return 0;
  };

  const adminCalculatedDiscount = calculateAdminDiscount();
  const adminAmountAfterDiscount = Math.max(0, adminSubtotal - adminCalculatedDiscount);
  const adminKdvAmount = includeKdv ? adminAmountAfterDiscount * 0.20 : 0;
  const adminFinalTotal = adminAmountAfterDiscount + adminKdvAmount;

  const handleLogin = (e) => {
    e.preventDefault();
    const inputUser = loginUsername.trim().toLowerCase();
    const inputPass = loginPassword.trim();
    if ((inputUser === 'bahadirkuguoglu' || inputUser === 'bahadır kuğuoğlu' || inputUser === 'bahadir') && inputPass === '1201') {
      setCurrentUser({ role: 'admin', name: 'Bahadır Kuğuoğlu', username: 'bahadirkuguoglu' });
      setActiveTab('dashboard');
      setShowPortalDirectly(false);
      return;
    }
    const matchedUser = workers.find(w => 
      (w.username && w.username.trim().toLowerCase() === inputUser) ||
      (w.name && w.name.trim().toLowerCase() === inputUser)
    );
    if (matchedUser && matchedUser.pin === inputPass) {
      const cleanName = matchedUser.name.replace(/\s*\(Yönetici\)/gi, '').replace(/\s*\(Personel\)/gi, '').trim();
      setCurrentUser({ role: matchedUser.role || 'worker', name: cleanName, username: matchedUser.username });
      setActiveTab(matchedUser.role === 'admin' ? 'dashboard' : 'jobs');
      setShowPortalDirectly(false);
    } else {
      alert('Hatalı Kullanıcı Adı veya Şifre!');
    }
  };

  const handleAddOrUpdateWorker = async (e) => {
    e.preventDefault();
    if (!newWorkerName || !newWorkerPin || !newWorkerUsername || !newWorkerPhone) {
      alert('Lütfen tüm bilgileri doldurunuz.');
      return;
    }
    const cleanUser = newWorkerUsername.trim().toLowerCase();
    const cleanName = newWorkerName.replace(/\s*\(Yönetici\)/gi, '').replace(/\s*\(Personel\)/gi, '').trim();
    const selectedBranches = Array.isArray(newWorkerBranches) ? newWorkerBranches : [];

    if (editingWorkerId) {
      await updateWorkers(
        workers.map(w =>
          w.id === editingWorkerId
            ? {
                ...w,
                username: cleanUser,
                name: cleanName,
                pin: newWorkerPin,
                role: newWorkerRole,
                phone: newWorkerPhone,
                branchIds: selectedBranches
              }
            : w
        )
      );
      setEditingWorkerId(null);
      alert('Kullanıcı bilgileri güncellendi!');
    } else {
      if (workers.some(w => w.username?.toLowerCase() === cleanUser)) {
        alert('Bu kullanıcı adı zaten kullanılıyor!');
        return;
      }
      const newWObj = {
        id: `usr-${Date.now()}`,
        username: cleanUser,
        name: cleanName,
        pin: newWorkerPin,
        role: newWorkerRole,
        phone: newWorkerPhone,
        branchIds: selectedBranches
      };
      await updateWorkers([...workers, newWObj]);
      alert('Kullanıcı başarıyla eklendi!');
    }
    setNewWorkerUsername('');
    setNewWorkerName('');
    setNewWorkerPin('');
    setNewWorkerPhone('');
    setNewWorkerRole('worker');
    setNewWorkerBranches([]);
  };

  const handleDeleteWorker = async (workerId) => {
    if (workers.length <= 1) { alert('Sistemdeki tek kullanıcıyı silemezsiniz.'); return; }
    if (confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) {
      await updateWorkers(workers.filter(w => w.id !== workerId));
    }
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    if (!quickName || !quickPhone) { alert('İsim ve telefon zorunludur.'); return; }
    
    isMutatingRef.current = true;
    try {
      const assignedId = `CUST-${nextCustIdNum}`;
      const nextNum = nextCustIdNum + 1;
      const newCustObj = {
        id: assignedId,
        name: quickName,
        phone: quickPhone,
        address: quickAddress || 'Belirtilmedi',
        customerType,
        taxOffice: customerType === 'kurumsal' ? quickTaxOffice : '',
        taxNumber: customerType === 'kurumsal' ? quickTaxNumber : '',
        kvkk: false,
        lastJobDate: 'Yeni Eklenen'
      };

      const updatedCusts = [...customers, newCustObj];
      setCustomers(updatedCusts);
      localStorage.setItem('pevuno_customers', JSON.stringify(updatedCusts));
      setNextCustIdNum(nextNum);
      localStorage.setItem('pevuno_next_cust_id', nextNum);

      await Promise.all([
        saveSupabaseData('customers', updatedCusts),
        saveSupabaseData('next_cust_id', nextNum)
      ]);
      alert('Müşteri başarıyla eklendi!');
    } finally {
      setTimeout(() => { isMutatingRef.current = false; }, 3000);
    }
    setQuickName(''); setQuickPhone(''); setQuickAddress(''); setQuickTaxOffice(''); setQuickTaxNumber('');
  };

  const handleDeleteCustomer = async (custId) => {
    if (confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) {
      await updateCustomers(customers.filter(c => c.id !== custId));
    }
  };

  const toggleCustomerKvkk = async (custId) => {
    await updateCustomers(customers.map(c => c.id === custId ? { ...c, kvkk: !c.kvkk } : c));
  };

  const markReminderSent = async (custId) => {
    await updateCustomers(customers.map(c => c.id === custId ? { ...c, reminderSent: true } : c));
  };
  const snoozeReminder = async (custId) => {
  const nextDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  await updateCustomers(
    customers.map((c) => (c.id === custId ? { ...c, reminderSnoozedUntil: nextDate, reminderSent: false } : c))
  );
};
  const handleAddQuoteItem = () => {
  const srv = (services || []).find((s) => String(s.id) === String(quoteServiceId));
  if (!srv) return;
  const qtyToAdd = Math.max(1, Number(quoteQty) || 1);
  setQuoteItems((prev) => {
    const idx = prev.findIndex((item) => String(item.id) === String(srv.id));
    if (idx >= 0) {
      return prev.map((item, i) =>
        i === idx ? { ...item, qty: item.qty + qtyToAdd } : item
      );
    }
    return [
      ...prev,
      { id: srv.id, name: srv.name, price: Number(srv.price) || 0, qty: qtyToAdd },
    ];
  });
  setQuoteServiceId('');
  setQuoteQty(1);
};

const handleUpdateQuoteItemQty = (id, delta) => {
  setQuoteItems((prev) =>
    prev
      .map((item) => (String(item.id) === String(id) ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0)
  );
};
const handleConvertQuoteToJob = async (quote) => {
  if (!quote) return;
  const cleanPhone = String(quote.phone || '').replace(/\D/g, '');
  const payload = {
    customer_name: quote.customerName || 'Teklif Müşterisi',
    phone: cleanPhone,
    service_name:
  quote.serviceName ||
  (Array.isArray(quote.items) && quote.items.length > 0
    ? quote.items.map((i) => `${i.name} x${i.qty}`).join(', ')
    : 'Hizmet'),
    price: Number(quote.finalPrice) || 0,
    status: 'Beklemede',
    source: 'Hızlı Teklif',
  };
  if (typeof handleCreateJob === 'function') {
    await handleCreateJob(null, payload);
  }
  const nextQuotes = quickQuotes.filter((q) => q.id !== quote.id);
  setQuickQuotes(nextQuotes);
  localStorage.setItem('pevuno_quick_quotes', JSON.stringify(nextQuotes));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('quick_quotes', nextQuotes);
};
  const handleAddExpense = (e) => {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  const amountNum = Number(expenseForm.amount);
  if (!amountNum || amountNum <= 0) {
    alert('Geçerli bir gider tutarı gir.');
    return;
  }
  const newExpense = {
    id: Date.now().toString(),
    date: expenseForm.date || new Date().toISOString().slice(0, 10),
    category: expenseForm.category || 'Diğer',
    branchId: expenseForm.branchId || '',
    paymentMethod: expenseForm.paymentMethod || 'Nakit',
    amount: Number(amountNum.toFixed(2)),
    description: String(expenseForm.description || '').trim(),
  };
  const nextExpenses = [newExpense, ...(companyExpenses || [])];
  setCompanyExpenses(nextExpenses);
  localStorage.setItem('pevuno_company_expenses', JSON.stringify(nextExpenses));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('company_expenses', nextExpenses);
  setExpenseForm((prev) => ({ ...prev, amount: '', description: '' }));
};

const handleDeleteExpense = (id) => {
  const nextExpenses = (companyExpenses || []).filter((item) => item.id !== id);
  setCompanyExpenses(nextExpenses);
  localStorage.setItem('pevuno_company_expenses', JSON.stringify(nextExpenses));
  if (typeof saveSupabaseData === 'function') saveSupabaseData('company_expenses', nextExpenses);
};
  const handleAddOrUpdateService = async (e) => {
    e.preventDefault();
    if (!newService.name || !newService.price) return;
    
    let targetCat = newService.category;
    if (showCustomCategoryInput && newCategoryCustomInput.trim()) {
      targetCat = newCategoryCustomInput.trim();
      if (!categories.includes(targetCat)) {
        await updateCategories([...categories, targetCat]);
      }
    }
    const duration = Number(newService.durationMinutes) || 30;
    if (editingServiceId) {
      await updateServices(services.map(s => s.id === editingServiceId ? { ...s, category: targetCat, name: newService.name, price: Number(newService.price), unit: newService.unit, durationMinutes: duration, branchId: newService.branchId || activeBranchId || 'koltuk' } : s));
      setEditingServiceId(null);
    } else {
      await updateServices([...services, { id: Date.now().toString(), category: targetCat || 'Genel Alanlar', name: newService.name, price: Number(newService.price), unit: newService.unit, durationMinutes: duration, branchId: newService.branchId || activeBranchId || 'koltuk' }]);
    }
    setNewService({ category: categories[0] || 'Genel Alanlar', name: '', price: '', unit: 'adet', durationMinutes: 30 });
    setShowCustomCategoryInput(false);
    setNewCategoryCustomInput('');
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newCustomerName || !newCustomerPhone || adminActiveSelectedList.length === 0 || !newAddress) {
      alert('Lütfen müşteri adı, telefon, adres ve en az 1 hizmet seçiniz.');
      return;
    }
    isMutatingRef.current = true;
    try {
      const matchedCust = customers.find(c => normalizePhoneKey(c.phone) === normalizePhoneKey(newCustomerPhone));
      let customerId = matchedCust ? matchedCust.id : `CUST-${nextCustIdNum}`;
      const nextCustNumToSave = !matchedCust ? nextCustIdNum + 1 : nextCustIdNum;
      const assignedJobId = `JOB-${nextJobIdNum}`;
      const nextJobNumToSave = nextJobIdNum + 1;
      const targetBranchId = activeBranchId || 'koltuk';
const manualWorkerNames = selectedWorkerDetails.map(w => w.workerName);
const autoAssignedWorkers =
  manualWorkerNames.length > 0
    ? manualWorkerNames
    : pickAvailableWorkersForJob({
        workersList: workers,
        jobsList: jobs,
        branchId: targetBranchId,
        dateIso: jobDate,
        startTime: jobTime,
        durationMinutes: adminTotalDuration || 60,
        capacity: getBranchCapacity(targetBranchId),
      });
      const totalWorkerHakedis = selectedWorkerDetails.reduce((sum, w) => sum + (Number(w.amount) || 0), 0);
      
      const newJobObj = {
        id: assignedJobId,
        customerId,
        customerName: newCustomerName,
        phone: newCustomerPhone,
        address: newAddress,
        addressLine1: newAddress,
        addressLine2,
        locationUrl,
        note: newNote,
        hiddenWorkerNote: hiddenWorkerNote,
        items: adminActiveSelectedList,
        subtotal: adminSubtotal,
        estimatedDurationMinutes: adminTotalDuration,
        discountType,
        discountValue: Number(discountValue) || 0,
        discountAmount: adminCalculatedDiscount,
        includeKdv,
        kdvAmount: adminKdvAmount,
        totalAmount: adminFinalTotal,
        paidAmount: 0,
        paymentDetails: [],
        isPaymentReceived: false,
        status: 'Sırada / Randevu',
        date: jobDate,
        time: jobTime,
        assignedWorkers: autoAssignedWorkers.length > 0 ? autoAssignedWorkers : ['Saha Ekibi'],
        workerHakedisDetails: selectedWorkerDetails,
        totalWorkerHakedis: totalWorkerHakedis,
        completedByWorker: false,
        branchId: activeBranchId || 'koltuk',
      };

      const updatedJobsList = [newJobObj, ...jobs];
      setJobs(updatedJobsList);
      localStorage.setItem('pevuno_jobs', JSON.stringify(updatedJobsList));

      let updatedCustsList = [...customers];
      const existingCustIndex = updatedCustsList.findIndex(c => c.phone === newCustomerPhone);
      if (existingCustIndex > -1) {
        updatedCustsList[existingCustIndex] = { ...updatedCustsList[existingCustIndex], address: newAddress, lastJobDate: jobDate };
      } else {
        updatedCustsList.push({ 
          id: customerId, 
          name: newCustomerName, 
          phone: newCustomerPhone, 
          address: newAddress, 
          customerType: 'bireysel',
          taxOffice: '',
          taxNumber: '',
          kvkk: false, 
          lastJobDate: jobDate 
        });
      }
      setCustomers(updatedCustsList);
      localStorage.setItem('pevuno_customers', JSON.stringify(updatedCustsList));

      setNextCustIdNum(nextCustNumToSave);
      localStorage.setItem('pevuno_next_cust_id', nextCustNumToSave);
      setNextJobIdNum(nextJobNumToSave);
      localStorage.setItem('pevuno_next_job_id', nextJobNumToSave);

      await Promise.all([
        saveSupabaseData('jobs', updatedJobsList),
        saveSupabaseData('customers', updatedCustsList),
        saveSupabaseData('next_cust_id', nextCustNumToSave),
        saveSupabaseData('next_job_id', nextJobNumToSave)
      ]);

      setNewCustomerName(''); setNewCustomerPhone(''); setNewAddress(''); setNewNote(''); setHiddenWorkerNote(''); setAdminSelectedItems({}); setDiscountType('none'); setDiscountValue(0); setIncludeKdv(false); setSelectedWorkerDetails([]);
      setAddressLine2('');
      setLocationUrl('');
      setActiveTab('jobs');
      alert('İş randevusu başarıyla oluşturuldu!');
    } finally {
      setTimeout(() => { isMutatingRef.current = false; }, 3000);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (confirm('Bu iş kaydını silmek istediğinize emin misiniz?')) {
      isMutatingRef.current = true;
      try {
const targetId = String(jobId);
   const updatedJobsList = Array.isArray(jobs)
     ? jobs.filter((j) => String(j.id) !== targetId)
     : [];
   console.log('Silinen jobId:', jobId, 'Kalan iş sayısı:', updatedJobsList.length);
        setJobs(updatedJobsList);
        localStorage.setItem('pevuno_jobs', JSON.stringify(updatedJobsList));
        await saveSupabaseData('jobs', updatedJobsList);
      } finally {
        setTimeout(() => { isMutatingRef.current = false; }, 3000);
      }
    }
  };

  const handleSaveJobPaymentAndComplete = async (jobId, paymentDetailsArray, isCompleted) => {
    isMutatingRef.current = true;
    try {
      const totalPaid = paymentDetailsArray.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      const updatedJobsList = jobs.map(j => {
        if (j.id === jobId) {
          return {
            ...j,
            paymentDetails: paymentDetailsArray,
            paidAmount: totalPaid,
            isPaymentReceived: totalPaid > 0,
            status: isCompleted ? 'Tamamlandı' : j.status,
            completedByWorker: isCompleted ? true : j.completedByWorker
          };
        }
        return j;
      });
      
      setJobs(updatedJobsList);
      localStorage.setItem('pevuno_jobs', JSON.stringify(updatedJobsList));
      await saveSupabaseData('jobs', updatedJobsList);

      if (isCompleted) {
        alert('İş başarıyla tamamlandı ve arşive taşındı!');
      } else {
        alert('Ödeme bilgileri kaydedildi!');
      }
    } finally {
      setTimeout(() => { isMutatingRef.current = false; }, 3000);
    }
  };
const handleAdjustJobItemQty = async (job, itemIndex, delta) => {
  isMutatingRef.current = true;
  try {
    if (!job) return;
  const currentItems = Array.isArray(job.items) ? [...job.items] : [];
  const target = currentItems[itemIndex];
  if (!target) return;

  const nextQty = (Number(target.qty) || 0) + delta;
  const updatedItems =
    nextQty <= 0
      ? currentItems.filter((_, idx) => idx !== itemIndex)
      : currentItems.map((it, idx) =>
          idx === itemIndex ? { ...it, qty: nextQty } : it
        );

  const totals = calculateUpdatedJobTotals(job, updatedItems);
  const patch = {
    items: updatedItems,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    kdvAmount: totals.kdvAmount,
    totalAmount: totals.totalAmount,
    estimatedDurationMinutes: totals.estimatedDurationMinutes,
  };

  const updatedJobsList = Array.isArray(jobs)
    ? jobs.map((j) => (j.id === job.id ? { ...j, ...patch } : j))
    : jobs;

  setJobs(updatedJobsList);
  if (Array.isArray(updatedJobsList)) {
    localStorage.setItem('pevuno_jobs', JSON.stringify(updatedJobsList));
    if (typeof saveSupabaseData === 'function') {
      await saveSupabaseData('jobs', updatedJobsList);
    }
  }
    } finally {
    setTimeout(() => { isMutatingRef.current = false; }, 3000);
  }
};
  const handleAddJobItem = async (job, serviceObj) => {
    isMutatingRef.current = true;
  if (!job || !serviceObj) return;
  const currentItems = Array.isArray(job.items) ? [...job.items] : [];
  const serviceName = serviceObj.name || serviceObj.serviceName || 'Hizmet';
    const matchedService = Array.isArray(services)
  ? services.find(
      (s) =>
        (serviceObj.id && s.id === serviceObj.id) ||
        String(s.name || '').trim().toLowerCase() === serviceName.trim().toLowerCase()
    )
  : null;
  const unitPrice =
  Number(serviceObj.price ?? serviceObj.unitPrice) ||
  Number(matchedService?.price) ||
  0;

const durationMinutes =
  Number(serviceObj.durationMinutes ?? serviceObj.duration) ||
  Number(matchedService?.durationMinutes) ||
  0;

const category =
  serviceObj.category || matchedService?.category || 'Genel Alanlar';

  const existingIdx = currentItems.findIndex(
    (it) => (it.serviceName || it.name) === serviceName
  );

  const updatedItems =
    existingIdx >= 0
      ? currentItems.map((it, idx) =>
          idx === existingIdx
            ? { ...it, qty: (Number(it.qty) || 0) + 1 }
            : it
        )
      : [
          ...currentItems,
          {
            serviceName,
            name: serviceName,
            category,
            qty: 1,
            unitPrice,
            durationMinutes,
          },
        ];

  const totals = calculateUpdatedJobTotals(job, updatedItems);
  const updatedJobsList = Array.isArray(jobs)
    ? jobs.map((j) =>
        j.id === job.id
          ? {
              ...j,
              items: updatedItems,
              subtotal: totals.subtotal,
              discountAmount: totals.discountAmount,
              kdvAmount: totals.kdvAmount,
              totalAmount: totals.totalAmount,
              estimatedDurationMinutes: totals.estimatedDurationMinutes,
            }
          : j
      )
    : jobs;

  isMutatingRef.current = true;
  try {
    setJobs(updatedJobsList);
    if (Array.isArray(updatedJobsList)) {
      localStorage.setItem('pevuno_jobs', JSON.stringify(updatedJobsList));
      if (typeof saveSupabaseData === 'function') {
        await saveSupabaseData('jobs', updatedJobsList);
      }
    }
  } finally {
    setTimeout(() => { isMutatingRef.current = false; }, 3000);
  }
};

  const handleRevertJobToActive = async (jobId) => {
    if (confirm('Bu işi tekrar Aktif İşler listesine almak istediğinize emin misiniz?')) {
      isMutatingRef.current = true;
      try {
        const updatedJobsList = jobs.map(j => j.id === jobId ? { ...j, status: 'Sırada / Randevu', completedByWorker: false } : j);
        setJobs(updatedJobsList);
        localStorage.setItem('pevuno_jobs', JSON.stringify(updatedJobsList));
        await saveSupabaseData('jobs', updatedJobsList);
      } finally {
        setTimeout(() => { isMutatingRef.current = false; }, 3000);
      }
    }
  };

  const isCompletedStatus = (status) => {
    if (!status) return false;
    const s = status.toString().trim().toLowerCase();
    return s === 'tamamlandı' || s === 'tamamlandi' || s === 'bitti' || s.includes('tamamlan');
  };

  const completedJobsList = jobs.filter(j => isCompletedStatus(j.status));
  const activeJobsList = jobs.filter(j => !isCompletedStatus(j.status));
  
  const workerCompletedJobs = jobs.filter(j => isCompletedStatus(j.status) && j.assignedWorkers?.includes(currentUser?.name));
  const workerTotalCompletedJobsCount = workerCompletedJobs.length;
  
  const workerThisMonthCiro = workerCompletedJobs.filter(j => {
    if (!j.date) return false;
    const d = new Date(j.date);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  }).reduce((acc, j) => {
    const wDetail = j.workerHakedisDetails?.find(w => w.workerName === currentUser?.name);
    return acc + (wDetail ? Number(wDetail.amount) || 0 : 0);
  }, 0);

  const workerLastMonthCiro = workerCompletedJobs.filter(j => {
    if (!j.date) return false;
    const d = new Date(j.date);
    const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
    return d.getFullYear() === lastMonthDate.getFullYear() && d.getMonth() === lastMonthDate.getMonth();
  }).reduce((acc, j) => {
    const wDetail = j.workerHakedisDetails?.find(w => w.workerName === currentUser?.name);
    return acc + (wDetail ? Number(wDetail.amount) || 0 : 0);
  }, 0);

  const workerThisYearCiro = workerCompletedJobs.filter(j => {
    if (!j.date) return false;
    const d = new Date(j.date);
    return d.getFullYear() === currentYear;
  }).reduce((acc, j) => {
    const wDetail = j.workerHakedisDetails?.find(w => w.workerName === currentUser?.name);
    return acc + (wDetail ? Number(wDetail.amount) || 0 : 0);
  }, 0);

  const workerTotalEarned = workerCompletedJobs.reduce((acc, j) => {
    const wDetail = j.workerHakedisDetails?.find(w => w.workerName === currentUser?.name);
    return acc + (wDetail ? Number(wDetail.amount) || 0 : 0);
  }, 0);

  const downloadReceiptAsImage = () => {
    if (!receiptRef.current) return;
    
    const executeCapture = () => {
      window.html2canvas(receiptRef.current, { scale: 2, useCORS: true, logging: false }).then(canvas => {
        const image = canvas.toDataURL('image/jpeg', 0.95);
        
        const newWindow = window.open();
        if (newWindow) {
          newWindow.document.write(`
            <html>
              <head>
                <title>Pevuno Servis Fişi</title>
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                  body { margin: 0; background: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 100vh; font-family: sans-serif; color: white; padding: 20px; text-align: center; }
                  img { max-width: 100%; height: auto; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); margin-bottom: 20px; }
                  .hint { background: #10b981; color: white; padding: 12px 20px; border-radius: 12px; font-weight: bold; font-size: 14px; box-shadow: 0 4px 12px rgba(16,185,129,0.3); margin-bottom: 15px; }
                  .back-btn { background: #3b82f6; color: white; border: none; padding: 14px 24px; border-radius: 12px; font-weight: bold; font-size: 16px; cursor: pointer; box-shadow: 0 4px 12px rgba(59,130,246,0.4); text-decoration: none; display: inline-block; margin-bottom: 30px; }
                </style>
              </head>
              <body>
                <button class="back-btn" onclick="window.close()">⬅️ CRM Paneline Geri Dön</button>
                <div class="hint">👇 Fişi kaydetmek için resme parmağınızla basılı tutun ve "Fotoğraflara Ekle" seçin!</div>
                <img src="${image}" alt="Servis Fişi" />
              </body>
            </html>
          `);
        } else {
          const link = document.createElement('a');
          link.href = image;
          link.download = `Pevuno_Servis_Fisi_${selectedJobForReceipt?.customerName?.replace(/\s+/g, '_')}.jpg`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      }).catch(err => {
        console.error("html2canvas hatası:", err);
        alert("Görsel oluşturulurken bir hata oluştu.");
      });
    };
    if (!window.html2canvas) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      script.onload = () => executeCapture();
      document.body.appendChild(script);
    } else {
      executeCapture();
    }
  };

  const sendWhatsAppMessage = (type, data, targetWorkerName = null) => {
    let msg = '';
    const assignedText = formatWorkerNameMasked(data.assignedWorkers || ['Ekip']);
    const custId = data.customerId || 'CUST-0000';
    const jobId = data.id || 'JOB-0000';
    const dateFormatted = formatDateTR(data.date);
    const fin = getJobFinancialBreakdown(data);
    const jobItems = Array.isArray(data?.items) ? data.items : [];
    const workerCount = Math.max(1, Array.isArray(data?.assignedWorkers) ? data.assignedWorkers.length : 1);
const rawDuration = Number(data?.durationMinutes || data?.totalDuration || 120) || 120;
const setupMinutes = Math.min(20, Math.round(rawDuration * 0.15));
const workMinutes = Math.max(0, rawDuration - setupMinutes);
const factor = workerCount === 1 ? 1 : workerCount === 2 ? 0.65 : workerCount === 3 ? 0.5 : 0.42;
const estimatedDurationMinutes = Math.max(30, Math.ceil((setupMinutes + workMinutes * factor) / 15) * 15);
const branchIds = Array.from(
  new Set(
    [
      ...jobItems.map((it) => it?.branchId || getServiceBranchId(it, branches)),
      data?.branchId,
    ].filter(Boolean)
  )
);

const branchLabels = branchIds.map(
  (id) => branches.find((b) => b.id === id)?.label || id
);

const joinedBranches =
  branchLabels.length <= 1
    ? branchLabels[0] || ''
    : `${branchLabels.slice(0, -1).join(', ')} ve ${branchLabels[branchLabels.length - 1]}`;

const appointmentBranchText = joinedBranches
  ? branchLabels.length > 1
    ? `${joinedBranches} randevularınız`
    : `${joinedBranches} randevunuz`
  : 'randevunuz';

const completionBranchText = joinedBranches
  ? `${joinedBranches} hizmetimiz`
  : 'hizmetimiz';
    const rawBaseMinutes = jobItems.reduce((sum, it) => {
  const dur = Number(it?.durationMinutes) || 0;
  const qty = Number(it?.qty) || 1;
  return sum + dur * qty;
}, 0);

const effectiveWorkers = Math.max(1, Number(workerCount) || 1);
const wpSetupMinutes = Math.min(20, Math.round(rawBaseMinutes * 0.15));
const wpFactor = effectiveWorkers === 1 ? 1 : effectiveWorkers === 2 ? 0.65 : effectiveWorkers === 3 ? 0.5 : 0.42;
const estimatedMinutes = rawBaseMinutes > 0
  ? Math.max(30, Math.ceil((wpSetupMinutes + Math.max(0, rawBaseMinutes - wpSetupMinutes) * wpFactor) / 15) * 15)
  : 0;

const formatDurationTR = (mins) => {
  if (!mins) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} dk`;
  return m === 0 ? `${h} saat` : `${h} saat ${m} dk`;
};

const addMinutesToTime = (timeStr, minsToAdd) => {
  const [hh, mm] = (timeStr || '10:00').split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return '';
  const total = hh * 60 + mm + minsToAdd;
  const endH = String(Math.floor((total % 1440) / 60)).padStart(2, '0');
  const endM = String(total % 60).padStart(2, '0');
  return `${endH}:${endM}`;
};

const durationText = formatDurationTR(estimatedMinutes);
const estimatedEndTime = estimatedMinutes > 0 ? addMinutesToTime(data.time || '10:00', estimatedMinutes) : '';
const estimatedInfoLine = durationText
  ? `⏱️ *Tahmini Süre:* ~${durationText}${estimatedEndTime ? ` (Tahmini Bitiş: ${estimatedEndTime})` : ''}\n`
  : '';
    const discountDetailLine = fin.discountAmount > 0
      ? `💰 *Ara Toplam:* ${fin.subtotal} TL\n🏷️ *Uygulanan İndirim${fin.discountLabel ? ` (${fin.discountLabel})` : ''}:* -${fin.discountAmount} TL\n`
      : '';
    if (type === 'appointment') {
      let tpl = appointmentTemplate;
      if (fin.discountAmount > 0 && !tpl.includes('[İndirim Detayı]') && !tpl.includes('[İndirim]')) {
        tpl = tpl.replace(/💳 \*Toplam Tutar:\*/g, `[İndirim Detayı]💳 *Toplam Tutar:*`);
      }
      msg = tpl
        .replace(/\[İş Kolları\]/g, joinedBranches ? `${joinedBranches} ` : '')
      .replace(/profesyonel temizlik\s*/gi, joinedBranches ? `${joinedBranches} ` : '')
        .replace(/\[Müşteri Adı\]/g, data.customerName)
        .replace(/\[Müşteri No\]/g, custId)
        .replace(/\[İş No\]/g, jobId)
        .replace(/\[Tarih\]/g, dateFormatted)
        .replace(/\[Saat\]/g, data.time || '10:00')
        .replace(/\[Adres\]/g, data.address)
        .replace(/\[Ekip\]/g, assignedText)
        .replace(/\[Ara Toplam\]/g, fin.subtotal)
        .replace(/\[İndirim\]/g, fin.discountAmount)
        .replace(/\[İndirim Detayı\]/g, discountDetailLine)
        .replace(/\[Tutar\]/g, data.totalAmount);
      if (estimatedInfoLine) {
        msg = msg.replace(
          /(\n[^\n]*Adres:\*[^\n]*)/,
          `$1\n${estimatedInfoLine.trimEnd()}`
        );
      }
    } else if (type === 'ontheway') {
      msg = onTheWayTemplate
        .replace(/\[Müşteri Adı\]/g, data.customerName)
        .replace(/\[Müşteri No\]/g, custId)
        .replace(/\[İş No\]/g, jobId)
        .replace(/\[Adres\]/g, data.address)
        .replace(/\[Ekip\]/g, assignedText);
    } else if (type === 'completion') {
      const paySummary = data.paymentDetails && data.paymentDetails.length > 0 
        ? data.paymentDetails.map(p => `${p.amount} TL (${p.method})`).join(', ') 
        : `${data.paidAmount || data.totalAmount} TL`;
      let tpl = completionTemplate;
      if (fin.discountAmount > 0 && !tpl.includes('[İndirim Detayı]') && !tpl.includes('[İndirim]')) {
        tpl = tpl.replace(/💳 \*Tahsil Edilen Tutar:\*/g, `[İndirim Detayı]💳 *Tahsil Edilen Tutar:*`);
      }
      msg = tpl
        .replace(/\[İş Kolları\]/g, joinedBranches ? `${joinedBranches} ` : '')
      .replace(/profesyonel temizlik\s*/gi, joinedBranches ? `${joinedBranches} ` : '')
        .replace(/\[Müşteri Adı\]/g, data.customerName)
        .replace(/\[Müşteri No\]/g, custId)
        .replace(/\[İş No\]/g, jobId)
        .replace(/\[Ekip\]/g, assignedText)
        .replace(/\[Ara Toplam\]/g, fin.subtotal)
        .replace(/\[İndirim\]/g, fin.discountAmount)
        .replace(/\[İndirim Detayı\]/g, discountDetailLine)
        .replace(/\[Tutar\]/g, data.totalAmount)
        .replace(/\[Ödeme Türü\]/g, paySummary);
    } else if (type === 'kvkk') {
      msg = kvkkTemplate
        .replace(/\[Müşteri Adı\]/g, data.name)
        .replace(/\[Müşteri No\]/g, data.id || 'CUST-0000');
    } else if (type === 'reminder') {
      msg = reminderTemplate
        .replace(/\[Müşteri Adı\]/g, data.name)
        .replace(/\[Müşteri No\]/g, data.id || 'CUST-0000');
    } else if (type === 'worker_assign') {
      const itemsText = data.items?.map(i => `${i.serviceName} (${i.qty} adet)`).join(', ') || 'Temizlik Hizmeti';
      const wDetail = data.workerHakedisDetails?.find(w => w.workerName === targetWorkerName);
      const hakedisVal = wDetail ? wDetail.amount : 0;
      
      msg = workerAssignTemplate
        .replace(/\[Personel Adı\]/g, targetWorkerName || 'Personel')
        .replace(/\[İş No\]/g, jobId)
        .replace(/\[Müşteri Adı\]/g, data.customerName)
        .replace(/\[Telefon\]/g, data.phone)
        .replace(/\[Adres\]/g, data.address)
        .replace(/\[Tarih\]/g, dateFormatted)
        .replace(/\[Saat\]/g, data.time || '10:00')
        .replace(/\[Hizmetler\]/g, itemsText)
        .replace(/\[Ara Toplam\]/g, fin.subtotal)
        .replace(/\[İndirim\]/g, fin.discountAmount)
        .replace(/\[Tutar\]/g, data.totalAmount)
        .replace(/\[Hakediş\]/g, hakedisVal);
        
      const targetWorkerObj = workers.find(w => w.name === targetWorkerName);
      const workerPhone = targetWorkerObj?.phone || '';
      const cleanPhone = workerPhone.replace(/\D/g, '');
      if (cleanPhone) {
        const formattedPhone = cleanPhone.startsWith('0') ? `9${cleanPhone}` : cleanPhone.startsWith('90') ? cleanPhone : `90${cleanPhone}`;
        window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`, '_blank');
        return;
      }
    }
    const encoded = encodeURIComponent(msg);
    const cleanPhone = (data.phone || '').replace(/\D/g, '');
    const formattedPhone = cleanPhone.startsWith('0') ? `9${cleanPhone}` : cleanPhone.startsWith('90') ? cleanPhone : `90${cleanPhone}`;
    window.open(`https://wa.me/${formattedPhone}?text=${encoded}`, '_blank');
  };

  const totalCollected = jobs.reduce((acc, j) => acc + (Number(j.paidAmount) || 0), 0);
  const totalCompletedJobsCount = completedJobsList.length;
  
  let paymentTypeBreakdown = { IBAN: 0, Elden: 0, 'Kredi Kartı': 0 };
  jobs.forEach(j => {
    if (j.paymentDetails && Array.isArray(j.paymentDetails)) {
      j.paymentDetails.forEach(p => {
        if (paymentTypeBreakdown[p.method] !== undefined) {
          paymentTypeBreakdown[p.method] += Number(p.amount) || 0;
        } else {
          paymentTypeBreakdown[p.method] = Number(p.amount) || 0;
        }
      });
    }
  });

  const totalWorkerHakedisSum = jobs.reduce((acc, j) => {
    if (j.totalWorkerHakedis !== undefined) return acc + Number(j.totalWorkerHakedis);
    return acc + (j.workerHakedis || (j.totalAmount * 0.80));
  }, 0);
  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
const monthlyExpensesTotal = (companyExpenses || [])
  .filter((item) => String(item.date || '').startsWith(currentMonthPrefix))
  .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
const netProfit = totalCollected - totalWorkerHakedisSum - monthlyExpensesTotal;
  
  const thisMonthCiro = jobs.filter(j => {
    if (!j.date) return false;
    const d = new Date(j.date);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth && isCompletedStatus(j.status);
  }).reduce((acc, j) => acc + j.totalAmount, 0);

  const lastMonthCiro = jobs.filter(j => {
    if (!j.date) return false;
    const d = new Date(j.date);
    const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
    return d.getFullYear() === lastMonthDate.getFullYear() && d.getMonth() === lastMonthDate.getMonth() && isCompletedStatus(j.status);
  }).reduce((acc, j) => acc + j.totalAmount, 0);

  const thisYearCiro = jobs.filter(j => {
    if (!j.date) return false;
    const d = new Date(j.date);
    return d.getFullYear() === currentYear && isCompletedStatus(j.status);
  }).reduce((acc, j) => acc + j.totalAmount, 0);

  const getBranchReminderConfig = (branchId) => {
  const found = branches.find((b) => b.id === branchId);
  if (found) {
    return {
      enabled: found.reminderEnabled ?? branchId === 'koltuk',
      months: Number(found.reminderMonths) || 6,
    };
  }
  return { enabled: branchId === 'koltuk', months: 6 };
};

const getCustomerLastBranchId = (cust) => {
  const matchedJob = jobs.find(
    (j) =>
      (cust.id && j.customerId === cust.id) ||
      (cust.phone && normalizePhoneKey(j.phone) === normalizePhoneKey(cust.phone))
  );
  return matchedJob?.branchId || cust.lastBranchId || 'koltuk';
};

const reminderEligibleCustomers = customers.filter((c) => {
  if (!c.kvkk || c.reminderSent) return false;
  const branchId = getCustomerLastBranchId(c);
  const cfg = getBranchReminderConfig(branchId);
  if (!cfg.enabled) return false;
  const baseDate = c.reminderSnoozedUntil || c.lastJobDate;
  const days = getDaysSinceLastJob(baseDate);
  return days !== null && days >= cfg.months * 30;
});
  
  const sortedCustomersAlphabetical = [...customers].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  
  const sortedJobsForUser = [...jobs]
    .filter(j => currentUser?.role === 'admin' || j.assignedWorkers?.includes(currentUser?.name))
    .sort((a, b) => new Date(`${a.date}T${a.time || '10:00'}`) - new Date(`${b.date}T${b.time || '10:00'}`));

  const getCleanDisplayName = (name) => {
    if (!name) return 'Kullanıcı';
    return name.replace(/\s*\(Yönetici\)/gi, '').replace(/\s*\(Personel\)/gi, '').trim();
  };

  const getCleanServiceName = (fullName) => {
    if (!fullName) return '';
    return fullName.replace(/^(Essential|Comfort|Premium|Ekonomik|Standart|Lüks)\s*\|\s*/i, '').trim();
  };

  if (showPortalDirectly || activeTab === 'client-portal') {
   const groupedServicesByBaseName = services
      .filter((srv) => getServiceBranchId(srv, branches) === activeBranchId)
      .reduce((acc, srv) => {
      const cat = srv.category || 'Genel Alanlar';
      if (!acc[cat]) acc[cat] = {};
      
      const baseName = getCleanServiceName(srv.name);
      if (!acc[cat][baseName]) {
        acc[cat][baseName] = [];
      }
      acc[cat][baseName].push(srv);
      return acc;
    }, {});
const getActivePromo = (rawCode, branchId) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return null;
  const entry = promoCodes?.[code];
  if (!entry || entry.active === false) return null;
  if (entry.branchId && entry.branchId !== 'all' && entry.branchId !== branchId) return null;
  return { code, ...entry };
};
    const activePromo = getActivePromo(appliedPromoCode, activeBranchId);
const promoDiscountRate = activePromo ? Math.min(90, Math.max(0, Number(activePromo.discountPercent) || 0)) : 0;

let calcSubTotal = 0;
let calcTotalDuration = 0;
const activeSelectedList = [];
Object.entries(clientSelectedItems).forEach(([baseKey, qty]) => {
  if (qty <= 0) return;
  const [catName, baseName] = baseKey.split('__');
  const variants = groupedServicesByBaseName[catName]?.[baseName] || [];
  const chosenVariantName = clientSelectedVariants[baseKey] || variants[0]?.name;
  const selectedSrv = variants.find((v) => v.name === chosenVariantName) || variants[0];
  if (selectedSrv) {
    const rawUnitPrice = Number(selectedSrv.price) || 0;
    const discountedUnitPrice = promoDiscountRate > 0 ? Number((rawUnitPrice * (1 - promoDiscountRate / 100)).toFixed(2)) : rawUnitPrice;
    calcSubTotal += discountedUnitPrice * qty;
    calcTotalDuration += (selectedSrv.durationMinutes || 30) * qty;
    activeSelectedList.push({
      baseKey,
      serviceId: selectedSrv.id,
      serviceName: selectedSrv.name,
      qty,
      unitPrice: discountedUnitPrice,
      originalUnitPrice: rawUnitPrice,
      durationMinutes: selectedSrv.durationMinutes || 30,
    });
  }
});
const calcRawSubTotal = activeSelectedList.reduce((sum, item) => sum + (item.originalUnitPrice ?? item.unitPrice) * item.qty, 0);
const calcPromoDiscountAmount = Math.max(0, Number((calcRawSubTotal - calcSubTotal).toFixed(2)));
return (
      <div className="min-h-screen bg-slate-100 p-4 sm:p-8 font-sans">
        <div className="max-w-2xl mx-auto space-y-6 bg-white p-6 sm:p-8 rounded-3xl shadow-xl border">
          {portalTopBannerUrl && (
            <div className="w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm mb-4">
              <img
                src={portalTopBannerUrl}
                alt="Pevuno Banner"
                className="w-full h-auto object-cover max-h-60"
              />
            </div>
          )}

          <div className="text-center space-y-2.5 border-b pb-4 mb-4">
            <h2 className="text-2xl font-black text-slate-900 tracking-wider">PEVUNO SOLUTION</h2>
            <p className="text-xs text-slate-500 font-medium">Hızlı Fiyat Hesaplama &amp; Canlı Teklif Ekranı</p>
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() => { setShowPortalDirectly(false); setActiveTab(currentUser ? 'dashboard' : null); }}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold tracking-wide shadow-sm flex items-center gap-2"
              >
                <span>🔒</span>
                <span>Yönetici / Saha Giriş Ekranına Dön</span>
              </button>
            </div>
          </div>
<div className="space-y-2 mb-4">
  <div className="text-xs font-bold text-slate-700 uppercase tracking-wide">Hizmet Alanı Seçin</div>
  <div className="flex flex-wrap gap-2">
    {branches.map((br) => {
      const isSelected = portalBranchSelected && activeBranchId === br.id;
      return (
        <button
          key={br.id}
          type="button"
          onClick={() => {
            setActiveBranchId(br.id);
            setPortalBranchSelected(true);
          }}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold border flex items-center gap-2 transition ${
            isSelected
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-400'
          }`}
        >
          <span>{br.icon || '✨'}</span>
          <span>{br.label}</span>
        </button>
      );
    })}
  </div>
</div>
          {portalBranchSelected && (
  <div className="space-y-4">
    {activeBranchId === 'koltuk' ? (
  <div className="space-y-3">
    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-900 font-bold">
      🛋️ Koltuk Yıkama Paketleri: Essential · Comfort · Premium
    </div>
    {(branchBanners.koltuk || portalBannerUrl) && (
      <div className="w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
        <img
          src={branchBanners.koltuk || portalBannerUrl}
          alt="Koltuk Yıkama Banner"
          className="w-full h-auto object-cover max-h-56"
        />
      </div>
    )}
  </div>
) : (
  branchBanners[activeBranchId] && (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <img
        src={branchBanners[activeBranchId]}
        alt="Seçili İş Kolu Banner"
        className="w-full h-auto object-cover max-h-56"
      />
    </div>
  )
)}
    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
  <div className="text-xs font-bold text-emerald-900">İndirim Kodu</div>
  <div className="flex gap-2">
    <input
      type="text"
      value={promoCodeInput}
      onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
      placeholder="Örn: Sample15"
      className="flex-1 border rounded-xl px-3 py-2 text-xs font-mono bg-white"
    />
    <button
      type="button"
      onClick={() => {
        const found = getActivePromo(promoCodeInput, activeBranchId);
        if (!found) {
          setAppliedPromoCode(null);
          alert('Bu iş kolu veya sayfa için geçerli aktif bir indirim kodu bulunamadı.');
          return;
        }
        setAppliedPromoCode(found.code);
      }}
      className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs"
    >
      Uygula
    </button>
    {appliedPromoCode && (
      <button
        type="button"
        onClick={() => {
          setAppliedPromoCode(null);
          setPromoCodeInput('');
        }}
        className="bg-white border text-slate-700 font-bold px-3 py-2 rounded-xl text-xs"
      >
        Temizle
      </button>
    )}
  </div>
  {activePromo && (
    <div className="text-xs font-bold text-emerald-700">
      {activePromo.code} uygulandı: %{promoDiscountRate} indirim aktif
    </div>
  )}
</div>
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">TEMİZLİK ALANLARI VE ÜRÜN SEÇİMİ</h3>
            
            {Object.entries(groupedServicesByBaseName).map(([categoryName, baseServicesMap]) => (
              <div key={categoryName} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                <h4 className="font-extrabold text-sm text-slate-900 border-b pb-2 flex items-center space-x-2">
                  <span>🏠 {categoryName}</span>
                </h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {Object.entries(baseServicesMap).map(([baseName, variants]) => {
                    const baseKey = `${categoryName}__${baseName}`;
                    const qty = clientSelectedItems[baseKey] || 0;
                    const currentVariantName = clientSelectedVariants[baseKey] || variants[0]?.name;
                    const activeVariant = variants.find(v => v.name === currentVariantName) || variants[0];
                    return (
                      <div key={baseKey} className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-xs text-slate-900">{baseName}</div>
                            <div className="text-xs text-emerald-600 font-extrabold mt-0.5">
                              {activeVariant?.price} TL / {activeVariant?.unit || 'adet'}
                            </div>
                            <div className="text-[11px] text-purple-700 font-bold mt-0.5">
                              ⏱️ Tahmini Süre: {activeVariant?.durationMinutes || 30} dk
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button 
                              type="button" 
                              onClick={() => {
                                const newQty = Math.max(0, qty - 1);
                                setClientSelectedItems({ ...clientSelectedItems, [baseKey]: newQty });
                              }}
                              className="w-7 h-7 bg-slate-200 hover:bg-slate-300 font-bold rounded-lg text-xs"
                            >-</button>
                            <span className="text-xs font-black w-5 text-center">{qty}</span>
                            <button 
                              type="button" 
                              onClick={() => {
                                const newQty = qty + 1;
                                setClientSelectedItems({ ...clientSelectedItems, [baseKey]: newQty });
                              }}
                              className="w-7 h-7 bg-emerald-600 text-white font-bold rounded-lg text-xs"
                            >+</button>
                          </div>
                        </div>
                        {variants.length > 1 && (
                          <div className="pt-2 border-t flex flex-wrap gap-1.5 items-center">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Paket:</span>
                            {variants.map(v => {
                              const isSelected = currentVariantName === v.name;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => {
                                    setClientSelectedVariants({ ...clientSelectedVariants, [baseKey]: v.name });
                                  }}
                                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition ${
                                    isSelected 
                                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                                  }`}
                                >
                                  {v.name.split('|')[0].trim()} ({v.price} TL)
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
</div>
)}
    {/* --- MÜŞTERİ PORTALI: 2 HAFTALIK 30 DK MÜSAİTLİK SEÇİCİ (ADIM 3) --- */}
{(() => {
  const baseDuration = typeof totalDurationMinutes === 'number' ? totalDurationMinutes : 0;
  const effectiveDuration = baseDuration > 0
    ? getEffectiveDurationMinutes(baseDuration, 1)
    : 30;
  const neededSlotsCount = Math.max(1, Math.ceil(effectiveDuration / 30));

  const bookedRanges = (Array.isArray(jobs) ? jobs : [])
    .filter((j) => j && j.date && (j.time || j.startTime) && !isCompletedStatus(j.status))
    .map((j) => {
      const startMin = slotToMinutes(j.time || j.startTime);
      const dur = Number(j.estimatedDurationMinutes || j.durationMinutes) || 60;
      return {
        date: j.date,
        startMin,
        endMin: startMin + dur,
        branchId: j.branchId || j.branch || 'koltuk',
      };
    });

  const days14 = getNext14DaysMondayBased();
  const activeDayIso = selectedSlotDate || days14.find((d) => !d.isPast)?.iso || days14[0]?.iso;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-slate-900">Uygun Gün ve Saat Seçimi</h3>
          <p className="text-xs text-slate-500">
            {baseDuration > 0
              ? `Seçili hizmetin tahmini süresi: ${effectiveDuration} dk (${neededSlotsCount} slot)`
              : 'Ürün seçmeden de genel müsait saatleri inceleyebilirsiniz.'}
          </p>
        </div>
        {selectedSlotDate && selectedSlotTime && (
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            {selectedSlotDate} · {selectedSlotTime}
          </span>
        )}
      </div>

      {/* Pazartesi bazlı 14 gün */}
      <div className="grid grid-cols-2 sm:grid-cols-7 gap-1.5">
        {days14.map((d) => {
          const dayClosed = isDayBlockedForBranch(d.iso, activeBranchId || 'koltuk', manualBlockedDays) || d.isPast;
          const isCurrent = activeDayIso === d.iso;
          return (
            <button
              key={d.iso}
              type="button"
              disabled={d.isPast}
              onClick={() => {
                setSelectedSlotDate(d.iso);
                setSelectedSlotTime('');
              }}
              className={`rounded-xl border px-2 py-2 text-left text-xs transition ${
                d.isPast
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : isCurrent
                  ? 'bg-slate-900 text-white border-slate-900 font-bold'
                  : dayClosed
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-500'
              }`}
            >
              <div>{d.label}</div>
              <div className="text-[10px] opacity-80">
                {d.isPast ? 'Geçmiş' : dayClosed ? 'Program Dolu' : 'Müsait'}
              </div>
            </button>
          );
        })}
      </div>

      {/* 30 dakikalık slotlar */}
      {activeDayIso && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
          {DAY_30MIN_SLOTS.map((slot) => {
           const fits = canFitSlotForBranch(
  activeDayIso,
  slot,
  baseDuration > 0 ? effectiveDuration : 30,
  activeBranchId || 'koltuk',
  bookedRanges
);
            const isPicked = selectedSlotDate === activeDayIso && selectedSlotTime === slot;

            return (
              <button
                key={slot}
                type="button"
                disabled={!fits}
                onClick={() => {
                  setSelectedSlotDate(activeDayIso);
                  setSelectedSlotTime(slot);
                }}
                className={`py-2 rounded-xl border text-xs font-bold transition ${
                  !fits
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                    : isPicked
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-500'
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
})()}
          {activeSelectedList.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 p-4 rounded-2xl space-y-2">
              <h4 className="text-xs font-black text-purple-900 uppercase tracking-wide">📋 Sepet / Seçim Özetiniz</h4>
              <div className="space-y-1 divide-y divide-purple-100 text-xs">
                {activeSelectedList.map((item, idx) => (
                  <div key={idx} className="pt-1.5 flex justify-between items-center text-slate-800 font-medium">
                    <span>• {item.serviceName} (x{item.qty})</span>
                    <span className="font-bold text-purple-700">{item.qty * item.unitPrice} TL</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 pt-2 border-t">
            <h3 className="text-xs font-bold text-slate-700 uppercase">İletişim Bilgileriniz</h3>
            <input type="text" placeholder="Adınız Soyadınız *" value={clientCustomerName} onChange={(e) => setClientCustomerName(e.target.value)} className="w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white" />
            <input type="text" placeholder="Telefon Numaranız *" value={clientCustomerPhone} onChange={(e) => setClientCustomerPhone(e.target.value)} className="w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white" />
            <textarea rows={3} placeholder="Açık Adresiniz (İlçe, Mahalle, Sokak)..." value={clientCustomerAddress} onChange={(e) => setClientCustomerAddress(e.target.value)} className="w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white" />
          </div>

          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex justify-between items-center">
            <div>
              <span className="text-xs text-slate-600 font-bold block">Pevuno Solution Profesyonel Hizmet</span>
              <span className="text-sm font-black text-slate-900">Toplam Ücret ve Süre</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-black text-emerald-700">{calcSubTotal} TL</div>
              <div className="text-xs font-bold text-purple-700">⏱️ ~{calcTotalDuration} dk</div>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => {
              if (!clientCustomerName || !clientCustomerPhone) {
                alert('Lütfen ad soyad ve telefon numaranızı giriniz.');
                return;
              }
              const chosenDetails = activeSelectedList.map(item => `${item.serviceName} x${item.qty}`).join(', ');
              const promoLine = activePromo ? `\n🏷️ İndirim Kodu: ${activePromo.code} (-%${promoDiscountRate}, Kazanç: ${calcPromoDiscountAmount} TL)` : '';
              const msg = `Merhaba Pevuno Solution, web sitenizden fiyat hesapladım.\n\n👤 Ad Soyad: ${clientCustomerName}\n📞 Telefon: ${clientCustomerPhone}\n📍 Adres: ${clientCustomerAddress || 'Belirtilmedi'}\n🛠️ Seçilenler: ${chosenDetails || 'Seçilmedi'}\n💳 Toplam Tutar: ${calcSubTotal} TL\n⏱️ Tahmini Süre: ~${calcTotalDuration} dk\n\nRandevu oluşturmak istiyorum. ${promoLine}\n💰 Toplam: ${calcSubTotal} TL`;
              window.open(`https://wa.me/${CORPORATE_WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank');
            }}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg text-sm flex items-center justify-center space-x-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp ile Teklifi Gönder 🚀</span>
          </button>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
          <div className="text-center space-y-3">
            <h1 className="text-2xl font-black text-slate-900 tracking-wider">PEVUNO SOLUTION</h1>
            <p className="text-xs text-slate-500 font-medium">Saha & Yönetici Giriş Paneli</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Kullanıcı Adı</label>
              <input type="text" required value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Şifre</label>
              <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
            </div>
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-lg transition">Sisteme Giriş Yap 🚀</button>
          </form>
          
          <div className="pt-2">
            <button 
              type="button"
              onClick={() => setShowPortalDirectly(true)} 
              className="w-full bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-500 text-emerald-800 font-extrabold py-3.5 px-4 rounded-2xl shadow transition flex items-center justify-center space-x-2 text-sm"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>👉 Müşteri Fiyat Hesaplama Paneli (Şifresiz)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cleanCurrentUserName = getCleanDisplayName(currentUser.name);
  const roleDisplay = currentUser.role === 'admin' ? 'Yönetici' : 'Personel';
  const groupedServicesMap = services.reduce((acc, srv) => {
    const cat = srv.category || 'Genel Alanlar';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(srv);
    return acc;
  }, {});

  const receiptBreakdown = selectedJobForReceipt ? getJobFinancialBreakdown(selectedJobForReceipt) : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <div>
              <h1 className="font-extrabold text-base sm:text-lg tracking-tight leading-tight">PEVUNO SOLUTION</h1>
              <p className="text-[11px] text-slate-400">Aktif Kullanıcı: <strong className="text-emerald-400">{cleanCurrentUserName} ({roleDisplay})</strong></p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <button type="button" onClick={() => syncWithCloud(true)} className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-1.5 rounded-xl font-medium flex items-center space-x-1 hover:bg-emerald-500/30 transition whitespace-nowrap">
              <Cloud className="w-3.5 h-3.5" />
              <span>{isSynced ? '🔄 Eşitle' : '⏳ Eşitleniyor'}</span>
            </button>
            <button type="button" onClick={() => setCurrentUser(null)} className="bg-slate-800 hover:bg-rose-900/40 text-slate-300 text-xs px-2.5 py-1.5 rounded-xl border border-slate-700 flex items-center space-x-1 transition">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
        <div className="bg-slate-800 border-t border-slate-700 w-full overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-4 flex justify-start sm:justify-center space-x-2 text-sm py-1">
            {currentUser.role === 'admin' && (
              <>
                <button type="button" onClick={() => setActiveTab('dashboard')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'dashboard' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard & Ciro</span>
                </button>
                <button type="button" onClick={() => setActiveTab('jobs')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'jobs' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Aktif İşler ({activeJobsList.length})</span>
                </button>
                <button type="button" onClick={() => setActiveTab('admin-completed')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'admin-completed' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tamamlanan İşler ({completedJobsList.length})</span>
                </button>
                <button type="button" onClick={() => setActiveTab('new-job')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'new-job' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <PlusCircle className="w-4 h-4" />
                  <span>Yeni İş Kaydı</span>
                </button>
                <button type="button" onClick={() => setActiveTab('customers')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'customers' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <BookOpen className="w-4 h-4" />
                  <span>Müşteriler & Firmalar</span>
                </button>
                <button type="button" onClick={() => setActiveTab('workers')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'workers' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <Users className="w-4 h-4" />
                  <span>Kullanıcılar & Şifreler</span>
                </button>
                <button type="button" onClick={() => setActiveTab('catalog')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'catalog' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <Settings className="w-4 h-4" />
                  <span>Fiyatlar & Süreler</span>
                </button>
                <button
  type="button"
  onClick={() => setActiveTab('expenses')}
  className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap ${
    activeTab === 'expenses'
      ? 'border-emerald-400 text-white'
      : 'border-transparent text-slate-300 hover:text-white'
  }`}
>
  <span>Giderler & Masraflar</span>
</button>
                <button type="button" onClick={() => setActiveTab('reminders')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'reminders' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                  <RefreshCw className="w-4 h-4" />
                  <span>Hatırlatıcılar & Şablonlar ({reminderEligibleCustomers.length})</span>
                </button>
                <button type="button" onClick={() => setShowPortalDirectly(true)} className="px-3 py-2.5 flex items-center space-x-1.5 border-b-2 border-transparent text-emerald-400 hover:text-emerald-300 font-bold whitespace-nowrap text-xs">
                  <MessageSquare className="w-4 h-4" />
                  <span>Müşteri Paneli Önizleme</span>
                </button>
              </>
            )}
            {currentUser.role === 'worker' && (
              <button type="button" onClick={() => setActiveTab('jobs')} className={`px-3 py-2.5 flex items-center space-x-1.5 border-b-2 font-medium whitespace-nowrap text-xs transition ${activeTab === 'jobs' ? 'border-emerald-400 text-emerald-400 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
                <ShoppingBag className="w-4 h-4" />
                <span>Atanan İşlerim ({sortedJobsForUser.filter(j => !isCompletedStatus(j.status)).length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && currentUser.role === 'admin' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-3xl text-white shadow-lg">
              <div>
                <h2 className="text-2xl font-black">Hoş Geldiniz, {cleanCurrentUserName} 👋</h2>
                <p className="text-xs text-slate-300 mt-1">Pevuno Solution Finansal Ciro, Ödeme Dağılımı ve Saha Operasyon Paneli</p>
              </div>
              <button type="button" onClick={() => setActiveTab('new-job')} className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg transition text-xs flex items-center space-x-1">
                <PlusCircle className="w-4 h-4" />
                <span>Hızlı İş Kaydı</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Toplam İş</span>
                <div className="text-lg font-black text-slate-900">{totalCompletedJobsCount} Adet</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Bu Ay Ciro</span>
                <div className="text-lg font-black text-emerald-600">{thisMonthCiro} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Geçen Ay Ciro</span>
                <div className="text-lg font-black text-blue-600">{lastMonthCiro} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Bu Yıl Ciro</span>
                <div className="text-lg font-black text-purple-600">{thisYearCiro} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Tahsil Edilen</span>
                <div className="text-lg font-black text-teal-600">{totalCollected} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Personel Hakediş</span>
                <div className="text-lg font-black text-indigo-600">{totalWorkerHakedisSum} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 col-span-2 sm:col-span-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Net İşletme Kârı</span>
                <div className={`text-lg font-black ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{netProfit} TL</div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 col-span-2 sm:col-span-1">
  <span className="text-[11px] font-bold text-slate-400 uppercase">Bu Ay Masraf</span>
  <div className="text-lg font-black text-rose-600">{monthlyExpensesTotal.toFixed(2)} TL</div>
</div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>Ödeme Tipi Dağılımı ve Tahsilat Analizi</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-600">🏦 IBAN Tahsilat</span>
                  <span className="text-sm font-black text-emerald-700">{paymentTypeBreakdown['IBAN'] || 0} TL</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-600">💵 Elden Tahsilat</span>
                  <span className="text-sm font-black text-blue-700">{paymentTypeBreakdown['Elden'] || 0} TL</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-600">💳 Kredi Kartı Tahsilat</span>
                  <span className="text-sm font-black text-purple-700">{paymentTypeBreakdown['Kredi Kartı'] || 0} TL</span>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                <span>Sıradaki Aktive Edilmiş İşler ({activeJobsList.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeJobsList.slice(0, 4).map((job) => {
                  const fin = getJobFinancialBreakdown(job);
                  return (
                    <div key={job.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>#{job.id} - {job.customerName}</span>
                        {(job.orderNo || job.source === 'order' || job.isOrder) && (
  <span className="ml-1.5 text-[10px] font-extrabold text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">
    [Sipariş]
  </span>
)}
                        <span className="text-emerald-700">{formatDateTR(job.date)} | {job.time}</span>
                      </div>
                      <p className="text-slate-600">📍 {job.address}</p>
                      {(() => {
  const addr = getAddressFields(job);
  const maps = getMapLinks(job);
  return (
    <div className="mt-1 space-y-1">
      {addr.line2 && (
        <div className="text-xs text-slate-500">
          Tarif: {addr.line2}
        </div>
      )}
      <div className="flex flex-wrap gap-2 pt-0.5">
        <a
          href={maps.google}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-blue-600 underline"
        >
          Google Haritalar
        </a>
        <a
          href={maps.yandex}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-red-600 underline"
        >
          Yandex Harita
        </a>
      </div>
    </div>
  );
})()}
                      <p className="text-purple-700 font-bold">
                        👷 Ekip: {formatWorkerNameMasked(job.assignedWorkers)} | Tutar: {job.totalAmount} TL
                        {fin.discountAmount > 0 && (
                          <span className="text-rose-600 ml-1.5">(İndirim: -{fin.discountAmount} TL)</span>
                        )}
                      </p>
                    </div>
                  );
                })}
                {activeJobsList.length === 0 && (
                  <p className="text-xs text-slate-400">Şu an sırada bekleyen aktif iş bulunmuyor.</p>
                )}
              </div>
            </div>
            <Rolling14DayCalendar
  jobs={jobs}
  weekOffset={calendarWeekOffset}
  onChangeWeekOffset={setCalendarWeekOffset}
  selectedDay={selectedCalendarDay}
  onSelectDay={setSelectedCalendarDay}
  currentUser={currentUser}
  onlyWorkerJobs={false}
/>
          </div>
        )}

        {activeTab === 'jobs' && currentUser.role === 'worker' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-3xl text-white shadow-lg space-y-2">
              <h2 className="text-2xl font-black">Hoş Geldin, {cleanCurrentUserName} 👷</h2>
              <p className="text-xs text-slate-300">Saha Personeli Performans, Tamamlanan İş Sayısı ve Kazanç Paneli</p>
            </div>
            <Rolling14DayCalendar
  jobs={jobs}
  weekOffset={calendarWeekOffset}
  onChangeWeekOffset={setCalendarWeekOffset}
  selectedDay={selectedCalendarDay}
  onSelectDay={setSelectedCalendarDay}
  currentUser={currentUser}
  onlyWorkerJobs={true}
/>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Tamamladığım İş</span>
                <div className="text-lg font-black text-slate-900">{workerTotalCompletedJobsCount} Adet</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Bu Ay Kazancım</span>
                <div className="text-lg font-black text-emerald-600">{workerThisMonthCiro} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Geçen Ay Kazancım</span>
                <div className="text-lg font-black text-blue-600">{workerLastMonthCiro} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Bu Yıl Kazancım</span>
                <div className="text-lg font-black text-purple-600">{workerThisYearCiro} TL</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 col-span-2 sm:col-span-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Toplam Kazanç</span>
                <div className="text-lg font-black text-teal-600">{workerTotalEarned} TL</div>
              </div>
            </div>
            <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-2xl shadow">
              <h2 className="text-lg font-bold flex items-center space-x-2">
                <Navigation className="w-5 h-5 text-emerald-400" />
                <span>Atanan Aktif İşlerim ve Saha Adımları</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedJobsForUser.filter(job => !isCompletedStatus(job.status)).map((job, index) => {
                const estEndTime = calculateEstimatedEndTime(job.time, job.estimatedDurationMinutes);
                const myHakedisDetail = job.workerHakedisDetails?.find(w => w.workerName === currentUser.name);
                return (
                  <ChronologicalJobCardItem 
                    key={job.id} 
                    job={job} 
                    index={index} 
                    estEndTime={estEndTime} 
                    myHakedisDetail={myHakedisDetail}
                    currentUser={currentUser}
                    handleSaveJobPaymentAndComplete={handleSaveJobPaymentAndComplete}
                    sendWhatsAppMessage={sendWhatsAppMessage}
                    setSelectedJobForReceipt={setSelectedJobForReceipt}
                    handleAdjustJobItemQty={handleAdjustJobItemQty}
handleAddJobItem={handleAddJobItem}
handleDeleteJob={handleDeleteJob}
                    services={services}
                    updateJobs={updateJobs}
                  />
                );
              })}
              {sortedJobsForUser.filter(job => !isCompletedStatus(job.status)).length === 0 && (
                <div className="col-span-full bg-white p-8 rounded-2xl text-center text-slate-400 text-xs border">
                  Şu an üzerinize atanmış aktif iş bulunmuyor.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'jobs' && currentUser.role === 'admin' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-2xl shadow">
              <h2 className="text-lg font-bold flex items-center space-x-2">
                <Navigation className="w-5 h-5 text-emerald-400" />
                <span>Aktif İşler & Adım Adım Kronolojik Saha Akışı</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedJobsForUser.filter(job => !isCompletedStatus(job.status)).map((job, index) => {
                const estEndTime = calculateEstimatedEndTime(job.time, job.estimatedDurationMinutes);
                const myHakedisDetail = job.workerHakedisDetails?.find(w => w.workerName === currentUser.name);
                return (
                  <ChronologicalJobCardItem 
                    key={job.id} 
                    job={job} 
                    index={index} 
                    estEndTime={estEndTime} 
                    myHakedisDetail={myHakedisDetail}
                    currentUser={currentUser}
                    handleSaveJobPaymentAndComplete={handleSaveJobPaymentAndComplete}
                    sendWhatsAppMessage={sendWhatsAppMessage}
                    setSelectedJobForReceipt={setSelectedJobForReceipt}
                    handleAdjustJobItemQty={handleAdjustJobItemQty}
handleAddJobItem={handleAddJobItem}
                    services={services}
                    updateJobs={updateJobs}
                  />
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'admin-completed' && currentUser.role === 'admin' && (
          <div className="space-y-4">
            <div className="bg-slate-900 text-white p-4 rounded-2xl shadow flex flex-col sm:flex-row justify-between items-center gap-3">
              <h2 className="text-lg font-bold flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Tamamlanan İşler Arşivi ({completedJobsList.length})</span>
              </h2>
              <div className="w-full sm:w-72">
                <input 
                  type="text" 
                  placeholder="İsim, soyisim veya telefon ile ara..." 
                  value={completedJobsSearchQuery} 
                  onChange={(e) => setCompletedJobsSearchQuery(e.target.value)} 
                  className="w-full border rounded-xl px-3.5 py-2 text-xs bg-slate-800 text-white placeholder-slate-400 border-slate-700"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedJobsList
                .filter(job => {
                  const q = completedJobsSearchQuery.toLowerCase();
                  return (
                    job.customerName?.toLowerCase().includes(q) ||
                    job.phone?.includes(q) ||
                    job.id?.toLowerCase().includes(q)
                  );
                })
                .map((job) => {
                  const fin = getJobFinancialBreakdown(job);
                  return (
                    <div key={job.id} className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-200 space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-2.5 py-1 rounded-lg">#{job.id} | TAMAMLANDI</span>{(job.orderNo || job.source === 'order' || job.isOrder) && (
  <span className="ml-1.5 text-[10px] font-extrabold text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">
    [Sipariş]
  </span>
)}
                        <div className="flex items-center space-x-1">
                          <button type="button" onClick={() => handleRevertJobToActive(job.id)} className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center space-x-1">
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Aktife Taşı</span>
                          </button>
                          <button type="button" onClick={() => handleDeleteJob(job.id)} className="text-slate-400 hover:text-rose-600 p-1"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">{job.customerName}</h3>
                        <p className="text-xs text-blue-600 font-bold mt-0.5">📞 {job.phone}</p>
                        <p className="text-xs text-slate-500 mt-0.5">📍 {job.address}</p>
                        {(() => {
  const addr = getAddressFields(job);
  const maps = getMapLinks(job);
  return (
    <div className="mt-1 space-y-1">
      {addr.line2 && (
        <div className="text-xs text-slate-500">
          Tarif: {addr.line2}
        </div>
      )}
      <div className="flex flex-wrap gap-2 pt-0.5">
        <a
          href={maps.google}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-blue-600 underline"
        >
          Google Haritalar
        </a>
        <a
          href={maps.yandex}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-red-600 underline"
        >
          Yandex Harita
        </a>
      </div>
    </div>
  );
})()}
                        <p className="text-xs text-emerald-700 font-medium mt-1">👷 Ekip: {formatWorkerNameMasked(job.assignedWorkers)} | Tahsil Edilen: {job.paidAmount} TL</p>
                      </div>
                      <div className="pt-2 border-t flex justify-between items-center text-xs gap-2">
                        <div className="space-y-0.5">
                          {fin.discountAmount > 0 && (
                            <div className="text-[11px] text-rose-600 font-semibold">
                              Ara Toplam: {fin.subtotal} TL | İndirim{fin.discountLabel ? ` (${fin.discountLabel})` : ''}: -{fin.discountAmount} TL
                            </div>
                          )}
                          <span className="font-bold text-slate-700 block">Toplam Tutar: {job.totalAmount} TL</span>
                        </div>
                        <button type="button" onClick={() => setSelectedJobForReceipt(job)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-lg border shrink-0">Servis Fişi</button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {activeTab === 'new-job' && currentUser.role === 'admin' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 max-w-3xl mx-auto space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Yeni İş Randevusu Oluştur</h2>
            <form onSubmit={handleCreateJob} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Müşteri Adı Soyadı *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Örn: Ahmet Yılmaz" 
                    value={newCustomerName} 
                    onChange={(e) => { setNewCustomerName(e.target.value); setShowCustomerSuggestions(true); }} 
                    onFocus={() => setShowCustomerSuggestions(true)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" 
                  />
                  {showCustomerSuggestions && newCustomerName.trim().length > 0 && (
                    <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                      {customers.filter(c => c.name.toLowerCase().includes(newCustomerName.toLowerCase()) || c.phone.includes(newCustomerName)).map(cust => (
                        <div key={cust.id} onClick={() => { setNewCustomerName(cust.name); setNewCustomerPhone(cust.phone); setNewAddress(cust.address || ''); setShowCustomerSuggestions(false); }} className="p-3 hover:bg-emerald-50 cursor-pointer border-b text-xs">
                          <div className="font-bold text-slate-900">{cust.name} ({cust.id})</div>
                          <div className="text-slate-500">{cust.phone} - {cust.address}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Telefon Numarası *</label>
                  <input type="text" required placeholder="Örn: 05321234567" value={newCustomerPhone} onChange={(e) => setNewCustomerPhone(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Gidecek Personeller & Manuel Hakediş Tutarları *</label>
                  <div className="border border-slate-300 rounded-xl p-3 bg-white space-y-2">
                    {workers.map(w => {
                      const isSelected = selectedWorkerDetails.some(item => item.workerName === w.name);
                      const currentDetail = selectedWorkerDetails.find(item => item.workerName === w.name);
                      return (
                        <div key={w.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border">
                          <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={isSelected} 
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedWorkerDetails([...selectedWorkerDetails, { workerName: w.name, amount: 0 }]);
                                } else {
                                  setSelectedWorkerDetails(selectedWorkerDetails.filter(item => item.workerName !== w.name));
                                }
                              }} 
                              className="w-4 h-4 text-emerald-600 rounded" 
                            />
                            <span>{w.name} ({w.role === 'admin' ? 'Yönetici' : 'Saha'})</span>
                          </label>
                          {isSelected && (
                            <div className="flex items-center space-x-1">
                              <span className="text-xs font-bold text-slate-500">Hakediş (TL):</span>
                              <input 
                                type="number" 
                                placeholder="TL" 
                                value={currentDetail?.amount || ''} 
                                onChange={(e) => {
                                  const val = Number(e.target.value) || 0;
                                  setSelectedWorkerDetails(selectedWorkerDetails.map(item => item.workerName === w.name ? { ...item, amount: val } : item));
                                }}
                                className="w-24 border rounded-lg px-2 py-1 text-xs font-bold bg-white text-emerald-700" 
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Açık Adres *</label>
                  <textarea rows={3} required placeholder="İlçe, Mahalle, Cadde, Bina No, Daire..." value={newAddress} onChange={(e) => setNewAddress(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white" />
                  <input
    type="text"
    placeholder="2. Satır / Adres Tarifi (Daire, kat, kapı/zil, çevre tarifi)"
    value={addressLine2}
    onChange={(e) => setAddressLine2(e.target.value)}
    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm bg-white mt-2"
  />
  <input
    type="url"
    placeholder="WhatsApp Konum Linki (https://maps.google.com/... veya https://yandex.com/...)"
    value={locationUrl}
    onChange={(e) => setLocationUrl(e.target.value)}
    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm bg-white mt-2"
  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-indigo-700 mb-1">🔒 Gizli Saha Notu (Müşteriye WhatsApp mesajlarında GİTMEZ)</label>
                  <textarea rows={2} placeholder="Örn: Yerler ıslanmasın, evde kedi var, hassas kumaş..." value={hiddenWorkerNote} onChange={(e) => setHiddenWorkerNote(e.target.value)} className="w-full border border-indigo-200 bg-indigo-50/50 rounded-xl px-3.5 py-2 text-xs" />
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">TEMİZLİK ALANLARI VE ÜRÜN SEÇİMİ</label>
                
                {Object.entries(groupedAdminServicesByBaseName).map(([categoryName, baseServicesMap]) => (
                  <div key={categoryName} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                    <h4 className="font-extrabold text-sm text-slate-900 border-b pb-2 flex items-center space-x-2">
                      <span>🏠 {categoryName}</span>
                    </h4>
                    <div className="grid grid-cols-1 gap-2.5">
                      {Object.entries(baseServicesMap).map(([baseName, variants]) => {
                        const baseKey = `${categoryName}__${baseName}`;
                        const qty = adminSelectedItems[baseKey] || 0;
                        const currentVariantName = adminSelectedVariants[baseKey] || variants[0]?.name;
                        const activeVariant = variants.find(v => v.name === currentVariantName) || variants[0];
                        return (
                          <div key={baseKey} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl shadow-sm space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="font-bold text-xs text-slate-900">{baseName}</div>
                                <div className="text-xs text-emerald-600 font-extrabold mt-0.5">
                                  {activeVariant?.price} TL / {activeVariant?.unit || 'adet'}
                                </div>
                                <div className="text-[11px] text-purple-700 font-bold mt-0.5">
                                  ⏱️ Tahmini Süre: {activeVariant?.durationMinutes || 30} dk
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button 
                                  type="button" 
                                  onClick={() => {
                                    const newQty = Math.max(0, qty - 1);
                                    setAdminSelectedItems({ ...adminSelectedItems, [baseKey]: newQty });
                                  }}
                                  className="w-7 h-7 bg-slate-200 hover:bg-slate-300 font-bold rounded-lg text-xs"
                                >-</button>
                                <span className="text-xs font-black w-5 text-center">{qty}</span>
                                <button 
                                  type="button" 
                                  onClick={() => {
                                    const newQty = qty + 1;
                                    setAdminSelectedItems({ ...adminSelectedItems, [baseKey]: newQty });
                                  }}
                                  className="w-7 h-7 bg-emerald-600 text-white font-bold rounded-lg text-xs"
                                >+</button>
                              </div>
                            </div>
                            {variants.length > 1 && (
                              <div className="pt-2 border-t flex flex-wrap gap-1.5 items-center">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Paket:</span>
                                {variants.map(v => {
                                  const isSelected = currentVariantName === v.name;
                                  return (
                                    <button
                                      key={v.id}
                                      type="button"
                                      onClick={() => {
                                        setAdminSelectedVariants({ ...adminSelectedVariants, [baseKey]: v.name });
                                      }}
                                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition ${
                                        isSelected 
                                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {v.name.split('|')[0].trim()} ({v.price} TL)
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {adminActiveSelectedList.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="text-xs font-bold text-slate-600">Seçilen Kalemler ve Tutar:</p>
                      <span className="text-xs font-extrabold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                        ⏱️ Toplam Süre: ~{adminTotalDuration} dk
                      </span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border flex flex-col sm:flex-row items-center gap-3">
                      <div className="w-full sm:w-auto">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">İndirim Türü</label>
                        <select 
                          value={discountType} 
                          onChange={(e) => { setDiscountType(e.target.value); if(e.target.value==='none') setDiscountValue(0); }}
                          className="border rounded-lg px-3 py-1.5 text-xs font-bold bg-slate-50 w-full"
                        >
                          <option value="none">İndirimsiz</option>
                          <option value="amount">Tutar İndirimi (TL)</option>
                          <option value="percent">Yüzde İndirimi (%)</option>
                        </select>
                      </div>
                      {discountType !== 'none' && (
                        <div className="w-full sm:w-auto flex-1">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                            {discountType === 'amount' ? 'İndirim Tutarı (TL)' : 'İndirim Oranı (%)'}
                          </label>
                          <input 
                            type="number" 
                            min="0" 
                            value={discountValue} 
                            onChange={(e) => setDiscountValue(e.target.value)} 
                            className="border rounded-lg px-3 py-1.5 text-xs font-bold bg-slate-50 w-full text-rose-600"
                            placeholder="Değer giriniz"
                          />
                        </div>
                      )}
                    </div>
                    <div className="bg-white p-3 rounded-xl border flex items-center justify-between">
                      <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={includeKdv} 
                          onChange={(e) => setIncludeKdv(e.target.checked)} 
                          className="w-4 h-4 text-emerald-600 rounded" 
                        />
                        <span>🧾 Fatura / KDV Ekle (+%20)</span>
                      </label>
                      <span className="text-[11px] text-slate-400">İşlerin %99'unda kapalıdır</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border text-right space-y-1">
                      <span className="text-xs text-slate-500 block">Ara Toplam: {adminSubtotal} TL</span>
                      {discountType !== 'none' && (
                        <span className="text-xs text-rose-500 block">
                          Uygulanan İndirim{discountType === 'percent' && Number(discountValue) > 0 ? ` (%${discountValue})` : ''}: -{adminCalculatedDiscount} TL
                        </span>
                      )}
                      {includeKdv && <span className="text-xs text-blue-600 block">KDV (%20): +{adminKdvAmount} TL</span>}
                      <span className="text-base font-black text-emerald-700 block pt-1 border-t">Ödenecek Net Tutar: {adminFinalTotal} TL</span>
                    </div>
                    {adminActiveSelectedList.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white p-2.5 rounded-xl border text-sm">
                        <span>{item.serviceName} x{item.qty}</span>
                        <span className="font-bold">{item.qty * item.unitPrice} TL</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tarih</label>
                  <input type="date" value={jobDate} onChange={(e) => setJobDate(e.target.value)} className="w-full border rounded-xl px-3.5 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Saat</label>
                  <input type="time" value={jobTime} onChange={(e) => setJobTime(e.target.value)} className="w-full border rounded-xl px-3.5 py-2.5 text-sm" />
                </div>
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg">İş Randevusunu Oluştur ve Kaydet 🚀</button>
            </form>
          </div>
        )}

        {activeTab === 'customers' && currentUser.role === 'admin' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
              <div className="border-b pb-3">
                <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-emerald-600" />
                  <span>Müşteri & Kurumsal Firma Yönetimi</span>
                </h2>
              </div>
              <form onSubmit={handleAddCustomer} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Müşteri Tipi *</label>
                    <select value={customerType} onChange={(e) => setCustomerType(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-bold">
                      <option value="bireysel">👤 Bireysel Müşteri</option>
                      <option value="kurumsal">🏢 Kurumsal Firma</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Ad Soyad / Firma Adı *</label>
                    <input type="text" required placeholder="Müşteri / Firma Adı" value={quickName} onChange={(e) => setQuickName(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Telefon Numarası *</label>
                    <input type="text" required placeholder="0532..." value={quickPhone} onChange={(e) => setQuickPhone(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm bg-white" />
                  </div>
                </div>
                {customerType === 'kurumsal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">Vergi Dairesi</label>
                      <input type="text" placeholder="Örn: Pendik V.D." value={quickTaxOffice} onChange={(e) => setQuickTaxOffice(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">Vergi Numarası</label>
                      <input type="text" placeholder="Örn: 1234567890" value={quickTaxNumber} onChange={(e) => setQuickTaxNumber(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm bg-white" />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Açık Adres *</label>
                  <textarea rows={3} placeholder="İlçe, Mahalle, Cadde, Bina No, Daire..." value={quickAddress} onChange={(e) => setQuickAddress(e.target.value)} className="w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white" />
                </div>
                <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-sm shadow">Müşteriyi Kaydet 🚀</button>
              </form>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="İsim, soyisim veya telefon numarası ile ara..." 
                  value={customerSearchQuery} 
                  onChange={(e) => setCustomerSearchQuery(e.target.value)} 
                  className="border rounded-xl px-3.5 py-2 text-xs bg-slate-50 w-full" 
                />
                <div className="divide-y divide-slate-100 border rounded-xl overflow-hidden bg-white">
                  {sortedCustomersAlphabetical
                    .filter(c => {
                      const q = customerSearchQuery.toLowerCase();
                      return (
                        c.name?.toLowerCase().includes(q) ||
                        c.phone?.includes(q) ||
                        c.id?.toLowerCase().includes(q)
                      );
                    })
                    .map((cust) => (
                      <div key={cust.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-slate-800 text-sm">
                              {cust.name} ({cust.phone}) 
                              <span className="text-xs font-mono text-purple-700 ml-1">({cust.id})</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ml-2 ${cust.customerType === 'kurumsal' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'}`}>
                                {cust.customerType === 'kurumsal' ? '🏢 Kurumsal' : '👤 Bireysel'}
                              </span>
                            </h4>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">📍 {cust.address}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button type="button" onClick={() => toggleCustomerKvkk(cust.id)} className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${cust.kvkk ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                            {cust.kvkk ? '✅ KVKK Onaylı' : '❌ KVKK Onaysız'}
                          </button>
                          <button type="button" onClick={() => sendWhatsAppMessage('kvkk', cust)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 border px-3 py-1 rounded-lg text-xs font-bold">KVKK Mesajı (WP)</button>
                          <button type="button" onClick={() => handleDeleteCustomer(cust.id)} className="text-rose-500 p-1"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'workers' && currentUser.role === 'admin' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h2 className="text-xl font-bold text-slate-950">Kullanıcı Adı, Rol, Şifre, Telefon & Güncelleme Yönetimi</h2>
              <form onSubmit={handleAddOrUpdateWorker} className="grid grid-cols-1 sm:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border">
                <input type="text" required placeholder="Kullanıcı Adı" value={newWorkerUsername} onChange={(e) => setNewWorkerUsername(e.target.value)} className="border rounded-xl px-3.5 py-2 text-sm bg-white" />
                <input type="text" required placeholder="Ad Soyad" value={newWorkerName} onChange={(e) => setNewWorkerName(e.target.value)} className="border rounded-xl px-3.5 py-2 text-sm bg-white" />
                <input type="text" required placeholder="Şifre" value={newWorkerPin} onChange={(e) => setNewWorkerPin(e.target.value)} className="border rounded-xl px-3.5 py-2 text-sm bg-white" />
                <input type="text" required placeholder="Telefon (örn: 0532...)" value={newWorkerPhone} onChange={(e) => setNewWorkerPhone(e.target.value)} className="border rounded-xl px-3.5 py-2 text-sm bg-white" />
                <select value={newWorkerRole} onChange={(e) => setNewWorkerRole(e.target.value)} className="border rounded-xl px-3.5 py-2 text-sm bg-white font-bold">
                  <option value="worker">👷 Saha</option>
                  <option value="admin">👑 Yönetici</option>
                </select>
                <div className="sm:col-span-5 flex flex-wrap items-center gap-3 bg-white border rounded-xl px-3.5 py-2.5 text-xs">
  <span className="font-bold text-slate-600">Çalışabileceği İş Kolları:</span>
  {branches.map((br) => {
    const checked = newWorkerBranches.includes(br.id);
    return (
      <label key={br.id} className="flex items-center gap-1.5 font-semibold text-slate-800 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            setNewWorkerBranches((prev) =>
              e.target.checked ? [...prev, br.id] : prev.filter((id) => id !== br.id)
            );
          }}
          className="w-4 h-4 text-emerald-600 rounded"
        />
        <span>{br.icon || '📦'} {br.label}</span>
      </label>
    );
  })}
</div>
                <div className="sm:col-span-5 flex space-x-2">
                  <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm shadow">
                    {editingWorkerId ? 'Kullanıcıyı Güncelle 🔄' : 'Yeni Kullanıcıyı Kaydet 🚀'}
                  </button>
                  {editingWorkerId && (
                    <button type="button" onClick={() => { setEditingWorkerId(null); setNewWorkerUsername(''); setNewWorkerName(''); setNewWorkerPin(''); setNewWorkerPhone(''); setNewWorkerBranches([]); }} className="bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold">İptal</button>
                  )}
                </div>
    </form>
              <div className="divide-y border rounded-xl overflow-hidden">
                {workers.map((w) => (
                  <div key={w.id} className="p-4 flex items-center justify-between bg-white">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{getCleanDisplayName(w.name)} ({w.role === 'admin' ? 'Yönetici' : 'Saha'})</h4>
                      <p className="text-xs text-slate-500 font-mono">Kullanıcı Adı: <strong>{w.username}</strong> | Şifre: <strong className="text-emerald-700">{w.pin}</strong> | Tel: <strong className="text-blue-600">{w.phone || 'Girilmedi'}</strong></p>
<p className="text-[11px] text-slate-500 mt-0.5">Branşlar: {(() => { const list = Array.isArray(w.branchIds) ? w.branchIds : Array.isArray(w.branch_ids) ? w.branch_ids : []; if (!list.length) return 'Tüm Branşlar'; return list.map(id => { const found = Array.isArray(branches) ? branches.find(b => String(b?.id) === String(id) || String(b?.key) === String(id)) : null; const label = found?.label || found?.name || (String(id).toLowerCase().includes('peyzaj') ? 'Bahçe | Peyzaj' : id); return String(label).trim(); }).join(', '); })()}</p>
                    </div>
                      <div className="flex items-center space-x-2">
                     <button type="button" onClick={() => { setEditingWorkerId(w.id); setNewWorkerUsername(w.username || ''); setNewWorkerName(w.name || ''); setNewWorkerPin(w.pin || ''); setNewWorkerPhone(w.phone || ''); setNewWorkerRole(w.role || 'worker'); setNewWorkerBranches(Array.isArray(w.branchIds) ? w.branchIds : []); }} className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1">
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Düzenle</span>
                      </button>
                      <button type="button" onClick={() => handleDeleteWorker(w.id)} className="text-rose-500 p-1.5 hover:bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

                {activeTab === 'expenses' && currentUser.role === 'admin' && (() => {
  const safeExpenses = Array.isArray(companyExpenses) ? companyExpenses : [];
  const safeJobs = Array.isArray(jobs) ? jobs : [];
  const safeWorkers = Array.isArray(workers) ? workers : [];
  const safeBranches = Array.isArray(branches) ? branches : [];

  const [expStartDate, setExpStartDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [expEndDate, setExpEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expSearch, setExpSearch] = useState('');
  const [expTypeFilter, setExpTypeFilter] = useState('all');
  const [expMethodFilter, setExpMethodFilter] = useState('all');
  const [expReceiptOnly, setExpReceiptOnly] = useState(false);
  const [editingExpId, setEditingExpId] = useState(null);
  const [expExtra, setExpExtra] = useState({
    entryType: 'expense',
    paymentMethod: 'Nakit',
    branchId: '',
    workerName: '',
    amount: '',
    description: '',
    hasReceipt: true,
    cardPeriod: ''
  });
  const [lockedMonths, setLockedMonths] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pevuno_locked_expense_months') || '[]'); } catch { return []; }
  });

  const recurringTemplates = [
    { label: 'Ofis/Depo Kira', category: 'Diğer', paymentMethod: 'Havale / EFT', description: 'Aylık kira ödemesi' },
    { label: 'Yazılım/Hosting', category: 'Diğer', paymentMethod: 'Kredi Kartı', description: 'Bulut / CRM abonelik' },
    { label: 'Kasko/Sigorta', category: 'Araç Bakım', paymentMethod: 'Kredi Kartı', description: 'Araç sigorta/kasko taksiti' },
    { label: 'Muhasebe', category: 'Diğer', paymentMethod: 'Havale / EFT', description: 'Mali müşavir ücreti' }
  ];

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const monthExpenses = safeExpenses.filter((e) => String(e?.date || '').slice(0, 7) === currentMonthKey);
  const monthGeneralTotal = monthExpenses.filter((e) => (e?.entryType || 'expense') !== 'payout').reduce((s, e) => s + (Number(e?.amount) || 0), 0);
  const monthPayoutTotal = monthExpenses.filter((e) => (e?.entryType || 'expense') === 'payout').reduce((s, e) => s + (Number(e?.amount) || 0), 0);
  const monthOutflowTotal = monthGeneralTotal + monthPayoutTotal;
  const monthRevenue = safeJobs
    .filter((j) => ['completed', 'tamamlandı', 'done'].includes(String(j?.status || '').toLowerCase()) && String(j?.date || j?.createdAt || '').slice(0, 7) === currentMonthKey)
    .reduce((s, j) => s + (Number(j?.totalAmount ?? j?.total ?? 0) || 0), 0);
  const monthNetProfit = monthRevenue - monthOutflowTotal;

  const filteredExpenses = safeExpenses.filter((e) => {
    const d = String(e?.date || '');
    if (expStartDate && d < expStartDate) return false;
    if (expEndDate && d > expEndDate) return false;
    const type = e?.entryType || 'expense';
    if (expTypeFilter !== 'all' && type !== expTypeFilter) return false;
    if (expMethodFilter !== 'all' && (e?.paymentMethod || 'Nakit') !== expMethodFilter) return false;
    if (expReceiptOnly && !e?.hasReceipt) return false;
    if (expSearch.trim()) {
      const q = expSearch.toLowerCase();
      const hay = `${e?.category || ''} ${e?.description || ''} ${e?.workerName || ''} ${e?.cardPeriod || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const methodTotals = filteredExpenses.reduce((acc, e) => {
    const m = e?.paymentMethod || 'Nakit';
    acc[m] = (acc[m] || 0) + (Number(e?.amount) || 0);
    return acc;
  }, {});

  const branchTotals = filteredExpenses.reduce((acc, e) => {
    const key = e?.branchId || 'Genel';
    acc[key] = (acc[key] || 0) + (Number(e?.amount) || 0);
    return acc;
  }, {});

  const pendingPayouts = safeJobs
    .filter((j) => ['completed', 'tamamlandı', 'done'].includes(String(j?.status || '').toLowerCase()) && !j?.payoutPaid)
    .reduce((acc, j) => {
      const list = Array.isArray(j?.assignedWorkers) && j.assignedWorkers.length ? j.assignedWorkers : ['Ekip'];
      const total = Number(j?.totalAmount ?? j?.total ?? 0) || 0;
      const rate = Number(j?.payoutRate ?? 0.3) || 0.3;
      const share = (total * rate) / list.length;
      list.forEach((w) => {
        const name = typeof w === 'string' ? w : (w?.name || 'Personel');
        acc[name] = (acc[name] || 0) + share;
      });
      return acc;
    }, {});

  const persistExpenses = (nextList) => {
    if (typeof setCompanyExpenses === 'function') setCompanyExpenses(nextList);
    try { localStorage.setItem('pevuno_company_expenses', JSON.stringify(nextList)); } catch {}
    if (typeof commitChange === 'function') {
      try { commitChange('companyExpenses', nextList); } catch {}
    }
  };

  const isMonthLocked = (dateStr) => lockedMonths.includes(String(dateStr || '').slice(0, 7));

  const toggleLockMonth = (ym) => {
    if (!ym) return;
    const next = lockedMonths.includes(ym) ? lockedMonths.filter((x) => x !== ym) : [...lockedMonths, ym];
    setLockedMonths(next);
    try { localStorage.setItem('pevuno_locked_expense_months', JSON.stringify(next)); } catch {}
  };

  const getBranchLabel = (id) => {
    if (!id) return 'Genel';
    const found = safeBranches.find((b) => String(b?.id) === String(id) || String(b?.key) === String(id));
    return found?.label || found?.name || id;
  };

  const handleSaveFullExpense = (e) => {
    e.preventDefault();
    const dateVal = expenseForm?.date || new Date().toISOString().slice(0, 10);
    if (isMonthLocked(dateVal)) {
      alert('Bu ay kilitli. Değişiklik için ay kilidini açın.');
      return;
    }
    const amt = Number(expExtra.amount || expenseForm?.amount || 0);
    if (!amt || amt <= 0) {
      alert('Geçerli bir tutar girin.');
      return;
    }
    const record = {
      id: editingExpId || `exp-${Date.now()}`,
      date: dateVal,
      entryType: expExtra.entryType,
      category: expExtra.entryType === 'payout' ? 'Personel Hakkediş' : (expenseForm?.category || 'Diğer'),
      branchId: expExtra.branchId || expenseForm?.branchId || '',
      workerName: expExtra.workerName || '',
      paymentMethod: expExtra.paymentMethod || expenseForm?.paymentMethod || 'Nakit',
      amount: amt,
      description: expExtra.description || expenseForm?.description || '',
      hasReceipt: Boolean(expExtra.hasReceipt),
      cardPeriod: expExtra.paymentMethod === 'Kredi Kartı' ? (expExtra.cardPeriod || '') : ''
    };
    const nextList = editingExpId
      ? safeExpenses.map((x) => (x.id === editingExpId ? record : x))
      : [record, ...safeExpenses];
    persistExpenses(nextList);
    setEditingExpId(null);
    setExpExtra((prev) => ({ ...prev, amount: '', description: '', cardPeriod: '' }));
  };

  const handleMarkPayoutPaid = (workerName, amount) => {
    const today = new Date().toISOString().slice(0, 10);
    if (isMonthLocked(today)) {
      alert('Bu ay kilitli.');
      return;
    }
    const record = {
      id: `pay-${Date.now()}`,
      date: today,
      entryType: 'payout',
      category: 'Personel Hakkediş',
      branchId: '',
      workerName,
      paymentMethod: 'Havale / EFT',
      amount: Number(amount.toFixed(2)),
      description: `${workerName} hakkediş ödemesi`,
      hasReceipt: true,
      cardPeriod: ''
    };
    persistExpenses([record, ...safeExpenses]);
  };

  const handleDeleteExpense = (item) => {
    if (isMonthLocked(item?.date)) {
      alert('Kilitli ay kaydı silinemez.');
      return;
    }
    persistExpenses(safeExpenses.filter((x) => x.id !== item.id));
  };

  const exportExcelCsv = () => {
    const headers = ['Tarih', 'Tür', 'Kategori', 'Personel', 'İş Kolu', 'Ödeme Yöntemi', 'Ekstre Dönemi', 'Fiş/Fatura', 'Tutar (TL)', 'Açıklama'];
    const rows = filteredExpenses.map((x) => [
      x.date || '',
      x.entryType === 'payout' ? 'Hakkediş' : 'Masraf',
      x.category || '',
      x.workerName || '',
      getBranchLabel(x.branchId),
      x.paymentMethod || 'Nakit',
      x.cardPeriod || '',
      x.hasReceipt ? 'Var' : 'Yok',
      Number(x.amount || 0).toFixed(2),
      `"${String(x.description || '').replace(/"/g, '""')}"`
    ]);
    const totalSum = filteredExpenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
    rows.push(['', '', '', '', '', '', '', 'TOPLAM', totalSum.toFixed(2), '']);
    const csv = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pevuno-giderler-${expStartDate}_${expEndDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdfPrint = () => {
    const totalSum = filteredExpenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
    const htmlRows = filteredExpenses.map((x) =>
      `<tr><td>${x.date || ''}</td><td>${x.entryType === 'payout' ? 'Hakkediş' : 'Masraf'}</td><td>${x.category || ''}</td><td>${x.workerName || '-'}</td><td>${getBranchLabel(x.branchId)}</td><td>${x.paymentMethod || ''}</td><td>${x.hasReceipt ? 'Evet' : 'Hayır'}</td><td style="text-align:right">${Number(x.amount || 0).toFixed(2)} TL</td><td>${x.description || ''}</td></tr>`
    ).join('');
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<html><head><title>Gider Raporu</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #cbd5e1;padding:6px 8px}th{background:#f1f5f9;text-align:left}</style></head><body><h2>Pevuno Solution — Gider & Hakkediş Raporu</h2><p>Tarih Aralığı: ${expStartDate} / ${expEndDate} | Toplam: <strong>${totalSum.toFixed(2)} TL</strong></p><table><thead><tr><th>Tarih</th><th>Tür</th><th>Kategori</th><th>Personel</th><th>İş Kolu</th><th>Ödeme</th><th>Fiş</th><th>Tutar</th><th>Açıklama</th></tr></thead><tbody>${htmlRows}</tbody></table></body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Giderler, Hakkedişler & Muhasebe</h2>
            <p className="text-xs text-slate-500">Bu Ay Toplam Çıkış: {(monthOutflowTotal || monthlyExpensesTotal || 0).toFixed(2)} TL</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => toggleLockMonth(currentMonthKey)} className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 hover:bg-slate-50">
              {lockedMonths.includes(currentMonthKey) ? 'Ay Kilidini Aç' : 'Bu Ayı Kilitle'}
            </button>
            <button type="button" onClick={exportExcelCsv} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700">
              Excel İndir
            </button>
            <button type="button" onClick={exportPdfPrint} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800">
              PDF İndir
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
            <div className="text-[11px] text-slate-500">Bu Ay Masraf</div>
            <div className="text-base font-bold text-slate-900">{monthGeneralTotal.toFixed(2)} TL</div>
          </div>
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
            <div className="text-[11px] text-slate-500">Ödenen Hakkediş</div>
            <div className="text-base font-bold text-amber-700">{monthPayoutTotal.toFixed(2)} TL</div>
          </div>
          <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50">
            <div className="text-[11px] text-rose-700">Toplam Çıkış</div>
            <div className="text-base font-bold text-rose-800">{monthOutflowTotal.toFixed(2)} TL</div>
          </div>
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50">
            <div className="text-[11px] text-emerald-700">Tahmini Net Kâr</div>
            <div className="text-base font-bold text-emerald-800">{monthNetProfit.toFixed(2)} TL</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Sabit Gider Şablonları:</span>
          {recurringTemplates.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => {
                setExpenseForm((prev) => ({ ...prev, category: tpl.category, paymentMethod: tpl.paymentMethod }));
                setExpExtra((prev) => ({ ...prev, entryType: 'expense', paymentMethod: tpl.paymentMethod, description: tpl.description }));
              }}
              className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 bg-slate-50 hover:bg-slate-100"
            >
              + {tpl.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSaveFullExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input type="date" value={expenseForm?.date || ''} onChange={(e) => setExpenseForm((prev) => ({ ...prev, date: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs" />
          <select value={expExtra.entryType} onChange={(e) => setExpExtra((prev) => ({ ...prev, entryType: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs bg-white">
            <option value="expense">Masraf</option>
            <option value="payout">Personel Hakkediş</option>
          </select>
          <select value={expenseForm?.category || 'Diğer'} onChange={(e) => setExpenseForm((prev) => ({ ...prev, category: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs bg-white">
            <option value="Akaryakıt">Akaryakıt</option>
            <option value="Kimyasal Temizleyici">Kimyasal Temizleyici</option>
            <option value="Koltuk Kokusu">Koltuk Kokusu</option>
            <option value="Sarf Malzeme">Sarf Malzeme</option>
            <option value="Araç Bakım">Araç Bakım</option>
            <option value="Reklam">Reklam</option>
            <option value="Personel Hakkediş">Personel Hakkediş</option>
            <option value="Diğer">Diğer</option>
          </select>
          <select value={expExtra.paymentMethod} onChange={(e) => setExpExtra((prev) => ({ ...prev, paymentMethod: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs bg-white">
            <option value="Nakit">Nakit</option>
            <option value="Kredi Kartı">Kredi Kartı</option>
            <option value="Havale / EFT">Havale / EFT</option>
          </select>

          <select value={expExtra.branchId} onChange={(e) => setExpExtra((prev) => ({ ...prev, branchId: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs bg-white">
            <option value="">İş Kolu (isteğe bağlı)</option>
            {safeBranches.map((b) => <option key={b.id || b.key} value={b.id || b.key}>{b.label || b.name}</option>)}
          </select>
          <input type="text" placeholder="Personel (hakkediş için)" value={expExtra.workerName} list="pevuno-worker-list" onChange={(e) => setExpExtra((prev) => ({ ...prev, workerName: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs" />
          <datalist id="pevuno-worker-list">
            {safeWorkers.map((w) => <option key={w.id || w.name} value={w.name} />)}
          </datalist>
          <input type="number" step="0.01" min="0" placeholder="Tutar (TL)" value={expExtra.amount} onChange={(e) => setExpExtra((prev) => ({ ...prev, amount: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs" />
          <input type="text" placeholder="Açıklama" value={expExtra.description} onChange={(e) => setExpExtra((prev) => ({ ...prev, description: e.target.value }))} className="border rounded-xl px-3 py-2 text-xs" />

          {expExtra.paymentMethod === 'Kredi Kartı' && (
            <input type="text" placeholder="Ekstre Dönemi / Taksit Notu (örn. Ocak 2027 - 3 Taksit)" value={expExtra.cardPeriod} onChange={(e) => setExpExtra((prev) => ({ ...prev, cardPeriod: e.target.value }))} className="sm:col-span-2 border rounded-xl px-3 py-2 text-xs" />
          )}
          <label className="flex items-center gap-2 text-xs text-slate-700 px-1">
            <input type="checkbox" checked={expExtra.hasReceipt} onChange={(e) => setExpExtra((prev) => ({ ...prev, hasReceipt: e.target.checked }))} />
            Fiş / Fatura Mevcut
          </label>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 px-4 rounded-xl">
              {editingExpId ? 'Kaydı Güncelle' : 'Masraf Ekle'}
            </button>
            {editingExpId && (
              <button type="button" onClick={() => { setEditingExpId(null); setExpExtra((p) => ({ ...p, amount: '', description: '' })); }} className="px-3 py-2 rounded-xl border text-xs">
                İptal
              </button>
            )}
          </div>
        </form>

        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-2">
          <div className="text-xs font-bold text-amber-900">Bekleyen Personel Hakkedişleri (Tahmini)</div>
          {Object.keys(pendingPayouts).length === 0 ? (
            <div className="text-xs text-slate-500">Bekleyen hakkediş bulunmuyor.</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {Object.entries(pendingPayouts).map(([name, amt]) => (
                <div key={name} className="flex items-center gap-2 bg-white border border-amber-200 rounded-xl px-3 py-1.5 text-xs">
                  <span className="font-semibold text-slate-800">{name}:</span>
                  <span className="text-amber-800 font-bold">{amt.toFixed(2)} TL</span>
                  <button type="button" onClick={() => handleMarkPayoutPaid(name, amt)} className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] hover:bg-emerald-700">
                    Ödendi İşaretle
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 p-3 flex flex-wrap gap-3 items-center">
            <span className="font-semibold text-slate-700">Ödeme Kırılımı:</span>
            {Object.entries(methodTotals).map(([m, val]) => (
              <span key={m} className="px-2 py-1 rounded-lg bg-slate-100">{m}: <strong>{val.toFixed(2)} TL</strong></span>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 p-3 flex flex-wrap gap-3 items-center">
            <span className="font-semibold text-slate-700">İş Kolu Kırılımı:</span>
            {Object.entries(branchTotals).map(([b, val]) => (
              <span key={b} className="px-2 py-1 rounded-lg bg-slate-100">{getBranchLabel(b)}: <strong>{val.toFixed(2)} TL</strong></span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          <input type="date" value={expStartDate} onChange={(e) => setExpStartDate(e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs" />
          <input type="date" value={expEndDate} onChange={(e) => setExpEndDate(e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs" />
          <select value={expTypeFilter} onChange={(e) => setExpTypeFilter(e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs bg-white">
            <option value="all">Tüm Türler</option>
            <option value="expense">Masraf</option>
            <option value="payout">Hakkediş</option>
          </select>
          <select value={expMethodFilter} onChange={(e) => setExpMethodFilter(e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs bg-white">
            <option value="all">Tüm Ödemeler</option>
            <option value="Nakit">Nakit</option>
            <option value="Kredi Kartı">Kredi Kartı</option>
            <option value="Havale / EFT">Havale / EFT</option>
          </select>
          <input type="text" placeholder="Ara (kişi, not, dönem)..." value={expSearch} onChange={(e) => setExpSearch(e.target.value)} className="border rounded-xl px-2.5 py-1.5 text-xs" />
          <label className="flex items-center gap-1.5 text-xs px-2">
            <input type="checkbox" checked={expReceiptOnly} onChange={(e) => setExpReceiptOnly(e.target.checked)} />
            Sadece Fişli
          </label>
        </div>

        <div className="overflow-x-auto border rounded-xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="p-2.5">Tarih</th>
                <th className="p-2.5">Tür</th>
                <th className="p-2.5">Kategori / Personel</th>
                <th className="p-2.5">İş Kolu</th>
                <th className="p-2.5">Ödeme & Dönem</th>
                <th className="p-2.5">Belge</th>
                <th className="p-2.5 text-right">Tutar</th>
                <th className="p-2.5 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredExpenses.length === 0 ? (
                <tr><td colSpan="8" className="p-4 text-center text-slate-400">Seçili aralıkta kayıt bulunamadı.</td></tr>
              ) : filteredExpenses.map((item) => {
                const locked = isMonthLocked(item.date);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="p-2.5 whitespace-nowrap">{item.date}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${item.entryType === 'payout' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
                        {item.entryType === 'payout' ? 'Hakkediş' : 'Masraf'}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <div className="font-semibold text-slate-800">{item.category || 'Diğer'}</div>
                      {item.workerName && <div className="text-[11px] text-slate-500">{item.workerName}</div>}
                      {item.description && <div className="text-[11px] text-slate-400">{item.description}</div>}
                    </td>
                    <td className="p-2.5">{getBranchLabel(item.branchId)}</td>
                    <td className="p-2.5">
                      <div>{item.paymentMethod || 'Nakit'}</div>
                      {item.cardPeriod && <div className="text-[10px] text-indigo-600">{item.cardPeriod}</div>}
                    </td>
                    <td className="p-2.5">{item.hasReceipt ? 'Fişli' : 'Belgesiz'}</td>
                    <td className="p-2.5 text-right font-bold">{Number(item.amount || 0).toFixed(2)} TL</td>
                    <td className="p-2.5 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          setEditingExpId(item.id);
                          setExpenseForm((p) => ({ ...p, date: item.date, category: item.category || 'Diğer', branchId: item.branchId || '', paymentMethod: item.paymentMethod || 'Nakit' }));
                          setExpExtra({
                            entryType: item.entryType || 'expense',
                            paymentMethod: item.paymentMethod || 'Nakit',
                            branchId: item.branchId || '',
                            workerName: item.workerName || '',
                            amount: String(item.amount || ''),
                            description: item.description || '',
                            hasReceipt: Boolean(item.hasReceipt),
                            cardPeriod: item.cardPeriod || ''
                          });
                        }}
                        className="px-2 py-1 rounded border text-[11px] disabled:opacity-40"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => handleDeleteExpense(item)}
                        className="px-2 py-1 rounded border border-rose-200 text-rose-600 text-[11px] disabled:opacity-40"
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
})()}
        
        {activeTab === 'catalog' && currentUser.role === 'admin' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
              <h2 className="text-xl font-bold text-slate-900">Hizmet, Kategori (Grup), Fiyat & Dakika Süre Yönetimi</h2>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wide">
                    İş Kolu Seçimi
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNewBranchForm((prev) => !prev)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                  >
                    {showNewBranchForm ? 'Kapat' : '+ Yeni İş Kolu Ekle'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {branches.map((br) => {
                    const isSelected = activeBranchId === br.id;
                    return (
                      <button
                        key={br.id}
                        type="button"
                        onClick={() => {
                          setActiveBranchId(br.id);
                          setNewService((prev) => ({ ...prev, branchId: br.id }));
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <BranchIconBadge branch={br} className="w-5 h-5" />
                        <span>{br.label}</span>
                      </button>
                    );
                  })}
                </div>
{branches.length > 1 && activeBranchId !== 'koltuk' && activeBranchId !== 'pet' && (
  <div className="flex justify-end pt-2">
    <button
      type="button"
      onClick={async () => {
        const target = branches.find((b) => b.id === activeBranchId);
        if (!target) return;
        if (!confirm(`"${target.label}" iş kolunu silmek istiyor musun?`)) return;
        const nextBranches = branches.filter((b) => b.id !== target.id);
        await updateBranches(nextBranches);
        const fallbackId = nextBranches[0]?.id || 'koltuk';
        setActiveBranchId(fallbackId);
        setNewService((prev) => ({ ...prev, branchId: fallbackId }));
      }}
      className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
    >
      Seçili İş Kolunu Sil
    </button>
  </div>
)}
                {showNewBranchForm && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-200">
                    <input
                      type="text"
                      placeholder="İş Kolu Adı (Örn: Halı Yıkama)"
                      value={newBranchLabel}
                      onChange={(e) => setNewBranchLabel(e.target.value)}
                      className="border rounded-xl px-3 py-2 text-xs bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Emoji (Örn: 🧼)"
                      value={newBranchIcon}
                      onChange={(e) => setNewBranchIcon(e.target.value)}
                      className="border rounded-xl px-3 py-2 text-xs bg-white"
                    />
                    <input
                      type="url"
                      placeholder="Görsel URL (Opsiyonel)"
                      value={newBranchIconUrl}
                      onChange={(e) => setNewBranchIconUrl(e.target.value)}
                      className="border rounded-xl px-3 py-2 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const label = newBranchLabel.trim();
                        if (!label) return;
                        const id = `${label.toLowerCase().replace(/[^a-z0-9ğüşöçı]+/gi, '-')}-${Date.now().toString().slice(-4)}`;
                        const nextBranches = [
                          ...branches,
                          {
                            id,
                            label,
                            icon: (newBranchIcon || '📦').trim(),
                            iconUrl: newBranchIconUrl.trim(),
                          },
                        ];
                        await updateBranches(nextBranches);
                        setActiveBranchId(id);
                        setNewService((prev) => ({ ...prev, branchId: id }));
                        setNewBranchLabel('');
                        setNewBranchIcon('🌿');
                        setNewBranchIconUrl('');
                        setShowNewBranchForm(false);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-xl text-xs"
                    >
                      Kaydet
                    </button>
                  </div>
                )}
              </div>
<div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3 mb-4">
  <div className="text-sm font-bold text-slate-900">İndirim Kodları</div>
  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
    <input
      type="text"
      id="newPromoCodeInput"
      placeholder="Kod (örn: Sample15)"
      className="border rounded-xl px-3 py-2 text-xs font-mono"
    />
    <input
      type="number"
      id="newPromoPercentInput"
      placeholder="İndirim % (örn: 15)"
      min="1"
      max="90"
      className="border rounded-xl px-3 py-2 text-xs"
    />
    <select id="newPromoBranchInput" className="border rounded-xl px-3 py-2 text-xs bg-white">
<option value="all">Tüm İş Kolları</option>
      {branches.map((br) => (
        <option key={br.id} value={br.id}>{br.label}</option>
      ))}
    </select>
    <button
      type="button"
      onClick={() => {
        const codeEl = document.getElementById('newPromoCodeInput');
        const pctEl = document.getElementById('newPromoPercentInput');
        const brEl = document.getElementById('newPromoBranchInput');
        const code = String(codeEl?.value || '').trim().toUpperCase();
        const discountPercent = Math.min(90, Math.max(1, Number(pctEl?.value || 0)));
        if (!code || !discountPercent) return;
        const next = {
          ...promoCodes,
          [code]: {
            discountPercent,
            branchId: brEl?.value || 'all',
            active: true,
          },
        };
        setPromoCodes(next);
        localStorage.setItem('pevuno_promo_codes', JSON.stringify(next));
        if (typeof saveSupabaseData === 'function') saveSupabaseData('promo_codes', next);
        if (codeEl) codeEl.value = '';
        if (pctEl) pctEl.value = '';
      }}
      className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs"
    >
      Kodu Kaydet
    </button>
  </div>
  <div className="flex flex-wrap gap-2">
    {Object.entries(promoCodes || {}).map(([code, cfg]) => (
      <div
        key={code}
        className="flex items-center gap-2 bg-slate-50 border rounded-xl px-3 py-1.5 text-xs"
      >
        <span className="font-mono font-bold text-slate-900">{code}</span>
        <span className="text-emerald-700 font-bold">-%{cfg?.discountPercent || 0}</span>
        <span className="text-slate-500">({cfg?.branchId || 'all'})</span>
        <button
          type="button"
          onClick={() => {
            const next = { ...promoCodes };
            delete next[code];
            setPromoCodes(next);
            localStorage.setItem('pevuno_promo_codes', JSON.stringify(next));
            if (typeof saveSupabaseData === 'function') saveSupabaseData('promo_codes', next);
          }}
          className="text-rose-600 font-bold"
        >
          Sil
        </button>
      </div>
    ))}
  </div>
</div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3 mb-4">
  <div className="text-sm font-bold text-slate-900">Hızlı Teklif Hazırlama</div>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
    <input
      type="text"
      value={quotePhone}
      onChange={(e) => setQuotePhone(e.target.value)}
      placeholder="Telefon (örn: 0532...)"
      className="border rounded-xl px-3 py-2 text-xs"
    />
    <input
      type="text"
      value={quoteCustomerName}
      onChange={(e) => setQuoteCustomerName(e.target.value)}
      placeholder="Müşteri Adı (isteğe bağlı)"
      className="border rounded-xl px-3 py-2 text-xs"
    />
<div className="sm:col-span-2 grid grid-cols-6 gap-2">
  <select
    value={quoteServiceId}
    onChange={(e) => setQuoteServiceId(e.target.value)}
    className="col-span-3 border rounded-xl px-3 py-2 text-xs bg-white"
  >
    <option value="">Hizmet / Ürün Seç</option>
    {(services || []).map((s) => (
      <option key={s.id} value={s.id}>
        {s.name} ({s.price} TL)
      </option>
    ))}
  </select>
  <input
    type="number"
    min="1"
    value={quoteQty}
    onChange={(e) => setQuoteQty(e.target.value)}
    className="col-span-1 border rounded-xl px-2 py-2 text-xs bg-white text-center"
    placeholder="Adet"
  />
  <button
    type="button"
    onClick={handleAddQuoteItem}
    className="col-span-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-2 rounded-xl text-xs"
  >
    + Ekle
  </button>
</div>
  </div>
          {quoteItems.length > 0 && (
  <div className="bg-slate-50 border rounded-xl p-3 space-y-2 text-xs">
    {quoteItems.map((item) => (
      <div key={item.id} className="flex items-center justify-between gap-2">
        <span className="font-medium text-slate-800">
          {item.name} — <strong className="text-emerald-700">{item.price * item.qty} TL</strong>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleUpdateQuoteItemQty(item.id, -1)}
            className="px-2 py-0.5 rounded bg-slate-200 font-bold"
          >
            -
          </button>
          <span className="font-bold min-w-[24px] text-center">x{item.qty}</span>
          <button
            type="button"
            onClick={() => handleUpdateQuoteItemQty(item.id, 1)}
            className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setQuoteItems((prev) => prev.filter((x) => x.id !== item.id))}
            className="text-rose-600 font-bold ml-1"
          >
            Sil
          </button>
        </div>
      </div>
    ))}
  </div>
)}
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
    <select
      value={quoteDiscountType}
      onChange={(e) => setQuoteDiscountType(e.target.value)}
      className="border rounded-xl px-3 py-2 text-xs bg-white"
    >
      <option value="percent">İndirim Oranı (%)</option>
      <option value="amount">İndirim Tutarı (TL)</option>
    </select>
    <input
      type="number"
      value={quoteDiscountValue}
      onChange={(e) => setQuoteDiscountValue(e.target.value)}
      placeholder="İndirim değeri (opsiyonel)"
      min="0"
      className="border rounded-xl px-3 py-2 text-xs"
    />
    <button
      type="button"
      onClick={() => {
      const cleanPhone = String(quotePhone || '').replace(/\D/g, '');
const srv = (services || []).find((s) => String(s.id) === String(quoteServiceId));
const activeItems =
  Array.isArray(quoteItems) && quoteItems.length > 0
    ? quoteItems
    : srv
      ? [{ id: srv.id, name: srv.name, price: Number(srv.price) || 0, qty: 1 }]
      : [];

if (!cleanPhone || activeItems.length === 0) {
  alert('Telefon numarası ve en az 1 hizmet seçmelisin.');
  return;
}

const basePrice = activeItems.reduce(
  (sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1),
  0
);
        const discVal = Math.max(0, Number(quoteDiscountValue) || 0);
        const discountAmount =
          quoteDiscountType === 'percent'
            ? Number((basePrice * (Math.min(90, discVal) / 100)).toFixed(2))
            : Math.min(basePrice, discVal);
        const finalPrice = Math.max(0, Number((basePrice - discountAmount).toFixed(2)));
const quoteItemsSummary =
          Array.isArray(quoteItems) && quoteItems.length > 0
            ? quoteItems.map((it) => `${it.name} x${it.qty}`).join(', ')
            : (typeof srv !== 'undefined' && srv?.name) || 'Hizmet';

        const newQuote = {
          id: Date.now().toString(),
          phone: cleanPhone,
          customerName: quoteCustomerName.trim() || 'Müşteri',
          items: Array.isArray(quoteItems) ? quoteItems : [],
          serviceName: quoteItemsSummary,
          basePrice,
          discountAmount,
          finalPrice,
          createdAt: new Date().toISOString(),
        };

        const nextQuotes = [newQuote, ...(quickQuotes || [])];
        setQuickQuotes(nextQuotes);
        localStorage.setItem('pevuno_quick_quotes', JSON.stringify(nextQuotes));
        if (typeof saveSupabaseData === 'function') saveSupabaseData('quick_quotes', nextQuotes);

        const waPhone =
          typeof formatWhatsAppPhone === 'function'
            ? formatWhatsAppPhone(cleanPhone)
            : cleanPhone.startsWith('90')
              ? cleanPhone
              : `90${cleanPhone.replace(/^0/, '')}`;

        const itemLines =
          Array.isArray(quoteItems) && quoteItems.length > 0
            ? quoteItems.map(
                (it) =>
                  `• ${it.name} x${it.qty} (${(Number(it.price) || 0) * (Number(it.qty) || 1)} TL)`
              )
            : [`• ${newQuote.serviceName}`];

        const lines = [
          `Merhaba ${newQuote.customerName}, Pevuno Solution teklifi:`,
          'Hizmetler:',
          ...itemLines,
          `Liste Fiyatı: ${basePrice} TL`,
          discountAmount > 0 ? `İndirim: -${discountAmount} TL` : null,
          `Net Teklif: ${finalPrice} TL`,
        ].filter(Boolean);
        window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
        setQuoteDiscountValue('');
        setQuoteItems([]);
        setQuoteQty(1);
      }}
      className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs"
    >
      WhatsApp Teklif Gönder
    </button>
  </div>

  {(quickQuotes || []).length > 0 && (
    <div className="space-y-2 pt-2 border-t">
      {quickQuotes.map((q) => (
        <div
          key={q.id}
          className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border rounded-xl px-3 py-2 text-xs"
        >
          <div>
            <span className="font-bold text-slate-900">{q.customerName}</span> ({q.phone}) —{' '}
            {q.serviceName}: <span className="font-bold text-emerald-700">{q.finalPrice} TL</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleConvertQuoteToJob(q)}
              className="bg-slate-900 text-white font-bold px-3 py-1 rounded-lg"
            >
              İşe Dönüştür
            </button>
            <button
              type="button"
              onClick={() => {
                const nextQuotes = quickQuotes.filter((item) => item.id !== q.id);
                setQuickQuotes(nextQuotes);
                localStorage.setItem('pevuno_quick_quotes', JSON.stringify(nextQuotes));
                if (typeof saveSupabaseData === 'function') saveSupabaseData('quick_quotes', nextQuotes);
              }}
              className="text-rose-600 font-bold px-2 py-1"
            >
              Sil
            </button>
          </div>
        </div>
      ))}
    </div>
  )}
</div>      
              <form onSubmit={handleAddOrUpdateService} className="grid grid-cols-1 sm:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="sm:col-span-5">
                <label className="block text-[11px] font-bold text-slate-500 mb-1">İş Kolu Seçin *</label>
                <select
                  value={newService.branchId || activeBranchId || 'koltuk'}
                  onChange={(e) => {
                    const selectedBranchId = e.target.value;
                    setActiveBranchId(selectedBranchId);
                    setNewService((prev) => ({ ...prev, branchId: selectedBranchId }));
                  }}
                  className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-bold"
                >
                  {branches.map((br) => (
                    <option key={br.id} value={br.id}>
                      {br.icon || '📦'} {br.label}
                    </option>
                  ))}
                </select>
              </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Grup / Kategori Seçin *</label>
                  {!showCustomCategoryInput ? (
                    <select 
                      value={newService.category} 
                      onChange={(e) => {
                        if (e.target.value === '__NEW__') {
                          setShowCustomCategoryInput(true);
                        } else {
                          setNewService({ ...newService, category: e.target.value });
                        }
                      }} 
                      className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-bold"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>🏠 {cat}</option>
                      ))}
                      <option value="__NEW__">➕ Yeni Grup Ekle...</option>
                    </select>
                  ) : (
                    <div className="flex gap-1">
                      <input 
                        type="text" 
                        required 
                        placeholder="Yeni Grup Adı (örn: Balkon)" 
                        value={newCategoryCustomInput} 
                        onChange={(e) => setNewCategoryCustomInput(e.target.value)} 
                        className="w-full border rounded-xl px-3 py-2 text-sm bg-white" 
                      />
                      <button type="button" onClick={() => setShowCustomCategoryInput(false)} className="bg-slate-200 text-slate-700 px-2.5 rounded-xl text-xs font-bold">✕</button>
                    </div>
                  )}
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Hizmet Adı *</label>
                  <input type="text" required placeholder="Örn: Essential | Tek Kişilik Yatak Yıkama" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} className="w-full border rounded-xl px-3.5 py-2 text-sm bg-white" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Fiyat (TL) *</label>
                  <input type="number" required placeholder="TL" value={newService.price} onChange={(e) => setNewService({ ...newService, price: e.target.value })} className="w-full border rounded-xl px-3.5 py-2 text-sm bg-white" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Birim *</label>
                  <select value={newService.unit} onChange={(e) => setNewService({ ...newService, unit: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm bg-white font-bold">
                    <option value="adet">adet</option>
                    <option value="takım">takım</option>
                    <option value="m²">m²</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Süre (Dakika) *</label>
                  <input type="number" required placeholder="dk" value={newService.durationMinutes} onChange={(e) => setNewService({ ...newService, durationMinutes: e.target.value })} className="w-full border rounded-xl px-3.5 py-2 text-sm bg-white" />
                </div>
                <div className="sm:col-span-2 flex items-end">
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 text-sm rounded-xl shadow">
                    {editingServiceId ? 'Hizmeti Güncelle 🔄' : 'Yeni Hizmet Ekle 🚀'}
                  </button>
                </div>
              </form>
              <div className="space-y-4">
<h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">MEVCUT HİZMET KATALOĞU ({branches.find((b) => b.id === activeBranchId)?.label || 'Koltuk Yıkama'})</h3>
                
{Object.entries(services.filter((srv) => getServiceBranchId(srv, branches) === activeBranchId).reduce((acc, srv) => { const cat = srv.category || 'Genel Alanlar'; if (!acc[cat]) acc[cat] = []; acc[cat].push(srv); return acc; }, {})).map(([catName, catSvcs]) => (
                  <div key={catName} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
                    <h4 className="font-extrabold text-sm text-slate-900 border-b pb-2 flex items-center space-x-2">
                      <span>🏠 {catName}</span>
                      <span className="text-xs text-slate-400 font-normal">({catSvcs.length} Hizmet)</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {catSvcs.map((srv) => (
                        <div key={srv.id} className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center justify-between">
                          <div>
                            <div className="font-bold text-xs text-slate-900">{srv.name}</div>
                            <div className="text-xs text-emerald-600 font-extrabold mt-0.5">{srv.price} TL / {srv.unit}</div>
                            <div className="text-[11px] text-purple-700 font-bold mt-0.5">⏱️ Süre: {srv.durationMinutes || 30} dk</div>
                          </div>
                          <div className="flex items-center space-x-1 shrink-0">
                            <button 
                              type="button"
                              onClick={() => { 
                                setEditingServiceId(srv.id); 
                                setNewService({ category: srv.category || categories[0], name: srv.name, price: srv.price, unit: srv.unit || 'adet', durationMinutes: srv.durationMinutes || 30 }); 
                              }} 
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-100"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              type="button"
                              onClick={() => updateServices(services.filter(s => s.id !== srv.id))} 
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg border border-rose-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
{/* --- 2 HAFTALIK 30 DK SLOT, EKİP HIZI & EKİP TALEPLERİ (ADIM 2) --- */}
{activeTab === 'reminders' && (
  <>
<div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-5">
  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
    <div>
      <h3 className="text-sm font-black text-slate-900">Müsaitlik, Ekip Hızı &amp; Çalışma Talepleri</h3>
      <p className="text-xs text-slate-500">Müşteriye sadece müsait/dolu görünür; iç not ve talepler gizlidir.</p>
    </div>

  {currentUser?.role === 'admin' && (
  <div className="flex items-center gap-2 text-xs">
    <span className="font-bold text-slate-600">
      Branş Kapasitesi ({activeBranchId || 'koltuk'}):
    </span>
    <input
      type="number"
      min={1}
      max={20}
      value={getBranchCapacity(activeBranchId || 'koltuk')}
      onChange={(e) => setBranchCapacity(activeBranchId || 'koltuk', e.target.value)}
      className="w-16 border rounded-lg px-2 py-1 font-bold text-slate-900 bg-slate-50"
    />
    <span className="text-slate-500">ekip</span>
  </div>
)}
  </div>

  {/* 14 Günlük Pazartesi Bazlı Grid (Admin tek tık gün kapatır, gün seçip slot kilitler) */}
  <div className="space-y-2">
    <div className="text-xs font-bold text-slate-700">14 Günlük Takvim (Pazartesi Bazlı)</div>
    <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
      {getNext14DaysMondayBased().map((day) => {
        const isDayBlocked = isDayBlockedForBranch(day.iso, activeBranchId || 'koltuk', manualBlockedDays);
        const isSelected = selectedSlotDate === day.iso;
        return (
          <div
            key={day.iso}
className={isDayBlocked ? 'rounded-xl border p-2 text-xs space-y-1.5 bg-rose-50 border-rose-200' : 'rounded-xl border p-2 text-xs space-y-1.5 bg-slate-50 border-slate-200'}
          >
            <button
              type="button"
              onClick={() => setSelectedSlotDate(day.iso)}
              className={isSelected ? 'w-full text-left font-bold text-emerald-700 underline' : 'w-full text-left font-bold text-slate-800'}
            >
              {day.label}
            </button>
            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => toggleManualDayBlock(day.iso, activeBranchId || 'koltuk')}
                className={isDayBlocked ? 'w-full py-1 rounded-md text-[11px] font-bold bg-rose-600 text-white' : 'w-full py-1 rounded-md text-[11px] font-bold bg-white border text-slate-700'}
              >
                {isDayBlocked ? 'Gün Kapalı (Aç)' : 'Günü Kapat'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  </div>

  {/* Seçili Günün 30 Dakikalık Slotları (Admin tek tık kapat/aç) */}
  {currentUser?.role === 'admin' && selectedSlotDate && (
    <div className="space-y-2 border-t pt-3">
      <div className="text-xs font-bold text-slate-700">
        {selectedSlotDate} — 30 Dakikalık Slotlar (Tek tıkla kapat/aç)
      </div>
      <div className="flex flex-wrap gap-1.5">
        {DAY_30MIN_SLOTS.map((slot) => {
          const isBlocked = isSlotBlockedForBranch(selectedSlotDate, slot, activeBranchId || 'koltuk', manualBlockedSlots);
          const approvedCount = getApprovedStaffCountAt(selectedSlotDate, slot);
          return (
            <button
              key={slot}
              type="button"
              onClick={() => toggleManualSlotBlock(selectedSlotDate, slot, activeBranchId || 'koltuk')}
              className={isBlocked ? 'px-2.5 py-1 rounded-lg text-xs font-bold border bg-rose-600 text-white border-rose-600' : 'px-2.5 py-1 rounded-lg text-xs font-bold border bg-white text-slate-700 border-slate-200'}
             title={approvedCount > 0 ? 'Onaylı ekip: ' + approvedCount : undefined}
            >
              {slot} {approvedCount > 0 ? ' · ' + approvedCount + 'p' : ''}
            </button>
          );
        })}
      </div>
    </div>
  )}

  {/* Saha / Ekip: Çalışmak İstediğim Gün & Saat Talebi */}
  {currentUser?.role !== 'admin' && (
  <form onSubmit={submitStaffAvailabilityRequest} className="space-y-3 border-t pt-3">
    <div className="text-xs font-bold text-slate-800">Çalışmak İstediğim Gün / Saat Talebi Gönder</div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <input
        type="date"
        value={staffReqDate}
        onChange={(e) => setStaffReqDate(e.target.value)}
        className="border rounded-xl px-3 py-2 text-xs bg-slate-50"
        required
      />
      <input
        type="text"
        placeholder="Not (ör. Öğleden sonra müsaitim)"
        value={staffReqNote}
        onChange={(e) => setStaffReqNote(e.target.value)}
        className="border rounded-xl px-3 py-2 text-xs bg-slate-50 sm:col-span-2"
      />
    </div>
    <div className="flex flex-wrap gap-1">
      {DAY_30MIN_SLOTS.filter((_, i) => i % 2 === 0).map((slot) => {
        const active = staffReqSlots.includes(slot);
        return (
          <button
            key={slot}
            type="button"
            onClick={() =>
              setStaffReqSlots((prev) =>
                prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
              )
            }
           className={active ? 'px-2 py-1 rounded text-[11px] font-bold border bg-slate-900 text-white border-slate-900' : 'px-2 py-1 rounded text-[11px] font-bold border bg-white text-slate-600 border-slate-200'}
          >
            {slot}
          </button>
        );
      })}
    </div>
    <button
      type="submit"
      className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
    >
      Müsaitlik Talebi Gönder
    </button>
  </form>
    )}

  {/* Yönetici: Gelen Ekip Talepleri (Onayla / Reddet) */}
  {currentUser?.role === 'admin' && staffAvailabilityRequests.length > 0 && (
    <div className="space-y-2 border-t pt-3">
      <div className="text-xs font-bold text-slate-800">Gelen Ekip Çalışma Talepleri</div>
      <div className="space-y-2">
        {staffAvailabilityRequests.map((req) => (
          <div
            key={req.id}
            className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl border bg-slate-50 text-xs"
          >
            <div>
              <span className="font-bold text-slate-900">{req.staffName}</span>
              <span className="text-slate-600 ml-2">{req.dateIso}</span>
              {req.slots?.length > 0 && (
                <span className="text-slate-500 ml-2">({req.slots.join(', ')})</span>
              )}
              {req.note && <div className="text-[11px] text-slate-500 mt-0.5">{req.note}</div>}
            </div>
            <div className="flex items-center gap-1.5">
              <span
               className={req.status === 'approved' ? 'px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800' : req.status === 'rejected' ? 'px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800' : 'px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800'}
              >
                {req.status === 'approved' ? 'Onaylandı' : req.status === 'rejected' ? 'Reddedildi' : 'Bekliyor'}
              </span>
              <button
                type="button"
                onClick={() => updateStaffAvailabilityStatus(req.id, 'approved')}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold"
              >
                Onayla
              </button>
              <button
                type="button"
                onClick={() => updateStaffAvailabilityStatus(req.id, 'rejected')}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold"
              >
                Reddet
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )}
</div>
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Image className="w-4 h-4 text-emerald-600" />
                <span>Müşteri Paneli Banner / Görsel URL Yönetimi</span>
              </h3>
              <p className="text-xs text-slate-500">imgbb.com üzerinden aldığınız doğrudan PNG resim bağlantısını buraya yapıştırabilirsiniz.</p>
              <form onSubmit={(e) => handleSaveTemplates(e, 'banner')} className="flex gap-2">
                <input type="text" value={tempBannerInput} onChange={(e) => setTempBannerInput(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-xs bg-slate-50 flex-1" placeholder="https://..." />
                <button type="submit" className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs shadow">Görsel URL Kaydet</button>
              </form>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-3 mt-4">
  <h3 className="text-sm font-bold text-slate-900">En Üst Ortak Portal Fotoğrafı (URL)</h3>
  <div className="flex gap-2">
    <input
      type="text"
      placeholder="https://... en üst banner URL"
      value={portalTopBannerUrl}
      onChange={(e) => {
        setPortalTopBannerUrl(e.target.value);
        localStorage.setItem('pevuno_portal_top_banner', e.target.value);
      }}
      className="w-full border rounded-xl px-3 py-2 text-xs bg-slate-50"
    />
    <button
      type="button"
      onClick={() => {
        localStorage.setItem('pevuno_portal_top_banner', portalTopBannerUrl);
        saveSupabaseData('portal_top_banner', portalTopBannerUrl);
      }}
      className="bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-xs whitespace-nowrap"
    >
      Üst Fotoğrafı Kaydet
    </button>
  </div>

  <div className="space-y-2 pt-3 border-t">
    <label className="text-xs font-bold text-slate-700 block">
      Seçili İş Kolu Afişi ({branches.find(b => b.id === activeBranchId)?.label || activeBranchId})
    </label>
    <div className="flex gap-2">
      <input
        type="text"
        placeholder="https://... iş kolu banner URL"
        value={branchBanners[activeBranchId] || ''}
        onChange={(e) => {
          const next = { ...branchBanners, [activeBranchId]: e.target.value };
          setBranchBanners(next);
          localStorage.setItem('pevuno_branch_banners', JSON.stringify(next));
        }}
        className="w-full border rounded-xl px-3 py-2 text-xs bg-slate-50"
      />
      <button
        type="button"
        onClick={() => {
          localStorage.setItem('pevuno_branch_banners', JSON.stringify(branchBanners));
          saveSupabaseData('branch_banners', branchBanners);
        }}
        className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs whitespace-nowrap"
      >
        İş Kolu Afişini Kaydet
      </button>
    </div>
  </div>
</div>
            <details className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
  <summary className="cursor-pointer text-sm font-bold text-slate-900 select-none">
    Mesaj Şablonları (Aç / Kapat)
  </summary>
  <div className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-3">
                <h3 className="text-sm font-bold text-slate-900">KVKK Onay Mesajı Şablonu</h3>
                <form onSubmit={(e) => handleSaveTemplates(e, 'kvkk')} className="space-y-2">
                  <textarea rows={4} value={tempKvkkInput} onChange={(e) => setTempKvkkInput(e.target.value)} className="w-full border rounded-xl p-3 text-xs font-mono bg-slate-50" />
                  <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs shadow">KVKK Şablonunu Kaydet</button>
                </form>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-3">
                <h3 className="text-sm font-bold text-slate-900">6 Ay Periyodik Hatırlatıcı Şablonu</h3>
                <form onSubmit={(e) => handleSaveTemplates(e, 'reminder')} className="space-y-2">
                  <textarea rows={4} value={tempReminderInput} onChange={(e) => setTempReminderInput(e.target.value)} className="w-full border rounded-xl p-3 text-xs font-mono bg-slate-50" />
                  <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-xl text-xs shadow">Hatırlatıcı Şablonunu Kaydet</button>
                </form>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Randevu Onay Mesajı Şablonu</h3>
                <p className="text-[11px] text-slate-500">Kullanılabilir etiketler: [Müşteri Adı], [İş No], [Tarih], [Saat], [Adres], [Ekip], [İndirim Detayı], [Ara Toplam], [İndirim], [Tutar]</p>
                <form onSubmit={(e) => handleSaveTemplates(e, 'appointment')} className="space-y-2">
                  <textarea rows={4} value={tempAppointmentInput} onChange={(e) => setTempAppointmentInput(e.target.value)} className="w-full border rounded-xl p-3 text-xs font-mono bg-slate-50" />
                  <button type="submit" className="w-full bg-purple-600 text-white font-bold py-2 rounded-xl text-xs shadow">Randevu Şablonunu Kaydet</button>
                </form>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Yola Çıkıldı / Servis Bitti Şablonları</h3>
                <p className="text-[11px] text-slate-500">Servis Bitti etiketleri: [Müşteri Adı], [İş No], [Ekip], [İndirim Detayı], [Ara Toplam], [İndirim], [Tutar], [Ödeme Türü]</p>
                <form onSubmit={(e) => handleSaveTemplates(e, 'ontheway')} className="space-y-2">
                  <textarea rows={2} value={tempOnTheWayInput} onChange={(e) => setTempOnTheWayInput(e.target.value)} className="w-full border rounded-xl p-2.5 text-[11px] font-mono bg-slate-50" />
                  <textarea rows={2} value={tempCompletionInput} onChange={(e) => setTempCompletionInput(e.target.value)} className="w-full border rounded-xl p-2.5 text-[11px] font-mono bg-slate-50" />
                  <button type="submit" onClick={(e) => handleSaveTemplates(e, 'completion')} className="w-full bg-amber-600 text-white font-bold py-2 rounded-xl text-xs shadow">Servis Şablonlarını Kaydet</button>
                </form>
              </div>
            </div>
    </div>
  </details>
            <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Periyodik Hatırlatıcı Bekleyen Müşteriler (180+ Gün & KVKK Onaylı)</h2>
              <div className="divide-y border rounded-xl overflow-hidden bg-slate-50">
                {reminderEligibleCustomers.map((cust) => {
                  const daysAgo = getDaysSinceLastJob(cust.lastJobDate);
                  return (
                    <div key={cust.id} className="p-4 flex items-center justify-between bg-white">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{cust.name} ({cust.phone}) <span className="text-xs font-mono text-purple-700">({cust.id})</span></h4>
                        <p className="text-xs text-slate-500">📍 {cust.address} | Son İşlem: <strong className="text-purple-700">{formatDateTR(cust.lastJobDate)} ({daysAgo} gün önce)</strong></p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button type="button" onClick={() => sendWhatsAppMessage('reminder', cust)} className="bg-emerald-600 text-white font-bold px-3 py-2 rounded-xl text-xs shadow flex items-center space-x-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Mesaj Gönder (WP)</span>
                        </button>
                        <button type="button" onClick={() => markReminderSent(cust.id)} className="bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border px-3 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Gönderildi ✔</span>
                        </button>
                        <button type="button" onClick={() => snoozeReminder(cust.id)} className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 px-3 py-2 rounded-xl text-xs font-bold transition">
  +30 Gün Ertele
</button>
                      </div>
                    </div>
                  );
                })}
                {reminderEligibleCustomers.length === 0 && (
                  <div className="p-8 text-center text-slate-400 text-xs bg-white">Şu an hatırlatılması gereken bekleyen müşteri bulunmuyor.</div>
                )}
              </div>
            </div>
          </div>
    </>
)}
      </main>

      {selectedJobForReceipt && receiptBreakdown && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6 my-8">
            <div ref={receiptRef} className="bg-white p-4 border rounded-2xl space-y-4">
              <div className="border-b pb-4 text-center space-y-1">
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-wider">PEVUNO SOLUTION</h2>
                <p className="text-xs text-slate-500 font-semibold">Profesyonel Temizlik & Hijyen Servis Fişi</p>
                <p className="text-xs font-bold text-emerald-700 mt-1">İş No: #{selectedJobForReceipt.id} | Müşteri No: {selectedJobForReceipt.customerId}</p>
              </div>
              <div className="text-xs space-y-1.5 text-slate-700 bg-slate-50 p-3 rounded-xl border">
                <p><strong>Müşteri:</strong> {selectedJobForReceipt.customerName}</p>
                <p><strong>Telefon:</strong> {selectedJobForReceipt.phone}</p>
                <p><strong>Adres:</strong> {selectedJobForReceipt.address}</p>
                <p><strong>Tarih / Saat:</strong> {formatDateTR(selectedJobForReceipt.date)} - {selectedJobForReceipt.time}</p>
                <p><strong>Ödeme Detayı:</strong> {selectedJobForReceipt.paymentDetails?.map(p => p.amount + ' TL (' + p.method + ')').join(', ') || 'Belirtilmedi'}</p>
              </div>
              <div className="border rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left divide-y">
                  <thead className="bg-slate-100 font-bold text-slate-800">
                    <tr><th className="p-2.5">Hizmet</th><th className="p-2.5 text-center">Adet</th><th className="p-2.5 text-right">Tutar</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {selectedJobForReceipt.items.map((i, idx) => (
                      <tr key={idx}><td className="p-2.5 font-medium">{i.serviceName}</td><td className="p-2.5 text-center">{i.qty}</td><td className="p-2.5 text-right font-bold">{i.qty * i.unitPrice} TL</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pt-2 border-t text-right space-y-1 text-xs">
                <p className="text-slate-500">Ara Toplam: <span className="font-bold text-slate-800">{receiptBreakdown.subtotal} TL</span></p>
                {receiptBreakdown.discountAmount > 0 && (
                  <p className="text-rose-600 font-semibold">
                   Uygulanan İndirim{receiptBreakdown.discountLabel ? ' (' + receiptBreakdown.discountLabel + ')' : ''}: <span className="font-bold">-{receiptBreakdown.discountAmount} TL</span>
                  </p>
                )}
                {selectedJobForReceipt.includeKdv && receiptBreakdown.kdvAmount > 0 && (
                  <p className="text-blue-600">KDV (%20): <span className="font-bold">+{receiptBreakdown.kdvAmount} TL</span></p>
                )}
                <div className="pt-1 border-t">
                  <span className="text-slate-500 font-medium">Toplam Tutar</span>
                  <p className="text-xl font-black text-emerald-700">{receiptBreakdown.totalAmount} TL</p>
                </div>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <button type="button" onClick={downloadReceiptAsImage} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs shadow flex items-center justify-center space-x-2">
                <Download className="w-4 h-4" />
                <span>📸 Fiş Görselini Oluştur (Galeriye Kaydetmek İçin Dokun)</span>
              </button>
              <div className="flex space-x-2">
                <button type="button" onClick={() => sendWhatsAppMessage('completion', selectedJobForReceipt)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs">WP ile Gönder</button>
                <button type="button" onClick={() => setSelectedJobForReceipt(null)} className="bg-slate-100 text-slate-700 font-bold px-5 py-2.5 rounded-xl text-xs border">Kapat</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function toIsoDateKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function getMondayOfWeek(date) {
  const d = date instanceof Date ? new Date(date) : new Date(date);
  if (Number.isNaN(d.getTime())) return new Date();
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
function Rolling14DayCalendar({
  jobs = [],
  weekOffset = 0,
  onChangeWeekOffset,
  selectedDay,
  onSelectDay,
  currentUser,
  onlyWorkerJobs = false,
  onSelectJob,
}) {
  const baseMonday = getMondayOfWeek(new Date());
  baseMonday.setDate(baseMonday.getDate() + weekOffset * 14);

  const todayKey = toIsoDateKey(new Date());
  const activeSelectedDay = selectedDay || todayKey;

  const days = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(baseMonday);
    d.setDate(baseMonday.getDate() + idx);
    return {
      key: toIsoDateKey(d),
      date: d,
      label: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
      dayNum: d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
      isToday: toIsoDateKey(d) === todayKey,
    };
  });

  const filteredJobs = (jobs || []).filter((job) => {
    if (!onlyWorkerJobs) return true;
    const assigned = job.assignedWorkers || job.workers || [];
    const currentName = (currentUser?.name || currentUser?.fullName || '').toLowerCase();
    const currentId = currentUser?.id;
    return assigned.some((w) => {
      if (typeof w === 'string') {
        return currentName && w.toLowerCase().includes(currentName);
      }
      return (currentId && w?.id === currentId) ||
        (currentName && (w?.name || '').toLowerCase().includes(currentName));
    });
  });

  const jobsByDay = filteredJobs.reduce((acc, job) => {
    const rawDate = job.date || job.scheduledDate || job.startDate;
    const key = rawDate ? toIsoDateKey(rawDate) : '';
    if (!key) return acc;
    if (!acc[key]) acc[key] = [];
    acc[key].push(job);
    return acc;
  }, {});

  const selectedJobs = jobsByDay[activeSelectedDay] || [];
  const rangeStart = days[0]?.dayNum || '';
  const rangeEnd = days[days.length - 1]?.dayNum || '';

  const getStatusBadgeClass = (status) => {
    const normalized = String(status || '').toLowerCase();
    if (normalized.includes('tamam') || normalized.includes('bitti') || normalized.includes('done')) {
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
    return 'bg-amber-100 text-amber-800 border-amber-300';
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">2 Haftalık Kayan Takvim (14 Gün)</h3>
          <p className="text-xs text-slate-500">
            {rangeStart} – {rangeEnd} • {onlyWorkerJobs ? 'İşlerim' : 'Tüm İşler'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeWeekOffset?.((prev) => prev - 1)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
          >
            ← 2 Hafta
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeWeekOffset?.(0);
              onSelectDay?.(todayKey);
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-700"
          >
            Bugüne Dön
          </button>
          <button
            type="button"
            onClick={() => onChangeWeekOffset?.((prev) => prev + 1)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
          >
            2 Hafta →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
        {days.map((day) => {
          const dayJobs = jobsByDay[day.key] || [];
          const hasJobs = dayJobs.length > 0;
          const isSelected = day.key === activeSelectedDay;

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => onSelectDay?.(day.key)}
              className={isSelected ? 'text-left p-3 rounded-xl border transition min-h-[72px] flex flex-col justify-between bg-slate-900 border-slate-900 text-white shadow-sm' : day.isToday ? 'text-left p-3 rounded-xl border transition min-h-[72px] flex flex-col justify-between bg-sky-50/60 border-sky-300 text-slate-900 hover:bg-sky-50' : 'text-left p-3 rounded-xl border transition min-h-[72px] flex flex-col justify-between bg-white border-slate-200 text-slate-900 hover:bg-slate-50'}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className={isSelected ? 'text-slate-200' : 'text-slate-600'}>{day.label}</span>
                <span className={isSelected ? 'text-white' : 'text-slate-800'}>{day.dayNum}</span>
              </div>

              {hasJobs ? (
                <div className="mt-2">
                  <span
                    className={isSelected ? 'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500 text-white' : 'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200'}
                  >
                    {dayJobs.length} iş
                  </span>
                </div>
              ) : (
                <div className="mt-2 h-[22px]" />
              )}
            </button>
          );
        })}
      </div>
<div className="space-y-2 pt-1">
        <div className="text-xs font-bold text-slate-700">
          Seçili Gün İşleri ({activeSelectedDay})
        </div>

        {selectedJobs.length === 0 ? (
          <div className="text-xs text-slate-400 border border-slate-200 rounded-xl px-4 py-3">
            Bu gün için kayıtlı iş bulunmuyor.
          </div>
        ) : (
          <div className="space-y-2">
            {selectedJobs.map((job, idx) => {
              const statusText = job.status || 'Sırada / Randevu';
              return (
                <div
                  key={job.id || idx}
                  onClick={() => onSelectJob?.(job)}
                  className={onSelectJob ? 'flex items-center justify-between gap-3 border border-slate-200 rounded-xl px-4 py-3 text-sm cursor-pointer hover:bg-slate-50' : 'flex items-center justify-between gap-3 border border-slate-200 rounded-xl px-4 py-3 text-sm'}
                >
                  <div className="font-semibold text-slate-800">
                    {job.time ? job.time + ' • ' : ''}
                    {job.customerName || job.title || '#' + job.id}
                  </div>
                  <span
                    className={'shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold border ' + getStatusBadgeClass(statusText)}
                  >
                    {statusText}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
function ChronologicalJobCardItem({ job, index, estEndTime, myHakedisDetail, currentUser, handleSaveJobPaymentAndComplete, sendWhatsAppMessage, setSelectedJobForReceipt, handleAdjustJobItemQty, handleAddJobItem, handleDeleteJob, services = [], updateJobs, onUpdateJob }) {
const [payRows, setPayRows] = useState(job.paymentDetails && job.paymentDetails.length > 0 ? job.paymentDetails : [{ method: 'IBAN', amount: job.totalAmount }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    if (job.paymentDetails && job.paymentDetails.length > 0) {
      setPayRows(job.paymentDetails);
    }
  }, [job.paymentDetails]);
  
  const addPayRow = () => {
    setPayRows([...payRows, { method: 'Elden', amount: 0 }]);
  };
  
  const removePayRow = (idx) => {
    setPayRows(payRows.filter((_, i) => i !== idx));
  };
  
  const updatePayRow = (idx, field, val) => {
    const updated = [...payRows];
    updated[idx][field] = field === 'amount' ? (Number(val) || 0) : val;
    setPayRows(updated);
  };
  
  const totalCollectedSoFar = payRows.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const formattedDate = formatDateTR(job.date);
  const mapLinks = getMapLinks(job);
  const googleMapsUrl = mapLinks.google;
  const yandexMapsUrl = mapLinks.yandex;
  const fin = getJobFinancialBreakdown(job);

  const onSaveClick = async (isCompleted) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await handleSaveJobPaymentAndComplete(job.id, payRows, isCompleted);
    } finally {
      setIsSubmitting(false);
    }
  };

    const cardWorkerCount = Math.max(1, Array.isArray(job?.assignedWorkers) ? job.assignedWorkers.length : 1);
const cardRawMinutes = Number(job?.durationMinutes || job?.totalDuration || job?.estimatedDurationMinutes || 130) || 130;
const cardSetup = Math.min(20, Math.round(cardRawMinutes * 0.15));
const cardFactor = cardWorkerCount === 1 ? 1 : cardWorkerCount === 2 ? 0.65 : cardWorkerCount === 3 ? 0.5 : 0.42;
const cardEstimatedMinutes = Math.max(30, Math.ceil((cardSetup + Math.max(0, cardRawMinutes - cardSetup) * cardFactor) / 15) * 15);
return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
      <div className="flex justify-between items-start border-b border-slate-100 pb-3">
        <div>
          <span className="bg-slate-900 text-emerald-400 font-extrabold text-[11px] px-2.5 py-1 rounded-lg inline-block mb-1">
            #{job.id} | SIRA: #{index + 1}
          </span>
          {(job.orderNo || job.source === 'order' || job.isOrder) && (
            <span className="ml-1.5 bg-amber-100 text-amber-800 border border-amber-300 font-extrabold text-[11px] px-2 py-0.5 rounded-lg inline-block align-middle">
              {'[Sipariş]' + (job.orderNo ? ' #' + job.orderNo : '')}
            </span>
          )}
          <h3 className="font-extrabold text-lg text-slate-900">{job.customerName}</h3>
          <p className="text-xs text-blue-600 font-bold">📞 {job.phone} <span className="text-slate-400 font-normal">(ID: {job.customerId})</span></p>
        </div>
      </div>
      <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs text-emerald-800 space-y-1 font-bold">
        <div className="flex justify-between items-center">
          <span>📅 Tarih: {formattedDate}</span>
          <span>⏱️ Başlangıç: {job.time || '10:00'}</span>
        </div>
<div className="text-purple-700">🏁 Tahmini Bitiş Saati: {estEndTime} (~{cardEstimatedMinutes} dk)</div>
        <p className="text-slate-600 font-normal pt-1 border-t border-emerald-200">📍 Adres: {job.address}</p>
        
        <div className="pt-2 flex gap-2">
          <a 
            href={googleMapsUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-1.5 px-2 rounded-lg font-bold text-[11px] flex items-center justify-center space-x-1 shadow-sm"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Google Maps 🗺️</span>
          </a>
          <a 
            href={yandexMapsUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-center py-1.5 px-2 rounded-lg font-bold text-[11px] flex items-center justify-center space-x-1 shadow-sm"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Yandex Maps 📍</span>
          </a>
        </div>
      </div>
      {job.hiddenWorkerNote && (
        <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl text-xs space-y-1">
          <span className="font-bold text-indigo-900 block">🔒 Gizli Saha Notu (Personel / Yöneticiye Özel):</span>
          <p className="text-indigo-950 font-medium">{job.hiddenWorkerNote}</p>
        </div>
      )}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
        <span className="font-bold text-slate-700 block border-b pb-1 uppercase">İşlem Yapılacak Ürünler</span>
        {job.items?.map((item, iIdx) => (
          <div key={iIdx} className="flex items-center justify-between text-slate-700 py-0.5 gap-2">
            <span>• {item.serviceName}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAdjustJobItemQty(job, iIdx, -1)}
                className="px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-[11px]"
                title="Adedi azalt"
              >
                -
              </button>
              <span className="font-bold text-slate-900 min-w-[24px] text-center">x{item.qty}</span>
              <button
                type="button"
                onClick={() => handleAdjustJobItemQty(job, iIdx, 1)}
                className="px-1.5 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px]"
                title="Adedi artır"
              >
                +
              </button>
              <span className="font-semibold ml-1">{item.qty * item.unitPrice} TL</span>
            </div>
          </div>
        ))}
        {(() => {
          const liveTotals = calculateUpdatedJobTotals(job, job.items);
          return (
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              <a
                href={buildOrderUpdateWhatsAppUrl(job, liveTotals)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
              >
                WhatsApp: Güncellendi
              </a>
              <a
                href={buildOrderCancelWhatsAppUrl(job)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-[11px] font-bold"
              >
                WhatsApp: İptal Bildirimi
              </a>
            </div>
          );
        })()}
        <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
          <select
            defaultValue=""
            onChange={(e) => {
              const selectedId = e.target.value;
              if (!selectedId) return;
              const srv = services.find((s) => String(s.id) === String(selectedId));
              if (srv) {
                handleAddJobItem(job, {
                  id: srv.id,
                  category: srv.category,
                  serviceName: srv.name,
                  name: srv.name,
                  price: srv.price,
                  unitPrice: srv.price,
                  durationMinutes: srv.durationMinutes,
                });
              }
              e.target.value = '';
            }}
            className="w-full max-w-full min-w-0 truncate px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700"
          >
            <option value="">+ Hizmet/Ürün Ekle</option>
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {(srv.category ? srv.category + ' - ' : '') + srv.name + ' (' + srv.price + ' TL)'}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              const targetId = job?.id ?? job?.jobId;
              if (!targetId) {
                alert('Bu kartta iş ID bulunamadı, silme yapılamıyor.');
                return;
              }
              handleDeleteJob(targetId);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 border border-slate-300 text-[11px] font-bold"
          >
İşi Sil
          </button>
        </div>
        <div className="pt-1.5 mt-1 border-t border-slate-200 space-y-0.5 text-right">
          {fin.discountAmount > 0 && (
            <>
              <div className="text-slate-500">Ara Toplam: <span className="font-bold text-slate-700">{fin.subtotal} TL</span></div>
              <div className="text-rose-600 font-bold">
                {'Uygulanan İndirim' + (fin.discountLabel ? ' (' + fin.discountLabel + ')' : '') + ': -' + fin.discountAmount + ' TL'}
              </div>
            </>
          )}
          {job.includeKdv && fin.kdvAmount > 0 && (
            <div className="text-blue-600">KDV (%20): <span className="font-bold">+{fin.kdvAmount} TL</span></div>
          )}
          <div className="text-emerald-700 font-black">Net Toplam: {fin.totalAmount} TL</div>
        </div>
      </div>
      <div className="space-y-3 pt-2 border-t">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Saha Operasyon Adımları</span>
        
        {currentUser.role === 'admin' && (
          <button 
            type="button"
            onClick={() => sendWhatsAppMessage('appointment', job)} 
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 shadow"
          >
            <Calendar className="w-4 h-4" />
            <span>1. Adım: Müşteriye Randevu Bilgisi Gönder (WP)</span>
          </button>
        )}
        {currentUser.role === 'admin' && (
          <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 space-y-2">
            <span className="text-[11px] font-bold text-purple-900 block">2. Adım: Çalışanlara İş Detayını Gönder (WP)</span>
            <div className="space-y-1.5">
              {(job.assignedWorkers || []).map((wName, wIdx) => {
                const details = Array.isArray(job.workerHakedisDetails) ? job.workerHakedisDetails : [];
                const detail = details.find((d) => d.workerName === wName);
                const amountVal = detail ? (Number(detail.amount) || 0) : 0;

                const applyJobUpdate = (nextWorkers, nextDetails) => {
                  const updatedJob = {
                    ...job,
                    assignedWorkers: nextWorkers,
                    workerHakedisDetails: nextDetails,
                  };
                  if (typeof onUpdateJob === 'function') {
                    onUpdateJob(updatedJob);
                    window.dispatchEvent(new CustomEvent('pevuno-job-updated', { detail: updatedJob }));
                  }
                };

                return (
                  <div key={wIdx} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => sendWhatsAppMessage('worker_assign', job, wName)}
                      className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{wName + "'a WP At"}</span>
                    </button>

                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={amountVal}
onChange={(e) => {
  const cleanAmount = Math.max(0, Number(e.target.value) || 0);
  const current = details.map((d) => ({ ...d }));
  const idx = current.findIndex((d) => d.workerName === wName);
  const nextDetails = idx >= 0 ? current.map((d, i) => (i === idx ? { ...d, amount: cleanAmount } : d)) : [...current, { workerName: wName, amount: cleanAmount }];
  applyJobUpdate([...(job.assignedWorkers || [])], nextDetails);
  const updatedJob = { ...job, assignedWorkers: [...(job.assignedWorkers || [])], workerHakedisDetails: nextDetails, totalWorkerHakedis: nextDetails.reduce((s, d) => s + (Number(d.amount) || 0), 0) };
window.dispatchEvent(new CustomEvent('pevuno-job-updated', { detail: updatedJob }));
}}
                      placeholder="TL"
                      className="w-24 px-2 py-1 text-xs font-bold border border-purple-300 rounded-lg bg-white text-slate-800"
                    />

                    <button
                      type="button"
                      title="Personeli çıkar"
onClick={() => {
  const nextWorkers = (job.assignedWorkers || []).filter((n) => n !== wName);
  const nextDetails = (job.workerHakedisDetails || []).filter((d) => d.workerName !== wName);
  const updatedJob = { ...job, assignedWorkers: nextWorkers, workerHakedisDetails: nextDetails };

  if (typeof applyJobUpdate === 'function') {
    applyJobUpdate(nextWorkers, nextDetails);
  }

  window.dispatchEvent(new CustomEvent('pevuno-job-updated', { detail: updatedJob }));
  try {
    const raw = localStorage.getItem('pevuno_jobs') || localStorage.getItem('jobs');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const nextList = parsed.map((j) => (j.id === job.id ? updatedJob : j));
        localStorage.setItem('pevuno_jobs', JSON.stringify(nextList));
      }
    }
  } catch (_) {}
}}
                      className="px-2 py-1 text-xs font-extrabold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg bg-white"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <select
                defaultValue=""
                onChange={(e) => {
                  const selectedName = e.target.value;
                  if (!selectedName) return;
                  const currentWorkers = Array.isArray(job.assignedWorkers) ? job.assignedWorkers : [];
                  if (currentWorkers.includes(selectedName)) return;
                  const nextWorkers = [...currentWorkers, selectedName];
                  const currentDetails = Array.isArray(job.workerHakedisDetails)
                    ? job.workerHakedisDetails.map((d) => ({ ...d }))
                    : [];
                  const nextDetails = currentDetails.some((d) => d.workerName === selectedName)
                    ? currentDetails
                    : [...currentDetails, { workerName: selectedName, amount: 0 }];

const updatedJob = { ...job, assignedWorkers: nextWorkers, workerHakedisDetails: nextDetails };
window.dispatchEvent(new CustomEvent('pevuno-job-updated', { detail: updatedJob }));
                  try {
  const raw = localStorage.getItem('pevuno_jobs') || localStorage.getItem('jobs');
  if (raw) {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      localStorage.setItem('pevuno_jobs', JSON.stringify(parsed.map((j) => (j.id === job.id ? updatedJob : j))));
    }
  }
} catch (_) {}
e.target.value = '';
                }}
                className="flex-1 px-2 py-1 text-xs border border-purple-300 rounded-lg bg-white text-slate-700 font-semibold"
              >
                <option value="">+ Çalışan Ekle...</option>
                {Array.from(
                  new Set([
                    ...(job.assignedWorkers || []),
                    ...((job.workerHakedisDetails || []).map((d) => d.workerName)),
                    ...(typeof window !== 'undefined' && Array.isArray(window.__CRM_USERS__) ? window.__CRM_USERS__ : []),
                  ])
                )
                  .filter(Boolean)
                  .map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
              </select>
              <span className="text-[11px] font-bold text-purple-900 whitespace-nowrap">
                Toplam:{' '}
                {(job.workerHakedisDetails || [])
                  .filter((d) => (job.assignedWorkers || []).includes(d.workerName))
                  .reduce((sum, d) => sum + (Number(d.amount) || 0), 0)}{' '}
                TL
              </span>
            </div>
          </div>
        )}
        {currentUser.role === 'admin' && (
          <button 
            type="button"
            onClick={() => sendWhatsAppMessage('ontheway', job)} 
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 shadow"
          >
            <Navigation className="w-4 h-4" />
            <span>3. Adım: Müşteriye Yola Çıkıldı Bilgisi Gönder (WP)</span>
          </button>
        )}
        <div className="bg-slate-100 p-3.5 rounded-xl text-xs space-y-2 border">
          <div className="flex justify-between items-center font-bold text-slate-800 border-b pb-1.5">
            <span>4. Adım: Saha Ödeme Girişi (Toplam: {job.totalAmount} TL)</span>
            <button type="button" onClick={addPayRow} className="text-emerald-700 hover:underline text-[11px]">+ Ödeme Ekle</button>
          </div>
          {payRows.map((row, pIdx) => (
            <div key={pIdx} className="flex items-center space-x-2">
              <select 
                value={row.method} 
                onChange={(e) => updatePayRow(pIdx, 'method', e.target.value)}
                className="border rounded-lg px-2 py-1 text-xs font-bold bg-white"
              >
                <option value="IBAN">🏦 IBAN</option>
                <option value="Elden">💵 Elden</option>
                <option value="Kredi Kartı">💳 Kredi Kartı</option>
              </select>
              <input 
                type="number" 
                placeholder="Tutar (TL)" 
                value={row.amount || ''} 
                onChange={(e) => updatePayRow(pIdx, 'amount', e.target.value)}
                className="border rounded-lg px-2.5 py-1 text-xs font-bold bg-white flex-1 text-emerald-700" 
              />
              {payRows.length > 1 && (
                <button type="button" onClick={() => removePayRow(pIdx)} className="text-rose-500 font-bold px-1">✕</button>
              )}
            </div>
          ))}
          <div className="flex justify-between pt-1 font-semibold text-slate-600">
            <span>Girilen: {totalCollectedSoFar} TL</span>
            <span className={totalCollectedSoFar >= job.totalAmount ? 'text-emerald-600 font-bold' : 'text-amber-600'}>
              {totalCollectedSoFar >= job.totalAmount ? '✅ Tamamı Alındı' : 'Eksik: ' + (job.totalAmount - totalCollectedSoFar) + ' TL'}
            </span>
          </div>
          <button 
            type="button"
            disabled={isSubmitting}
            onClick={() => onSaveClick(false)} 
            className="w-full bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold text-xs py-2 rounded-lg transition mt-1"
          >
            {isSubmitting ? '⏳ Kaydediliyor...' : '💾 Ödemeyi Kaydet'}
          </button>
        </div>
        {currentUser.role === 'worker' && myHakedisDetail && (
          <div className="bg-indigo-50 border border-indigo-200 text-indigo-900 p-2.5 rounded-xl text-xs font-bold flex justify-between items-center">
            <span>💵 Bu İşten Hakedişiniz:</span>
            <span className="text-sm font-black">{myHakedisDetail.amount} TL</span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button 
            type="button"
            onClick={() => setSelectedJobForReceipt(job)} 
            className="bg-slate-100 hover:bg-slate-200 border text-slate-800 text-xs py-2.5 rounded-xl font-bold flex items-center justify-center space-x-1"
          >
            <FileText className="w-4 h-4 text-slate-600" />
            <span>5. Fiş / JPEG İndir</span>
          </button>
          <button 
            type="button"
            onClick={() => sendWhatsAppMessage('completion', job)} 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-2.5 rounded-xl font-bold flex items-center justify-center space-x-1 shadow"
          >
            <MessageSquare className="w-4 h-4" />
            <span>5. Fiş / Bitti WP</span>
          </button>
        </div>
        <button 
            type="button"
            disabled={isSubmitting}
            onClick={() => onSaveClick(true)} 
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs py-3 rounded-xl shadow-lg flex items-center justify-center space-x-2 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? '⏳ İşlem Tamamlanıyor...' : '6. Adım: İşlemi Tamamla ve Arşive Gönder ✅'}</span>
          </button>
      </div>
    </div>
  );
}
