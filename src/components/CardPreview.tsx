import React from 'react';
import { motion } from 'motion/react';
import { 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  ShoppingCart, 
  Linkedin, 
  Send, 
  Instagram, 
  Facebook, 
  ExternalLink, 
  FolderIcon,
  QrCode,
  Twitter,
  Github,
  Youtube,
  Music2,
  Download
} from 'lucide-react';
import { BusinessCard } from '../types';
import { cn } from '../lib/utils';

interface CardPreviewProps {
  card: BusinessCard;
  isPreview?: boolean;
  onViewQr?: () => void;
  onViewPortfolio?: () => void;
  onAction?: (action: string) => void;
  onDownload?: () => void;
}

const BRAND_COLORS: Record<string, { bg: string, text: string }> = {
  instagram: { bg: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', text: '#ffffff' },
  facebook: { bg: '#1877F2', text: '#ffffff' },
  linkedin: { bg: '#0077B5', text: '#ffffff' },
  whatsapp: { bg: '#25D366', text: '#ffffff' },
  telegram: { bg: '#229ED9', text: '#ffffff' },
  twitter: { bg: '#000000', text: '#ffffff' },
  tiktok: { bg: '#000000', text: '#ffffff' },
  github: { bg: '#181717', text: '#ffffff' },
  youtube: { bg: '#FF0000', text: '#ffffff' },
  link: { bg: '#f3f4f6', text: '#374151' }
};

export const CardPreview: React.FC<CardPreviewProps> = ({ 
  card, 
  isPreview = false,
  onViewQr,
  onViewPortfolio,
  onAction,
  onDownload
}) => {
  const { colors } = card;

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'instagram': return <Instagram className="w-5 h-5" />;
      case 'facebook': return <Facebook className="w-5 h-5" />;
      case 'telegram': return <Send className="w-5 h-5" />;
      case 'whatsapp': return <Phone className="w-5 h-5" />;
      case 'linkedin': return <Linkedin className="w-5 h-5" />;
      case 'twitter': return <Twitter className="w-5 h-5" />;
      case 'github': return <Github className="w-5 h-5" />;
      case 'youtube': return <Youtube className="w-5 h-5" />;
      case 'tiktok': return <Music2 className="w-5 h-5" />;
      default: return <ExternalLink className="w-5 h-5" />;
    }
  };

  return (
    <div 
      id="card-preview-container"
      className={cn(
        "max-w-sm w-full mx-auto p-4 md:p-6 rounded-3xl border-2 border-gray-100 shadow-2xl relative overflow-hidden",
        isPreview && "border-yellow-400/20"
      )}
      style={{ backgroundColor: colors.cardBg }}
    >
      {/* Wave Background Area */}
      <div 
        className="absolute top-0 left-0 right-0 h-64 -mt-2 -mx-1 rounded-t-[1.5rem]"
        style={{ backgroundColor: colors.coverBg }}
      >
        <div className="absolute top-0 left-0 w-full h-full flex justify-center items-center p-4">
          {card.logo && (
            <img 
              src={card.logo} 
              alt="Logo" 
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain" 
            />
          )}
        </div>
        
        {/* Abstract Wave Decoration */}
        <svg 
          className="absolute bottom-0 w-full" 
          viewBox="0 0 1440 320"
          style={{ fill: colors.cardBg }}
        >
          <path d="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,144C672,139,768,181,864,197.3C960,213,1056,203,1152,181.3C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
      </div>

      {/* Main Card View */}
      <div className="relative z-10 pt-40">
        {/* Profile Image */}
        <div className="text-center mb-6">
          <div className="relative w-32 h-32 mx-auto rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-100">
            {card.image ? (
              <img 
                src={card.image} 
                alt="Profile" 
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover" 
              />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Phone className="w-12 h-12" />
                </div>
            )}
          </div>
          
          <h1 
            className="text-2xl font-extrabold mt-4"
            style={{ color: colors.name }}
          >
            {card.name || 'Your Name'}
          </h1>
          
          <div className="mt-1 flex items-center justify-center gap-2 flex-wrap text-center">
            {card.organization && (
              <p className="text-lg font-bold" style={{ color: colors.org }}>
                {card.organization === 'TapNix' ? (
                  <>Tap<span className="text-yellow-400">Nix</span></>
                ) : card.organization}
              </p>
            )}
            {card.organization && card.title && (
              <span className="text-sm font-bold opacity-40" style={{ color: colors.separator }}>•</span>
            )}
            {card.title && (
              <p className="text-md font-semibold" style={{ color: colors.title }}>
                {card.title}
              </p>
            )}
          </div>
          
          {card.bio && (
            <p className="text-sm font-medium italic mt-2 px-4" style={{ color: colors.bio }}>
              {card.bio}
            </p>
          )}
        </div>

        {/* Social Links */}
        <div className="mt-4 border-t border-gray-100 pt-4">
          <div className="flex flex-wrap justify-center gap-3">
            {card.socialLinks.map((social, idx) => (
              <motion.a
                key={idx}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onAction?.(`social_${social.platform}`)}
                className="w-11 h-11 flex items-center justify-center rounded-full shadow-sm border border-gray-100 transition-colors bg-white hover:bg-black hover:text-white text-black"
              >
                {getSocialIcon(social.platform)}
              </motion.a>
            ))}
          </div>
          
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {card.customLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onAction?.(`custom_link_${link.tag}`)}
                className="flex items-center px-4 py-2 rounded-lg text-xs font-bold shadow-sm border border-gray-200 transition-colors"
                style={{ backgroundColor: colors.utilBtn, color: colors.utilBtnText }}
              >
                <ExternalLink className="w-3 h-3 mr-2" />
                {link.tag}
              </a>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 mt-6">
          {(card.phones || []).map((phone, idx) => (
            <motion.a
              key={idx}
              whileTap={{ scale: 0.98 }}
              href={`tel:${phone}`}
              onClick={() => onAction?.('phone_clicked')}
              className="flex items-center justify-center w-full px-4 py-3 rounded-xl text-sm font-bold shadow-md"
              style={{ backgroundColor: colors.mainBtn, color: colors.mainBtnText }}
            >
              <Phone className="w-4 h-4 mr-2" />
              Call: {phone}
            </motion.a>
          ))}
          
          {(card.emails || []).map((email, idx) => (
            <motion.a
              key={idx}
              whileTap={{ scale: 0.98 }}
              href={`mailto:${email}`}
              onClick={() => onAction?.('email_clicked')}
              className="flex items-center justify-center w-full px-4 py-3 rounded-xl text-sm font-bold shadow-md"
              style={{ backgroundColor: colors.mainBtn, color: colors.mainBtnText }}
            >
              <Mail className="w-4 h-4 mr-2" />
              Email: {email}
            </motion.a>
          ))}
        </div>

        {/* Secondary Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(card.website || isPreview) && (
            <a
              href={card.website || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center p-3 rounded-xl text-xs font-bold transition-all border border-gray-100"
              style={{ backgroundColor: colors.utilBtn, color: colors.utilBtnText }}
            >
              <Globe className="w-4 h-4 mr-2" />
              Website
            </a>
          )}
          {(card.location || isPreview) && (
            <a
              href={card.location || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center p-3 rounded-xl text-xs font-bold transition-all border border-gray-100"
              style={{ backgroundColor: colors.utilBtn, color: colors.utilBtnText }}
            >
              <MapPin className="w-4 h-4 mr-2" />
              Location
            </a>
          )}
        </div>

        {/* Pay Here Button */}
        {card.paymentUrl && (
          <div className="mt-3">
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href={card.paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onAction?.('pay_here_clicked')}
              className="flex items-center justify-center w-full px-4 py-3 rounded-xl text-sm font-bold shadow-md transition-all border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Pay Here
            </motion.a>
          </div>
        )}

        {/* Developed By (Hidden in UI, Visible in Download) */}
        <div className="mt-8 text-center opacity-40 download-only">
           <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: colors.title }}>
             Developed by TapNix +251920508303
           </p>
        </div>

        {card.portfolio && (
          <button
            onClick={onViewPortfolio}
            className="w-full mt-4 flex items-center justify-center p-3 rounded-xl text-xs font-bold transition-all download-exclude"
            style={{ backgroundColor: colors.utilBtn, color: colors.utilBtnText }}
          >
            <FolderIcon className="w-4 h-4 mr-2" />
            Portfolio
          </button>
        )}

        {/* Final Utilities */}
        <div className="mt-8 space-y-3 download-exclude">
          <button 
            className="w-full py-3 rounded-xl text-sm font-bold shadow-lg transition-transform active:scale-95"
            style={{ backgroundColor: colors.mainBtn, color: colors.mainBtnText }}
            onClick={() => {
                onAction?.('add_to_contacts');
                const vcf = `BEGIN:VCARD\nVERSION:3.0\nFN:${card.name}\nORG:${card.organization}\nTITLE:${card.title}\n` +
                    (card.phones || []).map(p => `TEL;TYPE=CELL:${p}\n`).join('') +
                    (card.emails || []).map(e => `EMAIL:${e}\n`).join('') +
                    (card.website ? `URL:${card.website}\n` : '') +
                    `END:VCARD`;
                const blob = new Blob([vcf], { type: 'text/vcard' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `${card.name.replace(/\s+/g, '_')}.vcf`;
                link.click();
            }}
          >
            Add to Contacts
          </button>
          
          <button 
            className="w-full py-3 rounded-xl text-sm font-bold shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.utilBtn, color: colors.utilBtnText }}
            onClick={onDownload}
          >
            <Download className="w-4 h-4" />
            Download Card Image
          </button>
          
          <button 
            className="w-full py-3 rounded-xl text-sm font-bold transition-colors border border-dashed border-gray-200"
            style={{ color: colors.qrBtnText }}
            onClick={onViewQr}
          >
            <QrCode className="w-4 h-4 inline mr-2" />
            View QR Code
          </button>
          
          <motion.a
            animate={{ scale: [1, 1.05, 1], rotate: [-1, 1, -1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            href={`https://wa.me/251920508303?text=Hello TapNix, I'm interested in ordering a custom NFC card.`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center py-3 rounded-xl text-sm font-bold bg-white border border-gray-200 shadow-sm"
            style={{ color: colors.orderBtnText }}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Order Your NFC Card
          </motion.a>
        </div>
      </div>
    </div>
  );
};
