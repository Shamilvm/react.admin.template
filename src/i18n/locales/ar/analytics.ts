import type { Messages } from "../..";

export const analytics: Messages["analytics"] = {
  title: "التحليلات والتقارير",
  description: "تعمّق في سلوك الزوار ومعدلات الاحتفاظ وقنوات الزيارات ونمو الشرائح.",
  range: {
    three: "3 أشهر",
    six: "6 أشهر",
    all: "الكل",
  },
  kpis: {
    pageViews: "إجمالي مشاهدات الصفحات",
    pageViewsCaption: "مقارنة بالفترة السابقة",
    visitors: "الزوار الفريدون",
    visitorsCaption: "جلسات IP النشطة",
    conversion: "معدل التحويل",
    conversionCaption: "تحويلات إتمام الشراء",
    session: "متوسط مدة الجلسة",
    sessionCaption: "متوسط الوقت على الموقع",
  },
  acquisition: {
    title: "اكتساب المستخدمين والاحتفاظ بهم",
    subtitle: "الحسابات الجديدة مقابل العائدة",
    newUsers: "مستخدمون جدد",
    returning: "عائدون",
  },
  growth: {
    title: "سرعة النمو الشهري",
    subtitle: "معدل التسرّب مقابل صافي نمو المستخدمين",
    signups: "تسجيلات جديدة",
    churned: "متسرّبون",
  },
  channels: {
    title: "قنوات الزيارات",
    subtitle: "أهم المصادر التي تجلب الزيارات",
    center: "القنوات",
    centerValue: "4 رئيسية",
    direct: "زيارات مباشرة",
    organic: "البحث العضوي",
    social: "الإحالات / التواصل",
    email: "حملات البريد",
  },
  devices: {
    title: "توزيع الأجهزة",
    subtitle: "منصات الزوار وأحجام الشاشات",
    center: "الأجهزة",
    centerValue: "3 أنواع",
    desktop: "سطح المكتب",
    mobile: "الجوال (iOS/Android)",
    tablet: "الجهاز اللوحي",
  },
  csv: {
    month: "الشهر",
    newUsers: "مستخدمون جدد",
    returning: "مستخدمون عائدون",
    churned: "متسرّبون",
  },
};
