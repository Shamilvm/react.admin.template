import type { Messages } from "../..";

export const auth: Messages["auth"] = {
  heroTitle: "أدِر كل شيء من مكان واحد",
  heroBody:
    "قالب لوحة تحكم احترافي مبني باستخدام React 18 وTypeScript وTanStack Query وZustand ومكونات بأسلوب shadcn/ui.",
  statComponents: "مكوّن",
  statPages: "صفحة",
  statPalettes: "لوحة ألوان",
  title: "تسجيل الدخول",
  subtitle: "مرحبًا بعودتك! أدخل بياناتك للمتابعة.",
  email: "البريد الإلكتروني",
  password: "كلمة المرور",
  rememberMe: "تذكرني",
  forgotPassword: "نسيت كلمة المرور؟",
  submit: "تسجيل الدخول",
  orContinueWith: "أو تابع باستخدام",
  demoCredentials: "بيانات تجريبية:",
  invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة. جرّب admin@example.com / admin",
  resetSentTitle: "تم إرسال رابط إعادة التعيين",
  resetSentBody: "إذا كان هناك حساب مرتبط بهذا البريد، فستصلك تعليمات إعادة التعيين.",
  socialTitle: "تسجيل الدخول عبر {provider}",
  socialBody: "تسجيل الدخول الاجتماعي غير مُفعّل في هذا العرض التجريبي. استخدم البيانات التجريبية أدناه.",
  validation: {
    email: "أدخل بريدًا إلكترونيًا صالحًا",
    passwordMin: "يجب ألا تقل كلمة المرور عن 4 أحرف",
  },
};
