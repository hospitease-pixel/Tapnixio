import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ChevronLeft, 
  Save, 
  Trash2, 
  Plus, 
  Layout, 
  User, 
  Globe, 
  Palette,
  Phone,
  Mail,
  Share2,
  Trash,
  Upload,
  FileText,
  MapPin,
  Link as LinkIcon,
  Download
} from 'lucide-react';
import { auth, db, storage } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { BusinessCard, SocialLink, CustomLink } from '../types';
import { INITIAL_CARD_DATA, DEFAULT_COLORS, ADMIN_EMAIL } from '../constants';
import { CardPreview } from '../components/CardPreview';
import { cn } from '../lib/utils';
import { toJpeg } from 'html-to-image';
import download from 'downloadjs';

const Editor: React.FC = () => {
  const { cardId } = useParams();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'content' | 'design' | 'social'>('content');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [card, setCard] = useState<BusinessCard>({
    ...INITIAL_CARD_DATA,
    id: cardId || Math.random().toString(36).substring(7),
    userId: auth.currentUser?.uid || '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  } as BusinessCard);

  useEffect(() => {
    if (cardId) {
      fetchCard();
    }
  }, [cardId]);

  const fetchCard = async () => {
    if (!cardId) return;
    const docRef = doc(db, 'cards', cardId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      setCard({ id: snap.id, ...snap.data() } as BusinessCard);
    }
  };

  const handleSave = async () => {
    if (!auth.currentUser) return;

    // Limit check for new cards
    if (!cardId && auth.currentUser.email !== ADMIN_EMAIL) {
      try {
        const q = query(collection(db, 'cards'), where('userId', '==', auth.currentUser.uid));
        const snap = await getDocs(q);
        if (snap.size >= 1) {
          alert('You have reached the limit of 1 card. Please contact support to upgrade.');
          navigate('/dashboard');
          return;
        }
      } catch (err) {
        console.error('Error checking card limit:', err);
      }
    }

    setSaving(true);
    try {
      const docRef = doc(db, 'cards', card.id);
      const dataToSave = {
        ...card,
        userId: auth.currentUser.uid,
        updatedAt: Date.now()
      };
      await setDoc(docRef, dataToSave);
      
      // Post-save share option check
      if (!cardId && window.confirm('Card published! Share it to your socials now?')) {
         const shareUrl = `${window.location.origin}/c/${card.id}`;
         if (navigator.share) {
            await navigator.share({
               title: `${card.name} on TapNix`,
               text: `Check out my professional digital card on TapNix:`,
               url: shareUrl
            });
         } else {
            navigate(`/dashboard?share=${card.id}`);
            return;
         }
      }
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to save card');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    const node = document.getElementById('card-preview-container');
    if (node) {
      try {
        node.classList.add('downloading');
        const dataUrl = await toJpeg(node, { 
          quality: 1, 
          pixelRatio: 4,
          backgroundColor: card.colors.cardBg,
          style: {
            transform: 'scale(1)',
            margin: '0',
            padding: '24px',
            width: '400px',
            borderRadius: '24px'
          }
        });
        node.classList.remove('downloading');
        download(dataUrl, `${card.name.replace(/\s+/g, '_')}_DigitalCard.jpg`);
      } catch (err) {
        node?.classList.remove('downloading');
        console.error('Download failed:', err);
      }
    }
  };

  const updateField = (field: keyof BusinessCard, value: any) => {
    setCard(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'logo' | 'portfolio') => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      alert('File is too large (max 10MB)');
      return;
    }

    setUploading(field);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${field}_${Date.now()}.${fileExt}`;
      const filePath = `user_uploads/${auth.currentUser.uid}/${fileName}`;
      const storageRef = ref(storage, filePath);
      
      const metadata = {
        contentType: file.type
      };
      
      await uploadBytes(storageRef, file, metadata);
      const url = await getDownloadURL(storageRef);
      updateField(field, url);
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload file');
    } finally {
      setUploading(null);
    }
  };

  const updateColor = (field: keyof typeof DEFAULT_COLORS, value: string) => {
    setCard(prev => ({
      ...prev,
      colors: { ...prev.colors, [field]: value }
    }));
  };

  const addPhone = () => updateField('phones', [...(card.phones || []), '']);
  const updatePhone = (index: number, val: string) => {
     const newPhones = [...card.phones];
     newPhones[index] = val;
     updateField('phones', newPhones);
  };
  const removePhone = (index: number) => updateField('phones', card.phones.filter((_, i) => i !== index));

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row">
      {/* Sidebar Form */}
      <div className="w-full md:w-1/2 lg:w-[450px] bg-zinc-900/50 border-r border-white/5 flex flex-col h-screen">
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-md">
           <button onClick={() => navigate('/dashboard')} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
              <ChevronLeft className="w-5 h-5" />
           </button>
           <h2 className="font-black uppercase tracking-[0.2em] text-xs">Card Terminal</h2>
           <div className="flex items-center gap-2">
              <button 
                 onClick={handleDownload}
                 title="Download Preview"
                 className="p-2.5 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-white/60"
              >
                 <Download className="w-4 h-4" />
              </button>
              <button 
                 onClick={handleSave} 
                 disabled={saving}
                 className="flex items-center gap-2 px-5 py-2.5 bg-yellow-400 text-black font-black rounded-xl hover:bg-yellow-300 transition-all text-sm disabled:opacity-50"
              >
                 <Save className="w-4 h-4" />
                 {saving ? '...' : 'Publish'}
              </button>
           </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-4 gap-2 border-b border-white/5 overflow-x-auto">
            <TabButton active={activeTab === 'content'} onClick={() => setActiveTab('content')} icon={<Layout size={16}/>} label="Content" />
            <TabButton active={activeTab === 'social'} onClick={() => setActiveTab('social')} icon={<Share2 size={16}/>} label="Networking" />
            <TabButton active={activeTab === 'design'} onClick={() => setActiveTab('design')} icon={<Palette size={16}/>} label="Design" />
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
           {activeTab === 'content' && (
              <>
                 <InputGroup label="Identity">
                    <InputField label="Full Name" value={card.name} onChange={v => updateField('name', v)} />
                    <InputField label="Title / Role" value={card.title} onChange={v => updateField('title', v)} />
                    <InputField label="Organization" value={card.organization} onChange={v => updateField('organization', v)} />
                 </InputGroup>

                 <InputGroup label="Media">
                    <div className="space-y-4">
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest ml-1">Profile Picture</label>
                          <div className="flex items-center gap-4">
                             <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                                {card.image ? <img src={card.image} className="w-full h-full object-cover" /> : <User className="text-white/20" />}
                             </div>
                             <div className="flex-1 space-y-2">
                                <input 
                                   type="text" 
                                   value={card.image} 
                                   onChange={e => updateField('image', e.target.value)}
                                   placeholder="Paste image URL (Upload coming soon)"
                                   className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-yellow-400/50"
                                />
                                <div className="relative">
                                   <button className="w-full py-2 bg-white/5 border border-dashed border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                                      {uploading === 'image' ? 'Uploading...' : <><Upload size={12} /> Select Image</>}
                                   </button>
                                   <input 
                                      type="file" 
                                      className="absolute inset-0 opacity-0 cursor-pointer" 
                                      accept="image/*" 
                                      onChange={(e) => handleFileUpload(e, 'image')}
                                      disabled={!!uploading} 
                                   />
                                </div>
                             </div>
                          </div>
                       </div>
                       
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest ml-1">Company Logo</label>
                          <div className="flex items-center gap-4">
                             <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                                {card.logo ? <img src={card.logo} className="w-full h-full object-contain" /> : <Globe className="text-white/20" />}
                             </div>
                             <div className="flex-1 space-y-2">
                                <input 
                                   type="text" 
                                   value={card.logo} 
                                   onChange={e => updateField('logo', e.target.value)}
                                   placeholder="Paste logo URL"
                                   className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-yellow-400/50"
                                />
                                <div className="relative">
                                   <button className="w-full py-2 bg-white/5 border border-dashed border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                                      {uploading === 'logo' ? 'Uploading...' : <><Upload size={12} /> Upload Logo</>}
                                   </button>
                                   <input 
                                      type="file" 
                                      className="absolute inset-0 opacity-0 cursor-pointer" 
                                      accept="image/*" 
                                      onChange={(e) => handleFileUpload(e, 'logo')}
                                      disabled={!!uploading}
                                   />
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                 </InputGroup>

                 <InputGroup label="Professional Portfolio">
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest ml-1">Portfolio File (PDF/Image)</label>
                       <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                             {card.portfolio ? <FileText className="text-yellow-400" /> : <FileText className="text-white/20" />}
                          </div>
                          <div className="flex-1 space-y-2">
                             <input 
                                type="text" 
                                value={card.portfolio} 
                                onChange={e => updateField('portfolio', e.target.value)}
                                placeholder="Paste portfolio URL"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-yellow-400/50"
                             />
                             <div className="relative">
                                <button className="w-full py-2 bg-yellow-400/10 border border-dashed border-yellow-400/30 rounded-xl text-[10px] font-black uppercase tracking-widest text-yellow-400/60 hover:bg-yellow-400/20 transition-all flex items-center justify-center gap-2">
                                   {uploading === 'portfolio' ? 'Uploading...' : <><Upload size={12} /> Upload PDF/Image</>}
                                </button>
                                <input 
                                   type="file" 
                                   className="absolute inset-0 opacity-0 cursor-pointer" 
                                   accept=".pdf,image/*" 
                                   onChange={(e) => handleFileUpload(e, 'portfolio')}
                                   disabled={!!uploading}
                                />
                             </div>
                          </div>
                       </div>
                    </div>
                 </InputGroup>

                 <InputGroup label="Biography">
                    <textarea 
                        value={card.bio} 
                        onChange={e => updateField('bio', e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-yellow-400/50 min-h-[120px] text-sm"
                        placeholder="Tell your professional story..."
                    />
                 </InputGroup>

                 <InputGroup label="Networking Hub">
                    <InputField label="Official Website" value={card.website || ''} onChange={v => updateField('website', v)} />
                    <InputField label="Location (Map Link)" value={card.location || ''} onChange={v => updateField('location', v)} />
                    <InputField label="Payment Link (PayPal, BuyMeACoffee, etc.)" value={card.paymentUrl || ''} onChange={v => updateField('paymentUrl', v)} />
                 </InputGroup>

                 <InputGroup label="Direct Contact">
                    {card.phones.map((phone, idx) => (
                       <div key={idx} className="flex gap-2 mb-2">
                          <input 
                             type="text" 
                             value={phone} 
                             onChange={e => updatePhone(idx, e.target.value)}
                             className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-400/50 transition-all font-mono"
                             placeholder="Phone Number"
                          />
                          <button onClick={() => removePhone(idx)} className="p-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                             <Trash size={16} />
                          </button>
                       </div>
                    ))}
                    <button onClick={addPhone} className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 border border-dashed border-white/10 rounded-xl hover:bg-white/10 transition-all font-bold text-xs uppercase tracking-widest text-white/40">
                       <Plus size={14} /> Add Phone
                    </button>
                 </InputGroup>
              </>
           )}

            {activeTab === 'social' && (
              <div className="space-y-8">
                 <div className="space-y-6">
                    <p className="text-[10px] uppercase font-black tracking-widest text-white/30 border-b border-white/5 pb-2">Social Ecosystem</p>
                    <div className="grid grid-cols-1 gap-4">
                       {card.socialLinks.map((social, idx) => (
                          <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-2xl relative">
                             <select 
                               value={social.platform}
                               onChange={(e) => {
                                  const newSocials = [...card.socialLinks];
                                  newSocials[idx].platform = e.target.value as any;
                                  updateField('socialLinks', newSocials);
                               }}
                               className="w-full bg-black border border-white/10 rounded-xl p-2 text-xs font-bold mb-3 focus:outline-none text-yellow-400"
                             >
                                <option value="instagram">Instagram</option>
                                <option value="linkedin">LinkedIn</option>
                                <option value="facebook">Facebook</option>
                                <option value="telegram">Telegram</option>
                                <option value="whatsapp">WhatsApp</option>
                                <option value="tiktok">TikTok</option>
                                <option value="twitter">X / Twitter</option>
                                <option value="github">GitHub</option>
                                <option value="youtube">YouTube</option>
                             </select>
                             <input 
                               type="text"
                               value={social.url}
                               onChange={(e) => {
                                  const newSocials = [...card.socialLinks];
                                  newSocials[idx].url = e.target.value;
                                  updateField('socialLinks', newSocials);
                               }}
                               placeholder="https://..."
                               className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-[10px] focus:outline-none focus:border-yellow-400/50"
                             />
                             <button 
                               onClick={() => updateField('socialLinks', card.socialLinks.filter((_, i) => i !== idx))}
                               className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-lg shadow-lg"
                              >
                               <Trash size={12} />
                             </button>
                          </div>
                       ))}
                       <button 
                          onClick={() => updateField('socialLinks', [...card.socialLinks, { platform: 'link', url: '' }])}
                          className="w-full py-4 bg-white/5 border border-white/10 text-white/60 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                       >
                          <Plus size={14} /> Add Social Link
                       </button>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <p className="text-[10px] uppercase font-black tracking-widest text-white/30 border-b border-white/5 pb-2">Custom Links</p>
                    <div className="grid grid-cols-1 gap-4">
                       {card.customLinks.map((link, idx) => (
                          <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-2xl relative space-y-3">
                             <div className="flex gap-2">
                                <LinkIcon size={12} className="text-yellow-400" />
                                <input 
                                   className="flex-1 bg-transparent border-none text-[10px] font-black uppercase tracking-widest focus:outline-none text-white/80"
                                   placeholder="LINK TAG (e.g. PORTFOLIO)"
                                   value={link.tag}
                                   onChange={e => {
                                      const newLinks = [...card.customLinks];
                                      newLinks[idx].tag = e.target.value;
                                      updateField('customLinks', newLinks);
                                   }}
                                />
                             </div>
                             <input 
                               type="text"
                               value={link.url}
                               onChange={(e) => {
                                  const newLinks = [...card.customLinks];
                                  newLinks[idx].url = e.target.value;
                                  updateField('customLinks', newLinks);
                               }}
                               placeholder="https://..."
                               className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-[10px] focus:outline-none focus:border-yellow-400/50"
                             />
                             <button 
                               onClick={() => updateField('customLinks', card.customLinks.filter((_, i) => i !== idx))}
                               className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-lg shadow-lg"
                              >
                               <Trash size={12} />
                             </button>
                          </div>
                       ))}
                       <button 
                          onClick={() => updateField('customLinks', [...card.customLinks, { tag: '', url: '' }])}
                          className="w-full py-4 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-yellow-400/20 transition-all flex items-center justify-center gap-2"
                       >
                          <Plus size={14} /> Add Custom Link
                       </button>
                    </div>
                 </div>
              </div>
           )}

            {activeTab === 'design' && (
              <div className="space-y-6">
                 <p className="text-[10px] uppercase font-black tracking-widest text-white/30 border-b border-white/5 pb-2">Visual Architecture</p>
                 <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                    <ColorPicker label="Page Background" value={card.colors.cardBg} onChange={v => updateColor('cardBg', v)} />
                    <ColorPicker label="Header Surface" value={card.colors.coverBg} onChange={v => updateColor('coverBg', v)} />
                    
                    <div className="col-span-2 border-t border-white/5 pt-4">
                       <p className="text-[9px] font-black uppercase tracking-widest text-white/20 mb-4">Typography</p>
                       <div className="grid grid-cols-3 gap-2">
                          <ColorPicker label="Name" value={card.colors.name} onChange={v => updateColor('name', v)} />
                          <ColorPicker label="Organization" value={card.colors.org} onChange={v => updateColor('org', v)} />
                          <ColorPicker label="Job Title" value={card.colors.title} onChange={v => updateColor('title', v)} />
                          <ColorPicker label="Bio Text" value={card.colors.bio} onChange={v => updateColor('bio', v)} />
                          <ColorPicker label="Separators" value={card.colors.separator} onChange={v => updateColor('separator', v)} />
                       </div>
                    </div>

                    <div className="col-span-2 border-t border-white/5 pt-4">
                       <p className="text-[9px] font-black uppercase tracking-widest text-white/20 mb-4">Action Elements</p>
                       <div className="grid grid-cols-2 gap-4">
                          <ColorPicker label="Primary Button" value={card.colors.mainBtn} onChange={v => updateColor('mainBtn', v)} />
                          <ColorPicker label="Primary Text" value={card.colors.mainBtnText} onChange={v => updateColor('mainBtnText', v)} />
                          <ColorPicker label="Utility Button" value={card.colors.utilBtn} onChange={v => updateColor('utilBtn', v)} />
                          <ColorPicker label="Utility Text" value={card.colors.utilBtnText} onChange={v => updateColor('utilBtnText', v)} />
                          <ColorPicker label="QR CTA Text" value={card.colors.qrBtnText} onChange={v => updateColor('qrBtnText', v)} />
                          <ColorPicker label="Order CTA Text" value={card.colors.orderBtnText} onChange={v => updateColor('orderBtnText', v)} />
                       </div>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="flex-1 bg-black p-6 md:p-12 flex flex-col items-center justify-start overflow-y-auto">
         <div className="mb-12 text-center shrink-0">
            <span className="inline-block py-1 px-3 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full mb-4">Live Preview</span>
            <h3 className="text-2xl font-black text-white/20">How your network sees you</h3>
         </div>
         
         <div className="w-full max-w-sm transform hover:scale-[1.02] transition-transform duration-500">
            <CardPreview card={card} isPreview onDownload={handleDownload} />
         </div>

         {/* Mobile Toggle Info */}
         <div className="mt-12 md:hidden text-white/30 text-xs font-medium bg-zinc-900 rounded-full px-6 py-2">
            Scroll down to view editor tabs
         </div>
      </div>
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all shrink-0",
      active ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/10" : "bg-white/5 text-white/40 hover:bg-white/10"
    )}
  >
    {icon}
    {label}
  </button>
);

const InputGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-4">
     <p className="text-[10px] uppercase font-black tracking-widest text-white/30 border-b border-white/5 pb-2">{label}</p>
     {children}
  </div>
);

const InputField: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <div className="space-y-1.5">
     <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest ml-1">{label}</label>
     <input 
        type="text" 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-400/50 transition-all font-medium"
        placeholder={label}
     />
  </div>
);

const ColorPicker: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <div className="space-y-2">
     <label className="block text-[10px] font-bold text-white/20 uppercase tracking-widest">{label}</label>
     <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/10">
        <input 
           type="color" 
           value={value} 
           onChange={e => onChange(e.target.value)}
           className="w-8 h-8 rounded-lg overflow-hidden border-none cursor-pointer bg-transparent"
        />
        <span className="text-[10px] font-mono text-white/40 uppercase">{value}</span>
     </div>
  </div>
);

export default Editor;
