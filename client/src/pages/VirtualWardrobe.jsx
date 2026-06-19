import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  Heart, 
  Shirt, 
  ShoppingBag, 
  Camera, 
  Trash2, 
  Eye, 
  ExternalLink,
  Calendar,
  X,
  Compass,
  AlertCircle
} from 'lucide-react';

const VirtualWardrobe = () => {
  const [activeTab, setActiveTab] = useState('outfits');
  const [wardrobe, setWardrobe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Photo details modal
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  // Outfit details modal
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [outfitModalOpen, setOutfitModalOpen] = useState(false);

  const fetchWardrobe = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get('/wardrobe');
      if (res.data.success) {
        setWardrobe(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve Virtual Wardrobe details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWardrobe();
  }, []);

  // Remove Outfit
  const handleRemoveOutfit = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Remove this outfit from your favorites?')) return;
    try {
      const res = await API.delete(`/wardrobe/outfit/${id}`);
      if (res.data.success) {
        setWardrobe(prev => ({
          ...prev,
          savedOutfits: prev.savedOutfits.filter(item => item._id !== id)
        }));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to remove outfit');
    }
  };

  // Remove Product
  const handleRemoveProduct = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Remove this product from your favorites?')) return;
    try {
      const res = await API.delete(`/wardrobe/product/${id}`);
      if (res.data.success) {
        setWardrobe(prev => ({
          ...prev,
          savedProducts: prev.savedProducts.filter(item => item._id !== id)
        }));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to remove product');
    }
  };

  // Remove Photo Log
  const handleRemovePhoto = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this photo scan history?')) return;
    try {
      const res = await API.delete(`/wardrobe/photo/${id}`);
      if (res.data.success) {
        setWardrobe(prev => ({
          ...prev,
          analyzedPhotos: prev.analyzedPhotos.filter(item => item._id !== id)
        }));
        if (selectedPhoto && selectedPhoto._id === id) {
          setPhotoModalOpen(false);
          setSelectedPhoto(null);
        }
      }
    } catch (err) {
      console.error(err);
      alert('Failed to remove scan log');
    }
  };

  // Formatting dates
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-1/3 bg-zinc-800 rounded-lg"></div>
        <div className="h-12 bg-zinc-900/50 rounded-xl max-w-md"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Heart className="w-8 h-8 text-indigo-500 fill-indigo-500/10" />
          Virtual Wardrobe Closet
        </h2>
        <p className="text-zinc-400 text-sm mt-1">
          Access your favorited AI recommendations, matching fashion products, and photo analysis reports.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-950/30 border border-red-900/50 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Selector */}
      <div className="flex border-b border-zinc-900 max-w-lg">
        <button
          onClick={() => setActiveTab('outfits')}
          className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === 'outfits'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Shirt className="w-4 h-4" />
          Saved Outfits ({wardrobe?.savedOutfits?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === 'products'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Saved Products ({wardrobe?.savedProducts?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('photos')}
          className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === 'photos'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Camera className="w-4 h-4" />
          Photo Scans ({wardrobe?.analyzedPhotos?.length || 0})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        
        {/* Tab 1: Saved Outfits */}
        {activeTab === 'outfits' && (
          <div>
            {!wardrobe?.savedOutfits || wardrobe.savedOutfits.length === 0 ? (
              <div className="glass-panel p-16 rounded-2xl text-center flex flex-col items-center justify-center gap-4 border-dashed border-zinc-800 max-w-xl mx-auto">
                <Shirt className="w-8 h-8 text-zinc-500" />
                <p className="text-zinc-400 text-xs">No saved outfits yet. Bookmark suggestions from the Generator.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wardrobe.savedOutfits.map((item) => (
                  <div 
                    key={item._id} 
                    onClick={() => { setSelectedOutfit(item); setOutfitModalOpen(true); }}
                    className="glass-card rounded-2xl p-5 border border-zinc-800/80 cursor-pointer flex flex-col justify-between h-64"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <span className="text-[9px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                          {item.promptData?.occasion}
                        </span>
                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(item.createdAt)}
                        </span>
                      </div>
                      <div className="space-y-1.5 border-b border-zinc-900 pb-3 text-xs text-zinc-400">
                        <p><strong className="text-zinc-500">Top:</strong> {item.generatedOutfit?.topWear}</p>
                        <p><strong className="text-zinc-500">Bottom:</strong> {item.generatedOutfit?.bottomWear}</p>
                        <p><strong className="text-zinc-500">Shoes:</strong> {item.generatedOutfit?.shoes}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-auto">
                      <span className="text-xs font-bold text-indigo-400">Est: {item.generatedOutfit?.estimatedCost}</span>
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedOutfit(item); setOutfitModalOpen(true); }}
                          className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-indigo-400 transition-all"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleRemoveOutfit(item._id, e)}
                          className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-red-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Products */}
        {activeTab === 'products' && (
          <div>
            {!wardrobe?.savedProducts || wardrobe.savedProducts.length === 0 ? (
              <div className="glass-panel p-16 rounded-2xl text-center flex flex-col items-center justify-center gap-4 border-dashed border-zinc-800 max-w-xl mx-auto">
                <ShoppingBag className="w-8 h-8 text-zinc-500" />
                <p className="text-zinc-400 text-xs">No saved products yet. Add items from the Photo Stylist matches list.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {wardrobe.savedProducts.map((prod) => (
                  <div key={prod._id} className="glass-card rounded-xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden group">
                    <div className="rounded-lg overflow-hidden h-36 bg-zinc-900 flex items-center justify-center relative">
                      <img src={prod.image} alt={prod.name} className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-500 font-semibold uppercase tracking-widest">{prod.brand}</span>
                      <h4 className="text-xs font-bold text-zinc-200 truncate mt-0.5">{prod.name}</h4>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-sm font-black text-indigo-400">₹{prod.price}</span>
                        <span className="text-[10px] text-zinc-500 font-semibold">{prod.category}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1 border-t border-zinc-900/60 mt-1">
                      <a 
                        href={prod.productUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="glass-button-primary flex-1 py-1.5 text-[10px] font-bold flex items-center justify-center gap-1.5"
                      >
                        Buy
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        onClick={(e) => handleRemoveProduct(prod._id, e)}
                        className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Saved Photo Logs */}
        {activeTab === 'photos' && (
          <div>
            {!wardrobe?.analyzedPhotos || wardrobe.analyzedPhotos.length === 0 ? (
              <div className="glass-panel p-16 rounded-2xl text-center flex flex-col items-center justify-center gap-4 border-dashed border-zinc-800 max-w-xl mx-auto">
                <Camera className="w-8 h-8 text-zinc-500" />
                <p className="text-zinc-400 text-xs">No analyzed photos logged yet. Run styling analyses in the Photo Stylist.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wardrobe.analyzedPhotos.map((item) => (
                  <div 
                    key={item._id} 
                    onClick={() => { setSelectedPhoto(item); setPhotoModalOpen(true); }}
                    className="glass-card rounded-2xl p-4 border border-zinc-800/80 cursor-pointer flex flex-col justify-between gap-4 h-80"
                  >
                    <div className="rounded-xl overflow-hidden h-40 bg-zinc-950 flex items-center justify-center border border-zinc-900">
                      <img src={`http://localhost:5000${item.imageUrl}`} alt="Scan thumbnail" className="object-cover h-full w-full" />
                    </div>
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-zinc-200">
                            {item.analysis?.clothingCategory || 'Outfit Scan'}
                          </h4>
                          <p className="text-[10px] text-zinc-500 mt-0.5">Style: {item.analysis?.currentStyle}</p>
                        </div>
                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(item.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-zinc-900/60">
                      <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                        {item.analysis?.bodyType} Build
                      </span>
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedPhoto(item); setPhotoModalOpen(true); }}
                          className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-indigo-400 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => handleRemovePhoto(item._id, e)}
                          className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-red-400 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Wardrobe Outfit Detail Modal */}
      {outfitModalOpen && selectedOutfit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOutfitModalOpen(false)}></div>
          <div className="glass-panel w-full max-w-xl rounded-2xl relative z-10 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900 bg-zinc-950/40">
              <div>
                <h3 className="font-bold text-zinc-100 flex items-center gap-2">Favorite Outfit details</h3>
                <p className="text-[10px] text-zinc-500 uppercase mt-0.5">Saved on {formatDate(selectedOutfit.createdAt)}</p>
              </div>
              <button onClick={() => setOutfitModalOpen(false)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 bg-zinc-950/40 p-3 rounded-lg text-[11px]">
                <div><span className="text-zinc-500">Occasion</span><p className="text-zinc-300 font-bold">{selectedOutfit.promptData?.occasion}</p></div>
                <div><span className="text-zinc-500">Style</span><p className="text-zinc-300 font-bold">{selectedOutfit.promptData?.preferredStyle}</p></div>
                <div><span className="text-zinc-500">Weather</span><p className="text-zinc-300 font-bold">{selectedOutfit.promptData?.weather}</p></div>
                <div><span className="text-zinc-500">Budget</span><p className="text-zinc-300 font-bold">{selectedOutfit.promptData?.budget}</p></div>
              </div>
              <div className="space-y-3.5 text-xs">
                <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase">Top Wear</span>
                  <p className="text-zinc-200 font-semibold mt-1">{selectedOutfit.generatedOutfit?.topWear}</p>
                </div>
                <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase">Bottom Wear</span>
                  <p className="text-zinc-200 font-semibold mt-1">{selectedOutfit.generatedOutfit?.bottomWear}</p>
                </div>
                <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase">Footwear</span>
                  <p className="text-zinc-200 font-semibold mt-1">{selectedOutfit.generatedOutfit?.shoes}</p>
                </div>
                <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase">Accessories</span>
                  <p className="text-zinc-200 font-semibold mt-1">{selectedOutfit.generatedOutfit?.accessories}</p>
                </div>
                <div className="bg-zinc-950 p-4 rounded-xl space-y-1">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase">Styling Rationale</span>
                  <p className="text-zinc-400 leading-relaxed font-medium">{selectedOutfit.generatedOutfit?.stylingReason}</p>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-zinc-900 bg-zinc-950/20 flex justify-end">
              <button onClick={() => setOutfitModalOpen(false)} className="glass-button-secondary text-xs py-2">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Wardrobe Photo Detail Modal */}
      {photoModalOpen && selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setPhotoModalOpen(false)}></div>
          <div className="glass-panel w-full max-w-4xl rounded-2xl relative z-10 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900 bg-zinc-950/40">
              <div>
                <h3 className="font-bold text-zinc-100 flex items-center gap-2">Vision Scan Report log</h3>
                <p className="text-[10px] text-zinc-500 uppercase mt-0.5">Scanned on {formatDate(selectedPhoto.createdAt)}</p>
              </div>
              <button onClick={() => setPhotoModalOpen(false)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto">
              
              {/* Left Column: Image & Vision Report */}
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden border border-zinc-900 bg-zinc-950 flex items-center justify-center max-h-[220px]">
                  <img src={`http://localhost:5000${selectedPhoto.imageUrl}`} alt="Visual Scan" className="object-contain max-h-[220px] w-full" />
                </div>
                
                <div className="bg-zinc-950/40 p-4 rounded-xl space-y-3.5 text-xs">
                  <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5"><Compass className="w-3.5 h-3.5" />Visual Attributes</h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    <div><span className="text-zinc-500">Gender:</span> <span className="font-semibold text-zinc-300">{selectedPhoto.analysis?.gender}</span></div>
                    <div><span className="text-zinc-500">Age Range:</span> <span className="font-semibold text-zinc-300">{selectedPhoto.analysis?.ageRange} yrs</span></div>
                    <div><span className="text-zinc-500">Body build:</span> <span className="font-semibold text-zinc-300">{selectedPhoto.analysis?.bodyType}</span></div>
                    <div><span className="text-zinc-500">Face shape:</span> <span className="font-semibold text-zinc-300">{selectedPhoto.analysis?.faceShape}</span></div>
                    <div><span className="text-zinc-500">Style:</span> <span className="font-semibold text-zinc-300">{selectedPhoto.analysis?.currentStyle}</span></div>
                    <div><span className="text-zinc-500">Colors:</span> <span className="font-semibold text-zinc-300">{selectedPhoto.analysis?.colors?.join(', ')}</span></div>
                  </div>
                </div>
              </div>

              {/* Right Column: Recommended Outfit & Tips */}
              <div className="space-y-4 text-xs">
                <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Recommendation Outline</h4>
                
                <div className="space-y-2.5">
                  <div className="bg-zinc-950/20 p-2.5 rounded border border-zinc-900">
                    <span className="text-[9px] text-zinc-500 uppercase">Top</span>
                    <p className="text-zinc-200 font-semibold mt-0.5">{selectedPhoto.recommendation?.outfit?.topWear}</p>
                  </div>
                  <div className="bg-zinc-950/20 p-2.5 rounded border border-zinc-900">
                    <span className="text-[9px] text-zinc-500 uppercase">Bottom</span>
                    <p className="text-zinc-200 font-semibold mt-0.5">{selectedPhoto.recommendation?.outfit?.bottomWear}</p>
                  </div>
                  <div className="bg-zinc-950/20 p-2.5 rounded border border-zinc-900">
                    <span className="text-[9px] text-zinc-500 uppercase">Footwear</span>
                    <p className="text-zinc-200 font-semibold mt-0.5">{selectedPhoto.recommendation?.outfit?.shoes}</p>
                  </div>
                  <div className="bg-zinc-950/20 p-2.5 rounded border border-zinc-900">
                    <span className="text-[9px] text-zinc-500 uppercase">Accessories</span>
                    <p className="text-zinc-200 font-semibold mt-0.5">{selectedPhoto.recommendation?.outfit?.accessories}</p>
                  </div>
                </div>

                <div className="bg-zinc-950 p-4 rounded-xl space-y-2">
                  <span className="text-[10px] text-purple-400 font-bold uppercase">Styling Tips</span>
                  <ul className="space-y-1.5 text-zinc-400 leading-normal pl-4 list-disc text-[11px]">
                    {selectedPhoto.recommendation?.matchingTips?.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>

            <div className="px-6 py-4 border-t border-zinc-900 bg-zinc-950/20 flex justify-end gap-3">
              <button 
                onClick={(e) => handleRemovePhoto(selectedPhoto._id, e)}
                className="glass-button-danger text-xs py-2"
              >
                Delete Log
              </button>
              <button onClick={() => setPhotoModalOpen(false)} className="glass-button-secondary text-xs py-2">Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default VirtualWardrobe;
