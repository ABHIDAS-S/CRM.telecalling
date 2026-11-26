import { useEffect, useRef, useState } from "react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { CalendarDays } from "lucide-react";
import MyDatePicker from "../common/MyDatePicker";

const toDate = (value, fallback) => {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
};

export const MonthRangePicker = ({ onChange, range }) => {
  const onChangeRef = useRef(onChange);
  const [dates, setDates] = useState(() => {
    const today = new Date();
    return {
      startDate: toDate(range?.startDate, startOfMonth(today)),
      endDate: toDate(range?.endDate, endOfMonth(today)),
    };
  });

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!range?.startDate || !range?.endDate) return;

    setDates((currentDates) => ({
      startDate: toDate(range.startDate, currentDates.startDate),
      endDate: toDate(range.endDate, currentDates.endDate),
    }));
  }, [range?.startDate, range?.endDate]);

  useEffect(() => {
    const startDate = toDate(dates.startDate, startOfMonth(new Date()));
    const endDate = toDate(dates.endDate, endOfMonth(new Date()));

    onChangeRef.current({
      startDate,
      endDate,
      startMonth: format(startDate, "MMM yyyy"),
      endMonth: format(endDate, "MMM yyyy"),
      firstDay: format(startDate, "yyyy-MM-dd"),
      lastDay: format(endDate, "yyyy-MM-dd"),
    });
  }, [dates]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-slate-500">
          <CalendarDays className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Date Range
          </span>
          <span className="text-[11px] text-slate-400">
            Filter reports by period
          </span>
        </div>
      </div>

      <div className="min-w-[17rem]">
        <MyDatePicker
          setDates={setDates}
          dates={dates}
          compact
          inlineOnMobile
          paymentHistoryStyle
        />
      </div>
    </div>
  );
};
