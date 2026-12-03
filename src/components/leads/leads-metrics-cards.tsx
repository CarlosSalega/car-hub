import { CalendarDays, Inbox, MessageSquare, TrendingUp } from "lucide-react";

import type { LeadSummary } from "@/lib/leads/metrics";

import { MetricCard } from "@/components/metric-card";

interface LeadsMetricsCardsProps {
  summary: LeadSummary;
}

/**
 * The four numbers the owner opens the panel for.
 *
 * The rate is labelled as conversion *of closed inquiries* on purpose: `WON`
 * is set by hand by the staff, so it measures how diligently the pipeline is
 * updated as much as how many cars were actually sold. Calling it "tasa de
 * ventas" would turn a discipline metric into a claim.
 *
 * The card itself lives in `MetricCard`, shared with the inventory section so the
 * two grids cannot drift apart.
 */
export function LeadsMetricsCards({ summary }: LeadsMetricsCardsProps) {
  const conversion = `${Math.round(summary.conversionRate * 100)}%`;

  const cards = [
    {
      title: "Consultas totales",
      value: String(summary.total),
      hint: "Desde el inicio",
      icon: Inbox,
    },
    {
      title: "Esta semana",
      value: String(summary.thisWeek),
      hint: "Desde el lunes",
      icon: CalendarDays,
    },
    {
      title: "Esperando respuesta",
      value: String(summary.pending),
      hint: "Sin contestar todavía",
      icon: MessageSquare,
    },
    {
      title: "Tasa de cierre",
      value: conversion,
      hint: "De las consultas cerradas",
      icon: TrendingUp,
      detail:
        summary.closed === 0
          ? "Todavía no hay consultas cerradas"
          : `${summary.won === 1 ? "1 ganada" : `${summary.won} ganadas`} de ${summary.closed} cerradas`,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <MetricCard
          key={card.title}
          title={card.title}
          value={card.value}
          hint={card.hint}
          icon={card.icon}
          detail={card.detail}
        />
      ))}
    </div>
  );
}
