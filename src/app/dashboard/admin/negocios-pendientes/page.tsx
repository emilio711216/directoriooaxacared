
'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, DocumentData, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/auth-context';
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
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, ExternalLink, CheckCircle, XCircle, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import type { PlanId } from '@/config/plans';
import { PLANES } from '@/config/plans';
import { useToast } from '@/hooks/use-toast';
import { updateBusinessStatus } from '@/ai/flows/manage-business-status';
import { Badge } from '@/components/ui/badge';

interface Business extends DocumentData {
    id: string;
    businessName: string;
    planId: PlanId;
    status: 'pending_review' | 'pending_payment' | 'active' | 'rejected' | 'paused';
    createdAt: any;
    paymentFolio?: string;
}

const statusLabels: Record<string, string> = {
    pending_review: 'Revisión',
    pending_payment: 'Pendiente de Pago',
};

const statusColors: Record<string, string> = {
    pending_review: 'bg-amber-500/20 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    pending_payment: 'bg-blue-500/20 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
};


export default function PendingBusinessesPage() {
  const { user } = useAuth();
  const roles = user?.roles || [];
  const { toast } = useToast();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingState, setUpdatingState] = useState<{ id: string | null; action: 'approving' | 'rejecting' | 'activating' | null }>({ id: null, action: null });

  const isAdmin = roles.includes('admin');

  const fetchBusinesses = async () => {
      setLoading(true);
      try {
        const q = query(
            collection(db, 'businesses'), 
            where('status', 'in', ['pending_review', 'pending_payment']),
            orderBy('createdAt', 'asc')
        );
        const querySnapshot = await getDocs(q);
        const pendingBusinesses = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        } as Business));
        
        setBusinesses(pendingBusinesses);
      } catch (error) {
        console.error("Error fetching pending businesses: ", error);
        toast({ title: "Error", description: "No se pudieron cargar los negocios pendientes.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    if (user && isAdmin) {
        fetchBusinesses();
    } else if (!user || !isAdmin) {
        setLoading(false);
    }
  }, [user, isAdmin]);

  const handleUpdateStatus = async (businessId: string, newStatus: 'active' | 'rejected' | 'pending_payment', action: 'approving' | 'rejecting' | 'activating') => {
    setUpdatingState({ id: businessId, action });
    try {
        await updateBusinessStatus({ businessId, status: newStatus });
        toast({ 
            title: "Negocio Actualizado", 
            description: `El negocio ha sido actualizado.`,
        });
        // Recargar la lista para reflejar el cambio
        await fetchBusinesses();
    } catch (error) {
        console.error("Error updating business status:", error);
        toast({ title: "Error", description: "No se pudo actualizar el negocio.", variant: "destructive" });
    } finally {
        setUpdatingState({ id: null, action: null });
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
      return (
          <div className="py-12 text-center text-destructive">
              <XCircle className="mx-auto h-12 w-12" />
              <h3 className="mt-4 text-xl font-semibold">Acceso Denegado</h3>
              <p className="mt-2">No tienes permiso para ver esta página.</p>
          </div>
      );
  }

  return (
    <div className="space-y-6">
        <Button variant="outline" asChild>
            <Link href="/dashboard/admin">
                <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Dashboard Principal
            </Link>
        </Button>
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Negocios Nuevos</CardTitle>
          <CardDescription>
            Revisa, aprueba y activa los negocios que se unen a la plataforma.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {businesses.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
                 <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                 <h3 className="mt-4 text-xl font-semibold">¡Todo al día!</h3>
                 <p className="mt-2">No hay negocios pendientes de revisión o pago.</p>
            </div>
          ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nombre del Negocio</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Folio de Pago</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {businesses.map(business => {
                       const plan = PLANES[business.planId];
                       const isPaidPlan = plan?.precioMensual > 0;
                       const actionToTake: 'active' | 'pending_payment' = isPaidPlan ? 'pending_payment' : 'active';
                       
                       return (
                        <TableRow key={business.id} className={updatingState.id === business.id ? 'opacity-50' : ''}>
                            <TableCell className="font-medium">{business.businessName}</TableCell>
                            <TableCell>{plan?.nombre || 'No especificado'}</TableCell>
                            <TableCell>
                                <Badge className={statusColors[business.status]}>{statusLabels[business.status] || 'Desconocido'}</Badge>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{business.paymentFolio || 'N/A'}</TableCell>
                            <TableCell className="text-right space-x-2">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/directorio/${business.id}?preview=true`} target="_blank">
                                        <ExternalLink className="mr-2 h-4 w-4"/> Revisar
                                    </Link>
                                </Button>
                                
                                {business.status === 'pending_review' && (
                                    <>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => handleUpdateStatus(business.id, 'rejected', 'rejecting')}
                                            disabled={!!updatingState.id}
                                            title="Rechazar negocio"
                                        >
                                            {updatingState.id === business.id && updatingState.action === 'rejecting' ? <Loader2 className="h-4 w-4 animate-spin"/> : <XCircle className="h-5 w-5" />}
                                            <span className="sr-only">Rechazar</span>
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="text-green-600 hover:bg-green-500/10 hover:text-green-600"
                                            onClick={() => handleUpdateStatus(business.id, actionToTake, 'approving')}
                                            disabled={!!updatingState.id}
                                            title={isPaidPlan ? "Aprobar y generar folio de pago" : "Aprobar y activar"}
                                        >
                                            {updatingState.id === business.id && updatingState.action === 'approving' ? <Loader2 className="h-4 w-4 animate-spin"/> : <CheckCircle className="h-5 w-5" />}
                                            <span className="sr-only">Aprobar</span>
                                        </Button>
                                    </>
                                )}
                                {business.status === 'pending_payment' && (
                                     <Button 
                                        variant="default" 
                                        size="sm"
                                        onClick={() => handleUpdateStatus(business.id, 'active', 'activating')}
                                        disabled={!!updatingState.id}
                                        title="Confirmar pago y activar negocio"
                                     >
                                        {updatingState.id === business.id && updatingState.action === 'activating' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ShieldCheck className="mr-2 h-4 w-4" />}
                                        Activar Pago
                                    </Button>
                                )}

                            </TableCell>
                        </TableRow>
                       )
                    })}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
