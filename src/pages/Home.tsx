import React from 'react';
import { useTransactions } from '../context/TransactionContext';
import { CATEGORY_EMOJIS, CATEGORY_LABELS } from '../types';
import { Plus, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const Home: React.FC = () => {
    const { transactions, getTotalExpenses } = useTransactions();
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const todayTransactions = transactions
        .filter((t) => t.date.startsWith(todayStr))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const todayTotal = getTotalExpenses(today);

    return (
        <div className="flex-1 flex flex-col relative">
            {/* Header */}
            <header className="p-6 bg-emerald-500 text-white rounded-b-3xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-lg font-medium opacity-90">今日支出</h1>
                    <Link to="/stats" className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition">
                        <BarChart3 size={20} />
                    </Link>
                </div>
                <div className="text-center py-4">
                    <div className="text-5xl font-bold tracking-tight">
                        ${todayTotal.toLocaleString()}
                    </div>
                </div>
            </header>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 pb-24">
                <h2 className="text-slate-500 text-sm font-medium mb-3 ml-1">今日明細</h2>

                {todayTransactions.length === 0 ? (
                    <div className="text-center text-slate-400 py-10">
                        <p>尚無今日記帳</p>
                        <p className="text-xs mt-1">點擊右下角新增</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {todayTransactions.map((t) => (
                            <div key={t.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-xl">
                                        {CATEGORY_EMOJIS[t.category]}
                                    </div>
                                    <div>
                                        <div className="font-medium text-slate-800">
                                            {CATEGORY_LABELS[t.category]}
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {format(new Date(t.date), 'HH:mm')}
                                            {t.note && ` · ${t.note}`}
                                        </div>
                                    </div>
                                </div>
                                <div className="font-semibold text-slate-900">
                                    ${t.amount.toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* FAB */}
            <Link
                to="/add"
                className="absolute bottom-6 right-6 w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
            >
                <Plus size={28} strokeWidth={2.5} />
            </Link>
        </div>
    );
};

export default Home;
