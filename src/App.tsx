import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Smartphone, Laptop, RefreshCw, Download, 
  Edit3, Eye, CheckCircle2, Plus, Trash2, ExternalLink, QrCode, 
  Phone, Award, ChefHat, ShoppingBag, Copy,
  Check, Table, Truck, AlertCircle, FileCheck
} from 'lucide-react';

interface ProductItem {
  id: string;
  nameFa: string;
  nameEn: string;
  lineFa: string;
  lineEn: string;
  weight?: string;
  weights?: string[];
  packagingFa?: string;
  packagingEn?: string;
  freezingFa?: string;
  freezingEn?: string;
  includesFa?: string;
  includesEn?: string;
  cutFa?: string;
  cutEn?: string;
  dim1?: string;
  dim2?: string;
  netWeight?: string;
  outOfStock?: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  buyLink?: string;
}

interface ProductionLimitItem {
  id: number;
  productFa: string;
  productEn: string;
  weightsFa: string;
  weightsEn: string;
  limitFa: string;
  limitEn: string;
  isSpecial?: boolean;
  noteFa?: string;
  noteEn?: string;
}

interface InasCatalogData {
  txt: {
    fa: Record<string, any>;
    en: Record<string, any>;
  };
  flags: Record<string, any>;
  whatsapp: string;
  productionLimits?: ProductionLimitItem[];
  specialDelivery?: {
    p1Fa: string;
    p1En: string;
    p2Fa: string;
    p2En: string;
  };
  orderNotice?: {
    pFa: string;
    pEn: string;
  };
  orderTerms?: {
    introFa: string;
    introEn: string;
    term1Fa: string;
    term1En: string;
    term2Fa: string;
    term2En: string;
  };
  recipes: Array<{
    href: string;
    nameFa: string;
    nameEn: string;
  }>;
  aboutP1Fa: string;
  aboutP1En: string;
  aboutP2Fa: string;
  aboutP2En: string;
  awardFa: string;
  awardEn: string;
}

