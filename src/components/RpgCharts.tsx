import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import type { DailySeriesPoint, KidColor } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Filler,
);

export function MiniTrendChart({
  series,
  color,
  todayDate,
  isDark,
}: {
  series: DailySeriesPoint[];
  color: KidColor;
  todayDate: string;
  isDark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const palette = KID_COLOR_PALETTES[color];
    const labels = series.map((s) => s.date.slice(5)); // MM/DD
    const fullDates = series.map((s) => s.date);
    const values = series.map((s) => s.points);

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            data: values,
            borderColor: palette.chartLine,
            backgroundColor: isDark ? palette.chartFillDark : palette.chartFillLight,
            borderWidth: 2.5,
            tension: 0.35,
            fill: true,
            pointRadius: fullDates.map((d) => (d === todayDate ? 5 : 2)),
            pointHoverRadius: 6,
            pointBackgroundColor: fullDates.map((d) => (d === todayDate ? '#fb7185' : palette.chartLine)),
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 1.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 350 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(30, 41, 59, 0.94)',
            titleColor: '#fbbf24',
            bodyColor: '#ffffff',
            padding: 8,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const d = fullDates[idx];
                return d === todayDate ? `${d} (きょう★)` : d;
              },
              label: (ctx) => ` ${ctx.parsed.y} PT`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxTicksLimit: 6,
              color: isDark ? '#94a3b8' : '#64748b',
              font: { size: 10 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            grid: { color: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.12)' },
            ticks: {
              precision: 0,
              maxTicksLimit: 4,
              color: isDark ? '#94a3b8' : '#64748b',
              font: { size: 10 },
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [series, color, todayDate, isDark]);

  return (
    <div className="relative h-32 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function DetailLineChart({
  series,
  color,
  todayDate,
  isDark,
}: {
  series: DailySeriesPoint[];
  color: KidColor;
  todayDate: string;
  isDark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const palette = KID_COLOR_PALETTES[color];
    const labels = series.map((s) => s.date.slice(5));
    const fullDates = series.map((s) => s.date);
    const values = series.map((s) => s.points);

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: '獲得ポイント',
            data: values,
            borderColor: palette.chartLine,
            backgroundColor: isDark ? palette.chartFillDark : palette.chartFillLight,
            borderWidth: 3,
            tension: 0.3,
            fill: true,
            pointRadius: fullDates.map((d) => (d === todayDate ? 7 : 3)),
            pointBackgroundColor: fullDates.map((d) => (d === todayDate ? '#fb7185' : palette.chartLine)),
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const d = fullDates[idx];
                return d === todayDate ? `${d} (きょう★)` : d;
              },
              label: (ctx) => ` ${ctx.parsed.y} PT`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: isDark ? '#94a3b8' : '#64748b',
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            grid: { color: isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.14)' },
            ticks: {
              precision: 0,
              color: isDark ? '#94a3b8' : '#64748b',
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [series, color, todayDate, isDark]);

  return (
    <div className="relative h-60 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function DetailBarChart({
  labels,
  values,
  barColor,
  isDark,
}: {
  labels: string[];
  values: number[];
  barColor: string;
  isDark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'ポイント',
            data: values,
            backgroundColor: barColor,
            borderRadius: 6,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y} PT`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: isDark ? '#94a3b8' : '#64748b',
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            grid: { color: isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.14)' },
            ticks: {
              precision: 0,
              color: isDark ? '#94a3b8' : '#64748b',
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [labels, values, barColor, isDark]);

  return (
    <div className="relative h-52 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
