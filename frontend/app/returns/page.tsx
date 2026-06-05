import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'سياسة الاستبدال | أسيـل للجمال',
  description: 'سياسة الاستبدال والإرجاع لمتجر أسيـل للجمال.',
}

export default function ReturnsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="text-3xl font-bold text-ink mb-8">سياسة الاستبدال</h1>

      <div className="space-y-6 text-muted-ink leading-relaxed">
        <section className="p-5 rounded-2xl bg-sage-trust/10 border border-sage-trust/20">
          <p className="text-sage-trust font-semibold text-sm">
            رضاك يهمنا. إذا واجهت أي مشكلة مع طلبك، تواصلي معنا وسنجد حلاً مناسباً.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">حالات الاستبدال</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-success font-bold flex-shrink-0">✓</span>
              المنتج تالف عند الاستلام
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success font-bold flex-shrink-0">✓</span>
              خطأ في الطلب المُسلَّم
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success font-bold flex-shrink-0">✓</span>
              منتج مختلف عما طُلب
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">شروط الاستبدال</h2>
          <ul className="space-y-2 text-sm list-disc list-inside">
            <li>التواصل خلال 48 ساعة من استلام الطلب</li>
            <li>المنتج غير مستعمل وفي عبوته الأصلية (في حالة الخطأ في الطلب)</li>
            <li>إرفاق صورة للمنتج في حالة التلف</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">كيفية التواصل</h2>
          <p className="text-sm">
            تواصلي معنا عبر واتساب مع ذكر رقم طلبك وتفاصيل المشكلة.
            سنستجيب خلال 24 ساعة عمل.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-rose-deep hover:bg-rose-primary text-cream font-semibold text-sm transition-colors"
          >
            تواصلي معنا
          </Link>
        </section>

        <p className="text-xs text-muted-ink/60 pt-4 border-t border-border-soft">
          آخر تحديث: يونيو 2025
        </p>
      </div>
    </div>
  )
}
