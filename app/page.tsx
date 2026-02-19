import { Header } from "@/components/layout/header";
import { KPICards } from "@/components/dashboard/kpi-cards";
import { PerformanceChart } from "@/components/dashboard/performance-chart";
import { TopOffersTable } from "@/components/dashboard/top-offers-table";

export default function DashboardPage() {
  return (
    <div>
      <Header title="Dashboard" description="Marco's Pizza Offer Machine — system overview" />
      <div className="p-8 space-y-8">
        <KPICards />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <PerformanceChart />
          <TopOffersTable />
        </div>
      </div>
    </div>
  );
}
