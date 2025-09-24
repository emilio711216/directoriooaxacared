
'use client';

import { useState } from 'react';
import { add, format, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';

interface CalendarSettings {
  slotDuration: number;
  workingHours: {
    day: string;
    isOpen: boolean;
    open: string;
    close: string;
  }[];
}

interface BookingCalendarProps {
  calendarSettings: CalendarSettings;
}

const dayNameToIndex: { [key: string]: number } = {
  Domingo: 0,
  Lunes: 1,
  Martes: 2,
  Miércoles: 3,
  Jueves: 4,
  Viernes: 5,
  Sábado: 6,
};

function generateTimeSlots(
  day: Date,
  workingHours: CalendarSettings['workingHours'],
  slotDuration: number
): string[] {
  const dayOfWeek = day.getDay();
  const daySettings = workingHours.find(
    (wh) => dayNameToIndex[wh.day] === dayOfWeek
  );

  if (!daySettings || !daySettings.isOpen || !daySettings.open || !daySettings.close) {
    return [];
  }

  const slots = [];
  const start = new Date(day);
  const [startHour, startMinute] = daySettings.open.split(':').map(Number);
  start.setHours(startHour, startMinute, 0, 0);

  const end = new Date(day);
  const [endHour, endMinute] = daySettings.close.split(':').map(Number);
  end.setHours(endHour, endMinute, 0, 0);

  let currentSlot = start;

  while (currentSlot < end) {
    slots.push(format(currentSlot, 'HH:mm'));
    currentSlot = add(currentSlot, { minutes: slotDuration });
  }

  return slots;
}

export default function BookingCalendar({ calendarSettings }: BookingCalendarProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  const selectedDayWorkingHours = date ? calendarSettings.workingHours.find(
    (wh) => dayNameToIndex[wh.day] === date.getDay()
  ) : null;
  
  const timeSlots = date
    ? generateTimeSlots(
        date,
        calendarSettings.workingHours,
        calendarSettings.slotDuration
      )
    : [];

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate && isBefore(selectedDate, startOfDay(new Date()))) {
        return; // Don't allow selecting past dates
    }
    setDate(selectedDate);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleDateSelect}
          className="rounded-md border"
          locale={es}
          disabled={(d) => isBefore(d, startOfDay(new Date()))}
        />
      </div>
      <div className="flex flex-col">
        <h3 className="text-lg font-semibold mb-2">
            Horarios Disponibles para <br/>
            <span className="text-primary">{date ? format(date, "EEEE, d 'de' MMMM", { locale: es }) : "..."}</span>
        </h3>
        {selectedDayWorkingHours?.isOpen ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-60 pr-2">
                {timeSlots.length > 0 ? timeSlots.map((slot) => (
                    <Button key={slot} variant="outline" disabled>
                        {slot}
                    </Button>
                )) : (
                    <p className="col-span-full text-muted-foreground text-sm text-center py-4">No hay horarios disponibles para este día.</p>
                )}
            </div>
        ) : (
            <div className="flex items-center justify-center h-full bg-muted/50 rounded-md p-4">
                 <p className="text-muted-foreground text-center">El negocio está cerrado este día. Por favor, selecciona otra fecha.</p>
            </div>
        )}
      </div>
    </div>
  );
}
