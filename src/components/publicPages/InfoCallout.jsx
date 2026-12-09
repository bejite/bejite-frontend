import React from "react";
import { Info, ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";

const VARIANT_CONFIG = {
  emerald: {
    wrapper: "bg-[#EAF4E9]/80 border-[#16730F]/25 text-[#1A3E32]",
    iconWrap: "bg-[#16730F] text-white",
    title: "text-[#16730F]",
    Icon: ShieldCheck,
  },
  amber: {
    wrapper: "bg-[#FFF8EB] border-[#FFB547]/45 text-[#4A3512]",
    iconWrap: "bg-[#E09A36] text-white",
    title: "text-[#9A6310]",
    Icon: AlertTriangle,
  },
  rose: {
    wrapper: "bg-rose-50/90 border-rose-200 text-rose-950",
    iconWrap: "bg-rose-600 text-white",
    title: "text-rose-700",
    Icon: ShieldAlert,
  },
  slate: {
    wrapper: "bg-[#F6F8F6] border-[#1A3E32]/12 text-[#2F473E]",
    iconWrap: "bg-[#1A3E32] text-white",
    title: "text-[#1A3E32]",
    Icon: Info,
  },
};

/**
 * Highlighted callout banner for key legal assurances, security warnings,
 * and helpful notes across Bejite's public informational pages.
 */
export default function InfoCallout({
  variant = "emerald",
  title = null,
  icon: CustomIcon = null,
  children,
}) {
  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.emerald;
  const Icon = CustomIcon || cfg.Icon;

  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 flex items-start gap-3.5 ${cfg.wrapper}`}
    >
      <div
        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.iconWrap}`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0 flex-1 text-xs sm:text-sm leading-relaxed">
        {title && (
          <p className={`font-bold mb-1 ${cfg.title}`}>{title}</p>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
}
