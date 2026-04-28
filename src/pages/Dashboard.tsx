import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  BarChart3, 
  LogOut,
  Zap,
  MoreVertical,
  Share2,
  Copy,
  Check,
  Smartphone,
  ChevronRight,
  TrendingUp,
  MousePointer2,
  X,
  MessageCircle,
  QrCode
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { BusinessCard } from '../types';
import { ADMIN_EMAIL } from '../constants';
import { cn } from '../lib/utils';
import { QRCodeSVG } from 'qrcode.react';

const Dashboard: React.FC = () => {
  const [cards, setCards] = useState<BusinessCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCard, setShareCard] = useState<BusinessCard | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  const isLimitReached = auth.currentUser?.email !== ADMIN_EMAIL && cards.length >= 1;

  useEffect(() => {
    fetchCards();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const shareId = params.get('share');
    if (shareId && cards.length > 0) {
      const card = cards.find(c => c.id === shareId);
      if (card) {
        setShareCard(card);
        // Clean up URL without reload
        navigate('/dashboard', { replace: true });
      }
    }
  }, [location.search, cards, navigate]);

  const fetchCards = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(collection(db, 'cards'), where('userId', '==', auth.currentUser.uid));
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as BusinessCard));
      setCards(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this card?')) return;
    try {
      await deleteDoc(doc(db, 'cards', id));
      setCards(cards.filter(c => c.id !== id));
    } catch (err) {
      alert('Failed to delete card');
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/c/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const totalViews = cards.reduce((acc, curr) => acc + (curr.stats?.views || 0), 0);
  const totalClicksArray = cards.map(curr => {
    // @ts-ignore
    const clicks = curr.stats?.clicks || {};
    return Object.values(clicks).reduce((a: any, b: any) => a + (b || 0), 0);
  });
  // @ts-ignore
  const totalClicksTotal = totalClicksArray.reduce((acc, curr) => acc + curr, 0);

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 font-sans selection:bg-yellow-400 selection:text-black">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-transparent rounded-2xl flex items-center justify-center">
                <img src="https://i.ibb.co/zWKnJsFS/Tap-Nix-Logo-2.png" alt="TapNix Logo" className="w-14 h-14 object-contain" />
             </div>
             <div>
                <h1 className="text-3xl font-black tracking-tight">Tap<span className="text-yellow-400">Nix</span> Terminal</h1>
                <p className="text-white/40 text-sm font-medium">Command center for your professional identity</p>
             </div>
          </div>
          <div className="flex items-center gap-3">
             {isLimitReached ? (
               <div className="flex flex-col items-end">
                 <button 
                    disabled
                    className="flex items-center justify-center gap-2 px-6 py-4 bg-zinc-800 text-white/20 font-black rounded-2xl cursor-not-allowed border border-white/5"
                 >
                    <Plus className="w-5 h-5" />
                    Limit Reached
                 </button>
                 <p className="text-[10px] font-bold text-yellow-400 mt-2 uppercase tracking-widest animate-pulse">Upgrade for extra cards</p>
               </div>
             ) : (
               <Link 
                  to="/edit" 
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-yellow-400 text-black font-black rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-yellow-400/10"
               >
                  <Plus className="w-5 h-5" />
                  Initialize Card
               </Link>
             )}
             <button 
                onClick={handleLogout}
                className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 transition-all group"
             >
                <LogOut className="w-6 h-6 group-hover:scale-110 transition-transform" />
             </button>
          </div>
        </div>

        {/* Order Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 bg-gradient-to-r from-zinc-900 to-zinc-800 border border-white/10 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="flex items-center gap-6">
             <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-yellow-400 shrink-0">
                <Smartphone className="w-8 h-8" />
             </div>
             <div>
                <h2 className="text-xl font-black mb-1">Upgrade to Physical NFC</h2>
                <p className="text-white/40 text-sm font-medium">Order your premium laser-etched Tap<span className="text-yellow-400">Nix</span> card today.</p>
             </div>
          </div>
          <a 
            href={`https://wa.me/251920508303?text=Hello TapNix, I want to order a physical card for my profile ${window.location.host}`}
            target="_blank"
            className="flex items-center gap-3 px-8 py-4 bg-white text-black font-black rounded-xl hover:bg-yellow-400 transition-all text-sm uppercase tracking-widest grow sm:grow-0"
          >
             Order via WhatsApp
             <ChevronRight className="w-4 h-4" />
          </a>
        </motion.div>

        {/* Analytics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
           <StatBox title="Card Impressions" value={totalViews} icon={<BarChart3 />} subtitle="Total profile views" />
           <StatBox title="Engagement" value={totalClicksTotal} icon={<MousePointer2 />} subtitle="Total interactions" />
           <StatBox title="Digital Cards" value={cards.length} icon={<Zap />} subtitle="Active deployments" />
           <StatBox 
              title="Growth Status" 
              value="Optimum" 
              icon={<TrendingUp />} 
              subtitle="Network health: Good" 
              color="text-green-400" 
           />
        </div>

        {/* Cards Management */}
        <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
           <h2 className="text-xl font-black uppercase tracking-widest text-white/40">Active Deployments</h2>
           <span className="text-[10px] font-black uppercase bg-zinc-800 px-3 py-1 rounded-full text-white/40">{cards.length} Node(s) Online</span>
        </div>
        
        {loading ? (
           <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-yellow-400"></div>
           </div>
        ) : cards.length > 0 ? (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {cards.map(card => {
                // @ts-ignore
                const cardClicksMap = card.stats?.clicks || {};
                const cardClicks = Object.values(cardClicksMap).reduce((a: any, b: any) => a + (b || 0), 0);
                
                return (
                 <motion.div 
                    layout
                    key={card.id}
                    className="bg-zinc-900 border border-white/5 rounded-[3rem] p-8 flex flex-col md:flex-row gap-8 items-start group hover:border-yellow-400/20 transition-all relative overflow-hidden"
                 >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-yellow-400/10 transition-colors"></div>
                    
                    <div className="w-40 h-40 rounded-3xl overflow-hidden bg-zinc-800 flex-shrink-0 border border-white/5 shadow-2xl">
                        <img src={card.image} alt={card.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    
                    <div className="flex-1 w-full">
                       <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="text-2xl font-black mb-1 leading-none">{card.name}</h3>
                            <p className="text-yellow-400 font-black uppercase tracking-widest text-[10px]">{card.title} • {card.organization}</p>
                          </div>
                          <div className="flex gap-2">
                             <button 
                                onClick={() => handleDelete(card.id)}
                                className="p-2 text-white/20 hover:text-red-500 transition-colors"
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-3 mb-6 mt-4">
                          <MiniStat label="Impressions" value={card.stats?.views || 0} />
                          <MiniStat 
                             label="Total Clicks" 
                             // @ts-ignore
                             value={cardClicks} 
                          />
                       </div>
                       
                       <div className="flex flex-col sm:flex-row items-center gap-3">
                          <button 
                             onClick={() => copyLink(card.id)}
                             className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-white text-black rounded-2xl hover:bg-yellow-400 transition-all font-black text-xs uppercase tracking-widest shadow-lg"
                          >
                             {copiedId === card.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                             {copiedId === card.id ? 'Copied' : 'Copy URL'}
                          </button>
                          <div className="flex gap-2 w-full sm:w-auto">
                            <Link 
                                to={`/edit/${card.id}`}
                                className="flex-1 p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center"
                            >
                                <Edit3 className="w-5 h-5 text-white/60" />
                            </Link>
                            <button 
                                onClick={() => setShareCard(card)}
                                className="flex-1 p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center"
                            >
                                <Share2 className="w-5 h-5 text-white/60" />
                            </button>
                            <Link 
                                target="_blank"
                                to={`/c/${card.id}`} 
                                className="flex-1 p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center"
                            >
                                <ExternalLink className="w-5 h-5 text-white/60" />
                            </Link>
                          </div>
                       </div>
                    </div>
                 </motion.div>
                );
              })}
           </div>
        ) : (
           <div className="bg-zinc-900 border border-dashed border-white/10 rounded-[3rem] py-32 text-center">
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 opacity-20 p-4">
                 <img src="https://i.ibb.co/zWKnJsFS/Tap-Nix-Logo-2.png" alt="TapNix Logo" className="w-full h-full object-contain" />
              </div>
              <h3 className="text-3xl font-black mb-3">No Nodes Active</h3>
              <p className="text-white/40 mb-10 max-w-sm mx-auto font-medium leading-relaxed font-sans">Your digital connectivity hub is offline. Deploy your first professional business card to begin networking.</p>
              {isLimitReached ? (
                <div className="inline-flex flex-col items-center">
                  <button disabled className="px-12 py-5 bg-zinc-800 text-white/20 font-black rounded-2xl cursor-not-allowed border border-white/5">
                     Limit Reached
                  </button>
                  <p className="text-xs font-bold text-yellow-400 mt-4 uppercase tracking-widest">Connect with support to unlock more nodes</p>
                </div>
              ) : (
                <Link to="/edit" className="inline-flex items-center gap-3 px-12 py-5 bg-yellow-400 text-black font-black rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-yellow-400/20">
                   Deploy First Card
                   <Plus className="w-6 h-6" />
                </Link>
              )}
           </div>
        )}

        {/* Share Modal */}
        <AnimatePresence>
           {shareCard && (
              <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
              >
                 <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    className="bg-zinc-900 border border-white/10 p-10 rounded-[3rem] max-w-md w-full text-center relative"
                 >
                    <button 
                       onClick={() => setShareCard(null)} 
                       className="absolute top-8 right-8 p-2 text-white/20 hover:text-white transition-colors"
                    >
                       <X />
                    </button>
                    
                    <h3 className="text-3xl font-black text-white mb-2">Share Identity</h3>
                    <p className="text-white/40 text-sm mb-10 font-medium tracking-tight">Your digital handshake is ready for transmission.</p>
                    
                    <div className="bg-white p-8 rounded-[2rem] inline-block shadow-2xl shadow-yellow-400/10 mb-10">
                       <QRCodeSVG 
                         value={`${window.location.origin}/c/${shareCard.id}`}
                         size={220} 
                         level="H"
                       />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <button 
                          onClick={() => copyLink(shareCard.id)}
                          className="flex items-center justify-center gap-3 py-4 bg-white text-black font-black rounded-2xl text-xs uppercase tracking-widest"
                       >
                          <Copy className="w-4 h-4" />
                          Copy Link
                       </button>
                       <a 
                          href={`https://wa.me/?text=Connect with ${shareCard.name} on TapNix: ${window.location.origin}/c/${shareCard.id}`}
                          target="_blank"
                          className="flex items-center justify-center gap-3 py-4 bg-green-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest"
                       >
                          <MessageCircle className="w-4 h-4" />
                          WhatsApp
                       </a>
                    </div>
                 </motion.div>
              </motion.div>
           )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color?: string; subtitle: string }> = ({ title, value, icon, color, subtitle }) => (
  <div className="p-8 bg-zinc-900 border border-white/5 rounded-[2.5rem] flex flex-col items-start gap-4 group hover:border-yellow-400/20 transition-all">
     <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-yellow-400 group-hover:scale-110 transition-transform">
        {icon}
     </div>
     <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-1">{title}</p>
        <p className={cn("text-3xl font-black", color)}>{value}</p>
        <p className="text-[10px] font-medium text-white/40 mt-1">{subtitle}</p>
     </div>
  </div>
);

const MiniStat: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div className="px-5 py-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
     <p className="text-[10px] uppercase font-black tracking-widest text-white/20 mb-1">{label}</p>
     <p className="text-xl font-black">{value}</p>
  </div>
);

export default Dashboard;
