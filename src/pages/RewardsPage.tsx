import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { Student, Reward } from '@/src/types';
import { ShoppingBag, Star, Zap, ShoppingCart, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface RewardsPageProps {
  student: Student | null;
}

export function RewardsPage({ student }: RewardsPageProps) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState<string | null>(null);

  useEffect(() => {
    const fetchRewards = async () => {
      const q = query(collection(db, 'rewards'), where('status', '==', 'active'));
      const snap = await getDocs(q);
      const rewardsData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reward));
      setRewards(rewardsData);

      // Bootstrap rewards if none exist
      if (rewardsData.length === 0) {
        const initialRewards = [
          { name: "Eco Notebook", points_required: 150, stock: 50, description: "Recycled paper notebook with bamboo cover.", status: "active" },
          { name: "Campus Voucher (RM5)", points_required: 500, stock: 100, description: "Redeemable at any campus cafeteria.", status: "active" },
          { name: "Reusable Coffee Cup", points_required: 300, stock: 20, description: "BPA-free travel mug for your morning brew.", status: "active" },
          { name: "Solar Power Bank", points_required: 2000, stock: 5, description: "10,000mAh solar charging battery.", status: "active" }
        ];
        for (const reward of initialRewards) {
          await addDoc(collection(db, 'rewards'), reward);
        }
        setRewards(initialRewards as any);
      }
      setLoading(false);
    };
    fetchRewards();
  }, []);

  const handleRedeem = async (reward: Reward) => {
    if (!student) return;
    if (student.points_balance < reward.points_required) {
      toast.error("Insufficient points balance.");
      return;
    }
    if (reward.stock <= 0) {
      toast.error("Item out of stock.");
      return;
    }

    setRedeeming(reward.id);
    try {
      // 1. Create Redemption
      await addDoc(collection(db, 'redemptions'), {
        student_uid: student.uid,
        reward_id: reward.id,
        reward_name: reward.name,
        points_used: reward.points_required,
        created_at: new Date().toISOString()
      });

      // 2. Deduct points from student
      await updateDoc(doc(db, 'students', student.uid), {
        points_balance: increment(-reward.points_required)
      });

      // 3. Update stock (in real app, use a transaction for stock)
      await updateDoc(doc(db, 'rewards', reward.id), {
        stock: increment(-1)
      });

      toast.success(`Successfully redeemed ${reward.name}! Contact admin for pickup.`);
      
      // Update local state for stock
      setRewards(prev => prev.map(r => r.id === reward.id ? { ...r, stock: r.stock - 1 } : r));

    } catch (error) {
      console.error(error);
      toast.error("Redemption failed. Please try again.");
    } finally {
      setRedeeming(null);
    }
  };

  if (!student) return null;

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-4 text-center items-center tech-border">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-cyan-500 mb-2 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">Resource Requisition</h1>
        <p className="text-slate-400 font-medium max-w-xl text-lg">
          Exchange your tokenized credits for physical hardware and campus utility assets.
        </p>
      </header>

      {loading ? (
        <div className="grid place-items-center h-64 text-slate-600 font-mono text-xs uppercase tracking-widest">
           <Loader2 className="w-12 h-12 animate-spin text-cyan-500 mb-4" />
           Syncing Inventory...
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {rewards.map((reward, i) => {
              const canAfford = student.points_balance >= reward.points_required;
              return (
                <motion.div 
                  key={reward.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card flex flex-col overflow-hidden group hover:border-cyan-500/40 transition-all"
                >
                  <div className="bg-slate-950 h-48 flex items-center justify-center relative overflow-hidden group-hover:bg-slate-900 transition-colors">
                    <Star className="w-32 h-32 text-cyan-500/5 absolute -right-6 -bottom-6 rotate-12" />
                    <ShoppingBag className="w-16 h-16 text-slate-700 group-hover:text-cyan-500/40 transition-all duration-500" />
                    <div className="absolute top-4 right-4 bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400">
                       Stock: {reward.stock}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1 gap-6">
                    <div className="flex flex-col gap-2">
                       <h3 className="text-xl font-black text-white uppercase tracking-tight">{reward.name}</h3>
                       <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed italic">"{reward.description}"</p>
                    </div>

                    <div className="mt-auto flex items-center justify-between">
                       <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
                          <Zap className="w-4 h-4 text-cyan-500 fill-cyan-500 shadow-[0_0_8px_#06b6d4]" />
                          <span className="font-mono text-lg font-black text-cyan-400">{reward.points_required.toLocaleString()} <span className="text-[10px] text-slate-600 ml-0.5">CR</span></span>
                       </div>
                       
                       <button 
                          onClick={() => handleRedeem(reward)}
                          disabled={redeeming === reward.id || !canAfford || reward.stock <= 0}
                          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                            canAfford && reward.stock > 0
                            ? 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-95' 
                            : 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
                          }`}
                        >
                          {redeeming === reward.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              REQUISITION
                            </>
                          )}
                       </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <footer className="glass-card p-8 bg-slate-950/40 border-dashed border-2 border-slate-800 text-center space-y-4">
         <div className="flex items-center justify-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Operational Note</p>
         </div>
         <p className="text-slate-400 italic text-sm font-light">"Logistical pickup available at Sustainability Outpost (Block C, L2) post-verification."</p>
      </footer>
    </div>
  );
}
