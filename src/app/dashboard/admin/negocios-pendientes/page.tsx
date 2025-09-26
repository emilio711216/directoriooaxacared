
'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, ExternalLink, ShieldQuestion, Building, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { PLANES, PlanId } from '@/config/plans';

type PendingBusiness = {
  id: string;
  businessName: string;
  planId: PlanId;
  createdAt: Timestamp;
  ownerId: string;
};

export default function NegociosPendientesPage() {
  const [businesses, setBusinesses] = useState<PendingBusiness[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPendingBusinesses() {
      try {
        const q = query(
          collection(db, 'businesses'),
          where('status', '==', 'pending_review'),
          orderBy('createdAt', 'asc')
        );
        const querySnapshot = await getDocs(q);
        const pendingBusinesses = querySnapshot.docs.map(doc => ({
          id: doc.id,
          businessName: doc.data().businessName,
          planId: doc.data().planId || 'gratis',
          createdAt: doc.data().createdAt,
          ownerId: doc.data().ownerId,
        })) as PendingBusiness[];
        setBusinesses(pendingBusinesses);
      } catch (error) {
        console.error("Error fetching pending businesses:", error);
        // Aquí podrías mostrar un toast de error
      } finally {
        setLoading(false);
      }
    }
    fetchPendingBusinesses();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ShieldQuestion />
            <span>Negocios Pendientes de Revisión</span>
        </CardTitle>
        <CardDescription>
          Aquí se listan todos los negocios que han sido registrados y esperan tu
          aprobación para ser publicados en el directorio.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : businesses.length === 0 ? (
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
                <TableHead>Plan Solicitado</TableHead>
                <TableHead>Fecha de Solicitud</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {businesses.map(business => (
                <TableRow key={business.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    {business.businessName}
                  </TableCell>
                  <TableCell>
                    <Badge variant={PLANES[business.planId]?.id === 'gratis' ? 'outline' : 'default'}>
                        {PLANES[business.planId]?.nombre || 'No especificado'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {business.createdAt?.toDate().toLocaleDateString('es-MX', {
                        year: 'numeric', month: 'long', day: 'numeric'
                    }) || 'Fecha no disponible'}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                     <Button variant="outline" size="sm" asChild>
                        <Link href={`/directorio/${business.id}`} target="_blank">
                            <ExternalLink className="mr-2 h-4 w-4"/> Revisar Ficha
                        </Link>
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                        <XCircle />
                        <span className="sr-only">Rechazar</span>
                    </Button>
                     <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-500/10 hover:text-green-600">
                        <CheckCircle />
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
  );
}
