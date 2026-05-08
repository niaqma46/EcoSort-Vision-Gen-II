import { Link, useNavigate } from 'react-router';
import { Leaf, LogOut, User, ShoppingBag, Camera } from 'lucide-react';
import { auth } from '@/src/lib/firebase';
import { Student } from '@/src/types';

interface NavbarProps {
  student: Student | null;
}

export function Navbar({ student }: NavbarProps) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await auth.signOut();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl px-8 py-4">
        <Link to="/" className="flex flex-col gap-0 group">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"></div>
            <span className="text-[9px] tracking-[0.3em] font-bold text-cyan-500 uppercase">System Active</span>
          </div>
          <h1 className="text-xl font-light tracking-tight text-white group-hover:text-cyan-400 transition-colors">
            ECOSORT <span className="font-black text-cyan-500">GEN II</span>
          </h1>
        </Link>

        {student ? (
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-8">
              <Link to="/detect" className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2">
                <Camera className="w-3 h-3" /> Core Detection
              </Link>
              <Link to="/rewards" className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2">
                <ShoppingBag className="w-3 h-3" /> Asset Store
              </Link>
              <Link to="/dashboard" className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2">
                <User className="w-3 h-3" /> Data Node
              </Link>
            </div>
            
            <div className="h-6 w-[1px] bg-slate-800 hidden md:block" />

            <div className="flex items-center gap-6">
              <div className="text-right hidden sm:block">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-0.5">Stored Credits</p>
                <p className="font-mono text-sm text-cyan-400 leading-none">{student.points_balance.toLocaleString()}</p>
              </div>
              <button 
                onClick={handleSignOut}
                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                title="Disconnect"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/auth" className="brutal-btn py-2 text-[10px] uppercase tracking-widest">Connect Node</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
