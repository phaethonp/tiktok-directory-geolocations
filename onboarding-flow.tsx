import React, { useState } from 'react';
import { Check, Mail, MapPin, Tag, AlertCircle, Loader } from 'lucide-react';

const mockTikTokData = {
  username: 'maria_athens',
  displayName: 'Maria K.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
  bio: 'Lifestyle & Travel Creator 🇬🇷 | Athens based | Coffee addict ☕',
  followers: '125.4K',
  following: '890',
  likes: '2.1M',
  videos: 234,
  verified: true,
  tiktok_id: 'mock_tiktok_id_12345'
};

const priorityCountries = [
  'Greece', 'Cyprus', 'United States', 'United Kingdom', 'Germany', 
  'Australia', 'Canada', 'France', 'Italy', 'Spain', 'Netherlands',
  'Belgium', 'Austria', 'Switzerland', 'Sweden', 'Norway', 'Denmark',
  'Finland', 'Ireland', 'Portugal', 'Other'
];

const majorCitiesByCountry = {
  'Greece': [
    'Athens', 'Thessaloniki', 'Patras', 'Heraklion', 'Larissa', 'Volos', 
    'Rhodes', 'Ioannina', 'Chania', 'Chalcis', 'Agrinio', 'Katerini',
    'Kalamata', 'Kavala', 'Xanthi', 'Lamia', 'Komotini', 'Serres',
    'Veria', 'Alexandroupoli', 'Kozani', 'Trikala', 'Drama', 'Corfu',
    'Mytilene', 'Rethymno', 'Nafplio', 'Sparta', 'Tripoli', 'Other'
  ],
  'Cyprus': [
    'Nicosia', 'Limassol', 'Larnaca', 'Paphos', 'Famagusta', 
    'Kyrenia', 'Protaras', 'Ayia Napa', 'Paralimni', 'Other'
  ],
  'United States': [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
    'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose',
    'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte',
    'San Francisco', 'Indianapolis', 'Seattle', 'Denver', 'Boston',
    'Las Vegas', 'Miami', 'Atlanta', 'Portland', 'Nashville', 'Other'
  ],
  'United Kingdom': [
    'London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow',
    'Liverpool', 'Newcastle', 'Sheffield', 'Bristol', 'Edinburgh',
    'Leicester', 'Nottingham', 'Cardiff', 'Belfast', 'Brighton',
    'Southampton', 'Cambridge', 'Oxford', 'York', 'Bath', 'Other'
  ],
  'Germany': [
    'Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne',
    'Stuttgart', 'Düsseldorf', 'Dortmund', 'Essen', 'Leipzig',
    'Bremen', 'Dresden', 'Hanover', 'Nuremberg', 'Duisburg', 'Other'
  ],
  'Australia': [
    'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide',
    'Gold Coast', 'Canberra', 'Newcastle', 'Wollongong', 'Hobart',
    'Geelong', 'Townsville', 'Cairns', 'Darwin', 'Other'
  ],
  'Canada': [
    'Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton',
    'Ottawa', 'Winnipeg', 'Quebec City', 'Hamilton', 'Kitchener',
    'London', 'Victoria', 'Halifax', 'Oshawa', 'Other'
  ],
  'France': [
    'Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice',
    'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille',
    'Rennes', 'Reims', 'Le Havre', 'Saint-Étienne', 'Other'
  ],
  'Italy': [
    'Rome', 'Milan', 'Naples', 'Turin', 'Palermo',
    'Genoa', 'Bologna', 'Florence', 'Bari', 'Catania',
    'Venice', 'Verona', 'Messina', 'Padua', 'Other'
  ],
  'Spain': [
    'Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza',
    'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Bilbao',
    'Alicante', 'Córdoba', 'Valladolid', 'Vigo', 'Other'
  ],
  'Netherlands': [
    'Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Eindhoven',
    'Tilburg', 'Groningen', 'Almere', 'Breda', 'Nijmegen', 'Other'
  ],
  'Belgium': [
    'Brussels', 'Antwerp', 'Ghent', 'Charleroi', 'Liège',
    'Bruges', 'Namur', 'Leuven', 'Mons', 'Other'
  ],
  'Austria': [
    'Vienna', 'Graz', 'Linz', 'Salzburg', 'Innsbruck',
    'Klagenfurt', 'Villach', 'Wels', 'St. Pölten', 'Other'
  ],
  'Switzerland': [
    'Zurich', 'Geneva', 'Basel', 'Lausanne', 'Bern',
    'Winterthur', 'Lucerne', 'St. Gallen', 'Lugano', 'Other'
  ],
  'Sweden': [
    'Stockholm', 'Gothenburg', 'Malmö', 'Uppsala', 'Västerås',
    'Örebro', 'Linköping', 'Helsingborg', 'Jönköping', 'Other'
  ],
  'Norway': [
    'Oslo', 'Bergen', 'Stavanger', 'Trondheim', 'Drammen',
    'Fredrikstad', 'Kristiansand', 'Tromsø', 'Other'
  ],
  'Denmark': [
    'Copenhagen', 'Aarhus', 'Odense', 'Aalborg', 'Esbjerg',
    'Randers', 'Kolding', 'Horsens', 'Vejle', 'Other'
  ],
  'Finland': [
    'Helsinki', 'Espoo', 'Tampere', 'Vantaa', 'Oulu',
    'Turku', 'Jyväskylä', 'Lahti', 'Kuopio', 'Other'
  ],
  'Ireland': [
    'Dublin', 'Cork', 'Limerick', 'Galway', 'Waterford',
    'Drogheda', 'Dundalk', 'Swords', 'Bray', 'Other'
  ],
  'Portugal': [
    'Lisbon', 'Porto', 'Braga', 'Coimbra', 'Funchal',
    'Setúbal', 'Almada', 'Aveiro', 'Faro', 'Other'
  ],
  'Other': []
};

