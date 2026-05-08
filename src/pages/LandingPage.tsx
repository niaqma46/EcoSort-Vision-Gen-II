import { motion } from 'motion/react';
import { Leaf, Award, Recycle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LandingPage() {
  return (
    <div className="flex flex-col items-center gap-24 py-12">
      <section className="text-center max-w-4xl flex flex-col items-center gap-8 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-cyan-500/10 text-cyan-500 border border-cyan-500/20 px-6 py-2 rounded-full text-[10px] font-black tracking-[0.4em] uppercase flex items-center gap-3"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></div>
          Core Protocol Initialized
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl md:text-8xl font-black tracking-tighter text-white leading-none"
        >
          AETHERIS <span className="text-cyan-500">SORTING</span> LATTICE
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-slate-400 font-medium max-w-2xl"
        >
          Deploying Gemini 2.0 neural optics to synchronize campus waste management with real-time incentive rewards.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-6 mt-4"
        >
          <Link to="/auth" className="brutal-btn px-10 text-xs uppercase tracking-[0.2em] py-4">Auth Handshake</Link>
          <button className="px-10 py-4 bg-slate-900 text-slate-300 font-bold text-xs uppercase tracking-[0.2em] rounded-xl border border-slate-800 hover:border-slate-700 transition-all">
            System Specs
          </button>
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-6 w-full">
        {[
          { icon: Recycle, title: "Neural Vision", desc: "Proprietary Gemini optics used for sub-atomic material classification.", color: "text-cyan-500" },
          { icon: Award, title: "Tokenized Impact", desc: "Synchronous credit distribution for every verified sorting session.", color: "text-emerald-500" },
          { icon: ShieldCheck, title: "Immortal Ledger", desc: "Decentralized verification of environmental contribution data.", color: "text-indigo-500" }
        ].map((feat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="glass-card p-8 flex flex-col gap-6 group hover:border-cyan-500/40 transition-all"
          >
            <div className={`bg-slate-950 w-14 h-14 rounded-2xl border border-slate-800 grid place-items-center mb-2 group-hover:scale-110 transition-transform`}>
              <feat.icon className={`${feat.color} w-6 h-6`} />
            </div>
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-slate-500 mb-2">{feat.title}</h3>
              <p className="text-slate-200 text-lg font-light leading-snug">{feat.desc}</p>
            </div>
          </motion.div>
        ))}
      </section>
      
      <section className="w-full rounded-3xl p-12 bg-indigo-950/20 border border-indigo-500/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-xl flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_10px_#818cf8]"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">Sustainable Sync</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">Ready to integrate with Aetheris?</h2>
            <p className="text-indigo-200/60 text-lg">Recursive loops detected in manual waste management. Automated resolution is active. Connect your node to begin.</p>
            <Link to="/auth" className="bg-indigo-500 text-white px-10 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-400 transition-all self-start shadow-[0_0_30px_rgba(99,102,241,0.3)]">Establish Connection</Link>
          </div>
          <div className="hidden lg:block">
            <Leaf className="w-48 h-48 text-indigo-500/20 -rotate-12 animate-pulse-slow" />
          </div>
        </div>
      </section>
    </div>
  );
}
