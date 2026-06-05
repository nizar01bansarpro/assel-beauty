import type { Metadata } from 'next'
import { MessageCircle, Clock, ShieldCheck } from 'lucide-react'

export const metadata: Metadata = {
  title: 'تواصل معنا | أسيـل للجمال',
  description: 'تواصلي مع فريق أسيـل للجمال عبر واتساب للاستفسار عن طلباتك أو أي سؤال.',
}

export default function ContactPage() {
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL ?? 'https://wa.me/212000000000'

  return (
    <>
      {/* Header */}
      <section className="bg-cream py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-ink mb-4">
            تواصلي معنا
          </h1>
          <p className="text-muted-ink text-base sm:text-lg">
            فريقنا جاهز للإجابة على أسئلتك ومساعدتك في طلباتك
          </p>
        </div>
      </section>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {/* WhatsApp card */}
        <div className="p-6 rounded-2xl bg-success/5 border border-success/20 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center mx-auto">
            <MessageCircle className="w-7 h-7 text-success" />
          </div>
          <h2 className="text-ink font-bold text-xl">واتساب</h2>
          <p className="text-muted-ink text-sm leading-relaxed">
            أسرع طريقة للتواصل معنا. نرد عادةً خلال ساعات قليلة.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 py-3.5 px-8 rounded-xl bg-success hover:bg-success/90 text-white font-bold text-base transition-colors shadow-md shadow-success/20"
          >
            <MessageCircle className="w-5 h-5" />
            تواصلي عبر واتساب
          </a>
        </div>

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-blush-bg border border-border-soft">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-rose-deep" />
              <h3 className="text-ink font-bold text-sm">ساعات العمل</h3>
            </div>
            <p className="text-muted-ink text-sm leading-relaxed">
              الإثنين — السبت
              <br />
              9:00 صباحاً — 9:00 مساءً (بتوقيت المغرب)
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-blush-bg border border-border-soft">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-sage-trust" />
              <h3 className="text-ink font-bold text-sm">متابعة الطلبات</h3>
            </div>
            <p className="text-muted-ink text-sm leading-relaxed">
              لمتابعة طلبك أو الاستفسار عن التوصيل، تواصلي معنا بذكر رقم
              طلبك.
            </p>
          </div>
        </div>

        {/* Notice */}
        <div className="p-4 rounded-xl bg-rose-soft/30 border border-border-soft text-center">
          <p className="text-muted-ink text-sm">
            نحن هنا لمساعدتك في اختيار المنتج المناسب، متابعة طلبك، أو
            حل أي استفسار.
          </p>
        </div>
      </div>
    </>
  )
}
