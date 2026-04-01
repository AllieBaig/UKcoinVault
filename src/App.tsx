import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  LayoutDashboard, 
  Settings, 
  Plus, 
  Search,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Coins
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Coin, PortfolioAsset } from './types';
import { getTopCoins } from './services/cryptoService';

// --- Components ---

const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) => {
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Market' },
    { id: 'portfolio', icon: Wallet, label: 'Portfolio' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-dark-bg/80 backdrop-blur-xl border-t border-white/10 px-6 py-3 pb-8">
      <div className="max-w-md mx-auto flex justify-between items-center">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-300",
              activeTab === tab.id ? "text-neon-cyan scale-110" : "text-white/40 hover:text-white/60"
            )}
          >
            <tab.icon size={24} className={activeTab === tab.id ? "drop-shadow-[0_0_8px_rgba(0,242,255,0.5)]" : ""} />
            <span className="text-[10px] font-medium uppercase tracking-widest">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

const AssetCard = ({ coin, onClick }: { coin: Coin, onClick?: () => void, key?: React.Key }) => {
  const isPositive = coin.price_change_percentage_24h >= 0;
  
  // Format sparkline data for Recharts
  const chartData = coin.sparkline_in_7d.price.map((p, i) => ({ value: p, id: i }));

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="glass-card p-4 mb-3 cursor-pointer group hover:border-neon-cyan/30 transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 p-1 flex items-center justify-center overflow-hidden">
            <img src={coin.image} alt={coin.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h3 className="font-bold text-sm uppercase tracking-tight">{coin.name}</h3>
            <span className="text-[10px] text-white/40 font-mono uppercase">{coin.symbol}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono font-bold text-sm">
            ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={cn(
            "text-[10px] font-bold flex items-center justify-end gap-1",
            isPositive ? "text-neon-green" : "text-neon-red"
          )}>
            {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
          </div>
        </div>
      </div>
      
      <div className="h-12 w-full mt-2 opacity-50 group-hover:opacity-100 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={isPositive ? "#39ff14" : "#ff3131"} 
              strokeWidth={1.5} 
              dot={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

const PortfolioSummary = ({ coins, portfolio }: { coins: Coin[], portfolio: PortfolioAsset[] }) => {
  const totalValue = useMemo(() => {
    return portfolio.reduce((acc, asset) => {
      const coin = coins.find(c => c.id === asset.coinId);
      return acc + (coin ? coin.current_price * asset.amount : 0);
    }, 0);
  }, [coins, portfolio]);

  const totalChange = useMemo(() => {
    // Simplified 24h change calculation
    return portfolio.reduce((acc, asset) => {
      const coin = coins.find(c => c.id === asset.coinId);
      if (!coin) return acc;
      const prevPrice = coin.current_price / (1 + coin.price_change_percentage_24h / 100);
      const change = (coin.current_price - prevPrice) * asset.amount;
      return acc + change;
    }, 0);
  }, [coins, portfolio]);

  const changePercent = totalValue > 0 ? (totalChange / (totalValue - totalChange)) * 100 : 0;

  return (
    <div className="relative overflow-hidden rounded-3xl p-8 mb-8 bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 border border-white/10 neon-glow-cyan">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Wallet size={120} />
      </div>
      
      <div className="relative z-10">
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 mb-1 block">Total Balance</span>
        <h1 className="text-4xl font-bold font-mono tracking-tighter mb-4">
          ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </h1>
        
        <div className="flex items-center gap-4">
          <div className={cn(
            "px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1",
            totalChange >= 0 ? "bg-neon-green/20 text-neon-green border border-neon-green/30" : "bg-neon-red/20 text-neon-red border border-neon-red/30"
          )}>
            {totalChange >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            ${Math.abs(totalChange).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] font-mono text-white/40">
            {totalChange >= 0 ? '+' : '-'}{Math.abs(changePercent).toFixed(2)}% (24H)
          </div>
        </div>
      </div>
    </div>
  );
};

const CoinDetail = ({ coin, onClose }: { coin: Coin, onClose: () => void }) => {
  const isPositive = coin.price_change_percentage_24h >= 0;
  const chartData = coin.sparkline_in_7d.price.map((p, i) => ({ 
    value: p, 
    time: i 
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-dark-bg/95 backdrop-blur-xl p-6 flex flex-col"
    >
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <img src={coin.image} alt={coin.name} className="w-12 h-12" referrerPolicy="no-referrer" />
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter italic">{coin.name}</h2>
            <span className="text-xs font-mono text-white/40 uppercase">{coin.symbol} / USD</span>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white"
        >
          <Plus size={24} className="rotate-45" />
        </button>
      </div>

      <div className="mb-8">
        <div className="text-5xl font-bold font-mono tracking-tighter mb-2">
          ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
        <div className={cn(
          "text-sm font-bold flex items-center gap-2",
          isPositive ? "text-neon-green" : "text-neon-red"
        )}>
          {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          {Math.abs(coin.price_change_percentage_24h).toFixed(2)}% (24H)
        </div>
      </div>

      <div className="flex-1 min-h-[300px] w-full glass-card p-4 mb-8">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isPositive ? "#39ff14" : "#ff3131"} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={isPositive ? "#39ff14" : "#ff3131"} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Tooltip 
              contentStyle={{ backgroundColor: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
              itemStyle={{ color: '#fff', fontFamily: 'monospace' }}
              labelStyle={{ display: 'none' }}
              formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={isPositive ? "#39ff14" : "#ff3131"} 
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="glass-card p-4">
          <span className="text-[10px] font-mono text-white/40 uppercase block mb-1">Market Cap</span>
          <div className="font-bold text-sm font-mono">${(coin.market_cap / 1e9).toFixed(2)}B</div>
        </div>
        <div className="glass-card p-4">
          <span className="text-[10px] font-mono text-white/40 uppercase block mb-1">Rank</span>
          <div className="font-bold text-sm font-mono">#{coin.market_cap_rank}</div>
        </div>
      </div>

      <button className="w-full py-4 bg-neon-cyan text-dark-bg font-black uppercase tracking-[0.2em] rounded-2xl neon-glow-cyan hover:scale-[1.02] active:scale-[0.98] transition-all">
        Add to Vault
      </button>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  
  // Mock portfolio for demo
  const [portfolio, setPortfolio] = useState<PortfolioAsset[]>([
    { id: '1', coinId: 'bitcoin', amount: 0.5, avgPrice: 45000 },
    { id: '2', coinId: 'ethereum', amount: 4.2, avgPrice: 2400 },
    { id: '3', coinId: 'solana', amount: 25, avgPrice: 95 },
  ]);

  const fetchData = async () => {
    setLoading(true);
    const data = await getTopCoins(20);
    setCoins(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const filteredCoins = coins.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const portfolioCoins = coins.filter(c => portfolio.some(p => p.coinId === c.id));

  return (
    <div className="min-h-screen pb-32 pt-6 px-4 max-w-md mx-auto">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black tracking-tighter italic uppercase flex items-center gap-2">
            <Coins className="text-neon-cyan" />
            Coin<span className="text-neon-cyan">Vault</span>
          </h2>
          <div className="flex items-center gap-2">
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Secure Asset Terminal</p>
            <div className="w-1 h-1 rounded-full bg-neon-green animate-pulse" />
          </div>
        </div>
        <button 
          onClick={fetchData}
          className={cn(
            "p-2 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-neon-cyan transition-colors",
            loading && "animate-spin"
          )}
        >
          <RefreshCw size={18} />
        </button>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Search */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type="text"
                placeholder="SEARCH ASSETS..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-mono focus:outline-none focus:border-neon-cyan/50 transition-colors uppercase tracking-wider"
              />
            </div>

            {/* Market List */}
            <div className="flex justify-between items-end mb-4 px-2">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Market Overview</h3>
              <span className="text-[10px] font-mono text-neon-cyan">LIVE FEED</span>
            </div>

            {loading && coins.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-12 h-12 border-4 border-neon-cyan/20 border-t-neon-cyan rounded-full animate-spin" />
                <span className="text-[10px] font-mono text-white/40 animate-pulse">ESTABLISHING SECURE LINK...</span>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredCoins.map((coin) => (
                  <AssetCard key={coin.id} coin={coin} onClick={() => setSelectedCoin(coin)} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'portfolio' && (
          <motion.div
            key="portfolio"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <PortfolioSummary coins={coins} portfolio={portfolio} />

            <div className="flex justify-between items-center mb-4 px-2">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Your Holdings</h3>
              <button className="text-neon-cyan hover:text-neon-cyan/80 transition-colors">
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-1">
              {portfolioCoins.length > 0 ? (
                portfolioCoins.map((coin) => {
                  const asset = portfolio.find(p => p.coinId === coin.id);
                  return (
                    <div key={coin.id} className="relative">
                      <AssetCard coin={coin} onClick={() => setSelectedCoin(coin)} />
                      <div className="absolute top-4 right-12 text-right pointer-events-none">
                        <div className="text-[10px] font-mono text-white/40 uppercase">
                          {asset?.amount} {coin.symbol}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="glass-card p-12 text-center">
                  <Wallet size={48} className="mx-auto mb-4 text-white/20" />
                  <p className="text-sm text-white/40 font-mono uppercase">No assets found in vault</p>
                  <button className="mt-4 px-6 py-2 bg-neon-cyan text-dark-bg font-bold rounded-full text-xs uppercase tracking-widest hover:bg-neon-cyan/90 transition-all">
                    Initialize Vault
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40 px-2 mb-6">System Configuration</h3>
            
            {[
              { label: 'Security Protocols', desc: 'Biometric & 2FA setup' },
              { label: 'Network Node', desc: 'Mainnet (Global)' },
              { label: 'Currency Unit', desc: 'USD (United States Dollar)' },
              { label: 'Notifications', desc: 'Price alerts & system status' },
              { label: 'About CoinVault', desc: 'v1.0.4 - Neon Edition' },
            ].map((item, i) => (
              <div key={i} className="glass-card p-4 flex justify-between items-center hover:bg-white/10 transition-all cursor-pointer">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-tight">{item.label}</h4>
                  <p className="text-[10px] text-white/40 font-mono">{item.desc}</p>
                </div>
                <ArrowUpRight size={16} className="text-white/20" />
              </div>
            ))}

            <div className="pt-8 text-center">
              <p className="text-[8px] font-mono text-white/20 uppercase tracking-[0.5em]">End of Transmission</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedCoin && (
          <CoinDetail coin={selectedCoin} onClose={() => setSelectedCoin(null)} />
        )}
      </AnimatePresence>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
