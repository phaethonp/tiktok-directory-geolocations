import React, { useState } from 'react';
import { Search, Grid, List, MapPin, Users, TrendingUp, ExternalLink } from 'lucide-react';

// Sample creator data
const sampleCreators = [
  {
    id: 1,
    username: '@maria_athens',
    displayName: 'Maria K.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    bio: 'Lifestyle & Travel Creator 🇬🇷',
    followers: '125.4K',
    following: '890',
    likes: '2.1M',
    videos: 234,
    verified: true,
    category: 'Lifestyle',
    city: 'Athens',
    country: 'Greece'
  },
  {
    id: 2,
    username: '@nikos_foodie',
    displayName: 'Nikos P.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nikos',
    bio: 'Greek Food & Recipes 🍽️',
    followers: '89.2K',
    following: '456',
    likes: '1.5M',
    videos: 187,
    verified: false,
    category: 'Food',
    city: 'Athens',
    country: 'Greece'
  },
  {
    id: 3,
    username: '@elena_fitness',
    displayName: 'Elena S.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
    bio: 'Fitness Coach | Healthy Living 💪',
    followers: '234.7K',
    following: '1.2K',
    likes: '4.3M',
    videos: 412,
    verified: true,
    category: 'Fitness',
    city: 'Athens',
    country: 'Greece'
  },
  {
    id: 4,
    username: '@kostas_music',
    displayName: 'Kostas M.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kostas',
    bio: 'Musician & Producer 🎵',
    followers: '67.8K',
    following: '2.3K',
    likes: '890K',
    videos: 156,
    verified: false,
    category: 'Music',
    city: 'Athens',
    country: 'Greece'
  },
  {
    id: 5,
    username: '@sofia_beauty',
    displayName: 'Sofia L.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sofia',
    bio: 'Makeup Artist | Beauty Tips ✨',
    followers: '156.3K',
    following: '678',
    likes: '2.8M',
    videos: 298,
    verified: true,
    category: 'Beauty',
    city: 'Athens',
    country: 'Greece'
  },
  {
    id: 6,
    username: '@dimitris_tech',
    displayName: 'Dimitris T.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dimitris',
    bio: 'Tech Reviews & Tutorials 💻',
    followers: '98.5K',
    following: '345',
    likes: '1.2M',
    videos: 201,
    verified: false,
    category: 'Technology',
    city: 'Athens',
    country: 'Greece'
  }
];

export default function TikTokDirectory() {
  const [viewMode, setViewMode] = useState('cards');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [userLocation, setUserLocation] = useState({
    city: null,
    country: null,
    countryCode: null,
    detected: false
  });

  const location = { country: 'Greece', city: 'Athens' };
  const totalCreators = '1,247';

  const categories = ['all', 'Lifestyle', 'Food', 'Fitness', 'Music', 'Beauty', 'Technology'];

  React.useEffect(() => {
    async function detectUserLocation() {
      try {
        const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
        
        const response = await fetch(`${API_URL}/api/location`);
        const data = await response.json();
        
        if (data.city && data.country) {
          setUserLocation({
            city: data.city,
            country: data.country,
            countryCode: data.country_code,
            detected: data.detected !== false
          });
        }
      } catch (error) {
        console.log('Location detection unavailable, using defaults');
      }
    }
    
    detectUserLocation();
  }, []);

  const getSignupTitle = () => {
    // While loading or if detection failed
    if (!userLocation.detected || !userLocation.city) {
      return 'Are You a TikTok Creator?';
    }
    
    // Greek users
    if (userLocation.countryCode === 'GR') {
      return 'Are You a Greek Voice on TikTok?';
    }
    
    // International users with detected city
    if (userLocation.city) {
      return `Are You a TikTok Creator in ${userLocation.city}?`;
    }
    
    // Fallback
    return 'Are You a TikTok Creator?';
  };

  const getSignupDescription = () => {
    // While loading or if detection failed
    if (!userLocation.detected || !userLocation.city) {
      return 'Join our directory and get discovered by brands, media, and your audience.';
    }
    
    // Personalized description for detected location
    if (userLocation.city) {
      return `Join creators from ${userLocation.city} and get discovered by brands, media, and your audience.`;
    }
    
    return 'Join our directory and get discovered by brands, media, and your audience.';
  };

  const filteredCreators = sampleCreators.filter(creator => {
    const matchesSearch = creator.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         creator.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         creator.bio.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || creator.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">TikTok Creators Directory</h1>
              <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">{location.country}</span>
                <span>→</span>
                <span className="font-medium">{location.city}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-2 rounded-lg transition ${viewMode === 'cards' ? 'bg-pink-100 text-pink-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-lg transition ${viewMode === 'table' ? 'bg-pink-100 text-pink-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Signup Banner */}
      <div className="bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-4xl mb-4">🎯</div>
            <h2 className="text-3xl font-bold mb-3">Are You a Greek Voice on TikTok?</h2>
            <p className="text-lg text-white/90 mb-6">Join our directory and get discovered by brands, media, and your audience.</p>
            
            {/* Official TikTok Login Button */}
            <button className="bg-black hover:bg-gray-900 text-white px-8 py-4 rounded-lg font-semibold transition shadow-lg hover:shadow-xl mb-3 text-base inline-flex items-center gap-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
              Continue with TikTok
            </button>
            
            <div className="text-white/90 text-sm mb-4">
              <span className="font-semibold">Join for Free</span> • No credit card required
            </div>
            
            <div className="text-white/80 text-sm">
              {totalCreators}+ voices already listed
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-600">Total Creators:</span>
              <span className="font-semibold text-gray-900">{totalCreators}</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-600">Updated daily</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search creators..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-pink-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cards View */}
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCreators.map(creator => (
              <div key={creator.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <img
                      src={creator.avatar}
                      alt={creator.displayName}
                      className="w-16 h-16 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900 truncate">{creator.displayName}</h3>
                        {creator.verified && (
                          <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <p className="text-sm text-pink-600 font-medium">{creator.username}</p>
                      <span className="inline-block mt-1 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                        {creator.category}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">{creator.bio}</p>
                  <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-lg font-semibold text-gray-900">{creator.followers}</div>
                      <div className="text-xs text-gray-500">Followers</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-gray-900">{creator.likes}</div>
                      <div className="text-xs text-gray-500">Likes</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-gray-900">{creator.videos}</div>
                      <div className="text-xs text-gray-500">Videos</div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                  <button className="flex items-center justify-center gap-2 w-full text-sm font-medium text-pink-600 hover:text-pink-700">
                    View Profile
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table View */}
        {viewMode === 'table' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creator</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Followers</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Likes</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Videos</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCreators.map(creator => (
                    <tr key={creator.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={creator.avatar}
                            alt={creator.displayName}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="font-medium text-gray-900">{creator.displayName}</div>
                              {creator.verified && (
                                <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                            <div className="text-sm text-pink-600">{creator.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                          {creator.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{creator.followers}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{creator.likes}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{creator.videos}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-pink-600 hover:text-pink-700 text-sm font-medium flex items-center gap-1">
                          View
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {filteredCreators.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-500">No creators found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}