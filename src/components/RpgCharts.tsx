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

const DISPLAY_FONT = '"Space Grotesk", "Zen Kaku Gothic New", sans-serif';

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
    const labels = series.map((s) => s.date.slice(5));
    const fullDates = series.map((s) => s.date);
    const values = series.map((s) => s.points);

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            data: values,
            borderColor: palette.hex,
            backgroundColor: isDark ? palette.chartFillDark : palette.chartFillLight,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
            pointRadius: fullDates.map((d) => (d === todayDate ? 4 : 0)),
            pointHoverRadius: 5,
            pointBackgroundColor: palette.hex,
            pointBorderColor: isDark ? '#17191d' : '#ffffff',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            cornerRadius: 8,
            backgroundColor: isDark ? '#22252c' : '#141518',
            titleColor: '#939aa8',
            bodyColor: '#f4f4f5',
            titleFont: { family: DISPLAY_FONT, size: 11 },
            bodyFont: { family: DISPLAY_FONT, size: 12, weight: 'bold' },
            padding: 8,
            displayColors: false,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const d = fullDates[idx];
                return d === todayDate ? `${d} (きょう)` : d;
              },
              label: (ctx) => `${ctx.parsed.y} pt`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              maxTicksLimit: 5,
              color: isDark ? '#646b78' : '#9b9890',
              font: { family: DISPLAY_FONT, size: 10 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            border: { display: false },
            grid: { color: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)' },
            ticks: {
              precision: 0,
              maxTicksLimit: 3,
              color: isDark ? '#646b78' : '#9b9890',
              font: { family: DISPLAY_FONT, size: 10 },
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [series, color, todayDate, isDark]);

  return (
    <div className="relative h-24 w-full sm:h-28">
      <canvas key={isDark ? 'dark' : 'light'} ref={canvasRef} />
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
            borderColor: palette.hex,
            backgroundColor: isDark ? palette.chartFillDark : palette.chartFillLight,
            borderWidth: 2.5,
            tension: 0.3,
            fill: true,
            pointRadius: fullDates.map((d) => (d === todayDate ? 5 : 2)),
            pointHoverRadius: 6,
            pointBackgroundColor: palette.hex,
            pointBorderColor: isDark ? '#17191d' : '#ffffff',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            cornerRadius: 8,
            backgroundColor: isDark ? '#22252c' : '#141518',
            displayColors: false,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const d = fullDates[idx];
                return d === todayDate ? `${d} (きょう)` : d;
              },
              label: (ctx) => `${ctx.parsed.y} pt`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: isDark ? '#646b78' : '#9b9890',
              font: { family: DISPLAY_FONT, size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            border: { display: false },
            grid: { color: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)' },
            ticks: {
              precision: 0,
              color: isDark ? '#646b78' : '#9b9890',
              font: { family: DISPLAY_FONT, size: 11 },
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [series, color, todayDate, isDark]);

  return (
    <div className="relative h-44 w-full sm:h-56">
      <canvas key={isDark ? 'dark' : 'light'} ref={canvasRef} />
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
            maxBarThickness: 26,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            cornerRadius: 8,
            backgroundColor: isDark ? '#22252c' : '#141518',
            displayColors: false,
            callbacks: {
              label: (ctx) => `${ctx.parsed.y} pt`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: isDark ? '#646b78' : '#9b9890',
              font: { family: DISPLAY_FONT, size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            border: { display: false },
            grid: { color: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)' },
            ticks: {
              precision: 0,
              color: isDark ? '#646b78' : '#9b9890',
              font: { family: DISPLAY_FONT, size: 11 },
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [labels, values, barColor, isDark]);

  return (
    <div className="relative h-40 w-full sm:h-52">
      <canvas key={isDark ? 'dark' : 'light'} ref={canvasRef} />
    </div>
  );
}
