import {
  CalendarClock,
  Car,
  CheckCircle,
  Clock,
  DollarSign,
  Eye,
} from "lucide-react";

import { MetricCard, MetricSection } from "@/components/metric-card";

interface DashboardStatsProps {
  totalCars: number;
  availableCars: number;
  byAppointmentCars: number;
  reservedCars: number;
  soldCars: number;
  totalVisits: number;
}

/**
 * Inventory and visits, as a section that looks like the inquiries one.
 *
 * It used to be a second design — `CardHeader`/`CardContent`, `border-0`, a
 * `shadow-lg/30` of its own — and it also lacked the sentence that tells the
 * reader what the block is for. Both are fixed here: the cards come from
 * `MetricCard`, and the section carries the same heading-plus-description shape
 * as `LeadsDashboard`, which is what makes the panel read as one page.
 *
 * The heading lives inside the component so the page cannot render the grid
 * without it, and `aria-labelledby` ties the section to its title the same way
 * the inquiries section does.
 */
export function DashboardStats({
  totalCars,
  availableCars,
  byAppointmentCars,
  reservedCars,
  soldCars,
  totalVisits,
}: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Vehículos",
      value: String(totalCars),
      hint: "En el sistema",
      icon: Car,
    },
    {
      title: "Disponibles",
      value: String(availableCars),
      hint: "Listos para vender",
      icon: CheckCircle,
    },
    {
      title: "Con cita previa",
      value: String(byAppointmentCars),
      hint: "Visibles con cita",
      icon: CalendarClock,
    },
    {
      title: "Reservados",
      value: String(reservedCars),
      hint: "En proceso",
      icon: Clock,
    },
    {
      title: "Vendidos",
      value: String(soldCars),
      hint: "Completados",
      icon: DollarSign,
    },
    {
      title: "Visitas Totales",
      value: String(totalVisits),
      hint: "A detalle de autos",
      icon: Eye,
    },
  ];

  return (
    <MetricSection
      id="inventario-heading"
      title="Inventario y visitas"
      description="Qué hay en stock, en qué estado está y cuánta atención recibe cada ficha."
      columns="xl:grid-cols-3"
    >
      {stats.map((stat) => (
        <MetricCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          hint={stat.hint}
          icon={stat.icon}
        />
      ))}
    </MetricSection>
  );
}
