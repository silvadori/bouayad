import { useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Scissors,
  Bookmark,
  Share2,
  Printer,
  Check,
  Calendar as CalendarIcon,
  Bell,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QuadrupleCalendarDate } from '../utils/calendars';
import { PrayerTimeData, NextPrayerInfo } from '../utils/prayerTimes';
import { BouayadDailyContent } from '../data/bouayadContent';
import { MoroccanCity } from '../data/moroccanCities';
import { soundManager } from '../utils/audio';

interface BouayadLeafProps {
  calendarData: QuadrupleCalendarDate;
  prayerTimes: PrayerTimeData;
  nextPrayer: NextPrayerInfo;
  dailyContent: BouayadDailyContent;
  currentCity: MoroccanCity;
  currentDate: Date;
  onNavigateDay: (offset: number) => void;
  onSelectDate: (date: Date) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpenNotifications?: () => void;
}

const ARABIC_TO_ENGLISH_DAY: Record<string, string> = {
  'الأحد': 'SUNDAY',
  'الإثنين': 'MONDAY',
  'الاثنين': 'MONDAY',
  'الثلاثاء': 'TUESDAY',
  'الأربعاء': 'WEDNESDAY',
  'الخميس': 'THURSDAY',
  'الجمعة': 'FRIDAY',
  'السبت': 'SATURDAY',
};

