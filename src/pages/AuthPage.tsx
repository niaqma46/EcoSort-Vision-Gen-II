import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { auth, db, googleProvider } from '@/src/lib/firebase';
import { motion } from 'motion/react';
import { LogIn, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

export function AuthPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const studentDoc = await getDoc(doc(db, 'students', user.uid));
      
      if (!studentDoc.exists()) {
        await setDoc(doc(db, 'students', user.uid), {
          student_id: user.uid.slice(0, 8).toUpperCase(),
          full_name: user.displayName || 'Anonymous Student',
          email: user.email || '',
          points_balance: 0,
          created_at: new Date().toISOString()
        });
        toast.success("Node integration successful.");
      } else {
        toast.success("Synchronized with node.");
      }
      
      navigate('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast.error("Auth handshake failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] grid place-items-center relative">
      <div className="absolute w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse-slow"></div>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-12 max-w-md w-full flex flex-col gap-8 text-center relative z-10 border-t-2 border-cyan-500"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full glow-cyan"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500">Secure Uplink</span>
          </div>
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">AUTHENTICATE</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Establish a secure handshake with the Aetheris collective to begin material synchronization.</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-cyan-500/50 transition-all font-black text-xs uppercase tracking-widest disabled:opacity-50 text-slate-300"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4 grayscale group-hover:grayscale-0" />
            {loading ? "TRANSMITTING..." : "Connect Google Node"}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-800">
          <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">
            Encryption Status: AES-256 Verified
          </p>
        </div>
      </motion.div>
    </div>
  );
}
