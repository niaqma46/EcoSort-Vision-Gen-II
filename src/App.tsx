/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { Toaster } from 'react-hot-toast';
import { auth, db } from '@/src/lib/firebase';
import { Student } from '@/src/types';

import { Navbar } from '@/src/components/Navbar';
import { AuthPage } from '@/src/pages/AuthPage';
import { DetectPage } from '@/src/pages/DetectPage';
import { RewardsPage } from '@/src/pages/RewardsPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { LandingPage } from '@/src/pages/LandingPage';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Listen for real-time updates to student document
        const studentRef = doc(db, 'students', user.uid);
        const unsubStudent = onSnapshot(studentRef, (docSnap) => {
          if (docSnap.exists()) {
            setStudent({ uid: docSnap.id, ...docSnap.data() } as Student);
          } else {
            setStudent(null);
          }
          setLoading(false);
        });
        return () => unsubStudent();
      } else {
        setStudent(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950">
        <div className="animate-pulse flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-t-2 border-cyan-500 rounded-full animate-spin" />
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-cyan-500 font-black">Syncing Node Protocols...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#f1f5f9',
            border: '1px solid rgba(30, 41, 59, 0.5)',
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            fontWeight: 'bold',
            borderRadius: '12px',
          },
        }}
      />
      <div className="min-h-screen pt-24 pb-12 relative overflow-x-hidden">
        <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>
        
        <Navbar student={student} />
        <main className="max-w-7xl mx-auto px-6">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={!user ? <AuthPage /> : <Navigate to="/dashboard" />} />
            <Route path="/detect" element={user ? <DetectPage student={student} /> : <Navigate to="/auth" />} />
            <Route path="/rewards" element={user ? <RewardsPage student={student} /> : <Navigate to="/auth" />} />
            <Route path="/dashboard" element={user ? <DashboardPage student={student} /> : <Navigate to="/auth" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
