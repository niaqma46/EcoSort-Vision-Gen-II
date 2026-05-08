import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, where, getDocs, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Student, Transaction } from '@/src/types';
import { Recycle, Award, TrendingUp, Clock, Trees, Trophy } from 'lucide-react';

interface DashboardPageProps {
  student: Student | null;
}

export function DashboardPage({ student }: DashboardPageProps) {
  const [history, setHistory] = useState<Transaction[]>([]);
  const [leaderboard, setLeaderboard] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student) return;

    // Fetch History
    const hQuery = query(
      collection(db, 'transactions'),
      where('student_uid', '==', student.uid),
      orderBy('created_at', 'desc'),
      limit(10)
    );
    const unsubHistory = onSnapshot(hQuery, (snap) => {
      setHistory(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
      setLoading(false);
    });

    // Fetch Leaderboard
    const lQuery = query(
      collection(db, 'students'),
      orderBy('points_balance', 'desc'),
      limit(5)
    );
    const unsubLeaderboard = onSnapshot(lQuery, (snap) => {
      setLeaderboard(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as Student)));
    });

    return () => {
      unsubHistory();
      unsubLeaderboard();
    };
  }, [student?.uid]);

  if (!student) return null;

  const totalRecycled = history.length; // This is only top 10, in real app would be a count
  const treesSaved = (student.points_balance / 50).toFixed(2);

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-4 tech-border">
        <h1 className="text-5xl font-black text-white italic tracking-tighter leading-none uppercase">Data Node Overview</h1>
        <p className="text-slate-400 font-medium max-w-2xl text-lg">
          Sync status: <span className="text-cyan-400 font-mono tracking-widest uppercase">Verified</span>. 
          Telemetry active for node <span className="text-white font-bold">{student.full_name.toUpperCase()}</span>.
        </p>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Award, label: "Credit Allocation", value: student.points_balance, unit: "CR", color: "bg-cyan-500 shadow-[0_0_15px_#06b6d4]" },
          { icon: Recycle, label: "Sorting Ops", value: history.length, unit: "SYC", color: "bg-indigo-500 shadow-[0_0_15px_#6366f1]" },
          { icon: TrendingUp, label: "Neural Tier", value: "ELITE-II", unit: "", color: "bg-emerald-500 shadow-[0_0_15px_#10b981]" },
          { icon: Trees, label: "Bio Offset", value: treesSaved, unit: "TRE", color: "bg-amber-500 shadow-[0_0_15px_#f59e0b]" }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 flex items-center gap-6 border-b border-slate-800"
          >
            <div className={`w-12 h-12 rounded-xl grid place-items-center ${stat.color} text-white`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-white font-mono leading-none">{stat.value} <span className="text-[10px] text-slate-500 font-sans ml-1 uppercase">{stat.unit}</span></p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
              <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"></div>
              Transmission History
            </h2>
            <button className="text-[10px] font-black text-cyan-400 hover:text-cyan-300 uppercase tracking-widest">Access All Logs</button>
          </div>

          <div className="space-y-3">
            {loading ? (
               <div className="h-64 glass-card grid place-items-center animate-pulse text-slate-600 font-mono uppercase tracking-[0.2em] text-xs underline decoration-cyan-500/50">Fetching Encrypted Packets...</div>
            ) : history.length > 0 ? (
              history.map((tx) => (
                <motion.div 
                  key={tx.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card p-4 flex items-center justify-between hover:bg-slate-900/60 transition-colors border-l border-slate-800 cursor-default group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-lg grid place-items-center text-cyan-500 group-hover:scale-110 transition-transform">
                      <Recycle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-black text-white text-sm uppercase tracking-tight">{tx.item_name}</p>
                      <p className="text-[10px] text-slate-500 font-mono uppercase">ID: {tx.id.slice(0, 8)} • T: {new Date(tx.created_at).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-emerald-400 font-mono">+{tx.points_earned}CR</p>
                    <p className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Verified</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="h-48 glass-card border border-dashed border-slate-800 grid place-items-center text-center p-12">
                <div className="space-y-4">
                  <p className="text-slate-600 font-mono text-xs italic uppercase tracking-[0.2em]">Sensor data unavailable.</p>
                  <button className="text-cyan-500 font-black text-[10px] uppercase tracking-widest hover:underline decoration-cyan-500/30">Initiate First Handshake →</button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-xl font-black text-white uppercase tracking-tighter">Achievement Tree</h2>
            <div className="glass-card p-8 grid grid-cols-2 gap-4 border-slate-800/40">
              {[
                { label: "PROTOCOL_START", earned: true },
                { label: "CAN_CRUSHER", earned: true },
                { label: "GLASS_ARCHIVE", earned: false },
                { label: "BIO_OFFSET_I", earned: false }
              ].map((badge, i) => (
                <div key={i} className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-3 p-4 border ${badge.earned ? 'bg-slate-900 border-cyan-500/30 glow-cyan/10' : 'bg-slate-950/40 border-slate-800/40 opacity-30'}`}>
                  <div className={`w-10 h-10 rounded-lg grid place-items-center ${badge.earned ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}>
                    <Award className="w-5 h-5 shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                  </div>
                  <p className={`text-[8px] font-black text-center leading-tight uppercase tracking-[0.2em] ${badge.earned ? 'text-cyan-400' : 'text-slate-600'}`}>{badge.label}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-6 bg-indigo-950/20 rounded-3xl border border-indigo-500/30 space-y-4 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
             <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">Tactical Challenge</h3>
             <p className="text-indigo-200/50 text-sm italic">Synchronize 5 Plastic Units this cycle to unlock massive credit overflow (+50CR).</p>
             <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden border border-indigo-500/20">
                <div className="w-1/3 h-full bg-indigo-500 shadow-[0_0_8px_#6366f1] rounded-full" />
             </div>
             <p className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest">Units: 01 / 05 [ACTIVE]</p>
          </div>

          <div className="glass-card p-6 space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500 animate-pulse" /> Node Rankings
            </h3>
            <div className="space-y-4">
              {leaderboard.map((user, i) => (
                <div key={user.uid} className="flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[10px] text-slate-600 w-4 tracking-tighter">#{i + 1}</span>
                    <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-xs font-black text-slate-400 group-hover:border-cyan-500/40 transition-all">
                      {user.full_name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className={`text-xs font-black uppercase tracking-tight ${user.uid === student.uid ? 'text-cyan-400' : 'text-slate-300'}`}>
                        {user.full_name}
                      </p>
                      {user.uid === student.uid && <p className="text-[8px] font-mono text-cyan-600 uppercase tracking-widest">Self_Node</p>}
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-slate-400">{user.points_balance}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );

}
