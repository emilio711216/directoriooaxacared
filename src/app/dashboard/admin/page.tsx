
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Users,
  Building2,
  CheckCircle,
  XCircle,
  ShieldQuestion,
  ExternalLink,
  Loader2,
  Ticket,
  Briefcase,
  Calendar,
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
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { updateBusinessStatus } from '@/ai/flows/manage-business-status';
import { useToast } from '@/hooks/use-toast';

type BusinessData = {
  id: string;
  businessName: string;
  planId: PlanId;
  createdAt: any;
  ownerId: string;
};

type Kpi = {
    label: string;
    value: string | number;
    hint?: string;
    href?: string;
};

export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [loadingKpis, setLoadingKpis] = useState(true);
  
  const [businessesByPlan, setBusinessesByPlan] = useState<{ name: string; total: number }[]>([]);
  const [businessesByRegion, setBusinessesByRegion] = useState<{ name: string; total: number }[]>([]);
  const [topMunicipalities, setTopMunicipalities] = useState<{ name: string; total: number }[]>([]);

  const [pendingBusinesses, setPendingBusinesses] = useState<BusinessData[]>([]);
  const [loadingTables, setLoadingTables] = useState(true);
  const [updatingBusinessId, setUpdatingBusinessId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboardData() {
        setLoadingKpis(true);
        setLoadingTables(true);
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
                { label: 'Negocios Totales', value: totalSnap.data().count },
                { label: 'Negocios Activos', value: activeSnap.data().count },
                { label: 'Pendientes', value: pendingSnap.data().count, hint: 'Por aprobar', href: '/dashboard/admin/negocios-pendientes' },
                { label: 'Cupones Activos', value: 0 },
                { label: 'Empleos Activos', value: 0 },
                { label: 'Eventos Vigentes', value: 0 },
                { label: 'Usuarios Totales', value: usersSnap.data().count },
                { label: 'Ingresos', value: '$0.00', hint: 'Este mes' },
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

            // --- Table Data ---
            const pendingSnapshot = await getDocs(query(businessesCollection, where('status', '==', 'pending_review'), where('createdAt', 'asc')));
            setPendingBusinesses(pendingSnapshot.docs.map(doc => ({
              id: doc.id,
              businessName: doc.data().businessName,
              planId: doc.data().planId || 'gratis',
              createdAt: doc.data().createdAt,
              ownerId: doc.data().ownerId,
            })) as BusinessData[]);


        } catch (e) {
            console.error("Error fetching dashboard data: ", e);
        } finally {
            setLoadingKpis(false);
            setLoadingTables(false);
        }
    }
    fetchDashboardData();
  }, []);

  const handleStatusUpdate = async (businessId: string, newStatus: 'active' | 'rejected') => {
    setUpdatingBusinessId(businessId);
    try {
        await updateBusinessStatus({ businessId, status: newStatus });
        setPendingBusinesses(prev => prev.filter(b => b.id !== businessId));
        toast({
            title: '¡Éxito!',
            description: `El negocio ha sido ${newStatus === 'active' ? 'aprobado' : 'rechazado'}.`
        });
    } catch (error) {
        console.error('Error updating business status:', error);
        toast({
            title: 'Error',
            description: 'No se pudo actualizar el estado del negocio.',
            variant: 'destructive',
        });
    } finally {
        setUpdatingBusinessId(null);
    }
  };
  
  const KpiCard = ({ kpi }: { kpi: Kpi }) => {
    const cardContent = (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{kpi.label}</CardTitle>
             <Users className="h-4 w-4 text-muted-foreground" />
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
        {kpis.map(kpi => (
             <KpiCard key={kpi.label} kpi={kpi} />
        ))}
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
       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <ShieldQuestion />
                <span>Negocios Pendientes de Revisión</span>
            </CardTitle>
            <CardDescription>
            Aquí se listan los negocios que esperan tu aprobación para ser publicados.
            </CardDescription>
        </CardHeader>
        <CardContent>
            {loadingTables ? (
                <div className="flex items-center justify-center p-12">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : pendingBusinesses.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                    <h3 className="mt-4 text-xl font-semibold">¡Todo al día!</h3>
                    <p className="mt-2">No hay negocios pendientes de revisión en este momento.</p>
                </div>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre del Negocio</TableHead>
                            <TableHead>Plan</TableHead>
                            <TableHead>Fecha de Solicitud</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pendingBusinesses.map(business => (
                            <TableRow key={business.id} className={updatingBusinessId === business.id ? 'opacity-50' : ''}>
                                <TableCell className="font-medium">{business.businessName}</TableCell>
                                <TableCell>{PLANES[business.planId]?.nombre || 'No especificado'}</TableCell>
                                <TableCell>
                                    {business.createdAt?.toDate().toLocaleDateString('es-MX', {
                                        year: 'numeric', month: 'long', day: 'numeric'
                                    }) || 'N/A'}
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/directorio/${business.id}?preview=true`} target="_blank">
                                            <ExternalLink className="mr-2 h-4 w-4"/> Revisar Ficha
                                        </Link>
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleStatusUpdate(business.id, 'rejected')} disabled={updatingBusinessId === business.id}>
                                        {updatingBusinessId === business.id ? <Loader2 className="animate-spin" /> : <XCircle />}
                                        <span className="sr-only">Rechazar</span>
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-500/10 hover:text-green-600" onClick={() => handleStatusUpdate(business.id, 'active')} disabled={updatingBusinessId === business.id}>
                                        {updatingBusinessId === business.id ? <Loader2 className="animate-spin" /> : <CheckCircle />}
                                        <span className="sr-only">Aprobar</span>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </CardContent>
       </Card>
    </div>
  );
}

    