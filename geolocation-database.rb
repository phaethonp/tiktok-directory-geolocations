# ============================================
# MIGRATION 1: Add geolocation to users
# ============================================
# rails generate migration AddGeolocationToUsers
class AddGeolocationToUsers < ActiveRecord::Migration[7.0]
  def change
    # Detected location (from IP at signup)
    add_column :users, :detected_city, :string
    add_column :users, :detected_country, :string
    add_column :users, :detected_country_code, :string
    add_column :users, :detected_latitude, :decimal, precision: 10, scale: 6
    add_column :users, :detected_longitude, :decimal, precision: 10, scale: 6
    add_column :users, :detected_timezone, :string
    
    # Whether detected location matches user-selected location
    add_column :users, :location_matches, :boolean, default: false
    
    # Add indexes for queries
    add_index :users, :country
    add_index :users, :city
    add_index :users, [:country, :city]
    add_index :users, :detected_country_code
  end
end

# ============================================
# MIGRATION 2: Create page_views table
# ============================================
# rails generate migration CreatePageViews
class CreatePageViews < ActiveRecord::Migration[7.0]
  def change
    create_table :page_views do |t|
      # Anonymized IP (hashed for privacy)
      t.string :ip_hash, null: false
      
      # Location data
      t.string :city
      t.string :country
      t.string :country_code, limit: 2
      t.decimal :latitude, precision: 10, scale: 6
      t.decimal :longitude, precision: 10, scale: 6
      t.string :timezone
      
      # Page info
      t.string :path
      t.text :referrer
      t.string :user_agent
      
      # Conversion tracking
      t.boolean :converted, default: false
      t.integer :user_id, index: true
      
      # Session tracking
      t.string :session_id
      
      t.timestamps
    end
    
    # Indexes for analytics queries
    add_index :page_views, :country
    add_index :page_views, :city
    add_index :page_views, [:country, :city]
    add_index :page_views, :country_code
    add_index :page_views, :converted
    add_index :page_views, :created_at
    add_index :page_views, [:country, :created_at]
    add_index :page_views, :ip_hash
  end
end

# ============================================
# MIGRATION 3: Create location_analytics table
# ============================================
# rails generate migration CreateLocationAnalytics
class CreateLocationAnalytics < ActiveRecord::Migration[7.0]
  def change
    create_table :location_analytics do |t|
      # Location
      t.string :country, null: false
      t.string :city
      t.string :country_code, limit: 2
      
      # Date for time-series analysis
      t.date :date, null: false
      
      # Metrics
      t.integer :page_views, default: 0
      t.integer :unique_visitors, default: 0
      t.integer :signups, default: 0
      t.integer :verified_signups, default: 0
      
      # Calculated fields
      t.decimal :signup_rate, precision: 5, scale: 2
      t.decimal :verification_rate, precision: 5, scale: 2
      
      t.timestamps
    end
    
    # Composite unique index
    add_index :location_analytics, [:country, :city, :date], unique: true, name: 'idx_location_date'
    add_index :location_analytics, :date
    add_index :location_analytics, :country
  end
end

# ============================================
# MIGRATION 4: Create ab_test_variants table
# ============================================
# rails generate migration CreateAbTestVariants
class CreateAbTestVariants < ActiveRecord::Migration[7.0]
  def change
    create_table :ab_test_variants do |t|
      # Test info
      t.string :test_name, null: false
      t.string :variant_name, null: false
      
      # Location targeting
      t.string :country
      t.string :city
      
      # Metrics
      t.integer :impressions, default: 0
      t.integer :clicks, default: 0
      t.integer :signups, default: 0
      
      # Calculated
      t.decimal :ctr, precision: 5, scale: 2  # Click-through rate
      t.decimal :conversion_rate, precision: 5, scale: 2
      
      t.boolean :active, default: true
      
      t.timestamps
    end
    
    add_index :ab_test_variants, [:test_name, :variant_name], unique: true
    add_index :ab_test_variants, :country
    add_index :ab_test_variants, :active
  end
