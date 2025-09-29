'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Users,
  Building2,
  Ticket,
  Briefcase,
  Calendar,
  Settings,
} from 'lucide-react';
import {
  Bar,
  BarChart as BarChartRechart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, getCountFromServer, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PLANES, PlanId } from '@/config/plans';
import { regions, municipalities } from '@/lib/data';
import Link from 'next/link';

type Kpi = {
    label: string;
    value: string | number;
    hint?: string;
    href?: string;
    icon?: React.ReactNode;
};

export default function AdminDashboardPage() {
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [loadingKpis, setLoadingKpis] = useState(true);
  
  const [businessesByPlan, setBusinessesByPlan] = useState<{ name: string; total: number }[]>([]);
  const [businessesByRegion, setBusinessesByRegion] = useState<{ name: string; total: number }[]>([]);
  const [topMunicipalities, setTopMunicipalities] = useState<{ name: string; total: number }[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
        setLoadingKpis(true);
        try {
            // --- KPI Fetching ---
            const businessesCollection = collection(db, 'businesses');
            const usersCollection = collection(db, 'users');

            const totalQuery = query(businessesCollection);
            const activeQuery = query(businessesCollection, where('status', '==', 'active'));
            const pendingQuery = query(businessesCollection, where('status', '==', 'pending_review'));
            const usersQuery = query(usersCollection);
            
            const [totalSnap, activeSnap, pendingSnap, usersSnap] = await Promise.all([
                getCountFromServer(totalQuery),
                getCountFromServer(activeQuery),
                getCountFromServer(pendingQuery),
                getCountFromServer(usersQuery),
            ]);

            setKpis([
                { label: 'Negocios Totales', value: totalSnap.data().count, icon: <Building2 className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Negocios Activos', value: activeSnap.data().count, icon: <Building2 className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Pendientes', value: pendingSnap.data().count, hint: 'Por aprobar', href: '/dashboard/admin/negocios-pendientes', icon: <Building2 className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Configuración del Sitio', value: 'Editar', hint: 'Logo, Hero, etc.', href: '/dashboard/admin/site-settings', icon: <Settings className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Cupones Activos', value: 0, icon: <Ticket className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Empleos Activos', value: 0, icon: <Briefcase className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Eventos Vigentes', value: 0, icon: <Calendar className="h-4 w-4 text-muted-foreground" /> },
                { label: 'Usuarios Totales', value: usersSnap.data().count, icon: <Users className="h-4 w-4 text-muted-foreground" /> },
                
            ]);

            // --- Chart Data Fetching ---
            const allBusinessesSnapshot = await getDocs(query(collection(db, 'businesses')));
            const allBusinesses: DocumentData[] = allBusinessesSnapshot.docs.map(doc => doc.data());

            const planCounts = allBusinesses.reduce((acc, business) => {
                const planId = (business.planId as PlanId) || 'gratis';
                acc[planId] = (acc[planId] || 0) + 1;
                return acc;
            }, {} as Record<PlanId, number>);
            
            setBusinessesByPlan(Object.entries(planCounts).map(([planId, count]) => ({
                name: PLANES[planId as PlanId]?.nombre || 'Otro',
                total: count
            })));
            
            const regionCounts = allBusinesses.reduce((acc, business) => {
                if (business.regionId) {
                    acc[business.regionId] = (acc[business.regionId] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            setBusinessesByRegion(Object.entries(regionCounts).map(([regionId, count]) => ({
                name: regions.find(r => r.id === regionId)?.name || 'Desconocida',
                total: count
            })).sort((a,b) => b.total - a.total));

            const municipalityCounts = allBusinesses.reduce((acc, business) => {
                 if (business.municipalityId) {
                    acc[business.municipalityId] = (acc[business.municipalityId] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

             setTopMunicipalities(Object.entries(municipalityCounts).map(([munId, count]) => ({
                name: municipalities.find(m => m.id === munId)?.name || 'Desconocido',
                total: count,
            })).sort((a, b) => b.total - a.total).slice(0, 10));

        } catch (e) {
            console.error("Error fetching dashboard data: ", e);
        } finally {
            setLoadingKpis(false);
        }
    }
    fetchDashboardData();
  }, []);
  
  const KpiCard = ({ kpi }: { kpi: Kpi }) => {
    const isPendingCard = kpi.label === 'Pendientes';
    const hasPendingItems = isPendingCard && typeof kpi.value === 'number' && kpi.value > 0;
    const isClear = isPendingCard && typeof kpi.value === 'number' && kpi.value === 0;

    const cardClasses = `hover:shadow-lg transition-shadow ${
        hasPendingItems
            ? 'bg-yellow-100 border-yellow-400 dark:bg-yellow-900/30'
            : isClear
            ? 'bg-green-100 border-green-400 dark:bg-green-900/30'
            : ''
    }`;

    const cardContent = (
      <Card className={cardClasses}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{kpi.label}</CardTitle>
             {kpi.icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{kpi.value}</div>
            {kpi.hint && <p className="text-xs text-muted-foreground">{kpi.hint}</p>}
        </CardContent>
    </Card>
    );

    return kpi.href ? <Link href={kpi.href}>{cardContent}</Link> : cardContent;
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard de Administrador</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {loadingKpis ? (
            Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                    </CardHeader>
                    <CardContent>
                        <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                    </CardContent>
                </Card>
            ))
        ) : (
            kpis.map(kpi => <KpiCard key={kpi.label} kpi={kpi} />)
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Negocios por Plan</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <ResponsiveContainer width="100%" height={350}>
                <BarChartRechart data={businessesByPlan}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChartRechart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Negocios por Región</CardTitle>
            <CardDescription>
              Distribución de negocios en las 8 regiones.
            </CardDescription>
          </CardHeader>
          <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                 <BarChartRechart data={businessesByRegion} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} width={120} />
                    <Tooltip />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                 </BarChartRechart>
              </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
       {/* La sección de negocios pendientes ha sido eliminada como se solicitó */}
    </div>
  );
}
