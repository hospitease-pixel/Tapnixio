import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { BusinessCard } from '../types';
import { CardPreview } from '../components/CardPreview';
import { 
  Zap, 
  Share2, 
  Download, 
  Info, 
  X,
  Smartphone,
  ChevronRight,
  MapPin,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { toJpeg } from 'html-to-image';
import download from 'downloadjs';

const PublicCard: React.FC = () => {
  const { cardId } = useParams();
  const [card, setCard] = useState<BusinessCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQr, setShowQr] = useState(false);
  const [viewTracked, setViewTracked] = useState(false);

  useEffect(() => {
    if (cardId) {
      fetchCard();
    }
  }, [cardId]);

  const fetchCard = async () => {
    if (!cardId) return;
    try {
      const docRef = doc(db, 'cards', cardId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = { id: snap.id, ...snap.data() } as BusinessCard;
        setCard(data);
        
        // Track view
        if (!viewTracked) {
          await updateDoc(docRef, {
            'stats.views': increment(1)
          });
          setViewTracked(true);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    trackEngagement('share_clicked');
    if (navigator.share) {
      navigator.share({
        title: `${card?.name} - Digital Business Card`,
        text: `Check out ${card?.name}'s professional profile on TapNix.`,
        url: window.location.href,
      });
    } else {
      setShowQr(true);
    }
  };

  const trackEngagement = async (action: string) => {
    if (!cardId) return;
    try {
      const docRef = doc(db, 'cards', cardId);
      await updateDoc(docRef, {
        [`stats.clicks.${action}`]: increment(1)
      });
    } catch (err) {
      console.warn('Tracking failed:', err);
    }
  };

  const handleDownload = async () => {
    trackEngagement('download_clicked');
    const node = document.getElementById('card-preview-container');
    if (node) {
      try {
        node.classList.add('downloading');
        const dataUrl = await toJpeg(node, { 
          quality: 1, 
          pixelRatio: 4,
          backgroundColor: card?.colors.cardBg,
          style: {
            transform: 'scale(1)',
            margin: '0',
            padding: '24px',
            width: '400px',
            borderRadius: '24px'
          }
        });
        node.classList.remove('downloading');
        download(dataUrl, `${card?.name.replace(/\s+/g, '_')}_DigitalCard.jpg`);
      } catch (err) {
        node?.classList.remove('downloading');
        console.error('Download failed:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center">
          <div className="w-16 h-16 mb-6 opacity-20">
    <img src="https://i.ibb.co/zWKnJsFS/Tap-Nix-Logo-2.png" alt="TapNix Logo" crossOrigin="anonymous" referrerPolicy="no-referrer" className="w-full h-full object-contain" />
  </div>
        <h1 className="text-3xl font-black mb-4">404: Terminal Offline</h1>
        <p className="text-white/40 mb-8 max-w-sm">This digital profile does not exist or has been deactivated by the user.</p>
        <Link to="/" className="px-8 py-4 bg-yellow-400 text-black font-black rounded-2xl">Return to Homepage</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: card.colors.cardBg }}>
      {/* Floating Action Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-black/10 backdrop-blur-xl border border-white/5 p-2 rounded-full shadow-2xl">
         <button 
            onClick={handleShare}
            title="Share Profile"
            className="p-4 bg-black text-white rounded-full hover:bg-yellow-400 hover:text-black transition-all"
         >
            <Share2 className="w-5 h-5" />
         </button>
         <button 
            onClick={handleDownload}
            title="Download as Image"
            className="p-4 bg-black text-white rounded-full hover:bg-yellow-400 hover:text-black transition-all"
         >
            <Download className="w-5 h-5" />
         </button>
         <button 
            onClick={() => setShowQr(true)}
            title="View QR Code"
            className="p-4 bg-black text-white rounded-full hover:bg-yellow-400 hover:text-black transition-all"
         >
            <QRCodeSVG value={window.location.href} size={20} includeMargin={false} />
         </button>
         <Link 
            to="/" 
            className="flex items-center gap-2 px-6 py-4 bg-yellow-400 text-black font-bold rounded-full hover:scale-105 transition-all text-sm"
         >
            Create Your Card
            <ChevronRight className="w-4 h-4" />
         </Link>
      </div>

      {/* Main Card View */}
      <div className="flex justify-center p-4 pt-10 min-h-screen">
         <CardPreview 
            card={card} 
            onViewQr={() => {
              trackEngagement('qr_viewed');
              setShowQr(true);
            }} 
            onViewPortfolio={() => {
              trackEngagement('portfolio_viewed');
              if (card.portfolio) window.open(card.portfolio, '_blank');
            }}
            onAction={trackEngagement}
            onDownload={handleDownload}
         />
      </div>

      {/* QR Modal Overlay */}
      <AnimatePresence>
        {showQr && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm"
          >
            <motion.div 
               initial={{ scale: 0.9, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               className="bg-zinc-900 border border-white/10 p-10 rounded-[3rem] max-w-sm w-full text-center relative"
            >
               <button 
                  onClick={() => setShowQr(false)} 
                  className="absolute top-6 right-6 p-2 text-white/40 hover:text-white"
               >
                  <X />
               </button>
               <h3 className="text-2xl font-black text-white mb-2">Scan & Connect</h3>
               <p className="text-white/40 text-sm mb-8">Share this profile instantly with any smartphone.</p>
               
               <div className="bg-white p-6 rounded-3xl inline-block shadow-2xl shadow-yellow-400/10">
                  <QRCodeSVG 
                    value={card.qrLink || window.location.href} 
                    size={200} 
                    includeMargin={false}
                    level="H"
                  />
               </div>
               
               <p className="mt-8 text-xs font-black uppercase tracking-widest text-yellow-400">Scan code with camera</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-12 text-center opacity-20">
         <div className="flex items-center justify-center gap-2 mb-2">
            <img src="https://i.ibb.co/zWKnJsFS/Tap-Nix-Logo-2.png" alt="TapNix Logo" crossOrigin="anonymous" referrerPolicy="no-referrer" className="w-4 h-4 object-contain" />
            <span className="text-sm font-black tracking-tighter text-white">Tap<span className="text-yellow-400">Nix</span></span>
         </div>
         <p className="text-[10px] font-bold uppercase tracking-widest text-white">digital инновация • ethiopia</p>
      </div>
    </div>
  );
};

export default PublicCard;
