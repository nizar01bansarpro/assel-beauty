import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'سياسة الخصوصية | أسيـل للجمال',
  description: 'سياسة الخصوصية لمتجر أسيـل للجمال — كيف نحمي بياناتك.',
}

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="text-3xl font-bold text-ink mb-8">سياسة الخصوصية</h1>

      <div className="prose prose-sm max-w-none space-y-6 text-muted-ink leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">المعلومات التي نجمعها</h2>
          <p>
            عند إتمام طلبك، نجمع الاسم ورقم الجوال فقط. هذه المعلومات
            تُستخدم حصراً لتأكيد الطلب والتواصل معك بشأن التوصيل.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">كيف نستخدم بياناتك</h2>
          <ul className="space-y-2 list-disc list-inside">
            <li>تأكيد الطلب والتواصل قبل الشحن</li>
            <li>تتبع الطلب وضمان التوصيل</li>
            <li>الرد على استفساراتك</li>
          </ul>
          <p>
            لا نبيع بياناتك ولا نشاركها مع أي طرف ثالث لأغراض تجارية.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">بكسلات التتبع</h2>
          <p>
            نستخدم بكسلات تسويقية (Meta, TikTok, Snapchat) لتحسين إعلاناتنا
            وفهم سلوك الزوار. هذه الأدوات تعمل وفق سياسات الخصوصية الخاصة
            بكل منصة.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">حقوقك</h2>
          <p>
            يمكنك في أي وقت طلب حذف بياناتك بالتواصل معنا عبر واتساب.
            سنستجيب لطلبك خلال 7 أيام عمل.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-ink font-bold text-lg">التواصل</h2>
          <p>
            لأي استفسار حول سياسة الخصوصية، يمكنك التواصل معنا عبر صفحة
            التواصل.
          </p>
        </section>

        <p className="text-xs text-muted-ink/60 pt-4 border-t border-border-soft">
          آخر تحديث: يونيو 2025
        </p>
      </div>
    </div>
  )
}
