import type { ReactNode } from "react";
import { useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import {
  MessageCircle, Coffee, Trophy, Flame, Moon, Heart, HelpCircle, Sparkles,
  Scale, Brain, Eye, Users, UsersRound, BellRing, BellOff, Timer, ListChecks,
  RefreshCw, ShieldCheck as ShieldIcon, Star, Focus, Newspaper,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  MessageCircle, Coffee, Trophy, Flame, Moon, Heart, HelpCircle, Sparkles,
  Scale, Brain, Eye, Users, UsersRound, BellRing, BellOff, Timer, ListChecks,
  RefreshCw, ShieldCheck: ShieldIcon, Star, Focus, Newspaper,
};

export function DataIcon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? HelpCircle;
  return <Icon className={className} />;
}

export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 flex items-start gap-3">
      <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
      <p className="text-xs sm:text-sm text-teal-800 leading-relaxed">
        {compact ? (
          <>
            Công cụ này dành cho <strong>giáo dục và tự đánh giá</strong>. Không chẩn đoán,
            không dán nhãn, không thu thập dữ liệu cá nhân — mọi dữ liệu lưu ngay trên thiết bị của em.
          </>
        ) : (
          <>
            <strong>Lưu ý quan trọng:</strong> FOMO CHECK – JOMO JOURNEY là công cụ giáo dục và tự
            đánh giá dành cho học sinh THCS. Ứng dụng <strong>không chẩn đoán</strong> bệnh tâm
            lý, <strong>không dán nhãn</strong> hay gọi tên cảm xúc của em là "rối loạn". Mục tiêu
            không phải bỏ mạng xã hội, mà là giúp em <strong>chủ động lựa chọn</strong> cách sử
            dụng phù hợp với bản thân.
          </>
        )}
      </p>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-teal-900/40 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className={`bg-white w-full ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"} max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-soft`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-teal-100 px-5 py-4 flex items-center justify-between rounded-t-3xl">
          <h3 className="font-bold text-teal-900">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-teal-50 text-teal-600 transition"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700">
            {icon}
          </div>
        )}
        <h2 className="text-xl sm:text-2xl font-extrabold text-teal-900">{title}</h2>
      </div>
      {subtitle && <p className="mt-2 text-sm sm:text-base text-teal-700/80">{subtitle}</p>}
    </div>
  );
}
