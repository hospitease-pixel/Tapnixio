import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, Mail, Lock, User, Chrome, X } from 'lucide-react';
import { cn } from '../lib/utils';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(res.user, { displayName: name });
        // Initial user setup in Firestore
        await setDoc(doc(db, 'users', res.user.uid), {
          uid: res.user.uid,
          email: res.user.email,
          displayName: name,
          createdAt: Date.now()
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Firebase Error: Please enable "Email/Password" in your Firebase Auth Console.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('Firebase Error: Please add this domain to "Authorized Domains" in your Firebase Auth Settings.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const res = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, 'users', res.user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', res.user.uid), {
          uid: res.user.uid,
          email: res.user.email,
          displayName: res.user.displayName,
          createdAt: Date.now()
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      if (err.code === 'auth/popup-blocked') {
        setError('Sign-in failed: Browser blocked the popup. Please allow popups for this site.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('Firebase Error: Please add this domain to "Authorized Domains" in your Firebase Auth Settings.');
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-zinc-900 border border-white/5 rounded-[2.5rem] p-10 shadow-2xl overflow-hidden relative"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400"></div>
        
        <div className="flex flex-col items-center mb-10 relative">
          <Link 
            to="/" 
            className="absolute -top-4 -left-4 p-2 text-white/20 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </Link>
          <div className="w-16 h-16 bg-transparent rounded-2xl flex items-center justify-center mb-6">
            <img src="https://i.ibb.co/zWKnJsFS/Tap-Nix-Logo-2.png" alt="TapNix Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl font-black">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p className="text-white/40 font-medium mt-2">Enter the digital realm of networking.</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-12 py-4 text-white focus:outline-none focus:border-yellow-400/50 focus:bg-white/[0.08] transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-12 py-4 text-white focus:outline-none focus:border-yellow-400/50 focus:bg-white/[0.08] transition-all"
                placeholder="email@example.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-12 py-4 text-white focus:outline-none focus:border-yellow-400/50 focus:bg-white/[0.08] transition-all"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center px-4">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-yellow-400 text-black font-black rounded-2xl hover:bg-yellow-300 active:scale-95 transition-all shadow-lg shadow-yellow-400/10 disabled:opacity-50"
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : <>Join Tap<span className="text-yellow-400">Nix</span></>)}
          </button>
        </form>

        <div className="mt-8">
            <div className="flex items-center gap-4 mb-8">
                <div className="flex-1 h-px bg-white/10"></div>
                <span className="text-xs font-bold text-white/20 uppercase tracking-widest">Or continue with</span>
                <div className="flex-1 h-px bg-white/10"></div>
            </div>
            <button 
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all font-bold"
            >
                <Chrome className="w-5 h-5" />
                Google
            </button>
        </div>

        <p className="mt-10 text-center text-sm font-medium text-white/40">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 text-yellow-400 font-bold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
