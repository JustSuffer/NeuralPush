import { useState, useEffect } from 'react';
import { checkGitHubActivity } from './services/github';
import { Activity, Flame, Terminal, AlertTriangle, ShieldCheck } from 'lucide-react';

function App() {
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState(null); // 'done', 'pending', 'error'
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Component yüklendiğinde storage'dan verileri çek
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
          // Eğer bugün ilk defa commit atıyorsa streak artır
          newStreak += 1;
        } else if (!activity && result.lastCommitDate !== today) {
          // Eğer bugün commit yoksa ve gün değişmişse streak sıfırlanabilir.
          // Basit tutmak için şu an sadece başarılı durumda artırıyoruz, 
          // tam sıfırlama mantığı background.js'e eklenebilir.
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
    <div className="w-[340px] p-5 neural-bg bg-slate-950 min-h-[400px] flex flex-col justify-between relative overflow-hidden">
      {/* Neural Grid Overlay */}
      <div className="absolute inset-0 neural-grid opacity-30 pointer-events-none"></div>

      <header className="border-b border-blue-900/50 pb-3 mb-5 relative z-10 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-blue-400 glow-text flex items-center gap-2">
            <Activity className="w-6 h-6" />
            NeuralPush
          </h1>
          <p className="text-[10px] text-blue-300/50 uppercase tracking-widest mt-1">Sistematik Disiplin Ağı</p>
        </div>
        <div className="flex flex-col items-center justify-center bg-slate-900/80 border border-blue-900/50 px-3 py-1 rounded-lg">
          <Flame className={`w-5 h-5 ${streak > 0 ? 'text-orange-500' : 'text-slate-600'}`} />
          <span className="text-xs font-bold text-slate-300">{streak} Gün</span>
        </div>
      </header>

      <main className="flex-grow relative z-10">
        <div className="relative mb-5 group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-blue-400">
            <Terminal className="h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
          </div>
          <input 
            type="text" 
            placeholder="GitHub Kullanıcı Adı"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-blue-900/30 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-medium text-slate-200 placeholder-slate-600"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        
        <div className={`p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-500 ${
          status === 'done' 
            ? 'bg-blue-950/40 border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.15)]' 
            : 'bg-slate-900/40 border border-slate-800'
        }`}>
          {status === 'done' ? (
            <>
              <ShieldCheck className="w-12 h-12 text-blue-400 mb-3 drop-shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
              <h3 className="text-blue-300 font-bold text-lg mb-1">Nöronlar Aktif</h3>
              <p className="text-xs text-blue-200/60 font-medium">Bugünkü push görevi tamamlandı. Sistem kararlı.</p>
            </>
          ) : (
            <>
              <AlertTriangle className="w-12 h-12 text-slate-600 mb-3" />
              <h3 className="text-slate-400 font-bold text-lg mb-1">Sinyal Bekleniyor</h3>
              <p className="text-xs text-slate-500 font-medium">Henüz repolara bir sinyal gönderilmedi.</p>
            </>
          )}
        </div>
      </main>

      <button 
        onClick={handleCheck}
        disabled={loading}
        className="mt-6 relative z-10 w-full group overflow-hidden bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-500 transition-transform duration-300 group-hover:scale-105"></div>
        <span className="relative flex items-center justify-center gap-2">
          {loading ? 'Sinyal Taranıyor...' : 'Ağ Durumunu Güncelle'}
        </span>
      </button>
    </div>
  );
}

export default App;
