import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTransactions } from '../context/TransactionContext';
import { CATEGORY_EMOJIS, CATEGORY_LABELS } from '../types';
import type { Category } from '../types';
import { ArrowLeft, Calendar, FileText } from 'lucide-react';
import { format } from 'date-fns';

const AddTransaction: React.FC = () => {
    const navigate = useNavigate();
    const { addTransaction } = useTransactions();

    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState<Category>('food');
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [note, setNote] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || isNaN(Number(amount))) return;

        // Combine date with current time for sorting
        const now = new Date();
        const selectedDate = new Date(date);
        selectedDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

        addTransaction({
            amount: Number(amount),
            category,
            date: selectedDate.toISOString(),
            note: note.trim() || undefined,
        });

        navigate('/');
    };

    const categories: Category[] = ['food', 'shopping', 'transport', 'other'];

    return (
        <div className="flex-1 flex flex-col bg-white">
            {/* Header */}
            <div className="p-4 flex items-center">
                <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-500 hover:text-slate-800">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="ml-2 text-lg font-medium">新增記帳</h1>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-6 pt-2">
                {/* Amount Input */}
                <div className="mb-8">
                    <label className="block text-sm text-slate-500 mb-1">金額</label>
                    <div className="relative">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl font-bold text-slate-400">$</span>
                        <input
                            type="number"
                            inputMode="decimal"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0"
                            autoFocus
                            className="w-full pl-8 py-2 text-5xl font-bold text-slate-900 placeholder:text-slate-200 outline-none border-b border-slate-100 focus:border-emerald-500 transition-colors"
                        />
                    </div>
                </div>

                {/* Category Selection */}
                <div className="mb-8">
                    <label className="block text-sm text-slate-500 mb-3">類別</label>
                    <div className="grid grid-cols-4 gap-3">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setCategory(cat)}
                                className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${category === cat
                                    ? 'bg-emerald-50 border-2 border-emerald-500 shadow-sm'
                                    : 'bg-slate-50 border-2 border-transparent hover:bg-slate-100'
                                    }`}
                            >
                                <span className="text-2xl mb-1">{CATEGORY_EMOJIS[cat]}</span>
                                <span className={`text-xs font-medium ${category === cat ? 'text-emerald-700' : 'text-slate-500'}`}>
                                    {CATEGORY_LABELS[cat]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Date & Note */}
                <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                        <Calendar size={20} className="text-slate-400" />
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="bg-transparent outline-none text-slate-700 flex-1 font-medium"
                        />
                    </div>
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                        <FileText size={20} className="text-slate-400" />
                        <input
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="備註（選填）"
                            className="bg-transparent outline-none text-slate-700 flex-1 placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* Save Button */}
                <div className="mt-auto">
                    <button
                        type="submit"
                        disabled={!amount}
                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]"
                    >
                        儲存
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddTransaction;
