import React, { useState } from 'react';
import API from '../services/api';
import { 
  Sparkles, 
  Heart, 
  RefreshCw, 
  MapPin, 
  DollarSign, 
  Smile, 
  CloudSun,
  Layers,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const GenerateOutfit = () => {
  // Form state
  const [gender, setGender] = useState('Male');
  const [age, setAge] = useState('');
  const [budget, setBudget] = useState('Medium');
  const [occasion, setOccasion] = useState('Casual');
  const [location, setLocation] = useState('');
  const [weather, setWeather] = useState('Sunny');
  const [preferredStyle, setPreferredStyle] = useState('Casual');

  // Request & Result state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Submit Handler
  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    
    if (!age || !location) {
      setError('Please provide age and current location');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSaveSuccess(false);
      setResult(null);

      const payload = {
        gender,
        age: parseInt(age),
        budget,
        occasion,
        location,
        weather,
        preferredStyle,
      };

      const res = await API.post('/outfit/generate', payload);

      if (res.data.success) {
        setResult(res.data);
      } else {
        setError('Styling engine failed. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Connection to styling model failed');
    } finally {
      setLoading(false);
    }
  };

  // Save Outfit Handler
  const handleSave = async () => {
    if (!result) return;

    try {
      setSaving(true);
      setError('');

      const res = await API.post('/outfit/save', {
        promptData: result.promptData,
        generatedOutfit: result.generatedOutfit,
      });

      if (res.data.success) {
        setSaveSuccess(true);
      }
    } catch (err) {
      console.error(err);
      setError('Could not save outfit to history');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-500 animate-pulse" />
          AI Outfit Generator
        </h2>
        <p className="text-zinc-400 text-sm mt-1">
          Configure details below and let our digital stylist compile a tailored look.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-950/30 border border-red-900/50 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main split: left is form, right is result card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Panel (5 cols) */}
        <form onSubmit={handleGenerate} className="lg:col-span-5 glass-panel p-6 rounded-2xl space-y-5">
          <h3 className="text-base font-bold text-zinc-100 border-b border-zinc-900 pb-3">Styling Parameters</h3>
          
          {/* Gender */}
          <div>
            <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Gender Category</label>
            <div className="grid grid-cols-2 gap-3">
              {['Male', 'Female'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setGender(option)}
                  className={`py-2 px-4 rounded-lg font-semibold text-sm border transition-all ${
                    gender === option
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                      : 'bg-zinc-950/40 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Age & Location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Age</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                  <Smile className="w-4 h-4" />
                </span>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 26"
                  min="1"
                  max="120"
                  className="glass-input w-full pl-9 text-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Location</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                  <MapPin className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. London"
                  className="glass-input w-full pl-9 text-sm"
                  required
                />
              </div>
            </div>
          </div>

          {/* Budget & Occasion */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Budget tier</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                  <DollarSign className="w-4 h-4" />
                </span>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="glass-input w-full pl-9 text-sm appearance-none bg-zinc-950"
                >
                  <option value="Low">Low (Budget-friendly)</option>
                  <option value="Medium">Medium (Mid-tier)</option>
                  <option value="High">High (Premium/Luxury)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Occasion</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                  <Layers className="w-4 h-4" />
                </span>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="glass-input w-full pl-9 text-sm appearance-none bg-zinc-950"
                >
                  <option value="Office">Office / Work</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Party">Party / Clubbing</option>
                  <option value="Casual">Casual Outing</option>
                  <option value="College">College / Campus</option>
                  <option value="Interview">Job Interview</option>
                </select>
              </div>
            </div>
          </div>

          {/* Weather & Preferred Style */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Weather Condition</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                  <CloudSun className="w-4 h-4" />
                </span>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="glass-input w-full pl-9 text-sm appearance-none bg-zinc-950"
                >
                  <option value="Sunny">Sunny / Warm</option>
                  <option value="Rainy">Rainy / Wet</option>
                  <option value="Cloudy">Cloudy / Cool</option>
                  <option value="Winter">Winter / Cold</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Preferred Style</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                  <Sparkles className="w-4 h-4" />
                </span>
                <select
                  value={preferredStyle}
                  onChange={(e) => setPreferredStyle(e.target.value)}
                  className="glass-input w-full pl-9 text-sm appearance-none bg-zinc-950"
                >
                  <option value="Casual">Casual</option>
                  <option value="Formal">Formal</option>
                  <option value="Streetwear">Streetwear</option>
                  <option value="Minimalist">Minimalist</option>
                  <option value="Vintage">Vintage</option>
                </select>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            disabled={loading}
            className="glass-button-primary w-full py-3.5 mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Consulting Local LLM...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Outfit recommendation
              </>
            )}
          </button>
        </form>

        {/* Result Card (7 cols) */}
        <div className="lg:col-span-7">
          
          {/* Case 1: Loading Skeleton */}
          {loading && (
            <div className="glass-panel p-6 rounded-2xl space-y-6 animate-pulse border border-zinc-800">
              <div className="flex justify-between items-center pb-4 border-b border-zinc-900">
                <div className="h-6 w-1/3 bg-zinc-800 rounded"></div>
                <div className="h-6 w-1/6 bg-zinc-800 rounded"></div>
              </div>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex gap-4 items-center">
                    <div className="w-8 h-8 rounded bg-zinc-800 shrink-0"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-zinc-800 rounded w-1/4"></div>
                      <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-zinc-900 space-y-2">
                <div className="h-4 bg-zinc-800 rounded w-1/5"></div>
                <div className="h-16 bg-zinc-800 rounded w-full"></div>
              </div>
            </div>
          )}

          {/* Case 2: Placeholder */}
          {!loading && !result && (
            <div className="glass-panel p-12 rounded-2xl text-center flex flex-col items-center justify-center gap-6 border-dashed border-zinc-800 h-[530px]">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center animate-pulse-slow">
                <Sparkles className="w-8 h-8 text-indigo-500" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-zinc-200">Awaiting Specifications</h4>
                <p className="text-xs text-zinc-500 mt-2 max-w-sm mx-auto leading-relaxed">
                  Fill in the details on the left, such as your budget, target occasion, and current weather, then click Generate to construct a new style recommendation.
                </p>
              </div>
            </div>
          )}

          {/* Case 3: Display Outfit Suggestion */}
          {!loading && result && (
            <div className="glass-panel p-6 rounded-2xl space-y-6 relative overflow-hidden border border-indigo-500/20">
              
              {/* Radial glow background */}
              <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-indigo-500/10 bg-glow-sphere"></div>
              
              {/* Result Header */}
              <div className="flex justify-between items-center pb-4 border-b border-zinc-900/80">
                <div>
                  <h3 className="font-bold text-zinc-100 flex items-center gap-2">
                    Recommended Outfit
                  </h3>
                  <p className="text-[10px] text-indigo-400 font-semibold tracking-widest uppercase mt-0.5">
                    Curated by Llama 3.1
                  </p>
                </div>
                <span className="text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                  Est: {result.generatedOutfit.estimatedCost}
                </span>
              </div>

              {/* Outfit details grid */}
              <div className="space-y-4">
                
                {/* Top Wear */}
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center shrink-0 border border-zinc-800 text-indigo-400 text-xs font-bold">T</div>
                  <div>
                    <h5 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Top Wear</h5>
                    <p className="text-sm font-semibold text-zinc-200 mt-0.5">{result.generatedOutfit.topWear}</p>
                  </div>
                </div>

                {/* Bottom Wear */}
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center shrink-0 border border-zinc-800 text-indigo-400 text-xs font-bold">B</div>
                  <div>
                    <h5 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Bottom Wear</h5>
                    <p className="text-sm font-semibold text-zinc-200 mt-0.5">{result.generatedOutfit.bottomWear}</p>
                  </div>
                </div>

                {/* Shoes */}
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center shrink-0 border border-zinc-800 text-indigo-400 text-xs font-bold">S</div>
                  <div>
                    <h5 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Footwear</h5>
                    <p className="text-sm font-semibold text-zinc-200 mt-0.5">{result.generatedOutfit.shoes}</p>
                  </div>
                </div>

                {/* Accessories */}
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center shrink-0 border border-zinc-800 text-indigo-400 text-xs font-bold">A</div>
                  <div>
                    <h5 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Accessories</h5>
                    <p className="text-sm font-semibold text-zinc-200 mt-0.5">{result.generatedOutfit.accessories}</p>
                  </div>
                </div>

              </div>

              {/* Reason box */}
              <div className="pt-4 border-t border-zinc-900/80 space-y-1 bg-zinc-950/40 p-4 rounded-xl">
                <h5 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Styling Rationale</h5>
                <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                  {result.generatedOutfit.stylingReason}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-2">
                <button
                  onClick={handleSave}
                  disabled={saveSuccess || saving}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 border transition-all ${
                    saveSuccess
                      ? 'bg-emerald-950/20 border-emerald-900 text-emerald-400 cursor-default'
                      : 'glass-button-primary'
                  }`}
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-t-transparent border-white animate-spin"></div>
                      Saving Closet...
                    </>
                  ) : saveSuccess ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Saved in Closet
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4" />
                      Save Outfit
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => handleGenerate(null)}
                  className="glass-button-secondary py-3 px-4 flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default GenerateOutfit;