const categories = [
  'Lifestyle', 'Food & Cooking', 'Fitness & Health', 'Beauty & Fashion', 
  'Travel', 'Music', 'Comedy', 'Education', 'Technology', 'Gaming',
  'Art & Design', 'Business', 'Sports', 'Pets & Animals', 'Other'
];

const existingAccounts = ['existing_user', 'taken_account'];
const existingEmails = ['taken@email.com', 'used@example.com'];

export default function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    country: 'Greece',
    city: 'Athens',
    customCity: '',
    email: '',
    category: '',
    agreeToTerms: false
  });
  const [errors, setErrors] = useState({});
  const [systemError, setSystemError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSuggestion, setEmailSuggestion] = useState(null);
  const [userLocation, setUserLocation] = useState({
    city: null,
    country: null,
    countryCode: null,
    detected: false
  });

  React.useEffect(() => {
    if (step === 1) {
      const timer = setTimeout(() => {
        setStep(2);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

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
          
          if (data.country_code && majorCitiesByCountry[data.country]) {
            setFormData(prev => ({
              ...prev,
              country: data.country,
              city: majorCitiesByCountry[data.country].includes(data.city) ? data.city : ''
            }));
          }
        }
      } catch (error) {
        console.log('Location detection unavailable, using generic defaults');
        setUserLocation({
          city: null,
          country: null,
          countryCode: null,
          detected: false
        });
      }
    }
    
    detectUserLocation();
  }, []);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const checkDuplicates = () => {
    if (existingAccounts.includes(mockTikTokData.username)) {
      setSystemError({
        type: 'account_exists',
        title: 'Account Already Exists',
        message: `This TikTok account (@${mockTikTokData.username}) is already in our directory.`,
        actions: ['view_profile', 'login']
      });
      return false;
    }

    if (existingEmails.includes(formData.email.toLowerCase())) {
      setSystemError({
        type: 'email_exists',
        title: 'Email Already Registered',
        message: `The email ${formData.email} is already associated with another account.`,
        actions: ['different_email', 'login', 'reset_password']
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    const newErrors = {};
    
    if (!formData.country) newErrors.country = 'Please select a country';
    if (formData.country === 'Other') {
      newErrors.country = 'Please contact support to add your country';
    }
    
    const finalCity = formData.city === 'Other' ? formData.customCity : formData.city;
    if (!finalCity || finalCity.trim() === '') {
      newErrors.city = 'Please select a city or enter your city name';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.category) newErrors.category = 'Please select a category';
    if (!formData.agreeToTerms) newErrors.agreeToTerms = 'You must agree to continue';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
      
      const response = await fetch(`${API_URL}/api/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          country: formData.country,
          city: finalCity,
          category: formData.category,
          tiktok_data: {
            username: mockTikTokData.username,
            tiktok_id: mockTikTokData.tiktok_id,
            display_name: mockTikTokData.displayName,
            avatar: mockTikTokData.avatar,
            bio: mockTikTokData.bio,
            followers: mockTikTokData.followers,
            following: mockTikTokData.following,
            likes: mockTikTokData.likes,
            videos: mockTikTokData.videos,
            verified: mockTikTokData.verified
          }
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.type === 'account_exists') {
          setSystemError({
            type: 'account_exists',
            title: 'Account Already Exists',
            message: data.error,
            actions: ['view_profile', 'login']
          });
        } else if (data.type === 'email_exists') {
          setSystemError({
            type: 'email_exists',
            title: 'Email Already Registered',
            message: data.error,
            actions: ['different_email', 'login', 'reset_password']
          });
        } else {
          if (data.suggestion) {
            setEmailSuggestion(data.suggestion);
          }
          setErrors({ 
            [data.field || 'email']: data.error 
          });
        }
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      setStep(3);

    } catch (error) {
      console.error('Signup error:', error);
      setErrors({ 
        general: 'Network error. Please check your connection and try again.' 
      });
      setIsSubmitting(false);
    }
  };

  const availableCities = majorCitiesByCountry[formData.country] || [];
  const showCustomCityInput = formData.city === 'Other';
  const finalCityValue = formData.city === 'Other' ? formData.customCity : formData.city;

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

  const getCreatorCount = () => {
    if (!userLocation.detected || !userLocation.city) {
      return '1,000';
    }
    
    const counts = {
      'Athens': '1,247',
      'Thessaloniki': '456',
      'New York': '8,932',
      'London': '5,421',
      'Los Angeles': '12,345',
      'Berlin': '3,210'
    };
    return counts[userLocation.city] || '1,000';
  };

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-black rounded-full mx-auto flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-white animate-pulse" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connecting to TikTok</h2>
            <p className="text-gray-600">Fetching your profile data...</p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
              <span>Account verified</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center animate-pulse">
                <Check className="w-3 h-3 text-white" />
              </div>
              <span>Retrieving profile information</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <div className="w-5 h-5 rounded-full border-2 border-gray-300 animate-spin"></div>
              <span>Loading stats...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (systemError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 text-center mb-3">
            {systemError.title}
          </h2>
          
          <p className="text-gray-600 text-center mb-6">
            {systemError.message}
          </p>

          {systemError.type === 'account_exists' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900 font-medium mb-2">Already have an account?</p>
              <p className="text-sm text-blue-800">Log in to manage your existing profile and update your information.</p>
            </div>
          )}

          {systemError.type === 'email_exists' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-900 font-medium mb-3">Options:</p>
              <ul className="text-sm text-yellow-800 space-y-2">
                <li>• Use a different email address</li>
                <li>• Log in to your existing account</li>
                <li>• Reset your password if you forgot it</li>
              </ul>
            </div>
          )}

          <div className="space-y-3">
            {systemError.actions.includes('view_profile') && (
              <button className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition">
                View Your Profile
              </button>
            )}
            
            {systemError.actions.includes('login') && (
              <button className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition">
                Log In to Account
              </button>
            )}

            {systemError.actions.includes('different_email') && (
              <button 
                onClick={() => setSystemError(null)}
                className="w-full bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Try Different Email
              </button>
            )}

            {systemError.actions.includes('reset_password') && (
              <button className="w-full bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
                Reset Password
              </button>
            )}
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Need help? <a href="#" className="text-pink-600 hover:underline">Contact support</a>
          </p>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Step 2 of 2</span>
              <span className="text-sm text-gray-500">Almost done!</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-pink-600 h-2 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="mb-8 pb-8 border-b border-gray-200">
              <div className="flex items-center gap-2 text-green-600 mb-4">
                <Check className="w-5 h-5" />
                <span className="font-semibold">Account Connected</span>
              </div>
              
              <div className="flex items-start gap-4">
                <img
                  src={mockTikTokData.avatar}
                  alt={mockTikTokData.displayName}
                  className="w-20 h-20 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-gray-900">{mockTikTokData.displayName}</h3>
                    {mockTikTokData.verified && (
                      <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <p className="text-pink-600 font-medium mb-2">@{mockTikTokData.username}</p>
                  <p className="text-sm text-gray-600 mb-3">{mockTikTokData.bio}</p>
                  <div className="flex gap-6 text-sm">
                    <div>
                      <span className="font-semibold text-gray-900">{mockTikTokData.followers}</span>
                      <span className="text-gray-500 ml-1">Followers</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">{mockTikTokData.likes}</span>
                      <span className="text-gray-500 ml-1">Likes</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">{mockTikTokData.videos}</span>
                      <span className="text-gray-500 ml-1">Videos</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
              <p className="text-sm text-gray-600 mb-6">
                Your profile will be live after email verification. <span className="font-medium">One account per TikTok handle per email.</span>
              </p>

              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4" />
                  Location *
                </label>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <select
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value, city: '', customCity: '' })}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent ${errors.country ? 'border-red-500' : 'border-gray-300'}`}
                    >
                      <option value="">Select Country</option>
                      {priorityCountries.map(country => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                    {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country}</p>}
                    {formData.country === 'Other' && (
                      <p className="text-amber-600 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Country not listed? Contact support and we'll add it within 24 hours.
                      </p>
                    )}
                  </div>
                  <div>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value, customCity: '' })}
                      disabled={!formData.country || formData.country === 'Other'}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent ${errors.city && !showCustomCityInput ? 'border-red-500' : 'border-gray-300'} ${!formData.country || formData.country === 'Other' ? 'bg-gray-100' : ''}`}
                    >
                      <option value="">Select City</option>
                      {availableCities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                    {!showCustomCityInput && errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                  </div>
                  {showCustomCityInput && (
                    <div>
                      <input
                        type="text"
                        value={formData.customCity}
                        onChange={(e) => setFormData({ ...formData, customCity: e.target.value })}
                        placeholder="Enter your city name"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
                      />
                      {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                      <p className="text-xs text-gray-500 mt-1">
                        Enter your city exactly as you want it to appear in the directory
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4" />
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    setEmailSuggestion(null);
                  }}
                  placeholder="your@email.com"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                {emailSuggestion && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                      Did you mean <button 
                        onClick={() => setFormData({ ...formData, email: emailSuggestion })}
                        className="font-semibold underline hover:text-blue-700"
                      >{emailSuggestion}</button>?
                    </p>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-1">You'll receive a verification email. Your profile goes live after you verify.</p>
              </div>

              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Tag className="w-4 h-4" />
                  Content Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent ${errors.category ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
              </div>

              <div className="mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agreeToTerms}
                    onChange={(e) => setFormData({ ...formData, agreeToTerms: e.target.checked })}
                    className="mt-1 w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
                  />
                  <span className="text-sm text-gray-600">
                    I agree to the <a href="#" className="text-pink-600 hover:underline">Terms of Service</a> and <a href="#" className="text-pink-600 hover:underline">Privacy Policy</a>
                  </span>
                </label>
                {errors.agreeToTerms && <p className="text-red-500 text-xs mt-1">{errors.agreeToTerms}</p>}
              </div>

              {errors.general && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{errors.general}</p>
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Creating Profile...</span>
                  </>
                ) : (
                  'Continue to Verification'
                )}
              </button>

              <p className="text-center text-xs text-gray-500 mt-4">
                Your email will be validated using Abstract API to ensure quality and prevent spam.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-yellow-100 rounded-full mx-auto flex items-center justify-center mb-4">
            <Mail className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Check Your Email! 📧</h2>
          <p className="text-lg text-gray-600">We sent a verification link to</p>
          <p className="text-lg font-semibold text-pink-600 mt-1">{formData.email}</p>
          <p className="text-sm text-gray-500 mt-2">Location: {formData.country} • {finalCityValue}</p>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            Important: Your Profile is NOT Live Yet
          </h3>
          <p className="text-sm text-gray-700 mb-4">
            Click the verification link in your email to activate your profile in the directory.
          </p>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm font-medium text-gray-900 mb-2">After verification, you'll be able to:</p>
            <ul className="text-sm text-gray-600 space-y-1.5">
              <li>✅ Your profile goes live in the directory</li>
              <li>✅ Get discovered by brands and creators</li>
              <li>✅ Message other verified creators</li>
              <li>✅ Receive collaboration opportunities</li>
            </ul>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-900">
            ⏰ <strong>Verification link expires in 24 hours.</strong> If you don't verify within 24 hours, your signup will be cancelled and you'll need to start over.
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <button className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition">
            Resend Verification Email
          </button>
          <button className="w-full bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
            Use Different Email
          </button>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Didn't receive the email?</strong>
          </p>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>• Check your spam/junk folder</li>
            <li>• Make sure you entered the correct email</li>
            <li>• Wait a few minutes and check again</li>
          </ul>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Need help? <a href="#" className="text-pink-600 hover:underline font-medium">Contact support</a>
        </p>
      </div>
    </div>
  );
}