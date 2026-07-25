import React, { useEffect, useState } from 'react';
import { getStockSituation } from '@/api/advanced_assets';
import type { StockSituationResponse } from '@/api/advanced_assets';
import { Archive, BarChart2, RefreshCw, Layers, MapPin, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const StockSituationPage: React.FC = () => {
  const [data, setData] = useState<StockSituationResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await getStockSituation();
      setData(res);
    } catch (error) {
      console.error('Error fetching stock situation:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const totalInStock = data?.by_status.find(s => s.statut === 'en_stock')?.count || 0;
  const totalAssigned = data?.by_status.find(s => s.statut === 'attribue')?.count || 0;
  const totalInRepair = data?.by_status.find(s => s.statut === 'en_reparation' || s.statut === 'en_panne')?.count || 0;

  const typeChartData = data?.by_type.map(item => ({
    name: item.type.toUpperCase(),
    value: item.count
  })) || [];

  const directionChartData = data?.by_direction.map(item => ({
    name: item.direction,
    value: item.count
  })) || [];

  const statusPieData = [
    { name: 'En stock', value: totalInStock, color: '#F97316' },
    { name: 'Attribué', value: totalAssigned, color: '#3B82F6' },
    { name: 'En panne / réparation', value: totalInRepair, color: '#EF4444' },
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Situation du Stock</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Suivi en temps réel des inventaires et répartition des matériels.</p>
        </div>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
            <Archive size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold">Total en Stock</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{totalInStock}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold">Total Actifs Attribués</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{totalAssigned}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center space-x-4">
          <div className="h-12 w-12 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
            <RefreshCw size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold">En Panne / Réparation</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{totalInRepair}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-400">Chargement de la situation du stock...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stock by Type */}
          <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-col justify-between">
            <div className="flex items-center gap-2">
              <Layers size={16} className="text-orange-500" />
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Stock disponible par Type</h2>
            </div>
            <div className="h-64 mt-4">
              {typeChartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">Aucune donnée</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={typeChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-gray-800" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94A3B8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94A3B8" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#F97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Stock by Direction */}
          <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-col justify-between">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-orange-500" />
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Stock disponible par Direction</h2>
            </div>
            <div className="h-64 mt-4">
              {directionChartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">Aucune donnée</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={directionChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-gray-800" />
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#94A3B8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94A3B8" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Overall Inventory split */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <BarChart2 size={18} className="text-orange-500" />
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">État global du parc</h3>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Proportions d'actifs par état de service dans SIGAI.</p>
              <div className="space-y-1.5 pt-4">
                {statusPieData.map(item => (
                  <div key={item.name} className="flex items-center gap-2 text-xs">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-gray-600 dark:text-gray-400">{item.name} :</span>
                    <span className="font-bold text-gray-900 dark:text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockSituationPage;