export function BouayadLeaf({
  calendarData,
  prayerTimes,
  nextPrayer,
  dailyContent,
  currentCity,
  currentDate,
  onNavigateDay,
  onSelectDate,
  isFavorite,
  onToggleFavorite,
  onOpenNotifications,
}: BouayadLeafProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isTearing, setIsTearing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const leafRef = useRef<HTMLDivElement>(null);

  const handleTearOff = () => {
    if (isTearing) return;
    setIsTearing(true);
    soundManager.playPaperTear();

    try {
      confetti({
        particleCount: 40,
        spread: 55,
        origin: { y: 0.35 },
        colors: ['#fdfcfa', '#e7decb', '#c7a76c', '#2b2a28'],
        shapes: ['square'],
        scalar: 0.85,
        gravity: 1.2,
      });
    } catch {
      // ignore
    }

    setTimeout(() => {
      onNavigateDay(1);
      setIsTearing(false);
      setIsFlipped(false);
    }, 450);
  };

  const handleShare = async () => {
    const text = `📖 اليومية العصرية لبوعياد - ${calendarData.gregorian.formattedAr}\n` +
      `📅 ${calendarData.hijri.formattedAr} | ${calendarData.fellahi.formattedAr}\n` +
      `🕌 مواقيت الصلاة في ${currentCity.nameAr} (GMT+0):\n` +
      `الفجر ${prayerTimes.fajr} · الشروق ${prayerTimes.sunrise} · الظهر ${prayerTimes.dohr} · العصر ${prayerTimes.asr} · المغرب ${prayerTimes.maghrib} · العشاء ${prayerTimes.icha}\n` +
      `✨ مثل اليوم: « ${dailyContent.proverb.textDarija} »\n` +
      `💡 حكمة اليوم: « ${dailyContent.wisdom.textAr} »` +
      (dailyContent.dailyFocus
        ? `\n🌱 نبضة اليوم: ${dailyContent.dailyFocus.titleAr} — ${dailyContent.dailyFocus.actionAr}`
        : '');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `اليومية العصرية لبوعياد - ${calendarData.gregorian.formattedAr}`,
          text,
        });
      } catch {
        // user cancel
      }
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formattedIsoDate = currentDate.toISOString().split('T')[0];
  const dayEnglish = ARABIC_TO_ENGLISH_DAY[calendarData.gregorian.dayOfWeekAr] || calendarData.gregorian.dayOfWeekFr.toUpperCase();

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center px-1 sm:px-2">

      {/* Date Navigation Bar */}
      <div className="w-full max-w-[780px] flex items-center justify-between gap-2 sm:gap-3 mb-4 sm:mb-5">
        <button
          onClick={() => onNavigateDay(-1)}
          className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 min-h-[42px] text-xs sm:text-sm font-bold bg-[#fdfcfa] dark:bg-[#221e1a] text-[#2b2a28] dark:text-stone-200 hover:text-[#9c793b] dark:hover:text-amber-300 border border-[#d9ccb4] dark:border-[#3d3428] rounded-xl shadow-2xs transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">اليوم السابق</span>
          <span className="sm:hidden">السابق</span>
        </button>

        {/* Date jumper */}
        <div className="relative flex-1 text-center">
          <button
            onClick={() => setShowDatePicker(!showDatePicker)}
            className="w-full max-w-[280px] inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 min-h-[42px] text-xs sm:text-sm font-bold text-[#22201e] dark:text-stone-100 bg-[#fdfcfa] dark:bg-[#221e1a] border border-[#cbb793] dark:border-[#44392b] rounded-xl shadow-2xs hover:border-[#9c793b] dark:hover:border-amber-400 transition-colors cursor-pointer font-amiri truncate"
            dir="rtl"
          >
            <CalendarIcon className="w-4 h-4 text-[#9c793b] dark:text-amber-400 shrink-0" />
            <span className="truncate">{calendarData.gregorian.formattedAr}</span>
          </button>

          {showDatePicker && (
            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-[#fdfcfa] dark:bg-[#221e1a] p-3 rounded-xl shadow-xl border border-[#d6c3a1] dark:border-[#3d3428] z-50 flex flex-col gap-2 min-w-[220px]">
              <label className="text-xs font-semibold text-stone-600 dark:text-stone-300 font-amiri text-right" dir="rtl">اختر تاريخاً :</label>
              <input
                type="date"
                value={formattedIsoDate}
                onChange={(e) => {
                  if (e.target.value) {
                    onSelectDate(new Date(e.target.value));
                    setShowDatePicker(false);
                  }
                }}
                className="text-xs p-2 border border-[#d6c3a1] dark:border-[#3d3428] dark:bg-[#181512] dark:text-stone-100 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#b5904c]"
              />
            </div>
          )}
        </div>

        <button
          onClick={() => onNavigateDay(1)}
          className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 min-h-[42px] text-xs sm:text-sm font-bold bg-[#fdfcfa] dark:bg-[#221e1a] text-[#2b2a28] dark:text-stone-200 hover:text-[#9c793b] dark:hover:text-amber-300 border border-[#d9ccb4] dark:border-[#3d3428] rounded-xl shadow-2xs transition-colors cursor-pointer shrink-0"
        >
          <span className="hidden sm:inline">اليوم الموالي</span>
          <span className="sm:hidden">الموالي</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Alabaster & Champagne-Gold Ephemeris Card Frame */}
      <div className="relative w-full max-w-[780px] bg-[#f7f4ed] dark:bg-[#191613] rounded-2xl p-2 sm:p-4 shadow-[0_22px_55px_-15px_rgba(35,28,18,0.14)] border border-[#dfd2bc] dark:border-[#342c22] select-none transition-colors">

        {/* Inner Crisp Ivory Sheet */}
        <div
          ref={leafRef}
          className={`relative w-full bg-[#fdfcfa] dark:bg-[#1e1b17] text-[#1e1d1b] dark:text-stone-100 rounded-xl border border-[#cbb794] dark:border-[#44392b] overflow-hidden transition-all duration-300 ${
            isTearing ? 'translate-y-8 rotate-1 opacity-0 scale-95 duration-400' : 'translate-y-0 opacity-100'
          }`}
        >
          {/* Warm Sunlit Soft Ambient Glow on Right Edge (Matching Reference Image) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(218,188,136,0.18),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(194,155,87,0.09),transparent_58%)]"
          />

          {/* Top 3-Part Ornamental Header Strip (Matching Top Band of Reference Photo) */}
          <div
            className="relative z-10 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-[#e4d8c3] dark:border-[#332b22] bg-[#faf7f0]/90 dark:bg-[#231f1a]/90 flex flex-wrap items-center justify-between gap-2 text-center"
            dir="rtl"
          >
            {/* Right: Brand Title Calligraphic Mark */}
            <div className="flex items-center gap-1.5 text-right">
              <span className="font-amiri font-black text-sm sm:text-lg text-[#262523] dark:text-amber-200 tracking-wide">
                اليومية العصرية لبوعياد
              </span>
            </div>

            {/* Center: Notched Arch Title Badge ("التقويم الهجري والمغربي") */}
            <div className="px-4 sm:px-6 py-0.5 sm:py-1 rounded-full border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#1b1814] shadow-2xs">
              <span className="font-amiri font-black text-sm sm:text-base text-[#2b2a28] dark:text-amber-300">
                التقويم الهجري والمغربي
              </span>
            </div>

            {/* Left: Blessing Calligraphy */}
            <div className="hidden xs:block sm:block text-left">
              <span className="font-amiri font-bold text-xs sm:text-base text-[#262523] dark:text-stone-200">
                اللهم صل على محمد وآل محمد
              </span>
            </div>
          </div>

          {/* Card Content Body */}
          <div className="relative z-10 min-h-[500px] sm:min-h-[560px]">
            {!isFlipped ? (
              /* ================= FRONT SIDE (الوجه) ================= */
              <div className="flex flex-col animate-fadeIn font-amiri">

                {/* 1. HERO SPLIT: Monumental Day Name (Right) + Gold Ornament (Center) + Dual Date Capsules (Left) */}
                <div
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 sm:gap-5 px-4 sm:px-7 py-4 sm:py-6 border-b border-[#e4d8c3] dark:border-[#332b22]"
                  dir="rtl"
                >
                  {/* Right Column (5 cols): Monumental Arabic Day + Dark Charcoal Day Banner */}
                  <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
                    <div className="text-5xl sm:text-6xl lg:text-[72px] font-amiri font-black text-[#1d1c1a] dark:text-stone-50 leading-[1.05] tracking-normal drop-shadow-2xs">
                      {calendarData.gregorian.dayOfWeekAr}
                    </div>

                    {/* Signature Dark Charcoal Bar (SUNDAY / DIMANCHE) */}
                    <div className="mt-2.5 w-full max-w-[235px] bg-[#2c2b29] dark:bg-amber-400/15 text-white dark:text-amber-200 border border-transparent dark:border-amber-400/35 rounded-md py-1.5 px-4 shadow-xs">
                      <span className="font-sans text-xs sm:text-sm font-bold tracking-[0.28em] uppercase block whitespace-nowrap">
                        {dayEnglish}
                      </span>
                    </div>

                    {/* Clean Unboxed City & Moon Metadata */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-amiri font-bold">
                      <span>{currentCity.nameAr}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans text-[11px]">GMT+0</span>
                      <span aria-hidden="true">·</span>
                      <span title={`طور القمر: ${calendarData.moonPhase.phaseNameAr}`}>
                        {calendarData.moonPhase.emoji} {calendarData.moonPhase.phaseNameAr}
                      </span>
                    </div>

                    {calendarData.gregorian.isHoliday && (
                      <div className="mt-1.5 text-xs sm:text-sm font-bold text-[#9a7230] dark:text-amber-300">
                        ★ {calendarData.gregorian.holidayName}
                      </div>
                    )}
                  </div>

                  {/* Center Column (1 col): Symmetrical Vertical Gold Arabesque Flourish */}
                  <div className="hidden md:flex md:col-span-1 items-center justify-center" aria-hidden="true">
                    <svg
                      viewBox="0 0 48 160"
                      className="w-9 h-36 text-[#c29b57] dark:text-amber-500/70"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    >
                      {/* Central Vertical Axis & Three Rings */}
                      <line x1="24" y1="8" x2="24" y2="66" opacity="0.65" />
                      <circle cx="24" cy="80" r="5" />
                      <circle cx="14" cy="80" r="2.5" />
                      <circle cx="34" cy="80" r="2.5" />
                      <line x1="24" y1="94" x2="24" y2="152" opacity="0.65" />
                      {/* Top Scrolls */}
                      <path d="M24 64 C10 56, 8 40, 18 32 C24 27, 16 18, 24 12" />
                      <path d="M24 64 C38 56, 40 40, 30 32 C24 27, 32 18, 24 12" />
                      <path d="M24 48 C14 44, 14 34, 21 30" opacity="0.7" />
                      <path d="M24 48 C34 44, 34 34, 27 30" opacity="0.7" />
                      {/* Bottom Scrolls */}
                      <path d="M24 96 C10 104, 8 120, 18 128 C24 133, 16 142, 24 148" />
                      <path d="M24 96 C38 104, 40 120, 30 128 C24 133, 32 142, 24 148" />
                      <path d="M24 112 C14 116, 14 126, 21 130" opacity="0.7" />
                      <path d="M24 112 C34 116, 34 126, 27 130" opacity="0.7" />
                    </svg>
                  </div>

                  {/* Left Column (6 cols): Stacked Hijri & Gregorian Gold-Rimmed Capsules */}
                  <div className="md:col-span-6 flex flex-col gap-2.5">
                    {/* Top Capsule: HIJRI DATE */}
                    <div className="rounded-xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#24201b] px-3 sm:px-4 py-2 flex items-center justify-between gap-2.5 shadow-[0_2px_10px_rgba(160,130,80,0.06)]">
                      {/* Double-ringed Gold & Charcoal Day Circle */}
                      <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-full border-2 border-[#c29b57] p-0.5 shrink-0 flex items-center justify-center">
                        <div className="w-full h-full rounded-full border border-[#2b2a28]/45 dark:border-amber-400/40 bg-[#fcfaf5] dark:bg-[#191613] flex items-center justify-center">
                          <span className="font-sans text-2xl sm:text-3xl font-bold tabular-nums text-[#1e1d1b] dark:text-amber-200 leading-none">
                            {calendarData.hijri.day}
                          </span>
                        </div>
                      </div>

                      {/* Arabic Month Name */}
                      <div className="flex-1 text-center px-1">
                        <span className="font-amiri text-xl sm:text-2xl font-black text-[#1e1d1b] dark:text-stone-100 block leading-tight">
                          {calendarData.hijri.monthAr}
                        </span>
                      </div>

                      {/* Latin Month & Hijri Year */}
                      <div className="text-left shrink-0">
                        <span className="font-sans text-[11px] sm:text-xs font-bold tracking-wider uppercase text-stone-600 dark:text-stone-300 block">
                          {calendarData.hijri.monthFr}
                        </span>
                        <span className="font-sans text-base sm:text-lg font-black text-[#1d1c1a] dark:text-amber-300 tabular-nums block leading-tight mt-0.5">
                          {calendarData.hijri.year} هـ
                        </span>
                      </div>
                    </div>

                    {/* Bottom Capsule: GREGORIAN DATE */}
                    <div className="rounded-xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#24201b] px-3 sm:px-4 py-2 flex items-center justify-between gap-2.5 shadow-[0_2px_10px_rgba(160,130,80,0.06)]">
                      {/* Double-ringed Gold & Charcoal Day Circle */}
                      <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-full border-2 border-[#c29b57] p-0.5 shrink-0 flex items-center justify-center">
                        <div className="w-full h-full rounded-full border border-[#2b2a28]/45 dark:border-amber-400/40 bg-[#fcfaf5] dark:bg-[#191613] flex items-center justify-center">
                          <span className="font-sans text-2xl sm:text-3xl font-bold tabular-nums text-[#1e1d1b] dark:text-amber-200 leading-none">
                            {calendarData.gregorian.day}
                          </span>
                        </div>
                      </div>

                      {/* Arabic Month Name */}
                      <div className="flex-1 text-center px-1">
                        <span className="font-amiri text-xl sm:text-2xl font-black text-[#1e1d1b] dark:text-stone-100 block leading-tight">
                          {calendarData.gregorian.monthAr}
                        </span>
                      </div>

                      {/* Latin Month & Gregorian Year */}
                      <div className="text-left shrink-0">
                        <span className="font-sans text-[11px] sm:text-xs font-bold tracking-wider uppercase text-stone-600 dark:text-stone-300 block">
                          {calendarData.gregorian.monthFr}
                        </span>
                        <span className="font-sans text-base sm:text-lg font-black text-[#1d1c1a] dark:text-amber-300 tabular-nums block leading-tight mt-0.5">
                          {calendarData.gregorian.year} م
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1B. DEDICATED FELLAHI, MANZILAH & AMAZIGH DATES RIBBON (High-Contrast & Unwrapped) */}
                <div
                  className="px-4 sm:px-7 py-3.5 border-b border-[#e4d8c3] dark:border-[#332b22] bg-[#faf7f0]/80 dark:bg-[#1a1714]/85"
                  dir="rtl"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 items-stretch">
                    {/* Fellahi Agricultural Date */}
                    <div className="rounded-xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#231f1a] px-3 py-2.5 text-center shadow-[0_2px_8px_rgba(160,130,80,0.06)] flex flex-col justify-center">
                      <span className="text-xs font-bold text-[#9c793b] dark:text-[#f3d692] block">
                        التقويم الفلاحي
                      </span>
                      <span className="font-amiri text-lg sm:text-xl font-black text-[#1d1c1a] dark:text-stone-50 mt-0.5 leading-snug">
                        {calendarData.fellahi.formattedAr}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-400 mt-0.5">
                        {calendarData.fellahi.seasonNameAr}
                      </span>
                    </div>

                    {/* Highlighted Agricultural Manzilah (Center Stage) */}
                    <div className="col-span-2 sm:col-span-1 order-first sm:order-none rounded-xl border border-[#c29b57] dark:border-[#f3d692]/45 bg-[#2c2b29] dark:bg-[#2a241b] px-3.5 py-2.5 text-center shadow-sm flex flex-col justify-center">
                      <span className="text-xs font-bold text-[#e3c78d] dark:text-[#f3d692] block">
                        المنزلة الفلاحية
                      </span>
                      <span className="font-amiri text-xl sm:text-2xl font-black text-[#f3d692] dark:text-amber-200 mt-0.5 leading-snug">
                        منزلة {calendarData.fellahi.manzilah.nameAr}
                      </span>
                      <span className="text-[11px] sm:text-xs font-semibold text-stone-200 dark:text-stone-300 mt-0.5">
                        نجم: {calendarData.fellahi.manzilah.starAr}
                      </span>
                    </div>

                    {/* Amazigh Millennial Date */}
                    <div className="rounded-xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#231f1a] px-3 py-2.5 text-center shadow-[0_2px_8px_rgba(160,130,80,0.06)] flex flex-col justify-center">
                      <span className="text-xs font-bold text-[#9c793b] dark:text-[#f3d692] block">
                        التقويم الأمازيغي
                      </span>
                      <span className="font-amiri text-lg sm:text-xl font-black text-[#1d1c1a] dark:text-stone-50 mt-0.5 leading-snug">
                        {calendarData.amazigh.formattedAr}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-400 mt-0.5 tracking-wide">
                        {calendarData.amazigh.monthTifinagh}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. HORIZONTAL GOLD-FRAMED INVOCATION / QURAN BAND (Matching "الدعاء" Row) */}
                <div
                  className="px-4 sm:px-7 py-3 border-b border-[#e4d8c3] dark:border-[#332b22] flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4"
                  dir="rtl"
                >
                  <div className="shrink-0 text-center sm:text-right">
                    <span className="font-amiri text-2xl sm:text-3xl font-black text-[#1d1c1a] dark:text-amber-300 block leading-none">
                      آية اليوم
                    </span>
                    <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 block mt-0.5">
                      {dailyContent.quran.surahAr} · آية {dailyContent.quran.ayahNumber}
                    </span>
                  </div>

                  <div className="flex-1 w-full rounded-xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/90 dark:bg-[#231f1a] px-4 py-2.5 text-center shadow-[0_2px_8px_rgba(160,130,80,0.05)]">
                    <p className="font-amiri text-lg sm:text-xl font-black text-[#1d1c1a] dark:text-stone-50 leading-relaxed">
                      « {dailyContent.quran.verseAr} »
                    </p>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 font-semibold mt-1 leading-relaxed">
                      {dailyContent.quran.reflectionAr}
                    </p>
                  </div>
                </div>

                {/* 3. MOROCCAN PRAYER TIMES RIBBON (Harmonized Alabaster & Charcoal) */}
                <div
                  className="px-4 sm:px-7 py-3 border-b border-[#e4d8c3] dark:border-[#332b22] bg-[#faf7f0]/60 dark:bg-[#191613]/70"
                  dir="rtl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">
                    <span className="flex items-center gap-1.5 font-black text-[#1d1c1a] dark:text-stone-100">
                      <span>مواقيت الصلاة ({currentCity.nameAr})</span>
                      <span aria-hidden="true" className="text-[#b5904c]">·</span>
                      <span className="font-sans text-[11px] text-stone-500 dark:text-stone-400">GMT+0</span>
                    </span>
                    <span className="text-[#8a6522] dark:text-amber-300 font-black">
                      الصلاة القادمة: {nextPrayer.nameAr} ({nextPrayer.remainingFormatted})
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2 text-center">
                    {[
                      { label: 'الفجر', time: prayerTimes.fajr },
                      { label: 'الشروق', time: prayerTimes.sunrise },
                      { label: 'الظهر', time: prayerTimes.dohr },
                      { label: 'العصر', time: prayerTimes.asr },
                      { label: 'المغرب', time: prayerTimes.maghrib },
                      { label: 'العشاء', time: prayerTimes.icha },
                    ].map((prayer) => {
                      const isActive = nextPrayer.nameAr === prayer.label;
                      return (
                        <div
                          key={prayer.label}
                          className={`py-1.5 px-2 rounded-lg border transition-colors ${
                            isActive
                              ? 'bg-[#2c2b29] text-[#f3d692] border-[#2c2b29] dark:bg-amber-400/20 dark:text-amber-200 dark:border-amber-400/50 shadow-xs'
                              : 'bg-white/90 dark:bg-[#231f1a] text-[#22201e] dark:text-stone-200 border-[#e2d6c0] dark:border-[#383026]'
                          }`}
                        >
                          <span className={`block text-xs sm:text-sm font-amiri font-black ${isActive ? 'text-white dark:text-amber-100' : 'text-stone-700 dark:text-stone-300'}`}>
                            {prayer.label}
                          </span>
                          <span className="font-mono tabular-nums text-xs sm:text-sm font-extrabold block mt-0.5">
                            {prayer.time}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. LOWER ASYMMETRIC 2-COLUMN SPLIT (Matching Hadith Main Card + Wisdom & Tear-Off Sidebar) */}
                <div
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 px-4 sm:px-7 py-5"
                  dir="rtl"
                >
                  {/* Right Narrow Column (4 cols in RTL): Tear-off Calendar Illustration + Wisdom Reminder ("تذكرة المتقين") */}
                  <div className="md:col-span-4 order-2 md:order-1 rounded-2xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#231f1a] p-4 flex flex-col items-center justify-between text-center shadow-[0_2px_10px_rgba(160,130,80,0.05)]">
                    {/* Interactive Flat Vector Illustration of Hand Tearing Calendar Page */}
                    <button
                      type="button"
                      onClick={handleTearOff}
                      title="اضغط هنا لقطع الورقة والانتقال لليوم الموالي"
                      className="group cursor-pointer focus-visible:outline-hidden mb-1 transition-transform hover:scale-105 active:scale-95"
                    >
                      <svg viewBox="0 0 120 90" className="w-24 h-18 sm:w-28 sm:h-20 mx-auto" aria-hidden="true">
                        {/* Wall Calendar Backing */}
                        <rect x="22" y="16" width="52" height="62" rx="4" fill="#e5e2dc" stroke="#b8b1a5" strokeWidth="1.5" />
                        {/* Crimson Calendar Header */}
                        <rect x="22" y="16" width="52" height="12" rx="3" fill="#9c793b" />
                        {/* Calendar Grid Dots */}
                        <g fill="#c9c2b6">
                          <rect x="28" y="34" width="8" height="6" rx="1" />
                          <rect x="39" y="34" width="8" height="6" rx="1" />
                          <rect x="50" y="34" width="8" height="6" rx="1" />
                          <rect x="61" y="34" width="8" height="6" rx="1" />
                          <rect x="28" y="44" width="8" height="6" rx="1" />
                          <rect x="39" y="44" width="8" height="6" rx="1" />
                          <rect x="50" y="44" width="8" height="6" rx="1" />
                          <rect x="61" y="44" width="8" height="6" rx="1" />
                          <rect x="28" y="54" width="8" height="6" rx="1" />
                          <rect x="39" y="54" width="8" height="6" rx="1" />
                          <rect x="50" y="54" width="8" height="6" rx="1" fill="#2c2b29" />
                          <rect x="61" y="54" width="8" height="6" rx="1" />
                        </g>
                        {/* Peeling Page */}
                        <path
                          d="M22 28 L74 28 C78 44, 82 54, 86 58 L36 46 C29 41, 24 34, 22 28 Z"
                          fill="#ffffff"
                          stroke="#d6c8b0"
                          strokeWidth="1.2"
                          className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-0.5"
                        />
                        {/* Hand & Sleeve Pulling Page */}
                        <path d="M84 44 L94 37 L102 45 L91 53 Z" fill="#eab68a" />
                        <path d="M93 38 L112 22 L118 30 L100 46 Z" fill="#2c2b29" />
                        <rect x="92" y="37" width="4" height="10" rx="1" transform="rotate(-40 94 42)" fill="#f4efe6" />
                      </svg>
                    </button>

                    {/* Top Ornamental Bracket */}
                    <div className="text-[#c29b57] dark:text-amber-400/70 my-1" aria-hidden="true">
                      <svg viewBox="0 0 120 18" className="w-24 h-4 mx-auto" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <path d="M10 14 C28 14, 38 4, 60 4 C82 4, 92 14, 110 14" />
                        <circle cx="60" cy="11" r="2.2" fill="currentColor" />
                      </svg>
                    </div>

                    {/* Wisdom Text */}
                    <div className="my-1 px-1">
                      <p className="font-amiri text-lg sm:text-xl font-black text-[#1d1c1a] dark:text-stone-50 leading-loose">
                        « {dailyContent.wisdom.textAr} »
                      </p>
                    </div>

                    {/* Bottom Ornamental Bracket */}
                    <div className="text-[#c29b57] dark:text-amber-400/70 my-1" aria-hidden="true">
                      <svg viewBox="0 0 120 18" className="w-24 h-4 mx-auto" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <path d="M10 4 C28 4, 38 14, 60 14 C82 14, 92 4, 110 4" />
                        <circle cx="60" cy="7" r="2.2" fill="currentColor" />
                      </svg>
                    </div>

                    <div className="mt-1 flex flex-col items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-stone-600 dark:text-stone-300">
                        — {dailyContent.wisdom.authorAr}
                      </span>

                      {onOpenNotifications && (
                        <button
                          type="button"
                          onClick={onOpenNotifications}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#8c6723] dark:text-amber-300 hover:underline cursor-pointer py-1 px-2"
                        >
                          <Bell className="w-3.5 h-3.5" />
                          <span>تذكير يومي</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Left Wide Column (8 cols in RTL): Hadith of the Day + Moroccan Proverb */}
                  <div className="md:col-span-8 order-1 md:order-2 rounded-2xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#231f1a] p-4 sm:p-5 pt-6 relative shadow-[0_2px_10px_rgba(160,130,80,0.05)] flex flex-col justify-between mt-2 md:mt-0">
                    {/* Top Overlapping Arch Tab ("الحديث النبوي") */}
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#fdfcfa] dark:bg-[#1e1b17] border border-[#cbb794] dark:border-[#4c3f30] rounded-t-xl rounded-b-sm px-5 py-0.5 shadow-2xs">
                      <span className="font-amiri text-base sm:text-lg font-black text-[#1d1c1a] dark:text-amber-300 whitespace-nowrap">
                        الحديث النبوي
                      </span>
                    </div>

                    {/* Hadith Narrator */}
                    <div className="text-right text-xs sm:text-sm font-bold text-stone-700 dark:text-stone-300 mb-2">
                      {dailyContent.hadith.narratorAr}
                    </div>

                    {/* Inner Rounded Hairline Frame for Main Hadith */}
                    <div className="rounded-2xl border border-[#dcd4c5] dark:border-[#3c342a] bg-[#fdfcfa] dark:bg-[#191613] px-4 py-5 sm:py-6 text-center shadow-2xs">
                      <p className="font-amiri text-xl sm:text-2xl lg:text-[26px] font-black text-[#1d1c1a] dark:text-stone-50 leading-relaxed">
                        « {dailyContent.hadith.textAr} »
                      </p>
                    </div>

                    {/* Source Attribution */}
                    <div className="text-left text-xs sm:text-sm font-bold text-stone-600 dark:text-stone-400 mt-2">
                      {dailyContent.hadith.sourceAr}
                    </div>

                    {/* Moroccan Proverb Cleanly Integrated Below */}
                    <div className="mt-3 pt-3 border-t border-[#e7dcc7] dark:border-[#342c22] text-right">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-stone-600 dark:text-stone-400 mb-1">
                        <span className="text-[#8a6522] dark:text-amber-300 font-black">مثل شعبي مغربي</span>
                        <span>حكمة الأجداد</span>
                      </div>
                      <p className="font-amiri text-lg sm:text-xl font-black text-[#1d1c1a] dark:text-stone-100 leading-relaxed">
                        « {dailyContent.proverb.textDarija} »
                      </p>
                      <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 font-semibold mt-0.5 leading-relaxed">
                        المغزى: {dailyContent.proverb.meaningAr}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              /* ================= BACK SIDE (ظهر الورقة / القفا) ================= */
              <div className="flex flex-col h-full animate-fadeIn font-amiri text-right px-4 sm:px-7 py-5 space-y-4" dir="rtl">

                {/* Back Header */}
                <div className="pb-3 border-b border-[#e4d8c3] dark:border-[#332b22] flex items-center justify-between text-sm sm:text-base font-black">
                  <span className="text-stone-500 dark:text-stone-400">ظهر الورقة</span>
                  <span className="text-lg sm:text-xl text-[#1d1c1a] dark:text-amber-300">
                    فوائد وثقافة مغربية
                  </span>
                  <span className="text-stone-700 dark:text-stone-200">{calendarData.gregorian.day} {calendarData.gregorian.monthAr}</span>
                </div>

                {/* 1. Herbal Remedy */}
                <div className="rounded-2xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#231f1a] p-4 shadow-[0_2px_8px_rgba(160,130,80,0.05)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#ece3d2] dark:border-[#342c22]">
                    <span className="text-base sm:text-lg font-black text-[#1d1c1a] dark:text-stone-100">
                      🌿 {dailyContent.healthTip.titleAr}
                    </span>
                    <span className="text-xs font-bold text-[#8a6522] dark:text-amber-300">
                      {dailyContent.healthTip.categoryAr}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed font-semibold">
                    {dailyContent.healthTip.descriptionAr}
                  </p>
                  {dailyContent.healthTip.remedyNameAr && (
                    <div className="mt-2 text-xs sm:text-sm font-black text-[#8a6522] dark:text-amber-300">
                      العنصر الفعال: {dailyContent.healthTip.remedyNameAr}
                    </div>
                  )}
                </div>

                {/* 2. Domestic Tip */}
                <div className="rounded-2xl border border-[#cbb794] dark:border-[#4c3f30] bg-white/95 dark:bg-[#231f1a] p-4 shadow-[0_2px_8px_rgba(160,130,80,0.05)]">
                  <div className="text-base sm:text-lg font-black text-[#1d1c1a] dark:text-stone-100 pb-2 mb-2 border-b border-[#ece3d2] dark:border-[#342c22]">
                    💡 {dailyContent.homeTip.titleAr}
                  </div>
                  <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed font-semibold">
                    {dailyContent.homeTip.descriptionAr}
                  </p>
                </div>

                {/* 3. Daily Focus (نبضة اليوم) */}
                {dailyContent.dailyFocus && (
                  <div className="rounded-2xl border border-[#cbb794] dark:border-[#4c3f30] bg-[#faf6ec] dark:bg-[#251f18] p-4 shadow-[0_2px_8px_rgba(160,130,80,0.05)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#ece3d2] dark:border-[#342c22]">
                      <span className="text-base sm:text-lg font-black text-[#1d1c1a] dark:text-stone-100">
                        🌱 نبضة اليوم: {dailyContent.dailyFocus.titleAr}
                      </span>
                      <span className="text-xs font-bold text-[#8a6522] dark:text-amber-300">
                        جديد كل يوم
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed font-semibold">
                      {dailyContent.dailyFocus.actionAr}
                    </p>
                  </div>
                )}

                {/* 4. Moroccan Historical Event */}
                {dailyContent.historyEvent && (
                  <div className="rounded-2xl border border-[#cbb794] dark:border-[#4c3f30] bg-[#faf6ec] dark:bg-[#251f18] p-4 shadow-[0_2px_8px_rgba(160,130,80,0.05)]">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-bold pb-2 mb-2 border-b border-[#e8dcc6] dark:border-[#383026]">
                      <span className="text-[#8a6522] dark:text-amber-300 text-sm sm:text-base font-black">
                        🇲🇦 حدث في مثل هذا اليوم في تاريخ المغرب
                      </span>
                      <span className="font-mono text-stone-700 dark:text-stone-300 font-bold">
                        {dailyContent.historyEvent.yearAr}
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-black text-[#1d1c1a] dark:text-stone-100">
                      {dailyContent.historyEvent.titleAr}
                    </h4>
                    <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed mt-1 font-semibold">
                      {dailyContent.historyEvent.descriptionAr}
                    </p>
                  </div>
                )}

                {/* 4. Moon Phase & Manzilah */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Moon Phase */}
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white/95 dark:bg-[#231f1a] border border-[#cbb794] dark:border-[#4c3f30]">
                    <div className="relative shrink-0 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#faf6ec] dark:bg-amber-400/10 border border-[#cbb794] dark:border-amber-400/30">
                      <span className="text-3xl sm:text-4xl opacity-75 dark:opacity-80 select-none">
                        {calendarData.moonPhase.emoji}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="block text-xs text-stone-500 dark:text-stone-400 font-bold">
                        طَوْرُ القَمَر
                      </span>
                      <span className="block font-black text-[#1d1c1a] dark:text-stone-100 text-sm sm:text-base truncate">
                        {calendarData.moonPhase.phaseNameAr}
                      </span>
                      <div className="flex items-center gap-2 mt-1 text-xs text-stone-700 dark:text-stone-300 font-bold">
                        <span className="text-[#8a6522] dark:text-amber-400 font-black">الضوء:</span>
                        <span className="font-mono tabular-nums font-black">{calendarData.moonPhase.illumination}%</span>
                        <div className="flex-1 max-w-[65px] h-1.5 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#c29b57] dark:bg-amber-400 rounded-full"
                            style={{ width: `${calendarData.moonPhase.illumination}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Agricultural Manzilah */}
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white/95 dark:bg-[#231f1a] border border-[#cbb794] dark:border-[#4c3f30]">
                    <div className="relative shrink-0 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#faf6ec] dark:bg-amber-400/10 border border-[#cbb794] dark:border-amber-400/30">
                      <span className="text-2xl sm:text-3xl opacity-85 select-none">🌾</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="block text-xs text-stone-500 dark:text-stone-400 font-bold">
                        المنزلة الفلاحية الحالية
                      </span>
                      <span className="block font-black text-[#8a6522] dark:text-amber-300 text-sm sm:text-base truncate">
                        منزلة {calendarData.fellahi.manzilah.nameAr}
                      </span>
                      <span className="text-xs text-stone-700 dark:text-stone-300 font-bold italic line-clamp-1 block mt-0.5">
                        « {calendarData.fellahi.manzilah.proverbAr} »
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5. Wisdom Reminder */}
                <div className="pt-3 border-t border-[#e4d8c3] dark:border-[#332b22] text-center">
                  <p className="font-amiri text-xl sm:text-2xl font-black text-[#1d1c1a] dark:text-stone-100 leading-relaxed">
                    « {dailyContent.wisdom.textAr} »
                  </p>
                  <span className="block text-sm text-stone-600 dark:text-stone-300 font-bold mt-1">
                    — {dailyContent.wisdom.authorAr}
                  </span>

                  {onOpenNotifications && (
                    <button
                      type="button"
                      onClick={onOpenNotifications}
                      className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 rounded-lg text-xs font-bold bg-[#faf6ec] hover:bg-[#efe6d2] text-[#2b2a28] dark:bg-[#25201b] dark:text-amber-300 border border-[#cbb794] dark:border-[#44392b] transition-colors cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5 text-[#9c793b] dark:text-amber-400" />
                      <span>تفعيل إشعار يومي بهذه الحكمة</span>
                    </button>
                  )}
                </div>

              </div>
            )}
          </div>

          {/* Card Bottom Strip (Matching "ساهموا في نشر هذه البطاقة فالدال على الخير كفاعله") */}
          <div
            className="relative z-10 px-4 sm:px-7 py-2.5 border-t border-[#e4d8c3] dark:border-[#332b22] bg-[#faf7f0]/90 dark:bg-[#231f1a]/90 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-stone-600 dark:text-stone-400 font-amiri font-semibold"
            dir="rtl"
          >
            <span>اليومية العصرية لبوعياد · التقويم المغربي الأصيل</span>
            <span>ساهموا في نشر هذه البطاقة فالدال على الخير كفاعله</span>
          </div>
        </div>

        {/* Interactive Toolbar Directly Beneath the Card Sheet */}
        <div className="mt-3.5 sm:mt-4 flex flex-col gap-2.5">
          {/* Primary Row: Flip & Tear Off */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-3 w-full">
            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="order-1 flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-[#2c2b29] hover:bg-[#1f1e1c] dark:bg-[#2c2823] dark:hover:bg-[#38322b] text-[#f5e1b8] font-black text-base sm:text-lg rounded-xl border border-[#4a4742] dark:border-[#524637] transition-all cursor-pointer font-amiri active:scale-98 shadow-sm min-h-[46px]"
              title="قلب الورقة لمشاهدة الوجه أو الظهر"
            >
              <RotateCw className="w-5 h-5 text-[#d7b573] shrink-0" />
              <span>{isFlipped ? 'مشاهدة الوجه' : 'مشاهدة القفا (الظهر)'}</span>
            </button>

            <button
              onClick={handleTearOff}
              className="order-2 flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-[#d4b06a] to-[#b88f44] hover:from-[#dfbe7b] hover:to-[#c49b50] text-[#1d1b18] font-black text-base sm:text-lg rounded-xl shadow-sm transition-all cursor-pointer font-amiri active:scale-98 border border-[#c7a158] min-h-[46px]"
              title="اقتلاع الورقة للمرور لليوم الموالي"
            >
              <Scissors className="w-5 h-5 shrink-0" />
              <span>قطع الورقة</span>
            </button>
          </div>

          {/* Secondary Utility Actions */}
          <div className="flex items-center justify-center gap-2 text-xs">
            <button
              onClick={onToggleFavorite}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 border rounded-xl transition-colors cursor-pointer font-amiri text-xs sm:text-sm font-bold min-h-[40px] ${
                isFavorite
                  ? 'bg-[#2c2b29] text-[#f3d692] border-[#2c2b29] dark:bg-amber-400/20 dark:text-amber-200 dark:border-amber-400/40'
                  : 'bg-[#fdfcfa] dark:bg-[#231f1a] hover:bg-stone-100 dark:hover:bg-[#2c2720] text-[#2b2a28] dark:text-stone-200 border-[#d6c3a1] dark:border-[#3e3429]'
              }`}
              title="حفظ هذه الورقة في المفضلة"
            >
              <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#f3d692] text-[#f3d692]' : 'text-[#9c793b] dark:text-amber-400'}`} />
              <span>{isFavorite ? 'محفوظة' : 'حفظ'}</span>
            </button>

            <button
              onClick={handleShare}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-[#fdfcfa] dark:bg-[#231f1a] hover:bg-stone-100 dark:hover:bg-[#2c2720] text-[#2b2a28] dark:text-stone-200 border border-[#d6c3a1] dark:border-[#3e3429] rounded-xl transition-colors cursor-pointer font-amiri text-xs sm:text-sm font-bold min-h-[40px]"
              title="مشاركة الورقة"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-[#9c793b] dark:text-amber-400" />}
              <span>{copied ? 'تم النسخ !' : 'مشاركة'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-[#fdfcfa] dark:bg-[#231f1a] hover:bg-stone-100 dark:hover:bg-[#2c2720] text-[#2b2a28] dark:text-stone-200 border border-[#d6c3a1] dark:border-[#3e3429] rounded-xl transition-colors cursor-pointer font-amiri text-xs sm:text-sm font-bold min-h-[40px]"
              title="طباعة الورقة"
            >
              <Printer className="w-3.5 h-3.5 text-[#9c793b] dark:text-amber-400" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

      </div>

      {/* Cultural Heritage Footnote */}
      <div className="mt-6 text-center text-xs text-stone-600 dark:text-stone-400 max-w-lg px-2" dir="rtl">
        <p className="font-amiri text-sm sm:text-base font-bold text-stone-700 dark:text-stone-300">
          « اليومية العصرية لبوعياد » إرث ثقافي مغربي أصيل يزين بيوت المغاربة منذ عقود خلت.
        </p>
      </div>

    </div>
  );
}
