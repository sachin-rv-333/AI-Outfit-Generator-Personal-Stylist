import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  History, 
  Trash2, 
  Eye, 
  Calendar,
  X,
  Compass,
  AlertCircle
} from 'lucide-react';

const OutfitHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.get('/outfit/history');
      if (res.data.success) {
        setHistory(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve outfit history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation(); // Avoid triggering card click
    
    if (!window.confirm('Are you sure you want to remove this outfit recommendation?')) {
      return;
    }

    try {
      const res = await API.delete(`/outfit/${id}`);
      if (res.data.success) {
        // Filter out from local state
        setHistory(history.filter(item => item._id !== id));
        if (selectedOutfit && selectedOutfit._id === id) {
          setModalOpen(false);
          setSelectedOutfit(null);
        }
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete outfit');
    }
  };

  const handleOpenModal = (item) => {
    setSelectedOutfit(item);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedOutfit(null);
  };

  // Helper to format date
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-1/3 bg-zinc-800 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <History className="w-8 h-8 text-indigo-500" />
          Outfit History & Closet
        </h2>
        <p className="text-zinc-400 text-sm mt-1">
          Browse through the fashion templates you've saved. Click details to view original parameters.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-950/30 border border-red-900/50 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Closet Grid */}
      {history.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl text-center flex flex-col items-center justify-center gap-6 border-dashed border-zinc-800 max-w-2xl mx-auto mt-8">
          <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <History className="w-7 h-7 text-zinc-500" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-zinc-300">Your Closet is Empty</h4>
            <p className="text-xs text-zinc-500 mt-2 max-w-sm mx-auto leading-relaxed">
              It looks like you haven't saved any outfit recommendations yet. Use the outfit generator page to build a layout and tap 'Save Outfit'.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map((item) => (
            <div 
              key={item._id} 
              onClick={() => handleOpenModal(item)}
              className="glass-card rounded-2xl p-5 border border-zinc-800/80 hover:border-indigo-500/20 cursor-pointer flex flex-col justify-between h-72 group"
            >
              <div>
                {/* Header tags */}
                <div className="flex justify-between items-start gap-2 mb-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[9px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase tracking-wider">
                      {item.promptData.occasion}
                    </span>
                    <span className="text-[9px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700/60 px-2 py-0.5 rounded uppercase tracking-wider">
                      {item.promptData.preferredStyle}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-zinc-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                {/* Outfit Summary */}
                <div className="space-y-2 border-b border-zinc-900 pb-3 mb-3">
                  <p className="text-xs text-zinc-400 truncate">
                    <strong className="text-zinc-500">Top:</strong> {item.generatedOutfit.topWear}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    <strong className="text-zinc-500">Bottom:</strong> {item.generatedOutfit.bottomWear}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    <strong className="text-zinc-500">Shoes:</strong> {item.generatedOutfit.shoes}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between mt-auto">
                <span className="text-xs font-bold text-indigo-400">
                  Est: {item.generatedOutfit.estimatedCost}
                </span>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenModal(item); }}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-indigo-400 hover:border-indigo-500/20 transition-all"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => handleDelete(item._id, e)}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-950/40 transition-all"
                    title="Delete Outfit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Detail Modal Overlay */}
      {modalOpen && selectedOutfit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Blackout */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleCloseModal}></div>
          
          {/* Modal Content */}
          <div className="glass-panel w-full max-w-2xl rounded-2xl relative z-10 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-900 bg-zinc-950/40">
              <div>
                <h3 className="font-bold text-zinc-100 flex items-center gap-2">
                  Saved Outfit Details
                </h3>
                <p className="text-[10px] text-zinc-500 font-semibold tracking-wide uppercase mt-0.5">
                  Saved on {formatDate(selectedOutfit.createdAt)}
                </p>
              </div>
              <button 
                onClick={handleCloseModal}
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content body */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              
              {/* Prompt Settings */}
              <div>
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  Original Prompt Parameters
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-950/40 p-4 rounded-xl text-[11px]">
                  <div>
                    <span className="text-zinc-500 font-medium">Gender</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.gender}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Age</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.age} yrs</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Budget</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.budget}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Occasion</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.occasion}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Location</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.location}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Weather</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.weather}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-medium">Style</span>
                    <p className="text-zinc-300 font-bold mt-0.5">{selectedOutfit.promptData.preferredStyle}</p>
                  </div>
                </div>
              </div>

              {/* Recommendation Fields */}
              <div className="space-y-4 pt-2">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Stylist Recommendation
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Top Wear */}
                  <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Top Wear</span>
                    <p className="text-xs font-semibold text-zinc-200 mt-1">{selectedOutfit.generatedOutfit.topWear}</p>
                  </div>
                  {/* Bottom Wear */}
                  <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Bottom Wear</span>
                    <p className="text-xs font-semibold text-zinc-200 mt-1">{selectedOutfit.generatedOutfit.bottomWear}</p>
                  </div>
                  {/* Shoes */}
                  <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Footwear</span>
                    <p className="text-xs font-semibold text-zinc-200 mt-1">{selectedOutfit.generatedOutfit.shoes}</p>
                  </div>
                  {/* Accessories */}
                  <div className="bg-zinc-950/20 p-3 rounded-lg border border-zinc-800/40">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Accessories</span>
                    <p className="text-xs font-semibold text-zinc-200 mt-1">{selectedOutfit.generatedOutfit.accessories}</p>
                  </div>
                </div>

                {/* Cost */}
                <div className="flex justify-between items-center bg-indigo-600/5 p-3 rounded-lg border border-indigo-500/10">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Estimated Total Cost</span>
                  <span className="text-sm font-bold text-indigo-300">{selectedOutfit.generatedOutfit.estimatedCost}</span>
                </div>

                {/* Reason */}
                <div className="bg-zinc-950 p-4 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase">Stylist Advice & Rationale</span>
                  <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                    {selectedOutfit.generatedOutfit.stylingReason}
                  </p>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-zinc-900 bg-zinc-950/20 flex justify-end gap-3">
              <button 
                onClick={(e) => handleDelete(selectedOutfit._id, e)}
                className="glass-button-danger text-xs py-2 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove from Closet
              </button>
              <button 
                onClick={handleCloseModal}
                className="glass-button-secondary text-xs py-2"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default OutfitHistory;
