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

const GAME_FONT = '"DotGothic16", monospace';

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
            borderColor: palette.chartLine,
            backgroundColor: isDark ? palette.chartFillDark : palette.chartFillLight,
            borderWidth: 2.5,
            tension: 0.12,
            fill: true,
            pointStyle: 'rect',
            pointRadius: fullDates.map((d) => (d === todayDate ? 5 : 2.5)),
            pointHoverRadius: 6,
            pointBackgroundColor: fullDates.map((d) => (d === todayDate ? '#e8515d' : palette.chartLine)),
            pointBorderColor: isDark ? '#0e1528' : '#241c15',
            pointBorderWidth: 1.5,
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
            cornerRadius: 2,
            borderColor: isDark ? '#ebe5d5' : '#241c15',
            borderWidth: 2,
            backgroundColor: isDark ? '#101a33' : '#fffdf5',
            titleColor: isDark ? '#fde047' : '#b45309',
            bodyColor: isDark ? '#f7f4ea' : '#241c15',
            titleFont: { family: GAME_FONT, size: 12 },
            bodyFont: { family: GAME_FONT, size: 12 },
            padding: 8,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const d = fullDates[idx];
                return d === todayDate ? `${d} ★きょう` : d;
              },
              label: (ctx) => ` ${ctx.parsed.y} PT`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxTicksLimit: 5,
              color: isDark ? '#9eb1d6' : '#665848',
              font: { family: GAME_FONT, size: 10 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            grid: { color: isDark ? 'rgba(158, 177, 214, 0.14)' : 'rgba(36, 28, 21, 0.12)' },
            ticks: {
              precision: 0,
              maxTicksLimit: 4,
              color: isDark ? '#9eb1d6' : '#665848',
              font: { family: GAME_FONT, size: 10 },
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [series, color, todayDate, isDark]);

  return (
    <div className="relative h-28 w-full">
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
            label: '獲得PT',
            data: values,
            borderColor: palette.chartLine,
            backgroundColor: isDark ? palette.chartFillDark : palette.chartFillLight,
            borderWidth: 3,
            tension: 0.1,
            fill: true,
            pointStyle: 'rect',
            pointRadius: fullDates.map((d) => (d === todayDate ? 6 : 3)),
            pointBackgroundColor: fullDates.map((d) => (d === todayDate ? '#e8515d' : palette.chartLine)),
            pointBorderColor: isDark ? '#0e1528' : '#241c15',
            pointBorderWidth: 1.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            cornerRadius: 2,
            borderColor: isDark ? '#ebe5d5' : '#241c15',
            borderWidth: 2,
            backgroundColor: isDark ? '#101a33' : '#fffdf5',
            titleColor: isDark ? '#fde047' : '#b45309',
            bodyColor: isDark ? '#f7f4ea' : '#241c15',
            titleFont: { family: GAME_FONT, size: 12 },
            bodyFont: { family: GAME_FONT, size: 12 },
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const d = fullDates[idx];
                return d === todayDate ? `${d} ★きょう` : d;
              },
              label: (ctx) => ` ${ctx.parsed.y} PT`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: isDark ? '#9eb1d6' : '#665848',
              font: { family: GAME_FONT, size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            grid: { color: isDark ? 'rgba(158, 177, 214, 0.14)' : 'rgba(36, 28, 21, 0.12)' },
            ticks: {
              precision: 0,
              color: isDark ? '#9eb1d6' : '#665848',
              font: { family: GAME_FONT, size: 11 },
            },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [series, color, todayDate, isDark]);

  return (
    <div className="relative h-56 w-full">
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
            borderColor: isDark ? '#ebe5d5' : '#241c15',
            borderWidth: 2,
            borderRadius: 0,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            cornerRadius: 2,
            borderColor: isDark ? '#ebe5d5' : '#241c15',
            borderWidth: 2,
            backgroundColor: isDark ? '#101a33' : '#fffdf5',
            titleColor: isDark ? '#fde047' : '#b45309',
            bodyColor: isDark ? '#f7f4ea' : '#241c15',
            titleFont: { family: GAME_FONT, size: 12 },
            bodyFont: { family: GAME_FONT, size: 12 },
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y} PT`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: isDark ? '#9eb1d6' : '#665848',
              font: { family: GAME_FONT, size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 5,
            grid: { color: isDark ? 'rgba(158, 177, 214, 0.14)' : 'rgba(36, 28, 21, 0.12)' },
            ticks: {
              precision: 0,
              color: isDark ? '#9eb1d6' : '#665848',
              font: { family: GAME_FONT, size: 11 },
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
