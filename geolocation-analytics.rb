# ============================================
# SERVICE: LocationAnalyticsService
# ============================================
# app/services/location_analytics_service.rb
class LocationAnalyticsService
  # Get complete analytics overview
  def self.overview(date_range = 30.days.ago..Time.now)
    {
      summary: summary_stats(date_range),
      by_country: country_breakdown(date_range),
      by_city: city_breakdown(date_range),
      top_performers: top_performing_locations(date_range),
      trends: location_trends(date_range)
    }
  end
  
  # Summary statistics
  def self.summary_stats(date_range)
    page_views = PageView.where(created_at: date_range)
    users = User.where(created_at: date_range)
    
    {
      total_visitors: page_views.distinct.count(:ip_hash),
      total_page_views: page_views.count,
      total_signups: users.count,
      total_verified: users.where(email_verified: true).count,
      unique_countries: page_views.distinct.count(:country),
      unique_cities: page_views.distinct.count(:city),
      global_signup_rate: calculate_rate(users.count, page_views.distinct.count(:ip_hash)),
      global_verification_rate: calculate_rate(
        users.where(email_verified: true).count,
        users.count
      )
    }
  end
  
  # Country breakdown
  def self.country_breakdown(date_range)
    countries = PageView
      .where(created_at: date_range)
      .group(:country)
      .select('country, 
               COUNT(DISTINCT ip_hash) as visitors,
               COUNT(*) as page_views')
      .order('visitors DESC')
    
    countries.map do |country_stat|
      country = country_stat.country
      signups = User.where(country: country, created_at: date_range).count
      verified = User.where(country: country, email_verified: true, created_at: date_range).count
      
      {
        country: country,
        visitors: country_stat.visitors,
        page_views: country_stat.page_views,
        signups: signups,
        verified: verified,
        signup_rate: calculate_rate(signups, country_stat.visitors),
        verification_rate: calculate_rate(verified, signups)
      }
    end
  end
  
  # City breakdown
  def self.city_breakdown(date_range, limit = 50)
    cities = PageView
      .where(created_at: date_range)
      .where.not(city: nil)
      .group(:city, :country)
      .select('city, country,
               COUNT(DISTINCT ip_hash) as visitors,
               COUNT(*) as page_views')
      .order('visitors DESC')
      .limit(limit)
    
    cities.map do |city_stat|
      signups = User.where(
        city: city_stat.city,
        country: city_stat.country,
        created_at: date_range
      ).count
      
      verified = User.where(
        city: city_stat.city,
        country: city_stat.country,
        email_verified: true,
        created_at: date_range
      ).count
      
      {
        city: city_stat.city,
        country: city_stat.country,
        visitors: city_stat.visitors,
        page_views: city_stat.page_views,
        signups: signups,
        verified: verified,
        signup_rate: calculate_rate(signups, city_stat.visitors),
        verification_rate: calculate_rate(verified, signups)
      }
    end
  end
  
  # Top performing locations
  def self.top_performing_locations(date_range, limit = 10)
    city_breakdown(date_range, 100)
      .select { |loc| loc[:signups] > 5 } # Minimum sample size
      .sort_by { |loc| -loc[:signup_rate] }
      .first(limit)
  end
  
  # Location trends over time
  def self.location_trends(date_range)
    LocationAnalytic
      .where(date: date_range.begin.to_date..date_range.end.to_date)
      .group(:country, :date)
      .select('country, date,
               SUM(page_views) as total_page_views,
               SUM(signups) as total_signups')
      .order('date DESC')
      .group_by(&:country)
  end
  
  # Compare two locations
  def self.compare_locations(loc1, loc2, date_range = 30.days.ago..Time.now)
    [loc1, loc2].map do |location|
      stats = if location[:city]
        city_stats(location[:country], location[:city], date_range)
      else
        country_stats(location[:country], date_range)
      end
      
      stats.merge(location: location)
    end
  end
  
  private
  
  def self.calculate_rate(numerator, denominator)
    return 0.0 if denominator.zero?
    (numerator.to_f / denominator * 100).round(2)
  end
  
  def self.city_stats(country, city, date_range)
    page_views = PageView.where(country: country, city: city, created_at: date_range)
    users = User.where(country: country, city: city, created_at: date_range)
    
    {
      visitors: page_views.distinct.count(:ip_hash),
      page_views: page_views.count,
      signups: users.count,
      verified: users.where(email_verified: true).count
    }
  end
  
  def self.country_stats(country, date_range)
    page_views = PageView.where(country: country, created_at: date_range)
    users = User.where(country: country, created_at: date_range)
    
    {
      visitors: page_views.distinct.count(:ip_hash),
      page_views: page_views.count,
      signups: users.count,
      verified: users.where(email_verified: true).count
    }
  end
end

# ============================================
# SERVICE: GeoTargetingService
# ============================================
# app/services/geo_targeting_service.rb
class GeoTargetingService
  # Get personalized content for a location
  def self.personalize(location_data)
    {
      title: personalized_title(location_data),
      description: personalized_description(location_data),
      creator_count: creator_count_for_location(location_data),
      local_creators: local_creators(location_data),
      local_brands: local_brands(location_data),
      local_events: local_events(location_data),
      currency: currency_for_country(location_data[:country_code]),
      language: language_for_country(location_data[:country_code]),
      timezone: location_data[:timezone]
    }
  end
  
  # Personalized title
  def self.personalized_title(location_data)
    if location_data[:country_code] == 'GR'
      'Are You a Greek Voice on TikTok?'
    elsif location_data[:city]
      "Are You a TikTok Creator in #{location_data[:city]}?"
    else
      'Are You a TikTok Creator?'
    end
  end
  
  # Personalized description
  def self.personalized_description(location_data)
    if location_data[:city]
      "Join creators from #{location_data[:city]} and get discovered by brands, media, and your audience."
    else
      "Join our directory and get discovered by brands, media, and your audience."
    end
  end
  
  # Creator count for location
  def self.creator_count_for_location(location_data)
    count = if location_data[:city]
      User.where(city: location_data[:city], country: location_data[:country]).count
    elsif location_data[:country]
      User.where(country: location_data[:country]).count
    else
      User.count
    end
    
    format_count(count)
  end
  
  # Get local creators (same city)
  def self.local_creators(location_data, limit = 6)
    return [] unless location_data[:city]
    
    User
      .where(city: location_data[:city], country: location_data[:country])
      .where(email_verified: true)
      .order(followers: :desc)
      .limit(limit)
  end
  
  # Local brands (mock data - would come from database)
  def self.local_brands(location_data)
    BRAND_DATA[location_data[:country]] || BRAND_DATA['default']
  end
  
  # Local events
  def self.local_events(location_data)
    Event
      .where(city: location_data[:city])
      .where('date >= ?', Date.today)
      .order(:date)
      .limit(3)
  rescue
    []
  end
  
  # Currency mapping
  def self.currency_for_country(country_code)
    CURRENCY_MAP[country_code] || 'USD'
  end
  
  # Language mapping
  def self.language_for_country(country_code)
    LANGUAGE_MAP[country_code] || ['en']
  end
  
  private
  
  def self.format_count(count)
    if count >= 10000
      "#{(count / 1000.0).round(1)}K"
    elsif count >= 1000
      "#{(count / 1000.0).round(2).to_s.sub('.0', '')}K"
    else
      count.to_s
    end
  end
  
  CURRENCY_MAP = {
    'GR' => 'EUR', 'CY' => 'EUR', 'FR' => 'EUR', 'DE' => 'EUR', 'IT' => 'EUR', 'ES' => 'EUR',
    'US' => 'USD', 'GB' => 'GBP', 'JP' => 'JPY', 'AU' => 'AUD', 'CA' => 'CAD'
  }.freeze
  
  LANGUAGE_MAP = {
    'GR' => ['el', 'en'], 'CY' => ['el', 'en'], 'FR' => ['fr', 'en'],
    'DE' => ['de', 'en'], 'ES' => ['es', 'en'], 'IT' => ['it', 'en'],
    'US' => ['en'], 'GB' => ['en'], 'AU' => ['en'], 'CA' => ['en', 'fr']
  }.freeze
  
  BRAND_DATA = {
    'Greece' => ['Attica Department Store', 'Folli Follie', 'OPAP', 'Jumbo', 'Public'],
    'United States' => ['Target', 'Walmart', 'Best Buy', 'Macy\'s', 'Nordstrom'],
    'United Kingdom' => ['Tesco', 'Marks & Spencer', 'John Lewis', 'Boots', 'Argos'],
    'default' => []
  }.freeze
end

# ============================================
# SERVICE: ProximityService
# ============================================
# app/services/proximity_service.rb
class ProximityService
  # Find creators near a location
  def self.find_nearby(latitude, longitude, radius_km = 50, limit = 20)
    User
      .where.not(detected_latitude: nil, detected_longitude: nil)
      .where(email_verified: true)
      .select("*,
              calculate_distance(?, ?, detected_latitude, detected_longitude) AS distance",
              latitude, longitude)
      .having('distance <= ?', radius_km)
      .order('distance ASC')
      .limit(limit)
  end
  
  # Find creators in same city
  def self.find_in_city(city, country, limit = 20)
    User
      .where(city: city, country: country)
      .where(email_verified: true)
      .order(followers: :desc)
      .limit(limit)
  end
  
  # Suggest collaborations (same city)
  def self.suggest_collaborations(user, limit = 5)
    return [] unless user.city.present?
    
    User
      .where(city: user.city, country: user.country)
      .where.not(id: user.id)
      .where(email_verified: true)
      .order(followers: :desc)
      .limit(limit)
      .map do |potential_collab|
        {
          user: potential_collab,
          distance: user.distance_to(potential_collab),
          reason: collaboration_reason(user, potential_collab),
          suggested_locations: meeting_locations(user.city)
        }
      end
  end
  
  private
  
  def self.collaboration_reason(user1, user2)
    reasons = []
    
    if user1.category == user2.category
      reasons << "Same niche (#{user1.category})"
    end
    
    distance = user1.distance_to(user2)
    if distance && distance < 5
      reasons << "Very close (#{LocationHelper.format_distance(distance)} apart)"
    elsif distance && distance < 20
      reasons << "Nearby (#{LocationHelper.format_distance(distance)} apart)"
    end
    
    reasons << "Both in #{user1.city}"
    
    reasons.join(', ')
  end
  
  def self.meeting_locations(city)
    MEETING_SPOTS[city] || ["City center", "Popular cafe", "Public park"]
  end
  
  MEETING_SPOTS = {
    'Athens' => ['Syntagma Square', 'Monastiraki', 'Kolonaki', 'Acropolis Museum'],
    'New York' => ['Central Park', 'Times Square', 'Brooklyn Bridge', 'High Line'],
    'London' => ['Trafalgar Square', 'Covent Garden', 'South Bank', 'Hyde Park']
  }.freeze
end

# ============================================
# CONTROLLER: Api::AnalyticsController
# ============================================
# app/controllers/api/analytics_controller.rb
class Api::AnalyticsController < ApplicationController
  before_action :require_admin # Only admins can see analytics
  
  def overview
    date_range = parse_date_range(params[:period] || '30_days')
    data = LocationAnalyticsService.overview(date_range)
    
    render json: data
  end
  
  def by_country
    date_range = parse_date_range(params[:period] || '30_days')
    data = LocationAnalyticsService.country_breakdown(date_range)
    
    render json: data
  end
  
  def by_city
    date_range = parse_date_range(params[:period] || '30_days')
    limit = params[:limit]&.to_i || 50
    data = LocationAnalyticsService.city_breakdown(date_range, limit)
    
    render json: data
  end
  
  def top_performers
    date_range = parse_date_range(params[:period] || '30_days')
    limit = params[:limit]&.to_i || 10
    data = LocationAnalyticsService.top_performing_locations(date_range, limit)
    
    render json: data
  end
  
  def compare
    loc1 = {
      country: params[:country1],
      city: params[:city1]
    }.compact
    
    loc2 = {
      country: params[:country2],
      city: params[:city2]
    }.compact
    
    date_range = parse_date_range(params[:period] || '30_days')
    data = LocationAnalyticsService.compare_locations(loc1, loc2, date_range)
    
    render json: data
  end
  
  private
  
  def parse_date_range(period)
    case period
    when '7_days' then 7.days.ago..Time.now
    when '30_days' then 30.days.ago..Time.now
    when '90_days' then 90.days.ago..Time.now
    when 'all_time' then User.minimum(:created_at)..Time.now
    else 30.days.ago..Time.now
    end
  end
  
  def require_admin
    # Implement your admin authentication here
    render json: { error: 'Unauthorized' }, status: 401 unless current_user&.admin?
  end
end

# ============================================
# CONTROLLER: Api::PersonalizationController
# ============================================
# app/controllers/api/personalization_controller.rb
class Api::PersonalizationController < ApplicationController
  skip_before_action :verify_authenticity_token
  
  def content
    location = get_user_location
    personalized_content = GeoTargetingService.personalize(location)
    
    render json: personalized_content
  end
  
  def nearby_creators
    location = get_user_location
    radius = params[:radius]&.to_i || 50
    limit = params[:limit]&.to_i || 20
    
    creators = if location[:latitude] && location[:longitude]
      ProximityService.find_nearby(
        location[:latitude],
        location[:longitude],
        radius,
        limit
      )
    elsif location[:city]
      ProximityService.find_in_city(
        location[:city],
        location[:country],
        limit
      )
    else
      []
    end
    
    render json: creators
  end
  
  def collaboration_suggestions
    return render json: { error: 'Not authenticated' }, status: 401 unless current_user
    
    suggestions = ProximityService.suggest_collaborations(current_user)
    
    render json: suggestions
  end
  
  private
  
  def get_user_location
    # Try to get from current user first
    if current_user
      {
        city: current_user.city,
        country: current_user.country,
        country_code: current_user.detected_country_code,
        latitude: current_user.detected_latitude,
        longitude: current_user.detected_longitude,
        timezone: current_user.detected_timezone
      }
    else
      # Fallback to IP detection
      ip_location = IpGeolocation.detect(request.remote_ip)
      ip_location.symbolize_keys
    end
  end
end

# ============================================
# CONCERN: PageViewTracking
# ============================================
# app/controllers/concerns/page_view_tracking.rb
module PageViewTracking
  extend ActiveSupport::Concern
  
  included do
    before_action :track_page_view, unless: :skip_tracking?
  end
  
  private
  
  def track_page_view
    return if current_user && !track_logged_in_users?
    
    location = fetch_location_from_cache_or_api
    
    PageView.create(
      ip_hash: anonymize_ip(request.remote_ip),
      city: location[:city],
      country: location[:country],
      country_code: location[:country_code],
      latitude: location[:latitude],
      longitude: location[:longitude],
      timezone: location[:timezone],
      path: request.path,
      referrer: request.referrer,
      user_agent: request.user_agent,
      user_id: current_user&.id,
      session_id: session.id
    )
  rescue => e
    Rails.logger.error "Page view tracking error: #{e.message}"
    # Fail silently - don't break user experience
  end
  
  def fetch_location_from_cache_or_api
    cache_key = "ip_location:#{request.remote_ip}"
    Rails.cache.fetch(cache_key, expires_in: 24.hours) do
      IpGeolocation.detect(request.remote_ip)
    end
  end
  
  def anonymize_ip(ip)
    Digest::SHA256.hexdigest("#{ip}#{Rails.application.credentials.secret_key_base}")
  end
  
  def skip_tracking?
    # Skip for admin users, bots, or specific paths
    request.path.start_with?('/api/') ||
    request.path.start_with?('/admin/') ||
    request.user_agent&.match?(/bot|crawler|spider/i)
  end
  
  def track_logged_in_users?
    false # Set to true if you want to track logged-in users
  end
end

# ============================================
# Add to ApplicationController
# ============================================
# app/controllers/application_controller.rb
class ApplicationController < ActionController::Base
  include PageViewTracking
  
  # ... rest of your code
end

# ============================================
# ROUTES
# ============================================
# config/routes.rb
Rails.application.routes.draw do
  namespace :api do
    # Analytics (admin only)
    namespace :analytics do
      get 'overview'
      get 'by_country'
      get 'by_city'
      get 'top_performers'
      get 'compare'
    end
    
    # Personalization (public)
    namespace :personalization do
      get 'content'
      get 'nearby_creators'
      get 'collaboration_suggestions'
    end
    
    # ... existing routes
  end
end
