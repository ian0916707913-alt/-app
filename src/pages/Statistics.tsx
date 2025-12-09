import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTransactions } from '../context/TransactionContext';
import { CATEGORY_EMOJIS, CATEGORY_LABELS } from '../types';
import type { Category } from '../types';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, subDays, addMonths, subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear, eachMonthOfInterval } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from 'recharts';

type ViewMode = 'day' | 'month' | 'year';

const CATEGORY_COLOR_MAP: Record<Category, string> = {
    food: '#10b981', // Emerald
    shopping: '#f59e0b', // Amber
    transport: '#3b82f6', // Blue
    other: '#64748b', // Slate
};

const Statistics: React.FC = () => {
    const navigate = useNavigate();
    const { transactions } = useTransactions();
    const [viewMode, setViewMode] = useState<ViewMode>('month');
    const [currentDate, setCurrentDate] = useState(new Date());

    // Navigation Handlers
    const handlePrev = () => {
        if (viewMode === 'day') setCurrentDate(subDays(currentDate, 1));
        else if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
        else setCurrentDate(new Date(currentDate.getFullYear() - 1, 0, 1));
    };

    const handleNext = () => {
        if (viewMode === 'day') setCurrentDate(addDays(currentDate, 1));
        else if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
        else setCurrentDate(new Date(currentDate.getFullYear() + 1, 0, 1));
    };

    // Data Processing
    const stats = useMemo(() => {
        let filtered = [];
        let label = '';
        let total = 0;

        if (viewMode === 'day') {
            const dateStr = format(currentDate, 'yyyy-MM-dd');
            filtered = transactions.filter(t => t.date.startsWith(dateStr));
            label = format(currentDate, 'yyyy/MM/dd');
        } else if (viewMode === 'month') {
            const start = startOfMonth(currentDate);
            const end = endOfMonth(currentDate);
            filtered = transactions.filter(t => {
                const d = new Date(t.date);
                return d >= start && d <= end;
            });
            label = format(currentDate, 'yyyy年 MM月');
        } else {
            const start = startOfYear(currentDate);
            const end = endOfYear(currentDate);
            filtered = transactions.filter(t => {
                const d = new Date(t.date);
                return d >= start && d <= end;
            });
            label = format(currentDate, 'yyyy年');
        }

        total = filtered.reduce((acc, curr) => acc + curr.amount, 0);

        // Group by Category
        const byCategory = filtered.reduce((acc, curr) => {
            acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
            return acc;
        }, {} as Record<Category, number>);

        const categoryData = Object.entries(byCategory)
            .map(([cat, amount]) => ({
                name: CATEGORY_LABELS[cat as Category],
                value: amount,
                color: CATEGORY_COLOR_MAP[cat as Category],
                emoji: CATEGORY_EMOJIS[cat as Category]
            }))
            .sort((a, b) => b.value - a.value);

        // Monthly Data for Year View
        let monthlyData: { name: string; value: number }[] = [];
        if (viewMode === 'year') {
            const months = eachMonthOfInterval({
                start: startOfYear(currentDate),
                end: endOfYear(currentDate)
            });

            monthlyData = months.map(month => {
                const mStart = startOfMonth(month);
                const mEnd = endOfMonth(month);
                const mTotal = transactions
                    .filter(t => {
                        const d = new Date(t.date);
                        return d >= mStart && d <= mEnd;
                    })
                    .reduce((acc, curr) => acc + curr.amount, 0);
                return {
                    name: format(month, 'M月'),
                    value: mTotal
                };
            });
        }

        return { total, categoryData, monthlyData, label };
    }, [transactions, viewMode, currentDate]);

    return (
        <div className="flex-1 flex flex-col bg-slate-50 h-screen overflow-hidden">
            {/* Header */}
            <div className="bg-white p-4 shadow-sm z-10">
                <div className="flex items-center mb-4">
                    <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-500 hover:text-slate-800">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="ml-2 text-lg font-medium">統計分析</h1>
                </div>

                {/* Tabs */}
                <div className="flex bg-slate-100 p-1 rounded-xl">
                    {(['day', 'month', 'year'] as ViewMode[]).map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-all ${viewMode === mode
                                ? 'bg-white text-emerald-600 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {mode === 'day' ? '日' : mode === 'month' ? '月' : '年'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {/* Date Navigator */}
                <div className="flex items-center justify-between p-6 bg-white mb-2">
                    <button onClick={handlePrev} className="p-2 text-slate-400 hover:text-emerald-500">
                        <ChevronLeft size={24} />
                    </button>
                    <div className="text-center">
                        <div className="text-sm text-slate-500 font-medium mb-1">{stats.label}</div>
                        <div className="text-3xl font-bold text-slate-900">${stats.total.toLocaleString()}</div>
                        {viewMode === 'year' && (
                            <div className="text-xs text-slate-400 mt-1">
                                月均: ${Math.round(stats.total / 12).toLocaleString()}
                            </div>
                        )}
                    </div>
                    <button onClick={handleNext} className="p-2 text-slate-400 hover:text-emerald-500">
                        <ChevronRight size={24} />
                    </button>
                </div>

                {/* Charts */}
                <div className="bg-white p-6 mb-2">
                    {viewMode === 'year' ? (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.monthlyData}>
                                    <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: '#f1f5f9' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        stats.total > 0 ? (
                            <div className="h-64 w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={stats.categoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {stats.categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                {/* Center Text */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="text-center">
                                        <div className="text-xs text-slate-400">總支出</div>
                                        <div className="font-bold text-slate-800">${stats.total.toLocaleString()}</div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-slate-300">
                                無數據
                            </div>
                        )
                    )}
                </div>

                {/* Category List */}
                <div className="bg-white p-4 pb-10">
                    <h3 className="text-sm font-medium text-slate-500 mb-3">分類統計</h3>
                    <div className="space-y-3">
                        {stats.categoryData.map((item) => (
                            <div key={item.name} className="flex items-center justify-between p-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-lg">
                                        {item.emoji}
                                    </div>
                                    <div className="text-sm font-medium text-slate-700">{item.name}</div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-xs text-slate-400">
                                        {Math.round((item.value / stats.total) * 100)}%
                                    </div>
                                    <div className="font-semibold text-slate-900">
                                        ${item.value.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {stats.categoryData.length === 0 && (
                            <div className="text-center text-slate-400 py-4 text-sm">
                                尚無資料
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Statistics;