end

# ============================================
# MODEL: PageView
# ============================================
# app/models/page_view.rb
class PageView < ApplicationRecord
  belongs_to :user, optional: true
  
  # Scopes for analytics
  scope :today, -> { where('created_at >= ?', Time.zone.now.beginning_of_day) }
  scope :this_week, -> { where('created_at >= ?', 7.days.ago) }
  scope :this_month, -> { where('created_at >= ?', 30.days.ago) }
  scope :converted, -> { where(converted: true) }
  scope :by_country, ->(country) { where(country: country) }
  scope :by_city, ->(city) { where(city: city) }
  
  # Analytics methods
  def self.conversion_rate
    return 0 if count.zero?
    (converted.count.to_f / count * 100).round(2)
  end
  
  def self.top_countries(limit = 10)
    group(:country)
      .count
      .sort_by { |_, count| -count }
      .first(limit)
      .to_h
  end
  
  def self.top_cities(limit = 20)
    group(:city, :country)
      .count
      .sort_by { |_, count| -count }
      .first(limit)
      .map { |(city, country), count| { city: city, country: country, views: count } }
  end
end

# ============================================
# MODEL: User (additions)
# ============================================
# app/models/user.rb
class User < ApplicationRecord
  # Existing associations...
  
  # Geolocation scopes
  scope :from_country, ->(country) { where(country: country) }
  scope :from_city, ->(city, country) { where(city: city, country: country) }
  scope :verified, -> { where(email_verified: true) }
  
  # Check if detected location matches user-selected location
  before_save :check_location_match
  
  # Find users near a location (within radius in km)
  def self.near(latitude, longitude, radius_km = 50)
    where.not(detected_latitude: nil, detected_longitude: nil)
      .select("*, calculate_distance(#{latitude}, #{longitude}, detected_latitude, detected_longitude) AS distance")
      .having('distance <= ?', radius_km)
      .order('distance ASC')
  end
  
  # Calculate distance to another user (in km)
  def distance_to(other_user)
    return nil if detected_latitude.nil? || other_user.detected_latitude.nil?
    
    LocationHelper.calculate_distance(
      detected_latitude, 
      detected_longitude,
      other_user.detected_latitude,
      other_user.detected_longitude
    )
  end
  
  private
  
  def check_location_match
    if city.present? && detected_city.present?
      self.location_matches = (
        city.downcase == detected_city.downcase &&
        country.downcase == detected_country.downcase
      )
    end
  end
end

# ============================================
# MODEL: LocationAnalytic
# ============================================
# app/models/location_analytic.rb
class LocationAnalytic < ApplicationRecord
  validates :country, :date, presence: true
  validates :date, uniqueness: { scope: [:country, :city] }
  
  # Update metrics for a specific location and date
  def self.update_for_date(country, city, date)
    analytic = find_or_initialize_by(
      country: country,
      city: city,
      date: date
    )
    
    # Get page views for this location/date
    page_views = PageView
      .where(country: country, city: city)
      .where('DATE(created_at) = ?', date)
    
    # Get unique visitors (unique IP hashes)
    unique_visitors = page_views.distinct.count(:ip_hash)
    
    # Get signups
    signups = User
      .where(country: country, city: city)
      .where('DATE(created_at) = ?', date)
      .count
    
    # Get verified signups
    verified = User
      .where(country: country, city: city, email_verified: true)
      .where('DATE(created_at) = ?', date)
      .count
    
    # Update metrics
    analytic.update!(
      page_views: page_views.count,
      unique_visitors: unique_visitors,
      signups: signups,
      verified_signups: verified,
      signup_rate: unique_visitors.zero? ? 0 : (signups.to_f / unique_visitors * 100).round(2),
      verification_rate: signups.zero? ? 0 : (verified.to_f / signups * 100).round(2)
    )
  end
  
  # Daily aggregation job
  def self.aggregate_yesterday
    yesterday = Date.yesterday
    
    # Get all unique location combinations from yesterday
    locations = PageView
      .where('DATE(created_at) = ?', yesterday)
      .distinct
      .pluck(:country, :city)
    
    locations.each do |country, city|
      update_for_date(country, city, yesterday)
    end
  end
