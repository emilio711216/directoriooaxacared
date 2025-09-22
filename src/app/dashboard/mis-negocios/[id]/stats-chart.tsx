
'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Datos simulados para el gráfico
const data = [
  { name: 'Hace 6 días', visitas: Math.floor(Math.random() * 20) + 5 },
  { name: 'Hace 5 días', visitas: Math.floor(Math.random() * 25) + 10 },
  { name: 'Hace 4 días', visitas: Math.floor(Math.random() * 30) + 15 },
  { name: 'Hace 3 días', visitas: Math.floor(Math.random() * 35) + 20 },
  { name: 'Hace 2 días', visitas: Math.floor(Math.random() * 40) + 25 },
  { name: 'Ayer', visitas: Math.floor(Math.random() * 50) + 30 },
  { name: 'Hoy', visitas: Math.floor(Math.random() * 60) + 35 },
];

export default function StatsChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: -10,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis 
            dataKey="name" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
        />
        <YAxis 
             stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--background))',
            borderColor: 'hsl(var(--border))',
            borderRadius: 'var(--radius)',
          }}
          labelStyle={{
            color: 'hsl(var(--foreground))'
          }}
        />
        <Line
          type="monotone"
          dataKey="visitas"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          dot={{ r: 4, fill: 'hsl(var(--primary))' }}
          activeDot={{ r: 8, fill: 'hsl(var(--primary))' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
