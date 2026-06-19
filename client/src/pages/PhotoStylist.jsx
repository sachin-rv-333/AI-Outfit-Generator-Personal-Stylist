import React, { useState } from 'react';
import API from '../services/api';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  Trash2, 
  ShieldCheck, 
  Compass, 
  ShoppingBag,
  ExternalLink,
  Heart,
  TrendingUp,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

const PhotoStylist = () => {
  // Upload States
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Styling Pipeline States
  const [loading, setLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState('');
  const [error, setError] = useState('');

  // Result States
  const [analysis, setAnalysis] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [scannedImageUrl, setScannedImageUrl] = useState(null);

  // Bookmark States
  const [savedProducts, setSavedProducts] = useState(new Set());
  const [saveLogSuccess, setSaveLogSuccess] = useState(false);
  const [savingLog, setSavingLog] = useState(false);

  // Handle Drag Events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle Drop Event
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  // Handle Input File Pick
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  // File Validation
  const validateAndSetFile = (file) => {
    setError('');
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid format. Please select a JPG, JPEG, or PNG image.');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      setError('File size too large. Maximum size allowed is 5MB.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    
    // Reset previous outputs
    setAnalysis(null);
    setRecommendation(null);
    setSaveLogSuccess(false);
  };

  // Clear File Selection
  const handleClearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setAnalysis(null);
    setRecommendation(null);
    setError('');
    setSaveLogSuccess(false);
  };

  // Start Visual Analysis Pipeline
  const handleAnalyzeStyle = async () => {
    if (!selectedFile) return;

    try {
      setLoading(true);
      setError('');
      setSaveLogSuccess(false);
      
      // Phase 1: Uploading and analyzing clothing items
      setLoadingPhase('Uploading image file...');
      const formData = new FormData();
      formData.append('image', selectedFile);

      const analyzeRes = await API.post('/photo/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (!analyzeRes.data.success) {
        throw new Error(analyzeRes.data.message || 'Image processing failed');
      }

      const report = analyzeRes.data.analysis;
      setAnalysis(report);
      setScannedImageUrl(analyzeRes.data.imageUrl);

      // Phase 2: Generating Outfit Recommendation via Ollama
      setLoadingPhase('Consulting stylist AI for recommendations...');
      const recommendRes = await API.post('/photo/recommend', { analysis: report });

      if (recommendRes.data.success) {
        setRecommendation(recommendRes.data);
      } else {
        throw new Error('Recommendation matching failed');
      }

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Stylist vision analysis connection failed.');
    } finally {
      setLoading(false);
      setLoadingPhase('');
    }
  };

  // Bookmark product to wardrobe favorites
  const handleSaveProduct = async (productId) => {
    try {
      const res = await API.post('/wardrobe/product', { productId });
      if (res.data.success) {
        setSavedProducts(prev => {
          const updated = new Set(prev);
          updated.add(productId);
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save product');
    }
  };

  // Save full photo analysis run log to wardrobe
  const handleSavePhotoLog = async () => {
    if (!analysis || !recommendation || !scannedImageUrl) return;

    try {
      setSavingLog(true);
      const res = await API.post('/wardrobe/photo', {
        imageUrl: scannedImageUrl,
        analysis: analysis,
        recommendation: {
          outfit: recommendation.recommendedOutfit,
          matchingTips: recommendation.matchingTips,
          colors: analysis.colors
        }
      });

      if (res.data.success) {
        setSaveLogSuccess(true);
      }
    } catch (err) {
      console.error(err);
      setError('Could not log analysis scan to Virtual Wardrobe');
    } finally {
      setSavingLog(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Camera className="w-8 h-8 text-indigo-500" />
            AI Fashion Vision Stylist
          </h2>
          <p className="text-zinc-400 text-sm mt-1">
            Upload your style snapshots to identify aesthetics and unlock matching product recommendations.
          </p>
        </div>

        {analysis && recommendation && (
          <button
            onClick={handleSavePhotoLog}
            disabled={saveLogSuccess || savingLog}
            className={`py-2.5 px-5 rounded-xl font-bold text-xs flex items-center gap-2 border transition-all ${
              saveLogSuccess
                ? 'bg-emerald-950/20 border-emerald-900 text-emerald-400 cursor-default'
                : 'glass-button-primary'
            }`}
          >
            {savingLog ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent border-white animate-spin"></div>
                Logging Scan...
              </>
            ) : saveLogSuccess ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                Logged to Wardrobe
              </>
            ) : (
              <>
                <Heart className="w-4 h-4" />
                Save Vision Scan Log
              </>
            )}
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-950/30 border border-red-900/50 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Layout Area */}
      {!analysis && !recommendation && !loading ? (
        
        /* Step 1: Upload Portal */
        <div className="max-w-2xl mx-auto mt-6">
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`glass-panel p-10 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-6 transition-all duration-300 ${
              dragActive 
                ? 'border-indigo-500 bg-indigo-500/5 scale-[1.01]' 
                : 'border-zinc-800 hover:border-zinc-700'
            }`}
          >
            {previewUrl ? (
              /* Image Selected Preview */
              <div className="space-y-6 w-full max-w-sm">
                <div className="relative rounded-2xl overflow-hidden border border-zinc-800 max-h-[300px] flex items-center justify-center bg-zinc-950">
                  <img src={previewUrl} alt="Upload preview" className="object-contain max-h-[300px] w-full" />
                  <button 
                    onClick={handleClearFile}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-zinc-400 hover:text-white transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleAnalyzeStyle}
                    className="glass-button-primary flex-1 py-3 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Analyze Photo Style
                  </button>
                  <button
                    onClick={handleClearFile}
                    className="glass-button-secondary py-3"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              /* Upload Placeholder */
              <>
                <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <Upload className="w-7 h-7 text-indigo-400" />
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-zinc-200 font-bold">Select Style Image</h4>
                  <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                    Drag and drop your file here, or click browse to locate a photo.
                  </p>
                </div>

                <label className="glass-button-secondary text-xs py-2 px-5 cursor-pointer">
                  Browse Files
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png"
                    className="hidden"
                  />
                </label>

                <span className="text-[10px] text-zinc-600 uppercase tracking-widest">Supports JPG, JPEG, PNG (Max 5MB)</span>
              </>
            )}
          </div>
        </div>
      ) : loading ? (
        
        /* Step 2: Processing Load Workspace */
        <div className="glass-panel p-16 rounded-3xl text-center flex flex-col items-center justify-center gap-6 border-zinc-800 max-w-xl mx-auto h-96">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-indigo-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-b-2 border-l-2 border-purple-500 animate-spin [animation-direction:reverse]"></div>
          </div>
          <div>
            <h4 className="text-sm font-bold text-zinc-300 uppercase tracking-wider animate-pulse">Running Deep Vision Pipeline</h4>
            <p className="text-xs text-zinc-500 mt-2 font-medium">{loadingPhase}</p>
          </div>
        </div>
      ) : (
        
        /* Step 3: Analysis Complete Report Output */
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Top row split: Uploaded photo (left 1/3), Recommendation & report (right 2/3) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Visual scanned photo card (4 cols) */}
            <div className="lg:col-span-4 glass-panel p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Analyzed Image</h3>
              <div className="rounded-xl overflow-hidden border border-zinc-900 bg-zinc-950/80 max-h-[350px] flex items-center justify-center">
                <img 
                  src={scannedImageUrl ? `http://localhost:5000${scannedImageUrl}` : previewUrl} 
                  alt="Scanned fashion item" 
                  className="object-contain max-h-[350px] w-full" 
                />
              </div>
              <button
                onClick={handleClearFile}
                className="glass-button-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Upload Different Photo
              </button>
            </div>

            {/* AI Vision & Styling Report (8 cols) */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Section 1: Photo Analysis */}
              <div className="glass-panel p-5 rounded-2xl space-y-4 border-l-4 border-indigo-500">
                <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Section 1: Computer Vision Extraction
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Detected Garment</span>
                    <span className="font-bold text-zinc-200">{analysis?.clothingCategory}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Clothing Colors</span>
                    <span className="font-bold text-zinc-200">{analysis?.colors?.join(', ')}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Style Genre</span>
                    <span className="font-bold text-zinc-200">{analysis?.currentStyle}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500">Vision Model Confidence</span>
                    <span className="font-bold text-emerald-400">
                      {Math.round((analysis?.confidence?.clothing || 0.94) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: AI Style Report */}
              <div className="glass-panel p-5 rounded-2xl space-y-4 border-l-4 border-purple-500">
                <h3 className="text-xs font-black text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Section 2: Body Structuring
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Gender Estimation</span>
                    <span className="font-bold text-zinc-200">{analysis?.gender}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Age Range</span>
                    <span className="font-bold text-zinc-200">{analysis?.ageRange} yrs</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Body Build</span>
                    <span className="font-bold text-zinc-200">{analysis?.bodyType}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-zinc-500">Face Shape</span>
                    <span className="font-bold text-zinc-200">{analysis?.faceShape}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500">Skin Tone Category</span>
                    <span className="font-bold text-zinc-200">{analysis?.skinTone}</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Bottom row: Recommended outfit details and Matching products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Section 3: Recommended Outfit (5 cols) */}
            <div className="lg:col-span-5 glass-panel p-6 rounded-2xl space-y-6">
              <div className="border-b border-zinc-900 pb-3 flex justify-between items-center">
                <h3 className="text-sm font-black text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                  <Compass className="w-4.5 h-4.5" />
                  Section 3: Recommended Outline
                </h3>
              </div>

              {recommendation && (
                <div className="space-y-4 text-xs">
                  {/* Top Wear */}
                  <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Recommended Top</span>
                    <p className="text-zinc-200 font-semibold mt-1">{recommendation.recommendedOutfit?.topWear}</p>
                  </div>
                  {/* Bottom Wear */}
                  <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Recommended Bottom</span>
                    <p className="text-zinc-200 font-semibold mt-1">{recommendation.recommendedOutfit?.bottomWear}</p>
                  </div>
                  {/* Shoes */}
                  <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Recommended Footwear</span>
                    <p className="text-zinc-200 font-semibold mt-1">{recommendation.recommendedOutfit?.shoes}</p>
                  </div>
                  {/* Accessories */}
                  <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Accessories</span>
                    <p className="text-zinc-200 font-semibold mt-1">{recommendation.recommendedOutfit?.accessories}</p>
                  </div>

                  {/* Styling reason */}
                  <div className="bg-indigo-950/10 p-4 rounded-xl border border-indigo-900/30 mt-2 space-y-1">
                    <span className="text-[10px] font-black text-indigo-400 uppercase">Stylist Advice</span>
                    <p className="text-zinc-400 leading-relaxed font-medium text-[11px]">{recommendation.styleReason}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Recommended Products (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              <h3 className="text-sm font-black text-purple-400 uppercase tracking-wider flex items-center gap-2">
                <ShoppingBag className="w-4.5 h-4.5" />
                Section 4: Matching Product Catalog
              </h3>

              {recommendation?.products?.length === 0 ? (
                <div className="glass-panel p-8 text-center text-zinc-500 text-xs">
                  No direct product matches found for this specific color and style category.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendation?.products?.map((prod) => {
                    const isBookmarked = savedProducts.has(prod._id);
                    return (
                      <div key={prod._id} className="glass-card rounded-xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden group">
                        
                        {/* Match Score Tag */}
                        <span className="absolute top-3 right-3 z-10 text-[9px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase tracking-wider">
                          Match: {prod.matchScore}%
                        </span>

                        {/* Image */}
                        <div className="rounded-lg overflow-hidden h-40 bg-zinc-900 flex items-center justify-center relative">
                          <img src={prod.image} alt={prod.name} className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300" />
                        </div>

                        {/* Product Meta */}
                        <div>
                          <span className="text-[9px] text-zinc-500 font-semibold uppercase tracking-widest">{prod.brand}</span>
                          <h4 className="text-xs font-bold text-zinc-200 truncate mt-0.5" title={prod.name}>{prod.name}</h4>
                          <div className="flex justify-between items-center mt-2.5">
                            <span className="text-sm font-black text-indigo-400">₹{prod.price}</span>
                            <span className="text-[10px] text-zinc-500 font-semibold">{prod.category}</span>
                          </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-2 pt-1 border-t border-zinc-900/60 mt-1">
                          <a 
                            href={prod.productUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="glass-button-primary flex-1 py-1.5 text-[10px] font-bold tracking-wide flex items-center justify-center gap-1.5"
                          >
                            Buy Now
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          
                          <button
                            onClick={() => handleSaveProduct(prod._id)}
                            disabled={isBookmarked}
                            className={`p-1.5 rounded-lg border transition-all ${
                              isBookmarked 
                                ? 'bg-emerald-950/20 border-emerald-900 text-emerald-400 cursor-default' 
                                : 'glass-button-secondary border-zinc-800 text-zinc-400 hover:text-indigo-400 hover:border-indigo-500/20'
                            }`}
                            title={isBookmarked ? 'Saved to Wardrobe' : 'Favorite Product'}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-emerald-400' : ''}`} />
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default PhotoStylist;