end

# ============================================
# MODEL: AbTestVariant
# ============================================
# app/models/ab_test_variant.rb
class AbTestVariant < ApplicationRecord
  validates :test_name, :variant_name, presence: true
  
  # Record impression
  def record_impression!
    increment!(:impressions)
    update_rates
  end
  
  # Record click
  def record_click!
    increment!(:clicks)
    update_rates
  end
  
  # Record signup
  def record_signup!
    increment!(:signups)
    update_rates
  end
  
  # Get variant for a location
  def self.for_location(test_name, country, city = nil)
    variants = where(test_name: test_name, active: true, country: country)
    variants = variants.where(city: city) if city.present?
    variants.sample # Random assignment
  end
  
  private
  
  def update_rates
    self.ctr = impressions.zero? ? 0 : (clicks.to_f / impressions * 100).round(2)
    self.conversion_rate = clicks.zero? ? 0 : (signups.to_f / clicks * 100).round(2)
    save
  end
end

# ============================================
# HELPER: LocationHelper
# ============================================
# app/helpers/location_helper.rb
module LocationHelper
  # Calculate distance between two points using Haversine formula
  # Returns distance in kilometers
  def self.calculate_distance(lat1, lon1, lat2, lon2)
    return nil if [lat1, lon1, lat2, lon2].any?(&:nil?)
    
    rad_per_deg = Math::PI / 180
    earth_radius_km = 6371
    
    dlat_rad = (lat2 - lat1) * rad_per_deg
    dlon_rad = (lon2 - lon1) * rad_per_deg
    
    lat1_rad = lat1 * rad_per_deg
    lat2_rad = lat2 * rad_per_deg
    
    a = Math.sin(dlat_rad / 2) ** 2 +
        Math.cos(lat1_rad) * Math.cos(lat2_rad) *
        Math.sin(dlon_rad / 2) ** 2
    
    c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    
    (earth_radius_km * c).round(2)
  end
  
  # Format distance for display
  def self.format_distance(km)
    if km < 1
      "#{(km * 1000).round(0)} meters"
    elsif km < 10
      "#{km.round(1)} km"
    else
      "#{km.round(0)} km"
    end
  end
end

# ============================================
# DATABASE FUNCTION: Calculate distance in SQL
# ============================================
# Add to migration or run directly
class AddDistanceFunction < ActiveRecord::Migration[7.0]
  def up
    execute <<-SQL
      CREATE OR REPLACE FUNCTION calculate_distance(
        lat1 DECIMAL, lon1 DECIMAL,
        lat2 DECIMAL, lon2 DECIMAL
      ) RETURNS DECIMAL AS $$
      DECLARE
        rad_per_deg DECIMAL := 0.017453292519943295;
        earth_radius_km DECIMAL := 6371.0;
        dlat_rad DECIMAL;
        dlon_rad DECIMAL;
        a DECIMAL;
        c DECIMAL;
      BEGIN
        dlat_rad := (lat2 - lat1) * rad_per_deg;
        dlon_rad := (lon2 - lon1) * rad_per_deg;
        
        a := SIN(dlat_rad / 2) ^ 2 +
             COS(lat1 * rad_per_deg) * COS(lat2 * rad_per_deg) *
             SIN(dlon_rad / 2) ^ 2;
        
        c := 2 * ATAN2(SQRT(a), SQRT(1 - a));
        
        RETURN ROUND((earth_radius_km * c)::numeric, 2);
      END;
      $$ LANGUAGE plpgsql IMMUTABLE;
    SQL
  end
  
  def down
    execute "DROP FUNCTION IF EXISTS calculate_distance;"
  end
end
