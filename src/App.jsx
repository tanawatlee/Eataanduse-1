import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  PieChart, Wallet, TrendingUp, TrendingDown,
  Save, Trash2, FileText, Calculator,
  ArrowUpCircle, ArrowDownCircle, Download,
  BarChart2, FileCheck, Settings, Link as LinkIcon, AlertCircle,
  Plus, Search, Calendar, ChevronRight, Clock, Hash, Store, Printer, CreditCard, User, MapPin, Users, RefreshCw, History, FileOutput, Filter, Eye, Scissors, FileSpreadsheet,
  Coins, CalendarDays, Database, FileJson, Trash, Sparkles, BrainCircuit, Loader2, X, ChevronDown, CheckCircle2, MoreHorizontal, Lightbulb, Zap, Tag, ThumbsUp, Scale, ArrowRightLeft, RefreshCcw, MessageCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';

// --- 1. GLOBAL HELPERS & CONSTANTS ---

const generateId = () => Math.random().toString(36).substr(2, 9);

// Safe formatting function
const safeFormat = (num, digits = 0) => {
  const n = parseFloat(num);
  if (isNaN(n)) return "0";
  return n.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
};

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const CATEGORIES_MAPPING = {
  sales: 'ขายของออนไลน์', service: 'รับจ้างทำของ', commission: 'ค่านายหน้า', contractor: 'รับเหมา', rent: 'ค่าเช่า', other_income: 'รายได้อื่นๆ',
  cost: 'ต้นทุนสินค้า', packaging: 'บรรจุภัณฑ์', shipping: 'ค่าขนส่ง', ads: 'ค่าโฆษณา', platform_fee: 'ธรรมเนียมแพลตฟอร์ม', salary: 'เงินเดือน', rent_exp: 'ค่าเช่าสถานที่', utilities: 'ค่าน้ำ/ไฟ/เน็ต', equipment: 'เครื่องมือ/อุปกรณ์', repair: 'ซ่อมแซม', tax_fee: 'ภาษีป้าย/ธรรมเนียม', entertainment: 'ค่ารับรอง', donation: 'เงินบริจาค', general: 'เบ็ดเตล็ด'
};

const CATEGORIES_MASTER = {
  income: [
      { id: 'sales', label: '40(8) ขายของออนไลน์' },
      { id: 'service', label: '40(8) รับจ้างทำของ' },
      { id: 'commission', label: '40(2) ค่านายหน้า' },
      { id: 'contractor', label: '40(7) รับเหมา' },
      { id: 'rent', label: '40(5) ค่าเช่า' },
      { id: 'other_income', label: 'รายได้อื่นๆ' }
  ],
  expense: [
      { id: 'cost', label: 'ต้นทุนสินค้า (Cost)' },
      { id: 'packaging', label: 'บรรจุภัณฑ์' },
      { id: 'shipping', label: 'ค่าขนส่ง' },
      { id: 'ads', label: 'ค่าโฆษณา (Ads)' },
      { id: 'platform_fee', label: 'ค่าธรรมเนียม' },
      { id: 'salary', label: 'เงินเดือน' },
      { id: 'rent_exp', label: 'ค่าเช่าสถานที่' },
      { id: 'utilities', label: 'ค่าน้ำ/ไฟ/เน็ต' },
      { id: 'equipment', label: 'อุปกรณ์/เครื่องมือ' },
      { id: 'repair', label: 'ซ่อมแซม' },
      { id: 'tax_fee', label: 'ภาษี/ค่าปรับ' },
      { id: 'entertainment', label: 'ค่ารับรอง' },
      { id: 'donation', label: 'เงินบริจาค' },
      { id: 'general', label: 'เบ็ดเตล็ด' }
  ]
};

const CHANNELS = ['Shopee', 'Lazada', 'Tiktok', 'Line Shopping', 'Facebook', 'หน้าร้าน', 'อื่นๆ'];

const calculateThaiTax = (netIncome) => {
  if (netIncome <= 150000) return 0;
  let tax = 0;
  let remaining = netIncome - 150000;
  const brackets = [
    { limit: 150000, rate: 0.05 },
    { limit: 200000, rate: 0.10 },
    { limit: 250000, rate: 0.15 },
    { limit: 250000, rate: 0.20 },
    { limit: 1000000, rate: 0.25 },
    { limit: 3000000, rate: 0.30 }
  ];
  for (let bracket of brackets) {
    if (remaining > 0) {
      const amount = Math.min(remaining, bracket.limit);
      tax += amount * bracket.rate;
      remaining -= amount;
    }
  }
  if (remaining > 0) { tax += remaining * 0.35; }
  return tax;
};

const toThaiBahtText = (number) => {
  const thaiNum = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const unit = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];
  let numStr = parseFloat(number || 0).toFixed(2);
  let [intPart, decPart] = numStr.split('.');
  if (parseInt(intPart) === 0 && parseInt(decPart) === 0) return 'ศูนย์บาทถ้วน';
  let text = '';
  const processInteger = (str) => {
      let t = '';
      let len = str.length;
      for (let i = 0; i < len; i++) {
          let digit = parseInt(str.charAt(i));
          let pos = len - i - 1;
          if (digit !== 0) {
              if (pos === 0 && digit === 1 && len > 1) t += 'เอ็ด';
              else if (pos === 1 && digit === 2) t += 'ยี่';
              else if (pos === 1 && digit === 1) {} 
              else t += thaiNum[digit];
              if (pos === 1 && digit === 1) t += 'สิบ';
              else if (digit !== 0 || pos === 0) t += unit[pos];
          }
      }
      return t;
  };
  if (intPart.length > 6) {
      let millionPart = intPart.substring(0, intPart.length - 6);
      let restPart = intPart.substring(intPart.length - 6);
      text += processInteger(millionPart) + 'ล้าน' + processInteger(restPart);
  } else { text += processInteger(intPart); }
  text += 'บาท';
  if (parseInt(decPart) === 0) text += 'ถ้วน';
  else {
      if (decPart.length === 2) {
          let d1 = parseInt(decPart.charAt(0));
          let d2 = parseInt(decPart.charAt(1));
          if (d1 !== 0) { if (d1 === 1) {} else if (d1 === 2) text += 'ยี่'; else text += thaiNum[d1]; text += 'สิบ'; }
          if (d2 !== 0) { if (d2 === 1 && d1 !== 0) text += 'เอ็ด'; else text += thaiNum[d2]; text += 'สตางค์'; } else if (d1 !== 0) text += 'สตางค์';
      }
  }
  return text;
};

// --- 2. REUSABLE UI COMPONENTS (RESPONSIVE TUNED) ---

const Card = ({ children, className = "", noPadding = false }) => (
  // Added responsive padding: p-4 for mobile, p-6 for tablet, p-8 for desktop
  <div className={`bg-white rounded-[20px] sm:rounded-[24px] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/70 ${className}`}>
    <div className={noPadding ? "" : "p-4 sm:p-6 lg:p-8"}>{children}</div>
  </div>
);

const StatCard = ({ title, value, icon: Icon, trend, colorClass, gradientFrom, gradientTo, subText }) => (
  // Adjusted padding and font sizes for mobile
  <div className="bg-white p-5 sm:p-6 rounded-[20px] sm:rounded-[24px] border border-slate-50 shadow-lg shadow-slate-100/50 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl h-full">
    {gradientFrom && gradientTo && (
      <div className={`absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-10 rounded-full blur-2xl sm:blur-3xl -mr-6 -mt-6 sm:-mr-10 sm:-mt-10 transition-transform group-hover:scale-150`}></div>
    )}
    <div className="relative z-10 flex items-start justify-between">
      <div className="flex-1 min-w-0 pr-2">
        <p className="text-slate-400 text-xs sm:text-sm font-medium mb-1 tracking-wide truncate">{title}</p>
        <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-800 tracking-tight break-all">{value}</h3>
        {trend && <div className="mt-2 sm:mt-3 inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-50 border border-slate-100"><span className="text-[10px] sm:text-xs font-bold text-slate-500">{trend}</span></div>}
        {subText && <div className="mt-2 sm:mt-3 inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-50 border border-slate-100"><span className="text-[10px] sm:text-xs font-bold text-slate-500">{subText}</span></div>}
      </div>
      <div className={`p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl shadow-sm flex-shrink-0 ${gradientFrom && gradientTo ? `bg-gradient-to-br ${gradientFrom} ${gradientTo} text-white` : `${colorClass?.bg || 'bg-slate-100'} ${colorClass?.text || 'text-slate-600'}`}`}>
        <Icon size={20} className="sm:w-6 sm:h-6" strokeWidth={2.5} />
      </div>
    </div>
  </div>
);

