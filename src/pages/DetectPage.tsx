import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, RefreshCw, CheckCircle2, XCircle, Loader2, Info, ArrowRight } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { detectRecyclableItem, DetectionResult } from '@/src/services/geminiService';
import { Student, RecyclableItem } from '@/src/types';
import toast from 'react-hot-toast';

interface DetectPageProps {
  student: Student | null;
}

export function DetectPage({ student }: DetectPageProps) {
  const webcamRef = useRef<Webcam>(null);
  const [items, setItems] = useState<RecyclableItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchItems = async () => {
      const q = query(collection(db, 'recyclable_items'), where('status', '==', 'active'));
      const snap = await getDocs(q);
      const itemsData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as RecyclableItem));
      setItems(itemsData);
      
      // Bootstrap items if none exist (for demo/initial startup)
      if (itemsData.length === 0) {
        const initialItems = [
          { name: "Plastic Bottle", points: 5, description: "PET/HDPE bottles", status: "active" },
          { name: "Aluminium Can", points: 10, description: "Beverage cans", status: "active" },
          { name: "Paper", points: 2, description: "Clean paper products", status: "active" },
          { name: "Cardboard", points: 3, description: "Flat cardboard boxes", status: "active" },
          { name: "Glass Bottle", points: 7, description: "Clean glass containers", status: "active" }
        ];
        for (const item of initialItems) {
            await addDoc(collection(db, 'recyclable_items'), item);
        }
        setItems(initialItems as any);
      }
    };
    fetchItems();
  }, []);

  const capture = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return;

    setCapturedImage(imageSrc);
    setLoading(true);
    setResult(null);

    try {
      const detection = await detectRecyclableItem(imageSrc);
      setResult(detection);
    } catch (error) {
      toast.error("Vision detection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [webcamRef]);

  const handleClaim = async () => {
    if (!result || !student) return;
    
    // Find points from local items list
    const matchedItem = items.find(i => i.name.toLowerCase() === result.itemName.toLowerCase());
    const pointsToEarn = matchedItem?.points || 0;

    if (pointsToEarn === 0 || result.confidence < 0.7) {
      toast.error("Weak detection or unsupported item. Please try again.");
      return;
    }

    setSaving(true);
    try {
      // 1. Create Transaction
      await addDoc(collection(db, 'transactions'), {
        student_uid: student.uid,
        item_id: matchedItem?.id || result.itemId,
        item_name: result.itemName,
        points_earned: pointsToEarn,
        confidence: result.confidence,
        image_url: capturedImage?.slice(0, 500), // In real app, upload to storage first
        status: 'verified',
        created_at: new Date().toISOString()
      });

      // 2. Update Student Balance
      await updateDoc(doc(db, 'students', student.uid), {
        points_balance: increment(pointsToEarn)
      });

      toast.success(`Success! +${pointsToEarn} points earned.`);
      setResult(null);
      setCapturedImage(null);
    } catch (error) {
      console.error(error);
      toast.error("Failed to save transaction.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-12 min-h-[80vh]">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 tech-border">
          <h2 className="text-[10px] uppercase tracking-[0.4em] font-black text-slate-500">Optic Intelligence</h2>
          <h3 className="text-4xl font-black text-white">CORE DETECTION</h3>
        </div>

        <div className="relative aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-800">
          <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none z-10 animate-pulse-slow"></div>
          {!capturedImage ? (
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover opacity-80"
              videoConstraints={{ facingMode: "user" }}
              mirrored={false}
              imageSmoothing={true}
              forceScreenshotSourceSize={false}
              disablePictureInPicture={true}
              onUserMedia={() => {}}
              onUserMediaError={() => {}}
              screenshotQuality={0.92}
            />
          ) : (
            <img src={capturedImage} className="w-full h-full object-cover opacity-80" alt="Captured" />
          )}

          {/* Viewfinder Crosshair */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-cyan-500/40 rounded-full animate-ping"></div>
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 z-20">
            {!capturedImage ? (
              <button 
                onClick={capture}
                disabled={loading}
                className="bg-cyan-500 text-white p-5 rounded-full shadow-[0_0_20px_#06b6d4] hover:scale-110 transition-transform disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-8 h-8 animate-spin" /> : <Camera className="w-8 h-8 font-black" />}
              </button>
            ) : (
              <button 
                onClick={() => { setCapturedImage(null); setResult(null); }}
                className="bg-slate-800 text-cyan-400 px-6 py-2 rounded-xl border border-slate-700 shadow-lg font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-slate-700"
              >
                <RefreshCw className="w-4 h-4" /> Reset Sensor
              </button>
            )}
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-500"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Active Handshakes</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {items.map(item => (
              <span key={item.id} className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-400 whitespace-nowrap">
                {item.name.toUpperCase()} / {item.points}CR
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 tech-border">
          <h2 className="text-[10px] uppercase tracking-[0.4em] font-black text-slate-500">Neural Response</h2>
          <h3 className="text-4xl font-black text-white">TELEMETRY</h3>
        </div>

        <div className="flex-1 flex flex-col pt-4">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex-1 glass-card grid place-items-center p-12 text-center"
              >
                <div className="flex flex-col items-center gap-6">
                  <div className="w-16 h-16 border-t-2 border-cyan-500 rounded-full animate-spin"></div>
                  <div className="space-y-2">
                    <p className="font-mono text-cyan-400 uppercase tracking-widest text-lg animate-pulse">{">"} ANALYZING STRUCTURE</p>
                    <p className="font-mono text-slate-500 text-xs">SYNCHRONIZING WITH GEMINI_CORE_02</p>
                  </div>
                </div>
              </motion.div>
            ) : result ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col gap-6"
              >
                <div className="glass-card p-8 flex flex-col gap-8 border-b-2 border-cyan-500 ring-1 ring-cyan-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-1">Target Class</p>
                      <h3 className="text-5xl font-black tracking-tighter text-white uppercase">{result.itemName}</h3>
                    </div>
                    <div className={result.confidence > 0.7 ? "text-cyan-400" : "text-amber-500"}>
                      {result.confidence > 0.7 
                        ? <CheckCircle2 className="w-14 h-14 shadow-[0_0_20px_rgba(34,211,238,0.4)]" /> 
                        : <XCircle className="w-14 h-14" />}
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Probability Matrix</p>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${result.confidence * 100}%` }}
                          className={`h-full ${result.confidence > 0.7 ? 'bg-cyan-500 shadow-[0_0_10px_#06b6d4]' : 'bg-amber-500'}`}
                        />
                      </div>
                      <p className="font-mono text-2xl font-black text-cyan-400">{(result.confidence * 100).toFixed(2)}%</p>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Heuristic Data</p>
                      <p className="text-slate-400 text-sm leading-relaxed font-light italic">"{result.reasoning}"</p>
                    </div>
                  </div>

                  <button 
                    onClick={handleClaim}
                    disabled={saving || result.confidence < 0.7}
                    className="brutal-btn w-full mt-4 flex items-center justify-center gap-3 group text-xs uppercase tracking-[0.2em] py-5"
                  >
                    {saving ? "TRANSMITTING..." : (
                      <>
                        Commit {items.find(i => i.name.toLowerCase() === result.itemName.toLowerCase())?.points || 0} Credits 
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
                
                <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-800/50 flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Protocol Integrity: Verified</span>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="idle"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex-1 glass-card grid place-items-center p-12 text-center border-dashed border-2 border-slate-800/60"
              >
                <div className="flex flex-col items-center gap-6">
                  <div className="w-24 h-24 rounded-full bg-slate-950 border border-slate-800 grid place-items-center group">
                    <Camera className="w-10 h-10 text-slate-700 group-hover:text-cyan-500 transition-colors" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-slate-400 uppercase tracking-[0.3em] text-sm italic">Waiting for Input</p>
                    <p className="text-slate-600 text-xs uppercase tracking-tighter">Initialize handshake with material target</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
