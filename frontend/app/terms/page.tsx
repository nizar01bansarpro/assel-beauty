import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'شروط الاستخدام | أسيـل للجمال',
  description: 'شروط الاستخدام لمتجر أسيـل للجمال.',
}

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="text-3xl font-bold text-ink mb-8">شروط الاستخدام</h1>

      <div className="space-y-6 text-muted-ink leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">قبول الشروط</h2>
          <p className="text-sm">
            باستخدامك لموقع أسيـل للجمال وإتمام أي طلب، فأنت توافق على هذه
            الشروط والأحكام.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">الطلبات والدفع</h2>
          <ul className="space-y-2 text-sm list-disc list-inside">
            <li>جميع الطلبات تتم بنظام الدفع عند الاستلام داخل المغرب</li>
            <li>يتم التحقق من الطلب عبر الهاتف قبل الشحن</li>
            <li>الأسعار بالدرهم المغربي وشاملة للتوصيل حسب المنطقة</li>
            <li>يحق لنا رفض الطلب في حالة عدم التمكن من التواصل للتأكيد</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">المنتجات والمعلومات</h2>
          <p className="text-sm">
            المعلومات المقدمة على الموقع هي لأغراض إعلامية فقط. لا تُشكل
            نصيحة طبية أو علاجية. نتائج الاستخدام تختلف من شخص لآخر.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">حدود المسؤولية</h2>
          <p className="text-sm">
            أسيـل للجمال غير مسؤولة عن أي ضرر ناتج عن استخدام المنتجات
            بشكل مخالف للتعليمات. يُنصح بإجراء اختبار حساسية قبل الاستخدام
            الكامل.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">القانون المطبق</h2>
          <p className="text-sm">
            تخضع هذه الشروط للقانون المغربي. أي نزاع يُحل بالتفاوض الودي
            أولاً، ثم عبر الجهات القضائية المختصة في المغرب.
          </p>
        </section>

        <p className="text-xs text-muted-ink/60 pt-4 border-t border-border-soft">
          آخر تحديث: يونيو 2025
        </p>
      </div>
    </div>
  )
}
