import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Flag,
  MessageCircle,
  ShieldAlert,
  X,
} from 'lucide-react';
import { REPORT_REASONS } from '../types';

interface WhatsAppSafetyModalProps {
  isOpen: boolean;
  posterName: string;
  whatsappUrl: string;
  onClose: () => void;
  onOpenSafetyTips: () => void;
}

export function WhatsAppSafetyModal({
  isOpen,
  posterName,
  whatsappUrl,
  onClose,
  onOpenSafetyTips,
}: WhatsAppSafetyModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] animate-fade-in"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="wa-safety-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FDF0E8] text-[#C84B06] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <h2
              id="wa-safety-title"
              className="font-display font-bold text-xl text-[#141A16]"
            >
              Safety Warning
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close safety warning"
            className="w-9 h-9 rounded-full bg-[#F3F5F2] hover:bg-[#E7ECE6] flex items-center justify-center text-[#141A16] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 font-display font-bold text-[17px] text-[#B42318] leading-snug">
          Never send money before meeting.
        </p>

        <ul className="mt-3 space-y-2 text-sm text-[#3A463E]">
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C84B06] shrink-0" />
            <span>Do not send mobile money deposits or delivery fees upfront to {posterName}.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C84B06] shrink-0" />
            <span>Meet in a busy public place during daylight and inspect items or job details first.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C84B06] shrink-0" />
            <span>Never share your PIN, OTP codes, or NRC photos with strangers.</span>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenSafetyTips();
          }}
          className="mt-3 text-xs font-semibold text-[#0D6B3F] underline cursor-pointer"
        >
          Read full Terms &amp; Safety Tips
        </button>

        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 rounded-xl bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#141A16] text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2.2} />
            <span>Continue to WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}

interface ReportScamModalProps {
  isOpen: boolean;
  postTitle: string;
  onClose: () => void;
  onSubmitReport: (reason: string, note: string) => void;
}

export function ReportScamModal({
  isOpen,
  postTitle,
  onClose,
  onSubmitReport,
}: ReportScamModalProps) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason(REPORT_REASONS[0]);
      setNote('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReport(reason, note.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-scam-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FEF3F2] text-[#B42318] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2
                id="report-scam-title"
                className="font-display font-bold text-xl text-[#141A16]"
              >
                Report Scam
              </h2>
              <p className="text-xs text-[#526057] truncate">{postTitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="w-9 h-9 rounded-full bg-[#F3F5F2] hover:bg-[#E7ECE6] flex items-center justify-center text-[#141A16] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-[#141A16] mb-1">
              What&apos;s wrong with this post?
            </legend>
            {REPORT_REASONS.map((option) => (
              <label
                key={option}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                  reason === option
                    ? 'border-[#B42318] bg-[#FEF3F2] text-[#7A271A] font-medium'
                    : 'border-[#DFE4DF] bg-[#F6F7F5] text-[#3A463E]'
                }`}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={option}
                  checked={reason === option}
                  onChange={() => setReason(option)}
                  className="accent-[#B42318]"
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>

          <div>
            <label
              htmlFor="report-note"
              className="block text-sm font-semibold text-[#141A16] mb-1"
            >
              Extra details <span className="text-[#64736A] font-normal">(optional)</span>
            </label>
            <textarea
              id="report-note"
              rows={2}
              maxLength={250}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain briefly what happened..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-sm text-[#141A16] focus:outline-none focus:border-[#B42318] resize-none"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-4 rounded-xl bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#141A16] text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#B42318] hover:bg-[#912018] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
