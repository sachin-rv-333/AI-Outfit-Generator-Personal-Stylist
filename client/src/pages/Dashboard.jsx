import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { 
  Sparkles, 
  Heart, 
  Compass, 
  History, 
  ArrowRight,
  Shirt,
  MessageSquare,
  Activity
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalGenerated: 0,
    savedOutfits: 0,
    favoriteStyle: 'N/A',
    recentRecommendationsCount: 0
  });
  const [recentOutfits, setRecentOutfits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch stats
        const statsRes = await API.get('/outfit/stats');
        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }

        // Fetch history for list
        const historyRes = await API.get('/outfit/history');
        if (historyRes.data.success) {
          setRecentOutfits(historyRes.data.data.slice(0, 3)); // Only take top 3
        }
      } catch (error) {
        console.error('Error fetching dashboard metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: 'Total AI Generations',
      value: stats.totalGenerated,
      icon: Compass,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      desc: 'Style recommendations created'
    },
    {
      title: 'Saved in Closet',
      value: stats.savedOutfits,
      icon: Heart,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      desc: 'Outfits bookmarked to history'
    },
    {
      title: 'Favorite Style Genre',
      value: stats.favoriteStyle,
      icon: Shirt,
      color: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
      desc: 'Based on saved filters'
    },
    {
      title: 'Recent Stylist Chats',
      value: stats.recentRecommendationsCount,
      icon: MessageSquare,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      desc: 'Active suggestions logged'
    }
  ];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-10 w-1/3 bg-zinc-800 rounded-lg"></div>
        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl"></div>
          ))}
        </div>
        {/* Split view Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl"></div>
          <div className="h-96 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Welcome Back, <span className="glow-text font-black">{user?.name || 'Stylist'}</span>
        </h2>
        <p className="text-zinc-400 text-sm mt-1">Review your fashion dashboard and generate your next perfect look.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-36">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">{card.title}</p>
                  <p className="text-3xl font-black text-white mt-2 tracking-tight">{card.value}</p>
                </div>
                <div className={`p-2.5 rounded-xl border ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 font-medium">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Recommendations (Left 2/3) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-zinc-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              Recent Closet Additions
            </h3>
            {recentOutfits.length > 0 && (
              <Link to="/history" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline">
                View All Closet
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="space-y-4">
            {recentOutfits.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-4 border-dashed border-zinc-800">
                <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <Shirt className="w-5 h-5 text-zinc-500" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-300">Your Closet is Empty</h4>
                  <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                    You haven't saved any generated outfits yet. Configure style filters and run the generator.
                  </p>
                </div>
                <Link to="/generate" className="glass-button-primary text-xs py-2">
                  Generate Outfit Now
                </Link>
              </div>
            ) : (
              recentOutfits.map((item) => (
                <div key={item._id} className="glass-card rounded-2xl p-5 flex flex-col md:flex-row gap-5 items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap gap-2">
                      <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase tracking-wider">
                        {item.promptData.occasion}
                      </span>
                      <span className="text-[10px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700/60 px-2 py-0.5 rounded uppercase tracking-wider">
                        {item.promptData.weather}
                      </span>
                      <span className="text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded uppercase tracking-wider">
                        {item.promptData.preferredStyle}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-2">
                      <div>
                        <p className="text-zinc-500 font-medium">Topwear</p>
                        <p className="text-zinc-300 font-semibold truncate">{item.generatedOutfit.topWear}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 font-medium">Bottomwear</p>
                        <p className="text-zinc-300 font-semibold truncate">{item.generatedOutfit.bottomWear}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 font-medium">Shoes</p>
                        <p className="text-zinc-300 font-semibold truncate">{item.generatedOutfit.shoes}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 font-medium">Cost Est.</p>
                        <p className="text-indigo-400 font-bold">{item.generatedOutfit.estimatedCost}</p>
                      </div>
                    </div>
                  </div>
                  <Link 
                    to="/history" 
                    className="glass-button-secondary text-xs py-2 px-3 self-stretch md:self-center flex items-center justify-center gap-1.5 shrink-0"
                  >
                    View Details
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Styling Actions (Right 1/3) */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-zinc-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            Quick Access
          </h3>

          <div className="grid grid-cols-1 gap-4">
            
            {/* Generate Outfit Panel */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-indigo-500 flex flex-col justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  Outfit Designer
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Apply specific parameters like weather, budget, location, and style aesthetics to let our local Llama model curate the perfect recommendation list.
                </p>
              </div>
              <button 
                onClick={() => navigate('/generate')} 
                className="glass-button-primary text-xs py-2 w-full flex items-center justify-center gap-2"
              >
                Launch Outfit Generator
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Stylist Chat Panel */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-purple-500 flex flex-col justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  Personal Stylist Chat
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Have an open dialogue with our fashion agent. Ask advice on color matching, capsule wardrobes, seasonal guides, or dress codes.
                </p>
              </div>
              <button 
                onClick={() => navigate('/chat')} 
                className="glass-button-primary from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-xs py-2 w-full flex items-center justify-center gap-2"
              >
                Start Stylist Chat
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
