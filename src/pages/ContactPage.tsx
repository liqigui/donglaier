import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { UI_DICT } from '../i18n/translations';
import { LangCode, SitePayload } from '../types';

interface ContactPageProps {
  lang: LangCode;
  site: SitePayload | null;
  initialSku?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ lang, site, initialSku = '' }) => {
  const t = UI_DICT[lang];
  const contact = site?.settings?.contact;

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [sku, setSku] = useState(initialSku);
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          country,
          product_sku: sku,
          quantity,
          message,
          language: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Submission failed');
      } else {
        setRefCode(data.referenceCode);
      }
    } catch {
      setError('Network error submitting inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <div className="border-b border-slate-200 pb-6 mb-10 space-y-2">
        <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900">
          {t.contactTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{t.contactSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#0B1120] text-white rounded-lg p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-semibold text-lg">{t.brandFull}</h2>

            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#38BDF8] mt-1 shrink-0" />
                <span>{contact?.address?.[lang] || contact?.address?.en}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <Phone className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>{contact?.phone || '+86 0755-2936 9330'}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <Mail className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>{contact?.globalEmail || 'sales@donglaier-automation.com'}</span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5 text-xs text-slate-400 space-y-1">
              <div>OEM / ODM Engineering Support</div>
              <div className="font-mono text-slate-300">EtherCAT · PROFINET · IO-Link · CC-Link IE</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          {refCode ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#0284C7] mx-auto" />
              <h2 className="font-display font-semibold text-2xl text-slate-900">{t.formSuccessTitle}</h2>
              <p className="text-sm text-slate-600">{t.formSuccessBody}</p>
              <div className="font-mono text-lg font-semibold text-[#0284C7] bg-slate-50 border border-slate-200 rounded py-2 px-5 inline-block">
                {refCode}
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setRefCode('');
                    setMessage('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  {t.formAnother}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formName} *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formCompany} *</label>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formEmail} *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formPhone}</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formCountry}</label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formSku}</label>
                  <input
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formQty}</label>
                  <input
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t.formMessage} *</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting ? t.formSubmitting : t.formSubmit}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