const TabButton = ({ active, onClick, icon: Icon, label }) => (
  // Adjusted padding and font size for better touch targets on mobile
  <button
    onClick={onClick}
    className={`flex items-center justify-center px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all duration-300 relative overflow-hidden whitespace-nowrap snap-center shrink-0 ${
      active
        ? 'text-white shadow-lg shadow-indigo-500/30 scale-105'
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    {active && <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600"></div>}
    <div className="relative flex items-center z-10">
      <Icon className={`w-4 h-4 mr-2 ${active ? 'text-white' : 'text-slate-400'}`} strokeWidth={active ? 2.5 : 2} />
      {label}
    </div>
  </button>
);

const ModernInput = ({ label, ...props }) => (
  <div className="space-y-1.5 sm:space-y-2 group w-full">
    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 group-focus-within:text-indigo-600 transition-colors">{label}</label>
    <div className="relative transition-all duration-200 transform group-focus-within:scale-[1.01]">
        <input 
        {...props} 
        className="w-full px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50/50 border-2 border-slate-100 rounded-xl sm:rounded-2xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-slate-800 font-semibold placeholder-slate-300 transition-all text-sm shadow-sm"
        />
    </div>
  </div>
);

// --- 3. MAIN APP ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data
  const [transactions, setTransactions] = useState(() => JSON.parse(localStorage.getItem('tax_app_transactions') || '[]'));
  const [invoices, setInvoices] = useState(() => JSON.parse(localStorage.getItem('tax_app_invoices') || '[]'));
  const [savedCustomers, setSavedCustomers] = useState(() => JSON.parse(localStorage.getItem('tax_app_customers') || '[]'));
  const [shopInfo, setShopInfo] = useState(() => {
    const saved = localStorage.getItem('tax_app_shop_info');
    const defaultShop = { name: 'ชื่อร้านค้าของคุณ', address: '99/99 ถนนตัวอย่าง', subDistrict: '', district: '', province: '', zipCode: '', taxId: '1234567890123', phone: '081-234-5678', email: 'contact@shop.com' };
    if (saved) { try { return { ...defaultShop, ...JSON.parse(saved) }; } catch (e) { return defaultShop; } }
    return defaultShop;
  });
  const [invoiceConfig, setInvoiceConfig] = useState(() => JSON.parse(localStorage.getItem('tax_app_invoice_config') || JSON.stringify({ lastDate: new Date().toISOString().split('T')[0].replace(/-/g, ''), count: 0 })));
  
  // Config & Sync
  const [googleScriptUrl, setGoogleScriptUrl] = useState(() => localStorage.getItem('tax_app_script_url') || '');
  const [autoSync, setAutoSync] = useState(() => localStorage.getItem('tax_app_autosync') === 'true');
  const [isPulling, setIsPulling] = useState(false); // State for loading data

  // States
  const [dashboardPeriod, setDashboardPeriod] = useState('all'); 
  const [chartPeriod, setChartPeriod] = useState('day'); 
  const [invoiceMode, setInvoiceMode] = useState('create');
  const [taxSubTab, setTaxSubTab] = useState('income_tax');
  const [reportMonth, setReportMonth] = useState(new Date().getMonth());
  const [reportYear, setReportYear] = useState(new Date().getFullYear());
  const [historyMonth, setHistoryMonth] = useState(new Date().getMonth());
  const [historyYear, setHistoryYear] = useState(new Date().getFullYear());
  const [txHistoryPeriod, setTxHistoryPeriod] = useState('month'); 
  const [reportType, setReportType] = useState('vat_sale');
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [invoiceNo, setInvoiceNo] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ show: false, action: null, title: '', message: '' });
  
  // AI
  const [aiInsight, setAiInsight] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiError, setAiError] = useState('');
  const [taxAdvice, setTaxAdvice] = useState(''); // NEW: Specific tax advice

  // Form
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('income');
  const [category, setCategory] = useState('sales');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isVatIncluded, setIsVatIncluded] = useState(false);
  const [whtRate, setWhtRate] = useState(0);
  const [hasReceipt, setHasReceipt] = useState(false);
  const [channel, setChannel] = useState('Shopee');
  const [orderId, setOrderId] = useState('');
  const [documentId, setDocumentId] = useState('');
  
  const [invoiceCustomer, setInvoiceCustomer] = useState({ id: '', name: '', address: '', subDistrict: '', district: '', province: '', zipCode: '', taxId: '', phone: '', email: '' });
  const [invoiceItems, setInvoiceItems] = useState([]);

  // Refs
  const syncTimeoutRef = useRef(null);

  // Effects
  const [isPdfLibLoaded, setIsPdfLibLoaded] = useState(false);
  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    script.onload = () => setIsPdfLibLoaded(true);
    document.body.appendChild(script);
    return () => { if (document.body.contains(script)) document.body.removeChild(script); };
  }, []);

  useEffect(() => { localStorage.setItem('tax_app_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('tax_app_invoices', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('tax_app_script_url', googleScriptUrl); }, [googleScriptUrl]);
  useEffect(() => { localStorage.setItem('tax_app_shop_info', JSON.stringify(shopInfo)); }, [shopInfo]);
  useEffect(() => { localStorage.setItem('tax_app_customers', JSON.stringify(savedCustomers)); }, [savedCustomers]);
  useEffect(() => { localStorage.setItem('tax_app_invoice_config', JSON.stringify(invoiceConfig)); }, [invoiceConfig]);
  useEffect(() => { localStorage.setItem('tax_app_autosync', autoSync); }, [autoSync]);

  // Initial Data Fetch
  useEffect(() => {
    if (googleScriptUrl) {
      fetchDataFromGoogleSheet();
    }
  }, []); // Run once on mount

  // --- SYNC LOGIC ---

  const fetchDataFromGoogleSheet = async () => {
    if (!googleScriptUrl) return;
    setIsPulling(true);
    try {
        const response = await fetch(googleScriptUrl);
        const data = await response.json();
        if (data) {
           if (data.transactions && Array.isArray(data.transactions)) setTransactions(data.transactions);
           if (data.invoices && Array.isArray(data.invoices)) setInvoices(data.invoices);
           if (data.customers && Array.isArray(data.customers)) setSavedCustomers(data.customers);
        }
    } catch (error) { 
        console.error("Fetch failed", error); 
        // Optional: Show error toast/alert
    } finally { 
        setIsPulling(false); 
    }
  };

  const syncDataToSheet = async (sheetName, data) => {
    if (!googleScriptUrl || !autoSync) return;
    setIsSyncing(true);
    try {
        const payload = { sheetName, action: 'overwrite', data };
        await fetch(googleScriptUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch (error) { console.error("Sync failed", error); } finally { setIsSyncing(false); }
  };

  // Debounced Sync
  useEffect(() => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    if (autoSync && transactions.length > 0) syncTimeoutRef.current = setTimeout(() => syncDataToSheet('transactions', transactions), 2000);
    return () => clearTimeout(syncTimeoutRef.current);
  }, [transactions, autoSync, googleScriptUrl]);

  useEffect(() => {
    const timeout = setTimeout(() => { if(autoSync) syncDataToSheet('invoices', invoices); }, 2000);
    return () => clearTimeout(timeout);
  }, [invoices, autoSync, googleScriptUrl]);

  useEffect(() => {
    const timeout = setTimeout(() => { if(autoSync) syncDataToSheet('customers', savedCustomers); }, 2000);
    return () => clearTimeout(timeout);
  }, [savedCustomers, autoSync, googleScriptUrl]);


  // Logic
  const stats = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    
    const expenseLumpSum = totalIncome * 0.6;
    const personalAllowance = 60000;
    
    const netIncomeActual = Math.max(0, totalIncome - totalExpense - personalAllowance);
    const taxActual = calculateThaiTax(netIncomeActual);
    
    const netIncomeLumpSum = Math.max(0, totalIncome - expenseLumpSum - personalAllowance);
    const taxLumpSum = calculateThaiTax(netIncomeLumpSum);

    const recommendedMethod = taxActual < taxLumpSum ? 'actual' : 'lump_sum';
    const savedAmount = Math.abs(taxLumpSum - taxActual);

    return { 
        totalIncome, 
        totalExpense, 
        netProfit: totalIncome - totalExpense, 
        taxActual, 
        taxLumpSum, 
        expenseLumpSum, 
        netIncomeActual, 
        netIncomeLumpSum,
        recommendedMethod,
        savedAmount
    };
  }, [transactions]);

  const dashboardStats = useMemo(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisYear = `${now.getFullYear()}`;
    const filtered = transactions.filter(t => {
      if (dashboardPeriod === 'day') return t.date === now.toISOString().split('T')[0];
      if (dashboardPeriod === 'month') return t.date.startsWith(thisMonth);
      if (dashboardPeriod === 'year') return t.date.startsWith(thisYear);
      return true;
    });
    const income = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const expense = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    return { income, expense, profit: income - expense };
  }, [transactions, dashboardPeriod]);

  const reportDataList = useMemo(() => {
    const monthlyData = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === reportMonth && d.getFullYear() === reportYear;
    });
    if (reportType === 'vat_sale') return monthlyData.filter(t => t.type === 'income' && (t.vat || 0) > 0);
    if (reportType === 'vat_buy') return monthlyData.filter(t => t.type === 'expense' && (t.vat || 0) > 0);
    return monthlyData.filter(t => t.type === 'expense' && (t.whtAmount || 0) > 0);
  }, [transactions, reportMonth, reportYear, reportType]);

  const reportTableTotal = useMemo(() => {
    return reportDataList.reduce((acc, t) => {
        acc.amount += parseFloat(t.amount || 0); 
        acc.vat += (t.vat || 0); 
        acc.wht += (t.whtAmount || 0); 
        return acc;
    }, { amount: 0, vat: 0, wht: 0 });
  }, [reportDataList]);

  const monthlySummary = useMemo(() => {
    const monthlyData = transactions.filter(t => { const d = new Date(t.date); return d.getMonth() === reportMonth && d.getFullYear() === reportYear; });
    const vatOutput = monthlyData.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.vat || 0), 0);
    const vatInput = monthlyData.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.vat || 0), 0);
    const wht = monthlyData.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.whtAmount || 0), 0);
    return { vatOutput, vatInput, wht, netVat: vatOutput - vatInput };
  }, [transactions, reportMonth, reportYear]);

  const filteredInvoicesList = useMemo(() => {
    return invoices.filter(inv => {
        const d = new Date(inv.date);
        const matchTime = d.getMonth() === historyMonth && d.getFullYear() === historyYear;
        const matchSearch = (inv.invoiceNo && inv.invoiceNo.includes(invoiceSearch)) || (inv.customer && inv.customer.name && inv.customer.name.includes(invoiceSearch));
        return matchTime && matchSearch;
    });
  }, [invoices, historyMonth, historyYear, invoiceSearch]);

  const filteredHistoryList = useMemo(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisYear = `${now.getFullYear()}`;
    return transactions.filter(t => {
      if (txHistoryPeriod === 'day') return t.date === now.toISOString().split('T')[0];
      if (txHistoryPeriod === 'month') return t.date.startsWith(thisMonth);
      if (txHistoryPeriod === 'year') return t.date.startsWith(thisYear);
      return true;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, txHistoryPeriod]);

  const chartDataList = useMemo(() => {
    const grouped = transactions.reduce((acc, t) => {
       const date = new Date(t.date);
       let key;
       if (chartPeriod === 'day') key = t.date;
       else if (chartPeriod === 'month') key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
       else if (chartPeriod === 'year') key = `${date.getFullYear()}`;
       if (!acc[key]) acc[key] = { date: key, income: 0, expense: 0 };
       if (t.type === 'income') acc[key].income += t.amount; else acc[key].expense += t.amount;
       return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [transactions, chartPeriod]);

  const previewDisplay = useMemo(() => {
    const isDraft = !previewData;
    const customer = isDraft ? invoiceCustomer : previewData.customer;
    const items = isDraft ? invoiceItems : previewData.items;
    const totalAmount = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const totalVat = items.reduce((sum, item) => sum + (parseFloat(item.vat) || 0), 0);
    let currentInvoiceNo = "";
    if (isDraft) {
        const today = new Date();
        const todayStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
        let nextCount = 1;
        if (invoiceConfig.lastDate === todayStr) nextCount = invoiceConfig.count + 1;
        currentInvoiceNo = `${todayStr}-${String(nextCount).padStart(2, '0')}`;
    } else {
        currentInvoiceNo = previewData.invoiceNo;
    }

    return { 
        customer: customer || {}, 
        items: items || [], 
        totalAmount, 
        totalVat, 
        grandTotal: totalAmount + totalVat, 
        invoiceNo: currentInvoiceNo, 
        date: isDraft ? new Date().toISOString().split('T')[0] : previewData.date 
    };
  }, [previewData, invoiceCustomer, invoiceItems, invoiceConfig]);

  // Handlers
  const getNextInvoiceNo = () => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    let nextCount = 1;
    if (invoiceConfig.lastDate === todayStr) nextCount = invoiceConfig.count + 1;
    return `${todayStr}-${String(nextCount).padStart(2, '0')}`;
  };

  const commitInvoiceNo = () => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    let newCount = 1;
    if (invoiceConfig.lastDate === todayStr) newCount = invoiceConfig.count + 1;
    const newConfig = { lastDate: todayStr, count: newCount };
    setInvoiceConfig(newConfig);
    return `${todayStr}-${String(newCount).padStart(2, '0')}`;
  };

  const handleSaveCustomer = () => {
    if (!invoiceCustomer.name) return alert('กรุณาระบุชื่อลูกค้า');
    let newCustomers;
    if (invoiceCustomer.id) {
        newCustomers = savedCustomers.map(c => c.id === invoiceCustomer.id ? { ...invoiceCustomer } : c);
        alert('อัปเดตข้อมูลลูกค้าเรียบร้อย');
    } else {
        const newCust = { ...invoiceCustomer, id: generateId() };
        newCustomers = [...savedCustomers, newCust];
        setInvoiceCustomer(newCust);
        alert('บันทึกข้อมูลลูกค้าใหม่เรียบร้อย');
    }
    setSavedCustomers(newCustomers);
  };

  const handleSelectCustomer = (e) => {
    const custId = e.target.value; if (!custId) return;
    const cust = savedCustomers.find(c => c.id === custId);
    if (cust) { setInvoiceCustomer({ ...cust }); }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!amount) return;
    let numAmount = parseFloat(amount);
    let vat = 0; let whtAmount = 0;
    if (isVatIncluded && type === 'income') { 
        vat = (numAmount * 7) / 107; 
        numAmount = numAmount - vat; 
    } else if (isVatIncluded && type === 'expense') {
        vat = (numAmount * 7) / 107;
        numAmount = numAmount - vat;
    }
    if (type === 'expense' && whtRate > 0) { whtAmount = numAmount * (whtRate / 100); }
    const newTransaction = { id: generateId(), amount: numAmount, vat, whtRate: type === 'expense' ? whtRate : 0, whtAmount, type, category, note, date, hasReceipt: type === 'expense' ? hasReceipt : false, channel: type === 'income' ? channel : null, orderId: type === 'income' ? orderId : null, documentId: type === 'expense' ? documentId : null };
    setTransactions([newTransaction, ...transactions]);
    if (googleScriptUrl) await syncToGoogleSheet(newTransaction, 'transactions');
    setAmount(''); setNote(''); setHasReceipt(false); setOrderId(''); setDocumentId(''); setIsVatIncluded(false); setWhtRate(0);
  };

  const handleSaveInvoiceRecord = async () => {
    const invNo = commitInvoiceNo();
    const today = new Date().toISOString().split('T')[0];
    const totalAmt = invoiceItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const totalVat = invoiceItems.reduce((sum, item) => sum + (parseFloat(item.vat) || 0), 0);
    const newInvoice = { id: generateId(), invoiceNo: invNo, date: today, customer: { ...invoiceCustomer }, items: [...invoiceItems], totalAmount: totalAmt, vat: totalVat, grandTotal: totalAmt + totalVat };
    setInvoices([newInvoice, ...invoices]);
    if (googleScriptUrl) await syncToGoogleSheet(newInvoice, 'invoices');
    alert(`บันทึกใบกำกับภาษีเลขที่ ${invNo} เรียบร้อยแล้ว`);
    setInvoiceItems([]); setInvoiceCustomer({ id: '', name: '', address: '', subDistrict: '', district: '', province: '', zipCode: '', taxId: '', phone: '', email: '' });
    setInvoiceMode('history');
  };

  const handleExportCSVFile = (data, filename) => {
    if (!data || data.length === 0) return alert('ไม่มีข้อมูลสำหรับ Export');
    const headers = Object.keys(data[0]).join(",") + "\n";
    const rows = data.map(row => Object.values(row).map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const handleExportAllTransactionsCsv = () => {
    const data = transactions.map(t => ({ Date: t.date, Type: t.type === 'income' ? 'Income' : 'Expense', Category: CATEGORIES_MAPPING[t.category], Note: t.note, Base: t.amount, VAT: t.vat || 0, WHT: t.whtAmount || 0, Total: (t.amount + (t.vat || 0) - (t.whtAmount || 0)) }));
    handleExportCSVFile(data, "All_Transactions_Backup");
  };

  const handleExportBackupJson = () => {
    const backupData = { transactions, invoices, shopInfo, savedCustomers, invoiceConfig, exportDate: new Date().toISOString() };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData));
    const dl = document.createElement('a'); dl.setAttribute("href", dataStr); dl.setAttribute("download", "tax_planner_backup_" + new Date().toISOString().split('T')[0] + ".json");
    document.body.appendChild(dl); dl.click(); dl.remove();
  };

  const handleExportInvoicesCsv = () => {
    if (filteredInvoicesList.length === 0) return alert('ไม่พบข้อมูลในช่วงนี้');
    const data = filteredInvoicesList.map(inv => ({ 'Invoice_No': inv.invoiceNo, 'Date': inv.date, 'Customer': inv.customer?.name || '-', 'Tax_ID': `'${inv.customer?.taxId || '-'}`, 'Base_Amount': inv.totalAmount, 'VAT': inv.vat, 'Grand_Total': inv.grandTotal }));
    handleExportCSVFile(data, `Invoices_Export_${historyMonth+1}_${historyYear}`);
  };

  const handleExportVATReport = (type) => {
    if (reportDataList.length === 0) return alert('ไม่พบข้อมูลในช่วงเวลานี้');
    const data = reportDataList.map(t => ({ 'Date': t.date, 'Doc_No': t.orderId || t.documentId || '-', 'Description': t.note || '-', 'Base_Amount': t.amount, 'Tax_Amount': type === 'wht' ? t.whtAmount : t.vat, 'Total': (t.amount || 0) + (t.vat || 0) }));
    handleExportCSVFile(data, `Tax_Report_${type}_${reportMonth + 1}_${reportYear}`);
  };

  const handleDownloadPdf = () => {
    if (!isPdfLibLoaded) return alert('PDF Lib Loading...');
    const element = document.getElementById('invoice-content');
    const filename = previewData ? previewData.invoiceNo : (invoiceNo || 'Draft');
    const opt = { margin: 0, filename: `Invoice-${filename}.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true, letterRendering: true, scrollY: 0 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
    // @ts-ignore
    window.html2pdf().set(opt).from(element).save();
  };

  const handleAIAnalysis = async () => {
    if (transactions.length === 0) return alert('กรุณาเพิ่มข้อมูลก่อนวิเคราะห์');
    setIsAnalyzing(true); setAiInsight(''); setAiError('');
    const apiKey = "";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    const lastData = transactions.slice(0, 20).map(t => ({ date: t.date, type: t.type, category: CATEGORIES_MAPPING[t.category], amt: t.amount }));
    const prompt = `วิเคราะห์ข้อมูลร้านค้าสั้นๆ: ${JSON.stringify(lastData)}. ช่วยบอกจุดเด่นและสิ่งที่ควรปรับปรุงสั้นๆ ตอบแบบ Markdown`;
    try {
        const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) setAiInsight(text); else setAiError('AI ไม่สามารถให้คำแนะนำได้');
    } catch { setAiError('เกิดข้อผิดพลาดในการเชื่อมต่อ'); }
    finally { setIsAnalyzing(false); }
  };
  
  const handleAITaxAdvice = async () => {
     setIsAnalyzing(true); setTaxAdvice(''); setAiError('');
     const apiKey = "";
     const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
     const prompt = `จากข้อมูลรายได้รวม ${stats.totalIncome.toLocaleString()} บาท และค่าใช้จ่ายรวม ${stats.totalExpense.toLocaleString()} บาท ควรยื่นภาษีแบบไหนระหว่าง หักเหมา 60% หรือ หักตามจริง ขอคำแนะนำสั้นๆ เข้าใจง่าย`;
     try {
         const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
         const result = await response.json();
         const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
         setTaxAdvice(text);
     } catch { setAiError('เกิดข้อผิดพลาดในการเชื่อมต่อ'); }
     finally { setIsAnalyzing(false); }
  };
  
  const syncToGoogleSheet = async (data, sheetName = 'transactions') => {
    if (!googleScriptUrl) return;
    setIsSyncing(true);
    try {
      const payload = { ...data, sheetName };
      await fetch(googleScriptUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch (error) { console.error(error); alert('เกิดข้อผิดพลาดในการส่งข้อมูลไปยัง Google Sheet'); }
    finally { setIsSyncing(false); }
  };

  const handleDelete = (id) => { setConfirmModal({ show: true, title: 'ยืนยันการลบ', message: 'คุณต้องการลบรายการนี้ใช่หรือไม่? ข้อมูลจะหายถาวร', action: () => setTransactions(transactions.filter(t => t.id !== id)) }); };
  const clearAllData = () => { localStorage.clear(); window.location.reload(); };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20 selection:bg-indigo-100">
      {confirmModal.show && <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4"><div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 animate-in zoom-in-95 border border-slate-100"><h3 className="text-xl font-bold text-slate-800 mb-2">{confirmModal.title}</h3><p className="text-slate-500 text-sm mb-8 leading-relaxed">{confirmModal.message}</p><div className="flex space-x-4"><button onClick={() => setConfirmModal({ ...confirmModal, show: false })} className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-colors">ยกเลิก</button><button onClick={() => { confirmModal.action(); setConfirmModal({ ...confirmModal, show: false }); }} className="flex-1 py-3 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-2xl shadow-lg shadow-rose-200 transition-colors">ยืนยัน</button></div></div></div>}

      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
        <div className="w-full max-w-[100vw] px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3 sm:space-x-4"><div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl text-white shadow-lg shadow-indigo-200"><Wallet className="h-5 w-5 sm:h-6 sm:w-6" /></div><div><h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">eats and use</h1><p className="text-[10px] sm:text-xs text-slate-400 font-medium tracking-wide hidden sm:block">บัญชีร้านค้าออนไลน์</p></div></div>
          <div className="flex items-center space-x-2 sm:space-x-4">
              {googleScriptUrl ? <div className="text-emerald-600 text-[10px] sm:text-xs font-bold px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100 flex items-center shadow-sm"><div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></div>Connected</div> : <div className="text-amber-600 text-[10px] sm:text-xs font-bold px-3 py-1 bg-amber-50 rounded-full border border-amber-100 flex items-center shadow-sm"><AlertCircle className="w-3 h-3 mr-1 sm:mr-2" />Local</div>}
              {isSyncing && <div className="text-blue-500 text-xs font-bold px-3 py-1 bg-blue-50 rounded-full hidden sm:flex items-center"><Loader2 className="w-3 h-3 mr-1 animate-spin"/> Sync...</div>}
              {isPulling && <div className="text-indigo-500 text-xs font-bold px-3 py-1 bg-indigo-50 rounded-full hidden sm:flex items-center"><RefreshCcw className="w-3 h-3 mr-1 animate-spin"/> Pull...</div>}
              <button onClick={fetchDataFromGoogleSheet} disabled={isPulling} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 text-slate-600 transition-all disabled:opacity-50 active:scale-95" title="ดึงข้อมูลล่าสุด"><RefreshCcw className={`w-4 h-4 ${isPulling ? 'animate-spin' : ''}`} /></button>
          </div>
        </div>
      </nav>

      <div className="w-full max-w-[100vw] px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex justify-start md:justify-center mb-8 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"><div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 flex space-x-1 sm:space-x-2 min-w-max">{[{ id: 'dashboard', label: 'ภาพรวม', icon: PieChart }, { id: 'add', label: 'จดบันทึก', icon: Plus }, { id: 'invoice', label: 'ใบกำกับฯ', icon: FileCheck }, { id: 'tax', label: 'ภาษี & รายงาน', icon: Calculator }, { id: 'settings', label: 'ตั้งค่า', icon: Settings }].map(tab => (<TabButton key={tab.id} active={activeTab === tab.id} onClick={() => { setActiveTab(tab.id); setShowInvoicePreview(false); if(tab.id === 'invoice') setInvoiceMode('create'); }} icon={tab.icon} label={tab.label} />))}</div></div>

        {activeTab === 'dashboard' && (
          <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"><div><h2 className="text-2xl sm:text-3xl font-bold text-slate-800">ภาพรวมธุรกิจ</h2><p className="text-slate-500 mt-1 text-sm sm:text-base">สรุปสถานะการเงินของคุณ</p></div><div className="flex space-x-1 sm:space-x-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-full sm:w-auto overflow-x-auto">{['day', 'month', 'year', 'all'].map(p => (<button key={p} onClick={() => setDashboardPeriod(p)} className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${dashboardPeriod === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>{p === 'day' ? 'วันนี้' : p === 'month' ? 'เดือนนี้' : p === 'year' ? 'ปีนี้' : 'ทั้งหมด'}</button>))}</div></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6"><StatCard title="รายรับรวม" value={`฿${safeFormat(dashboardStats.income)}`} icon={ArrowUpCircle} colorClass={{bg: 'bg-emerald-50', text: 'text-emerald-600'}} gradientFrom="from-emerald-400" gradientTo="to-teal-500" /><StatCard title="รายจ่ายรวม" value={`฿${safeFormat(dashboardStats.expense)}`} icon={ArrowDownCircle} colorClass={{bg: 'bg-rose-50', text: 'text-rose-600'}} gradientFrom="from-rose-400" gradientTo="to-orange-500" /><StatCard title="กำไรสุทธิ" value={`฿${safeFormat(dashboardStats.profit)}`} icon={Wallet} colorClass={{bg: 'bg-indigo-50', text: 'text-indigo-600'}} gradientFrom="from-indigo-400" gradientTo="to-blue-500" /></div>
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-indigo-100 relative overflow-hidden group"><div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6"><div className="max-w-lg text-center md:text-left"><div className="flex items-center justify-center md:justify-start space-x-2 mb-3"><Sparkles className="h-5 w-5 text-indigo-200" /><span className="text-indigo-100 font-bold tracking-widest text-xs uppercase">AI Business Insights</span></div><h3 className="text-2xl font-bold text-white mb-3">วิเคราะห์แนวโน้มธุรกิจ</h3><p className="text-indigo-100/90 text-sm leading-relaxed">ให้ AI ช่วยประมวลผลข้อมูลการเงินของคุณเพื่อหาโอกาสในการเติบโต</p></div><button onClick={handleAIAnalysis} disabled={isAnalyzing} className="w-full md:w-auto px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-lg shadow-blue-900/50 hover:bg-blue-500 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">{isAnalyzing ? <Loader2 className="animate-spin h-5 w-5" /> : <BrainCircuit className="h-5 w-5" />}<span>{isAnalyzing ? 'กำลังประมวลผล...' : 'เริ่มวิเคราะห์ข้อมูล'}</span></button></div>{aiInsight && <div className="mt-8 pt-6 border-t border-white/20 animate-in fade-in"><div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-white text-sm leading-relaxed whitespace-pre-wrap font-sarabun">{aiInsight}</div></div>}{aiError && <div className="mt-6 p-4 bg-rose-500/20 border border-rose-500/30 rounded-xl text-white text-sm flex items-center"><AlertCircle className="h-4 w-4 mr-2" /> {aiError}</div>}</div>
            <Card className="p-4 sm:p-8"><h3 className="font-bold text-xl text-slate-800 mb-8 flex items-center"><BarChart2 className="mr-2 text-indigo-600" /> สรุปผลประกอบการ</h3><div className="h-64 sm:h-80"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartDataList} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}><defs><linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient><linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" /><XAxis dataKey="date" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} dy={10} /><YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} dx={-10} /><Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', color: '#1F2937', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} /><Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} /><Area type="monotone" dataKey="income" name="รายรับ" stroke="#10B981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} /><Area type="monotone" dataKey="expense" name="รายจ่าย" stroke="#F43F5E" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} /></AreaChart></ResponsiveContainer></div></Card>
          </div>
        )}

        {/* --- ADD TRANSACTION TAB --- */}
        {activeTab === 'add' && (
           <div className="max-w-xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <Card className="overflow-hidden border-0 shadow-2xl shadow-slate-200/50" noPadding>
                <div className="bg-slate-900 px-6 sm:px-8 py-5 sm:py-6 flex justify-between items-center"><h2 className="text-white font-bold text-lg sm:text-xl flex items-center"><Plus className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" /> บันทึกรายการใหม่</h2></div>
                <form onSubmit={handleAddTransaction} className="p-6 sm:p-8 space-y-6">
                  {/* Type Selector */}
                  <div className="bg-slate-50 p-1.5 rounded-2xl flex relative border border-slate-200"><div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-xl shadow-sm transition-all duration-300 ease-out ${type === 'income' ? 'left-1.5' : 'translate-x-[calc(100%+6px)]'}`}></div><button type="button" onClick={() => { setType('income'); setCategory('sales'); }} className={`relative z-10 w-1/2 py-3 text-sm font-bold rounded-xl transition-colors ${type === 'income' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}>รายรับ</button><button type="button" onClick={() => { setType('expense'); setCategory('cost'); }} className={`relative z-10 w-1/2 py-3 text-sm font-bold rounded-xl transition-colors ${type === 'expense' ? 'text-rose-400' : 'text-slate-400 hover:text-slate-600'}`}>รายจ่าย</button></div>
                  
                  {/* BIG Amount Input */}
                  <div className="relative"><div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none"><span className="text-slate-400 text-2xl sm:text-3xl font-bold">฿</span></div><input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-full pl-10 sm:pl-12 pr-6 py-5 sm:py-6 bg-white border-2 border-slate-200 rounded-3xl text-3xl sm:text-4xl font-bold text-slate-800 placeholder-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all text-right shadow-sm" autoFocus /></div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6"><div><ModernInput label="วันที่" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></div><div className="space-y-2"><label className="block text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">หมวดหมู่</label><div className="relative"><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-slate-800 font-medium appearance-none cursor-pointer hover:bg-white transition-colors text-sm">{CATEGORIES_MASTER[type].map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select><ChevronDown className="absolute right-4 top-4 text-slate-400 pointer-events-none" size={16} /></div></div></div>
                   {type === 'income' ? (
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-in fade-in">
                           <div className="space-y-2"><label className="block text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">ช่องทาง</label><div className="relative"><select value={channel} onChange={(e) => setChannel(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-slate-800 font-medium appearance-none cursor-pointer text-sm">{CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}</select><ChevronDown className="absolute right-4 top-4 text-slate-400 pointer-events-none" size={16} /></div></div>
                           <ModernInput label="เลขที่คำสั่งซื้อ (Order ID)" type="text" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="#" />
                       </div>
                   ) : (
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-in fade-in">
                           <ModernInput label="เลขที่เอกสาร / Invoice No." type="text" value={documentId} onChange={(e) => setDocumentId(e.target.value)} placeholder="INV-..." />
                           <div className="flex items-center sm:items-end pb-0 sm:pb-3 h-full"><label className="flex items-center cursor-pointer w-full bg-slate-50 p-3 rounded-xl border border-slate-100 sm:bg-transparent sm:p-0 sm:border-0"><input type="checkbox" checked={hasReceipt} onChange={(e) => setHasReceipt(e.target.checked)} className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mr-3 sm:mr-2" /><span className="text-sm font-medium text-slate-600">ได้รับใบกำกับภาษี</span></label></div>
                       </div>
                   )}
                  <div className={`p-5 rounded-2xl border transition-all duration-300 ${isVatIncluded ? 'bg-indigo-50/50 border-indigo-100' : 'bg-slate-50 border-slate-100'}`}><div className="flex items-center justify-between"><label htmlFor="isVatIncluded" className="text-sm font-semibold text-slate-600 cursor-pointer select-none flex items-center"><Tag size={16} className="mr-2 text-slate-400"/> ราคารวม VAT 7% แล้ว</label><input type="checkbox" id="isVatIncluded" checked={isVatIncluded} onChange={(e) => setIsVatIncluded(e.target.checked)} className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" /></div>{isVatIncluded && amount && !isNaN(amount) && (<div className="grid grid-cols-3 gap-2 pt-4 animate-in fade-in slide-in-from-top-1"><div className="bg-white p-3 rounded-xl border border-indigo-100 text-center shadow-sm"><p className="text-[10px] sm:text-xs text-slate-400 mb-1">มูลค่าสินค้า</p><p className="font-bold text-slate-700 text-sm sm:text-base">฿{safeFormat((parseFloat(amount) * 100) / 107, 2)}</p></div><div className="bg-white p-3 rounded-xl border border-indigo-100 text-center shadow-sm"><p className="text-[10px] sm:text-xs text-indigo-500 mb-1 font-bold">VAT 7%</p><p className="font-bold text-indigo-600 text-sm sm:text-base">฿{safeFormat((parseFloat(amount) * 7) / 107, 2)}</p></div><div className="bg-slate-800 p-3 rounded-xl text-center shadow-sm"><p className="text-[10px] sm:text-xs text-slate-400 mb-1">ยอดรวม</p><p className="font-bold text-white text-sm sm:text-base">฿{safeFormat(amount)}</p></div></div>)}</div>
                  <ModernInput label="รายละเอียดเพิ่มเติม" type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="..." />
                  <button type="submit" disabled={isSyncing} className="w-full py-4 text-white font-bold text-lg rounded-2xl shadow-xl shadow-indigo-200 bg-slate-900 hover:bg-slate-800 transition-all transform active:scale-[0.98] flex justify-center items-center"><Save className="h-5 w-5 mr-2" /> บันทึกรายการ</button>
                </form>
              </Card>
              <Card className="p-6 sm:p-8"><div className="flex justify-between items-center mb-6"><h3 className="font-bold text-lg text-slate-800 flex items-center"><History className="mr-2 h-5 w-5 text-indigo-500" /> ประวัติรายการ</h3><div className="flex bg-slate-100 p-1 rounded-xl">{['day', 'month', 'all'].map(p => (<button key={p} onClick={() => setTxHistoryPeriod(p)} className={`px-3 sm:px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${txHistoryPeriod === p ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{p === 'day' ? 'วันนี้' : p === 'month' ? 'เดือนนี้' : 'ทั้งหมด'}</button>))}</div></div><div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">{filteredHistoryList.map(t => (<div key={t.id} className="flex justify-between items-center text-sm p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-300 transition-colors group"><div className="flex items-center space-x-3 sm:space-x-4"><div className={`p-2 sm:p-2.5 rounded-xl flex-shrink-0 ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>{t.type === 'income' ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}</div><div className="flex flex-col min-w-0"><span className="font-bold text-slate-700 text-sm sm:text-base truncate">{t.note || CATEGORIES_MAPPING[t.category] || 'รายการ'}</span><span className="text-xs text-slate-400 font-medium mt-0.5">{new Date(t.date).toLocaleDateString('th-TH')} {t.channel && `• ${t.channel}`}</span></div></div><div className="text-right flex items-center space-x-2 sm:space-x-4 ml-2"><span className={`font-bold text-sm sm:text-base ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>{t.type === 'income' ? '+' : '-'}฿{parseFloat(t.amount || 0).toLocaleString()}</span><button onClick={() => handleDelete(t.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={16} /></button></div></div>))}{filteredHistoryList.length === 0 && <div className="text-center py-12"><div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3"><FileText className="text-slate-300" size={24} /></div><p className="text-slate-400 text-sm">ไม่มีรายการในช่วงเวลานี้</p></div>}</div></Card>
           </div>
        )}
        
        {activeTab === 'invoice' && (/* ... Existing Invoice UI (No changes needed) ... */ 
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {!showInvoicePreview && <div className="flex space-x-2 sm:space-x-4 mb-6 border-b border-slate-200 pb-4 overflow-x-auto no-scrollbar"><button onClick={() => setInvoiceMode('create')} className={`text-sm font-bold px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${invoiceMode === 'create' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>สร้างใบกำกับภาษี</button><button onClick={() => setInvoiceMode('history')} className={`text-sm font-bold px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${invoiceMode === 'history' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>ประวัติ / ค้นหา</button></div>}
                {!showInvoicePreview && invoiceMode === 'create' && (<div className="flex flex-col lg:flex-row gap-6"><Card className="w-full lg:w-1/3 p-6 h-fit"><h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center"><Search className="mr-2 h-5 w-5 text-indigo-500" /> เลือกรายการขาย</h3><div className="space-y-2 max-h-[400px] sm:max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">{transactions.filter(t => t.type === 'income').map((t) => (<div key={t.id} onClick={() => { if(!invoiceItems.find(i=>i.id===t.id)) setInvoiceItems([...invoiceItems, t]); }} className="group p-3 rounded-xl border border-slate-100 bg-slate-50 hover:border-indigo-200 hover:bg-indigo-50 cursor-pointer transition-all"><div className="flex justify-between items-start"><div><p className="font-semibold text-sm text-slate-700">{t.note || 'ขายสินค้า'}</p><p className="text-xs text-slate-400 mt-1">{new Date(t.date).toLocaleDateString('th-TH')}</p></div><span className="font-bold text-emerald-600 text-sm">฿{parseFloat(t.amount).toLocaleString()}</span></div></div>))}</div></Card><Card className="w-full lg:w-2/3 p-6 sm:p-8"><div className="flex justify-between items-center mb-6"><h3 className="font-bold text-xl text-slate-800">ร่างใบกำกับภาษี</h3><div className="flex items-center space-x-2"><div className="relative"><select onChange={handleSelectCustomer} className="appearance-none bg-slate-100 text-slate-600 text-xs px-3 py-1.5 rounded-lg border border-slate-200 outline-none pr-8 cursor-pointer hover:border-slate-300" defaultValue=""><option value="" disabled>เลือกลูกค้าเก่า</option>{savedCustomers.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}</select><ChevronDown className="absolute right-2 top-1.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" size={14} /></div><button onClick={handleSaveCustomer} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors flex items-center whitespace-nowrap"><Save className="h-3 w-3 mr-1" /> บันทึกลูกค้า</button></div></div><div className="space-y-4 mb-8"><ModernInput label="ชื่อลูกค้า / บริษัท" value={invoiceCustomer.name} onChange={e => setInvoiceCustomer({...invoiceCustomer, name: e.target.value})} /><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><ModernInput label="ที่อยู่" value={invoiceCustomer.address} onChange={e => setInvoiceCustomer({...invoiceCustomer, address: e.target.value})} /><ModernInput label="แขวง/ตำบล" value={invoiceCustomer.subDistrict} onChange={e => setInvoiceCustomer({...invoiceCustomer, subDistrict: e.target.value})} /></div><div className="grid grid-cols-1 sm:grid-cols-3 gap-4"><ModernInput label="เขต/อำเภอ" value={invoiceCustomer.district} onChange={e => setInvoiceCustomer({...invoiceCustomer, district: e.target.value})} /><ModernInput label="จังหวัด" value={invoiceCustomer.province} onChange={e => setInvoiceCustomer({...invoiceCustomer, province: e.target.value})} /><ModernInput label="รหัสไปรษณีย์" value={invoiceCustomer.zipCode} onChange={e => setInvoiceCustomer({...invoiceCustomer, zipCode: e.target.value})} /></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><ModernInput label="เลขผู้เสียภาษี" value={invoiceCustomer.taxId} onChange={e => setInvoiceCustomer({...invoiceCustomer, taxId: e.target.value})} /><ModernInput label="เบอร์โทรศัพท์" value={invoiceCustomer.phone} onChange={e => setInvoiceCustomer({...invoiceCustomer, phone: e.target.value})} /></div><ModernInput label="อีเมล" value={invoiceCustomer.email} onChange={e => setInvoiceCustomer({...invoiceCustomer, email: e.target.value})} /></div><div className="bg-slate-50 rounded-xl p-4 mb-6 min-h-[150px] border border-slate-100">{invoiceItems.length === 0 ? <div className="h-full flex flex-col items-center justify-center text-slate-400 pt-8"><p className="text-sm">เลือกรายการจากฝั่งซ้ายเพื่อเพิ่มลงในบิล</p></div> : <div className="space-y-2">{invoiceItems.map((item) => (<div key={item.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-200 shadow-sm"><span className="text-sm text-slate-700">{item.note || 'สินค้า'}</span><div className="flex items-center space-x-4"><span className="font-bold text-slate-900">฿{parseFloat(item.amount).toLocaleString()}</span><button onClick={() => setInvoiceItems(invoiceItems.filter(i => i.id !== item.id))} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button></div></div>))}</div>}</div><div className="flex justify-end border-t border-slate-200 pt-4 mb-6"><div className="text-right"><p className="text-sm text-slate-500">ยอดรวมสุทธิ</p><p className="text-2xl font-bold text-indigo-600">฿{previewDisplay.grandTotal.toLocaleString()}</p></div></div><div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4"><button onClick={handleSaveInvoiceRecord} className="flex-1 py-3.5 bg-emerald-600 text-white font-bold rounded-xl shadow-lg hover:bg-emerald-700 transition-all flex justify-center items-center"><Save className="h-5 w-5 mr-2" /> บันทึกเอกสาร</button><button onClick={() => { setPreviewData(null); setShowInvoicePreview(true); }} className="flex-1 py-3.5 bg-white text-indigo-700 border-2 border-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all flex justify-center items-center"><FileCheck className="h-5 w-5 mr-2" /> ดูตัวอย่าง</button></div></Card></div>)}
                {!showInvoicePreview && invoiceMode === 'history' && (<Card className="p-8"><div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4"><h3 className="font-bold text-xl text-slate-800">ประวัติเอกสาร</h3><div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full md:w-auto"><select value={historyMonth} onChange={(e) => setHistoryMonth(parseInt(e.target.value))} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 outline-none">{THAI_MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}</select><select value={historyYear} onChange={(e) => setHistoryYear(parseInt(e.target.value))} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 outline-none">{[...Array(10)].map((_, i) => { const y = new Date().getFullYear() + 5 - i; return <option key={y} value={y}>{y + 543}</option>; })}</select><div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input type="text" placeholder="ค้นหา..." value={invoiceSearch} onChange={(e) => setInvoiceSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm text-slate-700 placeholder-slate-400" /></div><button onClick={handleExportInvoicesCsv} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors flex items-center justify-center"><FileOutput className="h-4 w-4" /></button></div></div><div className="overflow-x-auto"><table className="w-full text-sm text-left text-slate-400"><thead className="text-xs text-slate-500 uppercase bg-slate-500/10"><tr><th className="px-4 sm:px-6 py-3 rounded-l-lg">เลขที่</th><th className="px-4 sm:px-6 py-3">วันที่</th><th className="px-4 sm:px-6 py-3">ลูกค้า</th><th className="px-4 sm:px-6 py-3 text-right">ยอดรวม</th><th className="px-4 sm:px-6 py-3 text-center rounded-r-lg">จัดการ</th></tr></thead><tbody>{filteredInvoicesList.map((inv) => (<tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors"><td className="px-4 sm:px-6 py-4 font-bold text-slate-800">{inv.invoiceNo}</td><td className="px-4 sm:px-6 py-4">{new Date(inv.date).toLocaleDateString('th-TH')}</td><td className="px-4 sm:px-6 py-4">{inv.customer?.name || '-'}</td><td className="px-4 sm:px-6 py-4 text-right font-bold text-emerald-600">฿{parseFloat(inv.grandTotal || 0).toLocaleString()}</td><td className="px-4 sm:px-6 py-4 text-center"><button onClick={() => handleViewInvoice(inv)} className="text-indigo-600 hover:text-indigo-800 font-medium">ดูบิล</button></td></tr>))}{filteredInvoicesList.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">ไม่พบเอกสาร</td></tr>}</tbody></table></div></Card>)}
                {showInvoicePreview && (<div className="flex flex-col items-center bg-slate-900/50 backdrop-blur-sm min-h-screen pt-10 pb-20 z-50 fixed inset-0 overflow-y-auto animate-in fade-in duration-200"><div className="bg-white p-2 rounded-full mb-4 cursor-pointer hover:bg-slate-100 shadow-lg" onClick={() => setShowInvoicePreview(false)}><X className="text-slate-800" /></div><div id="invoice-content" className="invoice-container shadow-2xl rounded-sm bg-white text-black overflow-hidden transform scale-90 md:scale-100"><table className="layout-table" style={{ borderBottom: '2px solid #334155', marginBottom: '30px' }}><tbody><tr><td style={{ width: '60%', paddingBottom: '15px' }}><h1 className="text-3xl font-bold text-slate-900 mb-1">{shopInfo.name}</h1><p className="text-sm text-slate-500 leading-relaxed">{shopInfo.address}</p><p className="text-sm text-slate-500 mt-2 font-medium">TAX ID: {shopInfo.taxId}</p></td><td style={{ width: '40%', textAlign: 'right', paddingBottom: '15px', verticalAlign: 'top' }}><h2 className="text-2xl font-bold text-slate-900 uppercase">INVOICE</h2><table style={{ width: '100%', marginTop: '15px' }}><tbody><tr><td className="text-right pr-2 text-sm font-bold text-slate-500">NO.</td><td className="text-right text-sm font-bold text-slate-900">{previewDisplay.invoiceNo}</td></tr><tr><td className="text-right pr-2 text-sm font-bold text-slate-500">DATE</td><td className="text-right text-sm text-slate-900">{new Date(previewDisplay.date).toLocaleDateString('th-TH')}</td></tr></tbody></table></td></tr></tbody></table><div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}><div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '5px', marginBottom: '10px', fontSize: '12px', fontWeight: 'bold' }}>BILL TO</div><table className="layout-table"><tbody><tr><td><p className="font-bold text-lg">{previewDisplay.customer.name}</p><p className="text-sm text-slate-600">{previewDisplay.customer.address} {previewDisplay.customer.subDistrict} {previewDisplay.customer.district} {previewDisplay.customer.province} {previewDisplay.customer.zipCode}</p></td><td className="text-right text-sm"><strong>Tax ID:</strong> {previewDisplay.customer.taxId}</td></tr></tbody></table></div><div style={{ minHeight: '90mm' }}><table className="content-table"><thead><tr><th style={{ width: '10%', textAlign: 'center' }}>#</th><th style={{ width: '70%' }}>Description</th><th style={{ width: '20%', textAlign: 'right' }}>Total</th></tr></thead><tbody className="text-slate-700">{previewDisplay.items.map((item, index) => (<tr key={index}><td style={{ textAlign: 'center' }}>{index + 1}</td><td>{item.note || 'สินค้า'}</td><td style={{ textAlign: 'right' }}>฿{(parseFloat(item.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td></tr>))}</tbody></table></div><div className="invoice-footer-area"><table className="layout-table" style={{ borderTop: '2px solid #334155', paddingTop: '15px' }}><tbody><tr><td style={{ width: '60%' }}><div className="bg-slate-100 p-4 rounded-xl font-bold text-slate-700">{toThaiBahtText(previewDisplay.grandTotal)}</div></td><td style={{ width: '40%' }}><table style={{ width: '100%' }}><tbody><tr><td className="text-sm">Subtotal</td><td className="text-right font-bold">฿{previewDisplay.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td></tr><tr><td className="text-sm">VAT 7%</td><td className="text-right font-bold">฿{previewDisplay.totalVat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td></tr><tr className="bg-slate-900 text-white"><td className="p-2 font-bold uppercase">Total</td><td className="p-2 text-right font-bold text-lg">฿{previewDisplay.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td></tr></tbody></table></td></tr></tbody></table><div className="flex justify-between mt-20"><div className="w-1/3 border-t border-slate-300 pt-2 text-center text-xs">Collector</div><div className="w-1/3 border-t border-slate-300 pt-2 text-center text-xs">Authorized Signature</div></div></div></div><div className="flex justify-center space-x-4 mt-8 print:hidden"><button onClick={() => setShowInvoicePreview(false)} className="px-6 py-3 bg-white text-slate-700 font-bold border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors">ปิด</button><button onClick={() => window.print()} className="px-6 py-3 bg-white text-slate-900 font-bold border border-slate-300 rounded-xl flex items-center hover:bg-slate-50 transition-colors"><Printer className="h-4 w-4 mr-2" /> พิมพ์</button><button onClick={handleDownloadPdf} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-colors flex items-center"><Download className="h-4 w-4 mr-2" /> ดาวน์โหลด PDF</button></div></div>)}
          </div>
        )}

        {/* --- TAX & REPORTS TAB (Updated) --- */}
        {activeTab === 'tax' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
             <div className="flex justify-center mb-4">
                <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex space-x-2">
                  <button onClick={() => setTaxSubTab('income_tax')} className={`px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${taxSubTab === 'income_tax' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>ประเมินภาษีเงินได้</button>
                  <button onClick={() => setTaxSubTab('monthly_reports')} className={`px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${taxSubTab === 'monthly_reports' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>รายงานภาษีประจำเดือน</button>
                </div>
            </div>
            
            {/* AI Tax Recommendation */}
            {taxSubTab === 'income_tax' ? (
                <div className="space-y-8">
                     <div className="bg-gradient-to-r from-slate-900 to-indigo-900 p-8 rounded-3xl shadow-xl shadow-indigo-200/50 relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6">
                         <div className="relative z-10 text-white">
                             <div className="flex items-center space-x-2 mb-2"><Sparkles className="text-yellow-400 h-5 w-5" /><span className="text-indigo-200 text-xs font-bold tracking-widest uppercase">Smart Tax Advisor</span></div>
                             <h2 className="text-2xl font-bold mb-2">คำแนะนำจาก AI: เลือกแบบไหนคุ้มกว่า?</h2>
                             <p className="text-indigo-100/80 text-sm max-w-lg leading-relaxed mb-4">
                                 จากการคำนวณรายได้และค่าใช้จ่ายทั้งหมด ระบบขอแนะนำให้คุณยื่นภาษีแบบ <span className="font-bold text-white border-b-2 border-yellow-400">{stats.recommendedMethod === 'actual' ? 'หักค่าใช้จ่ายตามจริง' : 'หักเหมา 60%'}</span>
                                 <br/>ซึ่งจะช่วยให้คุณประหยัดภาษีได้ประมาณ <span className="text-yellow-400 font-bold text-lg">฿{safeFormat(stats.savedAmount)}</span>
                             </p>
                             {/* NEW: Button to trigger AI Text Advice */}
                             <button onClick={handleAITaxAdvice} disabled={isAnalyzing} className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-sm font-bold flex items-center transition-all backdrop-blur-sm">
                                {isAnalyzing ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <MessageCircle className="h-4 w-4 mr-2"/>} ขอคำแนะนำลดหย่อนภาษีจาก AI
                             </button>
                         </div>
                         <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 min-w-[180px] text-center self-center md:self-start">
                             <p className="text-indigo-200 text-xs mb-1">ภาษีที่ต้องจ่าย (Recommended)</p>
                             <p className="text-3xl font-black text-white">฿{safeFormat(stats.recommendedMethod === 'actual' ? stats.taxActual : stats.taxLumpSum)}</p>
                         </div>
                     </div>
                     {/* Display AI Text Response */}
                     {taxAdvice && (
                        <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-100 relative z-10 animate-in fade-in slide-in-from-top-2">
                            <h4 className="text-indigo-900 font-bold text-sm mb-2 flex items-center"><Lightbulb className="w-4 h-4 text-yellow-500 mr-2"/> คำแนะนำเพิ่มเติมจาก AI:</h4>
                            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{taxAdvice}</p>
                        </div>
                     )}

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Option 1: Lump Sum */}
                        <Card className={`p-8 border-2 transition-all hover:shadow-xl relative ${stats.recommendedMethod === 'lump_sum' ? 'border-emerald-500 shadow-emerald-100 ring-4 ring-emerald-50/50 bg-emerald-50/10' : 'border-slate-100 opacity-80 hover:opacity-100'}`}>
                            {stats.recommendedMethod === 'lump_sum' && <div className="absolute top-0 right-0 bg-emerald-500 text-white px-4 py-1.5 rounded-bl-2xl text-xs font-bold flex items-center shadow-sm"><ThumbsUp size={14} className="mr-1.5"/> Best Choice</div>}
                            <h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center"><div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mr-3 text-sm text-slate-500 font-black">1</div> หักเหมา 60%</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex justify-between text-slate-600"><span>รายได้รวม</span><span>฿{safeFormat(stats.totalIncome)}</span></div>
                                <div className="flex justify-between text-rose-500"><span>หักค่าใช้จ่าย (60%)</span><span>-฿{safeFormat(stats.expenseLumpSum)}</span></div>
                                <div className="flex justify-between text-emerald-600"><span>หักค่าลดหย่อน</span><span>-60,000</span></div>
                                <div className="flex justify-between text-slate-900 border-t border-slate-200 pt-3 font-bold mt-2"><span>เงินได้สุทธิ</span><span>฿{safeFormat(stats.netIncomeLumpSum)}</span></div>
                                <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-slate-900 bg-slate-50 p-4 rounded-xl mt-2"><span className="font-bold">ภาษีที่ต้องจ่าย</span><span className={`text-2xl font-black ${stats.recommendedMethod === 'lump_sum' ? 'text-emerald-600' : 'text-slate-800'}`}>฿{safeFormat(stats.taxLumpSum)}</span></div>
                            </div>
                        </Card>
                        
                        {/* Option 2: Actual Expense */}
                        <Card className={`p-8 border-2 transition-all hover:shadow-xl relative ${stats.recommendedMethod === 'actual' ? 'border-emerald-500 shadow-emerald-100 ring-4 ring-emerald-50/50 bg-emerald-50/10' : 'border-slate-100 opacity-80 hover:opacity-100'}`}>
                            {stats.recommendedMethod === 'actual' && <div className="absolute top-0 right-0 bg-emerald-500 text-white px-4 py-1.5 rounded-bl-2xl text-xs font-bold flex items-center shadow-sm"><ThumbsUp size={14} className="mr-1.5"/> Best Choice</div>}
                            <h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center"><div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mr-3 text-sm text-slate-500 font-black">2</div> หักตามจริง</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex justify-between text-slate-600"><span>รายได้รวม</span><span>฿{safeFormat(stats.totalIncome)}</span></div>
                                <div className="flex justify-between text-rose-500"><span>หักค่าใช้จ่ายจริง</span><span>-฿{safeFormat(stats.totalExpense)}</span></div>
                                <div className="flex justify-between text-emerald-600"><span>หักค่าลดหย่อน</span><span>-60,000</span></div>
                                <div className="flex justify-between text-slate-900 border-t border-slate-200 pt-3 font-bold mt-2"><span>เงินได้สุทธิ</span><span>฿{safeFormat(stats.netIncomeActual)}</span></div>
                                <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-slate-900 bg-slate-50 p-4 rounded-xl mt-2"><span className="font-bold">ภาษีที่ต้องจ่าย</span><span className={`text-2xl font-black ${stats.recommendedMethod === 'actual' ? 'text-emerald-600' : 'text-slate-800'}`}>฿{safeFormat(stats.taxActual)}</span></div>
                            </div>
                        </Card>
                     </div>
                </div>
            ) : (
                <div className="space-y-8">
                    <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                        <div className="flex items-center space-x-2"><Calendar className="text-slate-400 h-5 w-5" /><span className="text-lg font-bold text-slate-700">ประจำเดือน {THAI_MONTHS[reportMonth]} {reportYear + 543}</span></div>
                        <div className="flex space-x-2 sm:space-x-3 w-full sm:w-auto">
                            <select value={reportMonth} onChange={(e) => setReportMonth(parseInt(e.target.value))} className="flex-1 sm:flex-none px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 font-bold outline-none shadow-sm hover:border-indigo-300 transition-colors cursor-pointer">{THAI_MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}</select>
                            <select value={reportYear} onChange={(e) => setReportYear(parseInt(e.target.value))} className="flex-1 sm:flex-none px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 font-bold outline-none shadow-sm hover:border-indigo-300 transition-colors cursor-pointer">{[...Array(10)].map((_, i) => { const y = new Date().getFullYear() + 5 - i; return <option key={y} value={y}>{y + 543}</option>; })}</select>
                        </div>
                    </div>
                    
                    {/* Improved Monthly Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                         <StatCard title="ภาษีขาย (Output)" value={`฿${safeFormat(monthlySummary.vatOutput, 2)}`} icon={TrendingUp} colorClass={{bg: 'bg-emerald-50', text: 'text-emerald-600'}} />
                         <StatCard title="ภาษีซื้อ (Input)" value={`฿${safeFormat(monthlySummary.vatInput, 2)}`} icon={TrendingDown} colorClass={{bg: 'bg-rose-50', text: 'text-rose-600'}} />
                         <StatCard title="หัก ณ ที่จ่าย (WHT)" value={`฿${safeFormat(monthlySummary.wht, 2)}`} icon={Coins} colorClass={{bg: 'bg-blue-50', text: 'text-blue-600'}} />
                         <div className={`p-6 rounded-[24px] border shadow-lg shadow-slate-100/50 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1 ${monthlySummary.netVat > 0 ? 'bg-orange-50 border-orange-100' : 'bg-green-50 border-green-100'}`}>
                             <div className="flex justify-between items-start mb-4">
                                 <div className={`p-3.5 rounded-2xl ${monthlySummary.netVat > 0 ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}><ArrowRightLeft size={24} strokeWidth={2.5}/></div>
                                 <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${monthlySummary.netVat > 0 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{monthlySummary.netVat > 0 ? 'ต้องชำระเพิ่ม' : 'ขอคืนได้'}</span>
                             </div>
                             <div><p className="text-slate-500 text-sm font-medium mb-1">ยอดสุทธิ (Net VAT)</p><h3 className={`text-3xl font-extrabold tracking-tight ${monthlySummary.netVat > 0 ? 'text-orange-700' : 'text-green-700'}`}>฿{safeFormat(Math.abs(monthlySummary.netVat), 2)}</h3></div>
                         </div>
                    </div>
                    
                    {/* Improved Table Card */}
                    <Card className="p-4 sm:p-8">
                         <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                             <h3 className="font-bold text-xl text-slate-800 flex items-center"><FileSpreadsheet className="mr-2 text-indigo-500"/> รายละเอียดรายการ</h3>
                             <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto overflow-x-auto no-scrollbar">
                                 <button onClick={() => setReportType('vat_sale')} className={`flex-1 sm:flex-none px-4 sm:px-6 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${reportType === 'vat_sale' ? 'bg-white text-emerald-600 shadow-md transform scale-105' : 'text-slate-500 hover:text-slate-900'}`}>ภาษีขาย</button>
                                 <button onClick={() => setReportType('vat_buy')} className={`flex-1 sm:flex-none px-4 sm:px-6 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${reportType === 'vat_buy' ? 'bg-white text-rose-600 shadow-md transform scale-105' : 'text-slate-500 hover:text-slate-900'}`}>ภาษีซื้อ</button>
                                 <button onClick={() => setReportType('wht')} className={`flex-1 sm:flex-none px-4 sm:px-6 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${reportType === 'wht' ? 'bg-white text-indigo-600 shadow-md transform scale-105' : 'text-slate-500 hover:text-slate-900'}`}>หัก ณ ที่จ่าย</button>
                             </div>
                         </div>
                         
                         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 px-4 sm:px-6 py-5 bg-slate-50 rounded-2xl border border-slate-100 gap-4 sm:gap-0">
                             <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมมูลค่า (Base Total)</p><p className="text-xl font-bold text-slate-800">฿{safeFormat(reportTableTotal.amount, 2)}</p></div>
                             <div className="text-left sm:text-right"><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมภาษี (Tax Total)</p><p className={`text-2xl font-black ${reportType === 'vat_sale' ? 'text-emerald-600' : reportType === 'vat_buy' ? 'text-rose-600' : 'text-indigo-600'}`}>฿{safeFormat((reportType === 'wht' ? reportTableTotal.wht : reportTableTotal.vat), 2)}</p></div>
                         </div>

                         <div className="overflow-x-auto mb-8 rounded-2xl border border-slate-100 shadow-sm">
                             <table className="w-full text-sm text-left text-slate-600">
                                 <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 font-bold"><tr><th className="px-4 sm:px-6 py-4">วันที่</th><th className="px-4 sm:px-6 py-4">เลขที่เอกสาร</th><th className="px-4 sm:px-6 py-4">รายละเอียด</th><th className="px-4 sm:px-6 py-4 text-right">มูลค่า</th><th className="px-4 sm:px-6 py-4 text-right">ภาษี</th></tr></thead>
                                 <tbody className="divide-y divide-slate-50 bg-white">
                                     {reportDataList.map(t => (
                                         <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                             <td className="px-4 sm:px-6 py-4 font-medium text-slate-900">{new Date(t.date).toLocaleDateString('th-TH')}</td>
                                             <td className="px-4 sm:px-6 py-4 font-mono text-xs bg-slate-100 w-fit rounded text-slate-600 font-bold px-2">{t.orderId || t.documentId || '-'}</td>
                                             <td className="px-4 sm:px-6 py-4">{t.note || '-'}</td>
                                             <td className="px-4 sm:px-6 py-4 text-right font-medium">฿{safeFormat(t.amount, 2)}</td>
                                             <td className={`px-4 sm:px-6 py-4 text-right font-bold ${reportType === 'vat_sale' ? 'text-emerald-600' : reportType === 'vat_buy' ? 'text-rose-600' : 'text-indigo-600'}`}>฿{safeFormat((reportType === 'wht' ? t.whtAmount : t.vat), 2)}</td>
                                         </tr>
                                     ))}
                                     {reportDataList.length === 0 && <tr><td colSpan={5} className="px-6 py-16 text-center text-slate-400 font-medium">ไม่มีข้อมูลในเดือนนี้</td></tr>}
                                 </tbody>
                             </table>
                         </div>
                         <button onClick={() => handleExportVATReport(reportType)} className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-xl hover:bg-slate-800 transition-all transform hover:scale-[0.99] flex justify-center items-center"><Download className="h-5 w-5 mr-2" /> Export รายงานนี้ (CSV)</button>
                    </Card>
                </div>
            )}
          </div>
        )}

        {/* --- SETTINGS TAB (Keep existing) --- */}
        {activeTab === 'settings' && (<div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500"><Card className="p-8"><h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center"><Store className="mr-3 text-slate-400" /> ข้อมูลร้านค้า</h3><div className="space-y-4"><ModernInput label="ชื่อร้านค้า" value={shopInfo.name || ''} onChange={(e) => setShopInfo({...shopInfo, name: e.target.value})} /><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><ModernInput label="ที่อยู่" value={shopInfo.address || ''} onChange={(e) => setShopInfo({...shopInfo, address: e.target.value})} /><ModernInput label="แขวง" value={shopInfo.subDistrict || ''} onChange={(e) => setShopInfo({...shopInfo, subDistrict: e.target.value})} /></div><div className="grid grid-cols-1 sm:grid-cols-3 gap-4"><ModernInput label="เขต" value={shopInfo.district || ''} onChange={(e) => setShopInfo({...shopInfo, district: e.target.value})} /><ModernInput label="จังหวัด" value={shopInfo.province || ''} onChange={(e) => setShopInfo({...shopInfo, province: e.target.value})} /><ModernInput label="รหัสไปรษณีย์" value={shopInfo.zipCode || ''} onChange={(e) => setShopInfo({...shopInfo, zipCode: e.target.value})} /></div><ModernInput label="เลขผู้เสียภาษี" value={shopInfo.taxId || ''} onChange={(e) => setShopInfo({...shopInfo, taxId: e.target.value})} /></div></Card><Card className="p-8"><h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center"><Database className="mr-3 text-slate-400" /> จัดการข้อมูล</h3><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><button onClick={handleExportAllTransactionsCsv} className="flex items-center justify-center px-4 py-4 bg-slate-100 border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all font-bold"><FileOutput className="mr-2 h-5 w-5 text-blue-500" /> Export CSV (Excel)</button><button onClick={handleExportBackupJson} className="flex items-center justify-center px-4 py-4 bg-slate-100 border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all font-bold"><FileJson className="mr-2 h-5 w-5 text-emerald-500" /> Backup JSON</button><button onClick={() => setConfirmModal({ show: true, title: 'ล้างข้อมูลทั้งหมด', message: 'ยืนยันการล้างข้อมูล? การกระทำนี้ไม่สามารถย้อนกลับได้', action: clearAllData })} className="sm:col-span-2 flex items-center justify-center px-4 py-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl hover:bg-rose-100 transition-all font-bold"><Trash className="mr-2 h-5 w-5" /> ล้างข้อมูลระบบ</button></div></Card><Card className="p-8"><h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center"><LinkIcon className="mr-3 text-slate-400" /> เชื่อมต่อ Google Sheets</h3><div className="space-y-4"><ModernInput label="Google Apps Script URL" value={googleScriptUrl} onChange={(e) => setGoogleScriptUrl(e.target.value)} placeholder="https://script.google.com/macros/s/..." /><p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-100">* นำ URL ที่ได้จากการ Deploy Web App (Executables) มาวางที่นี่เพื่อเปิดใช้งานการ Sync ข้อมูลอัตโนมัติ</p></div></Card></div>)}
      </div>
    </div>
  );
}