export default function App() {
  const [data, setData] = useState<InasCatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'preview' | 'editor' | 'ai'>('preview');
  const [editorSection, setEditorSection] = useState<'products' | 'limits' | 'delivery_terms' | 'contact_about'>('products');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [productFilter, setProductFilter] = useState<'all' | 'fresh' | 'frozen'>('all');
  const [iframeKey, setIframeKey] = useState(1);
  const [notification, setNotification] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const fetchCatalogData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/inas/data');
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch (err) {
      console.error(err);
      showToast('خطا در دریافت اطلاعات کاتالوگ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogData();
  }, []);

  const handleSave = async (customData?: Partial<InasCatalogData>) => {
    if (!data) return;
    try {
      setIsSaving(true);
      const payload = customData || data;
      const res = await fetch('/api/inas/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        setIframeKey(prev => prev + 1);
        showToast('تغییرات با موفقیت در کاتالوگ ذخیره شد!');
      } else {
        throw new Error(json.error || 'خطا در ذخیره');
      }
    } catch (err: any) {
      console.error(err);
      showToast('خطا در ذخیره کاتالوگ');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAiModify = async (instructionToRun?: string) => {
    const textPrompt = instructionToRun || aiPrompt;
    if (!textPrompt.trim()) return;
    try {
      setIsAiLoading(true);
      const res = await fetch('/api/inas/ai-modify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction: textPrompt }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        setIframeKey(prev => prev + 1);
        setAiPrompt('');
        showToast('کاتالوگ بر اساس درخواست شما با موفقیت اصلاح و به‌روزرسانی شد!');
      } else {
        throw new Error(json.error || 'خطا در اعمال هوش مصنوعی');
      }
    } catch (err: any) {
      console.error(err);
      showToast('خطا در ارتباط با هوش مصنوعی. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/catalog.html`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
    showToast('لینک مستقیم کاتالوگ ایناس کپی شد!');
  };

  // Extract products into structured array
  const products: ProductItem[] = [];
  if (data?.txt?.fa) {
    Object.keys(data.txt.fa).forEach(id => {
      const pFa = data.txt.fa[id] || {};
      const pEn = data.txt.en?.[id] || {};
      const flag = data.flags?.[id] || {};
      products.push({
        id,
        nameFa: pFa.name || '',
        nameEn: pEn.name || '',
        lineFa: pFa.line || '',
        lineEn: pEn.line || '',
        weight: pFa.weight || pEn.weight || '',
        weights: pFa.weights || pEn.weights,
        packagingFa: pFa.packaging || '',
        packagingEn: pEn.packaging || '',
        freezingFa: pFa.freezing || '',
        freezingEn: pEn.freezing || '',
        includesFa: pFa.includes || '',
        includesEn: pEn.includes || '',
        cutFa: pFa.cut || '',
        cutEn: pEn.cut || '',
        dim1: pFa.dim1 || pEn.dim1 || '',
        dim2: pFa.dim2 || pEn.dim2 || '',
        netWeight: pFa.netWeight || pEn.netWeight || '',
        outOfStock: !!flag.outOfStock,
        bestseller: !!flag.bestseller,
        isNew: !!flag.isNew,
        buyLink: flag.buyLink || '',
      });
    });
  }

  const filteredProducts = products.filter(p => {
    if (productFilter === 'fresh') return p.id.startsWith('fresh');
    if (productFilter === 'frozen') return !p.id.startsWith('fresh');
    return true;
  });

  const handleUpdateProduct = (updated: ProductItem) => {
    if (!data) return;
    const newTxt = { ...data.txt };
    const newFlags = { ...data.flags };

    newTxt.fa[updated.id] = {
      ...newTxt.fa[updated.id],
      name: updated.nameFa,
      line: updated.lineFa,
      weight: updated.weight,
      weights: updated.weights,
      packaging: updated.packagingFa,
      freezing: updated.freezingFa,
      includes: updated.includesFa,
      cut: updated.cutFa,
      dim1: updated.dim1,
      dim2: updated.dim2,
      netWeight: updated.netWeight,
    };

    newTxt.en[updated.id] = {
      ...newTxt.en[updated.id],
      name: updated.nameEn,
      line: updated.lineEn,
      weight: updated.weight,
      weights: updated.weights,
      packaging: updated.packagingEn,
      freezing: updated.freezingEn,
      includes: updated.includesEn,
      cut: updated.cutEn,
      dim1: updated.dim1,
      dim2: updated.dim2,
      netWeight: updated.netWeight,
    };

    newFlags[updated.id] = {
      ...newFlags[updated.id],
      outOfStock: updated.outOfStock,
      bestseller: updated.bestseller,
      isNew: updated.isNew,
      buyLink: updated.buyLink,
    };

    const updatedData = { ...data, txt: newTxt, flags: newFlags };
    setData(updatedData);
    handleSave(updatedData);
    setEditingProduct(null);
  };

  const handleAddNewProduct = () => {
    if (!data) return;
    const newId = `fresh_custom_${Date.now()}`;
    const newProduct: ProductItem = {
      id: newId,
      nameFa: 'محصول جدید سی‌بس ایناس',
      nameEn: 'New Inas Sea Bass Product',
      lineFa: 'محصولات تازه ایناس',
      lineEn: 'Inas Fresh Products',
      weight: '۱ کیلوگرم',
      packagingFa: 'ظروف بهداشتی دردار PP',
      packagingEn: 'PP Hygienic Lidded Containers',
      freezingFa: '',
      freezingEn: '',
      includesFa: 'پدجاذب، پک یخ ژله‌ای، دستمال نم گیر بهداشتی',
      includesEn: 'Absorbent pad, gel ice pack, hygienic moisture-absorbing tissue',
      cutFa: 'فیله کامل بدون تیغ و ضایعات',
      cutEn: 'Full boneless fillet with no waste',
      outOfStock: false,
      bestseller: false,
      isNew: true,
    };

    const newTxt = { ...data.txt };
    const newFlags = { ...data.flags };

    newTxt.fa[newId] = {
      name: newProduct.nameFa,
      line: newProduct.lineFa,
      weight: newProduct.weight,
      packaging: newProduct.packagingFa,
      freezing: newProduct.freezingFa,
      includes: newProduct.includesFa,
      cut: newProduct.cutFa,
    };

    newTxt.en[newId] = {
      name: newProduct.nameEn,
      line: newProduct.lineEn,
      weight: newProduct.weight,
      packaging: newProduct.packagingEn,
      freezing: newProduct.freezingEn,
      includes: newProduct.includesEn,
      cut: newProduct.cutEn,
    };

    newFlags[newId] = {
      isNew: true,
      outOfStock: false,
    };

    const updatedData = { ...data, txt: newTxt, flags: newFlags };
    setData(updatedData);
    handleSave(updatedData);
    setEditingProduct(newProduct);
    showToast('محصول جدید اضافه شد!');
  };

  const handleDeleteProduct = (id: string) => {
    if (!data) return;
    const newTxt = { ...data.txt };
    const newFlags = { ...data.flags };

    delete newTxt.fa[id];
    delete newTxt.en[id];
    delete newFlags[id];

    const updatedData = { ...data, txt: newTxt, flags: newFlags };
    setData(updatedData);
    handleSave(updatedData);
    showToast('محصول حذف شد');
  };

  const handleUpdateLimit = (index: number, field: keyof ProductionLimitItem, val: any) => {
    if (!data || !data.productionLimits) return;
    const updatedLimits = [...data.productionLimits];
    updatedLimits[index] = { ...updatedLimits[index], [field]: val };
    const updatedData = { ...data, productionLimits: updatedLimits };
    setData(updatedData);
  };

  return (
    <div className="min-h-screen bg-[#070b1e] text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-black" dir="rtl">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-teal-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-teal-400">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-sm font-semibold">{notification}</span>
        </div>
      )}

      {/* Header Bar */}
      <header className="flex items-center justify-between gap-6 px-6 md:px-8 py-4 border-b border-slate-800 bg-[#0b1230]/90 backdrop-blur sticky top-0 z-40">
        {/* Brand */}
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#18c9b8] to-[#0e7d72] flex items-center justify-center shadow-lg shadow-teal-500/20 text-white font-black text-lg">
            ایناس
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-white flex items-center gap-2">
              <span>پنل مدیریت و ویرایش کاتالوگ ایناس</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-medium">
                نسخه جدید بارگذاری شد ✓
              </span>
            </h1>
            <p className="text-xs text-slate-400">ویرایش محصولات، جدول سقف تولید، شرایط تحویل ویژه و دانلود آنی</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-2 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button 
            onClick={() => setActiveTab('preview')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === 'preview' ? 'bg-[#18c9b8] text-slate-950 font-bold shadow' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
          >
            <Eye className="w-4 h-4" />
            <span>پیش‌نمایش زنده کاتالوگ</span>
          </button>
          <button 
            onClick={() => setActiveTab('editor')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === 'editor' ? 'bg-[#18c9b8] text-slate-950 font-bold shadow' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
          >
            <Edit3 className="w-4 h-4" />
            <span>ویرایشگر بخش‌ها و محتوا</span>
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === 'ai' ? 'bg-[#18c9b8] text-slate-950 font-bold shadow' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>اصلاح هوشمند با AI</span>
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button 
            onClick={handleCopyLink}
            className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl transition-all flex items-center gap-1.5"
            title="کپی لینک مستقیم کاتالوگ"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline">{copiedLink ? 'کپی شد' : 'کپی لینک'}</span>
          </button>

          <button 
            onClick={() => setShowQrModal(true)}
            className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl transition-all flex items-center gap-1.5"
            title="QR کد بروشور"
          >
            <QrCode className="w-4 h-4 text-teal-400" />
            <span className="hidden sm:inline">QR کد</span>
          </button>

          <a 
            href="/api/inas/download"
            className="px-4 py-2 text-xs font-bold text-slate-950 bg-[#18c9b8] hover:bg-[#16b5a5] rounded-xl shadow-lg shadow-teal-500/20 transition-all flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>دانلود فایل کاتالوگ (HTML)</span>
          </a>
        </div>
      </header>

      {/* AI Quick Instruction Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-[#0e1840] to-slate-950 border-b border-teal-500/20 px-6 md:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-white block">چه تغییری می‌خواهید روی نسخه جدید کاتالوگ اعمال کنید؟</span>
            <span className="text-slate-400">دستور خود را بنویسید (مثلاً: تغییر سقف تولید روزانه فیله، افزودن شماره جدید، تغییر متن شرایط ارسال یا قیمت)</span>
          </div>
        </div>

        <form 
          onSubmit={(e) => { e.preventDefault(); handleAiModify(); }}
          className="flex items-center gap-2 w-full md:w-auto"
        >
          <input 
            type="text" 
            placeholder="دستور تغییر روی کاتالوگ جدید را بنویسید..." 
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 w-full md:w-80"
          />
          <button 
            type="submit" 
            disabled={isAiLoading || !aiPrompt.trim()}
            className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 whitespace-nowrap"
          >
            {isAiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isAiLoading ? 'در حال اعمال...' : 'اعمال تغییر'}</span>
          </button>
        </form>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6">

        {/* Tab 1: Live Preview */}
        {activeTab === 'preview' && (
          <div className="flex flex-col items-center gap-4">
            {/* Viewport Control Bar */}
            <div className="w-full max-w-4xl bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-bold text-white">حالت نمایش:</span>
                <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
                  <button 
                    onClick={() => setDeviceMode('mobile')}
                    className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${deviceMode === 'mobile' ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>موبایل (ابعاد اصلی ۴۱۲ پیکسل)</span>
                  </button>
                  <button 
                    onClick={() => setDeviceMode('desktop')}
                    className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${deviceMode === 'desktop' ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span>نمایش کامل دسکتاپ</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIframeKey(prev => prev + 1)}
                  className="p-2 text-slate-400 hover:text-teal-400 hover:bg-slate-900 rounded-lg transition-colors"
                  title="تازه‌سازی پیش‌نمایش"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <a 
                  href="/catalog.html" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-teal-400 border border-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>مشاهده تمام‌صفحه کاتالوگ</span>
                </a>
              </div>
            </div>

            {/* Live Interactive Iframe */}
            <div 
              className={`w-full transition-all duration-300 flex justify-center ${deviceMode === 'mobile' ? 'max-w-[430px]' : 'max-w-5xl'}`}
            >
              <div className="w-full bg-[#0b1230] rounded-3xl border-4 border-slate-800 shadow-2xl overflow-hidden relative">
                {deviceMode === 'mobile' && (
                  <div className="w-full h-6 bg-slate-950 flex items-center justify-center">
                    <div className="w-20 h-3 bg-slate-800 rounded-full"></div>
                  </div>
                )}
                <iframe 
                  key={iframeKey}
                  ref={iframeRef}
                  src="/catalog.html"
                  title="Inas Digital Catalog"
                  className="w-full h-[800px] bg-[#0b1230] border-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Visual Content & Sections Editor */}
        {activeTab === 'editor' && (
          <div className="space-y-6">
            {/* Editor Sub-Navigation */}
            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
              <button
                onClick={() => setEditorSection('products')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${editorSection === 'products' ? 'bg-teal-500 text-slate-950 shadow-md' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>محصولات منجمد و تازه ({products.length})</span>
              </button>
              <button
                onClick={() => setEditorSection('limits')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${editorSection === 'limits' ? 'bg-teal-500 text-slate-950 shadow-md' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
              >
                <Table className="w-4 h-4" />
                <span>جدول بسته‌بندی و سقف تولید روزانه</span>
              </button>
              <button
                onClick={() => setEditorSection('delivery_terms')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${editorSection === 'delivery_terms' ? 'bg-teal-500 text-slate-950 shadow-md' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
              >
                <Truck className="w-4 h-4" />
                <span>تحویل ویژه و شرایط پیش‌فاکتور</span>
              </button>
              <button
                onClick={() => setEditorSection('contact_about')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${editorSection === 'contact_about' ? 'bg-teal-500 text-slate-950 shadow-md' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
              >
                <Phone className="w-4 h-4" />
                <span>واتساپ، جایزه طعم و دستور پخت‌ها</span>
              </button>
            </div>

            {/* Section 1: Products */}
            {editorSection === 'products' && (
              <div className="space-y-6">
                {/* Filter & Add */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                  <div>
                    <h2 className="text-base font-bold text-white">محصولات سی‌بس ایناس</h2>
                    <p className="text-xs text-slate-400">ویرایش نام، وزن، اقلام داخل بسته، نوع برش، ابعاد و نشان‌ها</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex bg-slate-900 rounded-xl p-1 border border-slate-800 text-xs">
                      <button 
                        onClick={() => setProductFilter('all')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${productFilter === 'all' ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        همه ({products.length})
                      </button>
                      <button 
                        onClick={() => setProductFilter('fresh')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${productFilter === 'fresh' ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        تازه ({products.filter(p => p.id.startsWith('fresh')).length})
                      </button>
                      <button 
                        onClick={() => setProductFilter('frozen')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${productFilter === 'frozen' ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        منجمد ({products.filter(p => !p.id.startsWith('fresh')).length})
                      </button>
                    </div>

                    <button 
                      onClick={handleAddNewProduct}
                      className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>محصول جدید</span>
                    </button>
                  </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProducts.map(p => (
                    <div 
                      key={p.id}
                      className="bg-slate-950/80 border border-slate-800 hover:border-teal-500/40 rounded-2xl p-5 shadow-lg flex flex-col justify-between gap-4 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                            {p.id}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {p.bestseller && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-bold">
                                پرفروش
                              </span>
                            )}
                            {p.isNew && (
                              <span className="text-[10px] bg-teal-500/20 text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded font-bold">
                                جدید
                              </span>
                            )}
                            {p.outOfStock && (
                              <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded font-bold">
                                ناموجود
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="text-sm font-bold text-white mb-1">{p.nameFa}</h3>
                        <p className="text-xs text-slate-400 font-sans mb-3">{p.nameEn}</p>

                        <div className="space-y-1.5 text-xs text-slate-300 border-t border-slate-800/80 pt-3">
                          <div className="flex justify-between">
                            <span className="text-slate-500">دسته‌بندی:</span>
                            <span className="font-medium text-slate-300">{p.lineFa}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">وزن:</span>
                            <span className="font-medium text-teal-400">
                              {p.weights ? p.weights.join('، ') : (p.weight || '—')}
                            </span>
                          </div>
                          {p.packagingFa && (
                            <div className="flex justify-between">
                              <span className="text-slate-500">بسته‌بندی:</span>
                              <span className="font-medium text-slate-300">{p.packagingFa}</span>
                            </div>
                          )}
                          {p.cutFa && (
                            <div className="flex justify-between">
                              <span className="text-slate-500">برش:</span>
                              <span className="font-medium text-slate-300 truncate max-w-[180px]">{p.cutFa}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                        <button 
                          onClick={() => setEditingProduct(p)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-teal-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>ویرایش مشخصات</span>
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors"
                          title="حذف محصول"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 2: Production Limits Table */}
            {editorSection === 'limits' && (
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/30 flex items-center justify-center">
                      <Table className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">جدول بسته‌بندی و سقف تولید روزانه</h2>
                      <p className="text-xs text-slate-400">می‌توانید مقادیر سقف تولید روزانه و وزن‌های بسته‌بندی هر ردیف را مستقیماً اصلاح و ذخیره کنید.</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleSave()}
                    disabled={isSaving}
                    className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSaving ? 'در حال ذخیره...' : 'ذخیره تغییرات جدول'}</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-bold">
                        <th className="p-3 w-12 text-center">ردیف</th>
                        <th className="p-3">نوع محصول (فارسی / انگلیسی)</th>
                        <th className="p-3">اوزان بسته‌بندی‌ها</th>
                        <th className="p-3">سقف تولید روزانه</th>
                        <th className="p-3">یادداشت / ویژگی</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {data?.productionLimits?.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="p-3 text-center font-mono text-teal-400 font-bold">{idx + 1}</td>
                          <td className="p-3 space-y-1">
                            <input 
                              type="text" 
                              value={row.productFa}
                              onChange={(e) => handleUpdateLimit(idx, 'productFa', e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs outline-none focus:border-teal-400"
                            />
                            <input 
                              type="text" 
                              value={row.productEn}
                              onChange={(e) => handleUpdateLimit(idx, 'productEn', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-0.5 text-slate-400 text-[11px] outline-none"
                            />
                          </td>
                          <td className="p-3 space-y-1">
                            <input 
                              type="text" 
                              value={row.weightsFa}
                              onChange={(e) => handleUpdateLimit(idx, 'weightsFa', e.target.value)}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs outline-none focus:border-teal-400"
                            />
                            <input 
                              type="text" 
                              value={row.weightsEn}
                              onChange={(e) => handleUpdateLimit(idx, 'weightsEn', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-0.5 text-slate-400 text-[11px] outline-none"
                            />
                          </td>
                          <td className="p-3 space-y-1">
                            <input 
                              type="text" 
                              value={row.limitFa}
                              onChange={(e) => handleUpdateLimit(idx, 'limitFa', e.target.value)}
                              className="w-full bg-slate-900 border border-teal-500/50 rounded-lg px-2.5 py-1 text-teal-300 font-bold text-xs outline-none focus:border-teal-400"
                            />
                            <input 
                              type="text" 
                              value={row.limitEn}
                              onChange={(e) => handleUpdateLimit(idx, 'limitEn', e.target.value)}
                              className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-0.5 text-slate-400 text-[11px] outline-none"
                            />
                          </td>
                          <td className="p-3 space-y-1">
                            {row.isSpecial ? (
                              <div className="space-y-1">
                                <span className="inline-block px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded text-[11px] font-bold">
                                  ★ ویژه (بدون محدودیت)
                                </span>
                                <input 
                                  type="text" 
                                  value={row.noteFa || ''}
                                  placeholder="یادداشت فارسی"
                                  onChange={(e) => handleUpdateLimit(idx, 'noteFa', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs outline-none focus:border-teal-400"
                                />
                              </div>
                            ) : (
                              <span className="text-slate-500 text-[11px]">استاندارد</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 3: Special Delivery & Order Terms */}
            {editorSection === 'delivery_terms' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Special Delivery */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-3 border-b border-slate-800 pb-3 text-teal-400">
                    <Truck className="w-5 h-5" />
                    <div>
                      <h3 className="text-sm font-bold text-white">بخش تحویل ویژه (Special Delivery)</h3>
                      <p className="text-[11px] text-slate-400">توضیحات زنجیره سرد، پدهای جاذب و خودروهای یخچال‌دار</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">بند ۱: پدهای جاذب رطوبت، دستمال نم‌گیر و یخ ژله‌ای (فارسی)</label>
                      <textarea 
                        rows={4}
                        value={data?.specialDelivery?.p1Fa || ''}
                        onChange={(e) => setData(data ? { 
                          ...data, 
                          specialDelivery: { ...data.specialDelivery!, p1Fa: e.target.value } 
                        } : null)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-teal-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">بند ۲: حمل با خودروهای یخچال‌دار (فارسی)</label>
                      <textarea 
                        rows={3}
                        value={data?.specialDelivery?.p2Fa || ''}
                        onChange={(e) => setData(data ? { 
                          ...data, 
                          specialDelivery: { ...data.specialDelivery!, p2Fa: e.target.value } 
                        } : null)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-teal-400 outline-none"
                      />
                    </div>

                    <button 
                      onClick={() => handleSave()}
                      className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs"
                    >
                      ذخیره متن تحویل ویژه
                    </button>
                  </div>
                </div>

                {/* Advance Order Notice & Pro Forma Terms */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-3 border-b border-slate-800 pb-3 text-amber-400">
                    <FileCheck className="w-5 h-5" />
                    <div>
                      <h3 className="text-sm font-bold text-white">نکات پیش از ثبت سفارش و پیش‌فاکتور</h3>
                      <p className="text-[11px] text-slate-400">شرایط پیش‌فاکتور ۲۰ روزه، پرداخت ۸۰ درصد و هزینه فرآوری مازاد</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">اعلام سفارش در زمستان (حداقل ۵ روز تا ۱ هفته زودتر)</label>
                      <textarea 
                        rows={2}
                        value={data?.orderNotice?.pFa || ''}
                        onChange={(e) => setData(data ? { 
                          ...data, 
                          orderNotice: { ...data.orderNotice!, pFa: e.target.value } 
                        } : null)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">شرط ۱: اعتبار پیش‌فاکتور ۲۰ روزه و پرداخت ۸۰٪</label>
                      <textarea 
                        rows={3}
                        value={data?.orderTerms?.term1Fa || ''}
                        onChange={(e) => setData(data ? { 
                          ...data, 
                          orderTerms: { ...data.orderTerms!, term1Fa: e.target.value } 
                        } : null)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">شرط ۲: سفارش‌های مازاد بر سقف و هزینه فرآوری جداگانه</label>
                      <textarea 
                        rows={3}
                        value={data?.orderTerms?.term2Fa || ''}
                        onChange={(e) => setData(data ? { 
                          ...data, 
                          orderTerms: { ...data.orderTerms!, term2Fa: e.target.value } 
                        } : null)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-amber-400 outline-none"
                      />
                    </div>

                    <button 
                      onClick={() => handleSave()}
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs"
                    >
                      ذخیره شرایط سفارش و پیش‌فاکتور
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Section 4: WhatsApp, Story, Award & Recipes */}
            {editorSection === 'contact_about' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* WhatsApp */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-teal-400 border-b border-slate-800 pb-3">
                    <Phone className="w-5 h-5" />
                    <h3 className="text-sm font-bold text-white">شماره ثبت سفارش واتساپ</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">شماره واتساپ (با پیش‌شماره کشور بدون علامت پلاس: مثلاً 989122461231)</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={data?.whatsapp || ''}
                          onChange={(e) => setData(data ? { ...data, whatsapp: e.target.value } : null)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-mono focus:border-teal-400 outline-none"
                        />
                        <button 
                          onClick={() => handleSave()}
                          className="px-4 py-2 bg-teal-500 text-slate-950 font-bold rounded-xl whitespace-nowrap text-xs"
                        >
                          ذخیره
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Taste Award */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-amber-400 border-b border-slate-800 pb-3">
                    <Award className="w-5 h-5" />
                    <h3 className="text-sm font-bold text-white">جایزه بین‌المللی طعم بروکسل ۲۰۲۵</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">متن معرفی گواهی و طعم</label>
                      <textarea 
                        rows={3}
                        value={data?.awardFa || ''}
                        onChange={(e) => setData(data ? { ...data, awardFa: e.target.value } : null)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:border-amber-400 outline-none"
                      />
                    </div>
                    <button 
                      onClick={() => handleSave()}
                      className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs"
                    >
                      ذخیره متن جایزه
                    </button>
                  </div>
                </div>

                {/* Recipes */}
                <div className="lg:col-span-2 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-teal-400 border-b border-slate-800 pb-3">
                    <ChefHat className="w-5 h-5" />
                    <h3 className="text-sm font-bold text-white">بخش آشپزی با ایناس (دستور پخت‌ها)</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {data?.recipes.map((r, idx) => (
                      <div key={idx} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
                        <span className="text-[10px] text-teal-400 font-mono">دستور شماره {idx + 1}</span>
                        <h4 className="text-xs font-bold text-white">{r.nameFa}</h4>
                        <p className="text-[11px] text-slate-400">{r.nameEn}</p>
                        <a 
                          href={r.href} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[11px] text-teal-400 hover:underline flex items-center gap-1 pt-2"
                        >
                          <span>مشاهده در وبسایت</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: AI Smart Modification Assistant */}
        {activeTab === 'ai' && (
          <div className="space-y-6 max-w-4xl mx-auto w-full">
            <div className="bg-slate-950/80 border border-teal-500/30 rounded-3xl p-8 shadow-2xl space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-teal-500/20 shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">دستیار هوشمند ویرایش کاتالوگ ایناس</h2>
                  <p className="text-xs text-slate-300">
                    شما می‌توانید هر تغییری از جمله سقف تولید روزانه، مشخصات محصولات، افزودن تنوع جدید، تغییر لحن، بازنویسی متن‌ها یا اطلاعات تماس را با زبان طبیعی درخواست دهید:
                  </p>
                </div>
              </div>

              {/* Sample Prompt Chips */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 block">پیشنهادات آماده برای تغییر سریع کاتالوگ:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'سقف تولید روزانه فیله را از ۱۵۰ به ۲۵۰ کیلوگرم تغییر بده',
                    'سقف تولید روزانه استیکی را به ۳۰۰ کیلوگرم افزایش بده',
                    'مدت اعتبار پیش‌فاکتور را از ۲۰ روز به ۳۰ روز تغییر بده',
                    'محصول جدید استیک سالمون نروژی ۱ کیلوگرم اضافه کن',
                    'شماره سفارش واتساپ را به ۰۹۱۲۳۴۵۶۷۸۹ تغییر بده',
                    'محصول فیله منجمد ۷۵۰ گرمی را با برچسب پرفروش علامت‌بزن',
                    'متن تحویل ویژه را با تأکید بیشتر بر حفظ سلامت و تازگی زنجیره سرد بازنویسی کن'
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAiModify(chip)}
                      disabled={isAiLoading}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-700/80 hover:border-teal-400/50 rounded-xl text-xs text-right transition-all"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Input */}
              <form 
                onSubmit={(e) => { e.preventDefault(); handleAiModify(); }}
                className="space-y-4 pt-4 border-t border-slate-800"
              >
                <div>
                  <label className="text-xs font-bold text-white block mb-2">دستور سفارشی شما برای اصلاح کاتالوگ:</label>
                  <textarea 
                    rows={4}
                    placeholder="مثال: سقف تولید تن پاک را ۳۵۰ کیلو کن و زمان اعلام سفارش در زمستان را به ۱۰ روز زودتر تغییر بده..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 transition-colors"
                  />
                </div>

                <div className="flex justify-end">
                  <button 
                    type="submit" 
                    disabled={isAiLoading || !aiPrompt.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2"
                  >
                    {isAiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{isAiLoading ? 'در حال اعمال هوشمند تغییرات...' : 'اعمال دستور روی کاتالوگ'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 shadow-2xl relative animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">ویرایش مشخصات محصول: {editingProduct.id}</h3>
              <button 
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                انصراف
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">نام محصول (فارسی)</label>
                  <input 
                    type="text" 
                    value={editingProduct.nameFa}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameFa: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">نام محصول (انگلیسی)</label>
                  <input 
                    type="text" 
                    value={editingProduct.nameEn}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameEn: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">وزن یا اوزان محصول (مثلاً: ۱ کیلوگرم، ۲ کیلوگرم)</label>
                <input 
                  type="text" 
                  value={editingProduct.weight || (editingProduct.weights ? editingProduct.weights.join('، ') : '')}
                  onChange={(e) => setEditingProduct({ ...editingProduct, weight: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">نوع بسته‌بندی</label>
                  <input 
                    type="text" 
                    value={editingProduct.packagingFa || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, packagingFa: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">روش انجماد / نگهداری</label>
                  <input 
                    type="text" 
                    value={editingProduct.freezingFa || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, freezingFa: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">نوع برش و تمیزکاری (Cut)</label>
                <input 
                  type="text" 
                  value={editingProduct.cutFa || ''}
                  placeholder="مثال: ۱۰۰٪ بدون تیغ و ضایعات، یا شکم خالی بدون سر و دم"
                  onChange={(e) => setEditingProduct({ ...editingProduct, cutFa: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">اقلام داخل بسته (Package contents)</label>
                <input 
                  type="text" 
                  value={editingProduct.includesFa || ''}
                  placeholder="مثال: پدجاذب، پک یخ ژله‌ای، دستمال نم گیر بهداشتی"
                  onChange={(e) => setEditingProduct({ ...editingProduct, includesFa: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">ابعاد بسته ۱ کیلوگرمی</label>
                  <input 
                    type="text" 
                    value={editingProduct.dim1 || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, dim1: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">ابعاد بسته ۲ کیلوگرمی</label>
                  <input 
                    type="text" 
                    value={editingProduct.dim2 || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, dim2: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              {/* Status Badges Toggles */}
              <div className="p-3 bg-slate-900 rounded-xl space-y-2 border border-slate-800">
                <span className="text-slate-400 font-bold block mb-1">نشان‌ها و وضعیت موجودی:</span>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={editingProduct.outOfStock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, outOfStock: e.target.checked })}
                      className="accent-rose-500 rounded"
                    />
                    <span className="text-rose-400">علامت‌گذاری به عنوان ناموجود</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={editingProduct.bestseller}
                      onChange={(e) => setEditingProduct({ ...editingProduct, bestseller: e.target.checked })}
                      className="accent-amber-500 rounded"
                    />
                    <span className="text-amber-400">نشان پرفروش</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={editingProduct.isNew}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isNew: e.target.checked })}
                      className="accent-teal-500 rounded"
                    />
                    <span className="text-teal-400">نشان جدید</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button 
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs rounded-xl transition-colors"
              >
                انصراف
              </button>
              <button 
                onClick={() => handleUpdateProduct(editingProduct)}
                className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-colors"
              >
                ذخیره و اعمال
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-base font-bold text-white">QR کد بروشور دیجیتال ایناس</h3>
            <p className="text-xs text-slate-400">این کد را با دوربین گوشی اسکن کنید تا بروشور مستقیماً روی موبایل باز شود.</p>
            
            <div className="bg-white p-6 rounded-2xl inline-block shadow-inner mx-auto">
              <div className="w-48 h-48 bg-[#0b1230] rounded-lg flex flex-col items-center justify-center text-teal-300 font-mono text-xs text-center p-4 gap-2">
                <QrCode className="w-16 h-16 text-teal-400" />
                <span className="text-[10px] text-white">inas_catalog.html</span>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button 
                onClick={handleCopyLink}
                className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                <span>کپی لینک بروشور</span>
              </button>
              <button 
                onClick={() => setShowQrModal(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs rounded-xl transition-colors"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
