import { useState, useEffect, useMemo } from 'react';
import { checkGitHubActivity } from './services/github';
import { Activity, Flame, Terminal, AlertTriangle, ShieldCheck } from 'lucide-react';

const COLORS = [
  '#ef4444', // Red
  '#a855f7', // Purple
  '#3b82f6', // Blue
  '#22c55e', // Green
];

const FireDustParticles = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 45 }).map((_, i) => {
      const size = Math.random() * 4 + 2;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const left = Math.random() * 100;
      const top = Math.random() * 100 + 10; // Start slightly lower
      const duration = Math.random() * 4 + 3;
      const delay = Math.random() * -5; // Negative delay to start immediately
      const tx = (Math.random() - 0.5) * 120; // -60 to 60px X translation
      
      return (
        <div
          key={i}
          className="dust-particle"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            left: `${left}%`,
            top: `${top}%`,
            '--color': color,
            '--duration': `${duration}s`,
            '--tx': `${tx}px`,
            animationDelay: `${delay}s`,
          }}
        />
      );
    });
  }, []);

  return <div className="fire-dust-container">{particles}</div>;
};

function App() {
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState(null); // 'done', 'pending', 'error'
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (chrome?.storage?.local) {
      chrome.storage.local.get(["username", "lastCommitDate", "streak"], (result) => {
        if (result.username) setUsername(result.username);
        if (result.streak) setStreak(result.streak);
        
        const today = new Date().toISOString().split('T')[0];
        if (result.lastCommitDate === today) {
          setStatus('done');
        }
      });
    }
  }, []);

  const handleCheck = async () => {
    if (!username.trim()) return;
    
    setLoading(true);
    const activity = await checkGitHubActivity(username);
    const newStatus = activity ? 'done' : 'pending';
    setStatus(newStatus);
    
    if (chrome?.storage?.local) {
      const today = new Date().toISOString().split('T')[0];
      
      chrome.storage.local.get(["lastCommitDate", "streak"], (result) => {
        let newStreak = result.streak || 0;
        
        if (activity && result.lastCommitDate !== today) {
          newStreak += 1;
        }

        chrome.storage.local.set({
          username,
          ...(activity && { lastCommitDate: today }),
          ...(activity && { streak: newStreak })
        });
        
        setStreak(newStreak);
      });
    }
    
    setLoading(false);
  };

  return (
    <div className="w-[340px] p-6 bg-[#020617] min-h-[400px] flex flex-col justify-between relative overflow-hidden">
      <FireDustParticles />

      <header className="pb-4 mb-5 relative z-10 flex justify-between items-center glass-panel rounded-2xl p-4">
        <div>
          <h1 className="text-xl font-black tracking-tighter animated-gradient-text flex items-center gap-2 drop-shadow-md">
            <Activity className="w-5 h-5 text-purple-400" />
            NeuralPush
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1 font-semibold">Evolution Engine</p>
        </div>
        <div className="flex flex-col items-center justify-center bg-black/40 border border-white/5 px-3 py-1.5 rounded-xl shadow-inner">
          <Flame className={`w-5 h-5 transition-colors duration-500 ${streak > 0 ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-slate-600'}`} />
          <span className="text-xs font-bold text-slate-200 mt-0.5">{streak} Gün</span>
        </div>
      </header>

      <main className="flex-grow relative z-10 flex flex-col gap-5">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-purple-400">
            <Terminal className="h-4 w-4 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
          </div>
          <input 
            type="text" 
            placeholder="GitHub Username"
            className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all text-sm font-medium text-slate-200 placeholder-slate-500 shadow-inner backdrop-blur-md"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        
        <div className={`p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-500 glass-panel flex-grow ${
          status === 'done' 
            ? 'border-green-500/30 shadow-[0_0_30px_rgba(34,197,94,0.15)] bg-green-950/20' 
            : 'border-white/5 bg-black/20'
        }`}>
          {status === 'done' ? (
            <div className="animate-in fade-in zoom-in duration-500">
              <ShieldCheck className="w-14 h-14 text-green-400 mb-4 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)] mx-auto" />
              <h3 className="text-green-300 font-bold text-xl mb-1 tracking-tight">Sync Complete</h3>
              <p className="text-xs text-green-200/70 font-medium">Daily contribution recorded.</p>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in duration-500">
              <AlertTriangle className="w-14 h-14 text-slate-600 mb-4 mx-auto" />
              <h3 className="text-slate-300 font-bold text-xl mb-1 tracking-tight">Awaiting Signal</h3>
              <p className="text-xs text-slate-500 font-medium">No activity detected today.</p>
            </div>
          )}
        </div>
      </main>

      <button 
        onClick={handleCheck}
        disabled={loading}
        className="mt-6 relative z-10 w-full group premium-glow bg-black/60 border border-white/10 backdrop-blur-xl text-white py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-purple-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <span className="relative flex items-center justify-center gap-2 drop-shadow-md">
          {loading ? (
             <span className="animate-pulse">Scanning Grid...</span>
          ) : (
             <span className="animated-gradient-text font-black">Sync Neural Link</span>
          )}
        </span>
      </button>
    </div>
  );
}

export default App;
