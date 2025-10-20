# ============================================
# FILE: config/routes.rb
# ============================================
Rails.application.routes.draw do
  namespace :api do
    get 'location', to: 'locations#detect'
    post 'signup', to: 'signups#create'
    get 'verify', to: 'verifications#verify'
  end
end

# ============================================
# FILE: app/controllers/api/locations_controller.rb
# ============================================
class Api::LocationsController < ApplicationController
  skip_before_action :verify_authenticity_token
  
  def detect
    # Get user's IP address
    user_ip = request.remote_ip
    
    # In development, request.remote_ip might be 127.0.0.1
    # For testing, you can override or use a real IP
    user_ip = '8.8.8.8' if user_ip == '127.0.0.1' && Rails.env.development?
    
    # Check cache first (24 hour TTL)
    cache_key = "ip_location:#{user_ip}"
    cached_location = Rails.cache.read(cache_key)
    
    if cached_location
      Rails.logger.info "Location cache hit for IP: #{user_ip}"
      render json: cached_location
      return
    end
    
    # Call ipapi.co API
    begin
      location_data = IpGeolocation.detect(user_ip)
      
      # Cache the result for 24 hours
      Rails.cache.write(cache_key, location_data, expires_in: 24.hours)
      
      render json: location_data
      
    rescue => e
      Rails.logger.error "IP geolocation error: #{e.message}"
      
      # Fallback to default location
      fallback_data = {
        city: 'Athens',
        country_name: 'Greece',
        country_code: 'GR',
        detected: false,
        error: 'Location detection unavailable'
      }
      
      render json: fallback_data
    end
  end
end

# ============================================
# FILE: app/services/ip_geolocation.rb
# ============================================
require 'net/http'
require 'json'

class IpGeolocation
  API_URL = 'https://ipapi.co'
  
  def self.detect(ip_address)
    begin
      # Build URL
      uri = URI("#{API_URL}/#{ip_address}/json/")
      
      # Make request with timeout
      response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, read_timeout: 5) do |http|
        request = Net::HTTP::Get.new(uri)
        http.request(request)
      end
      
      unless response.is_a?(Net::HTTPSuccess)
        Rails.logger.error "ipapi.co error: #{response.code} - #{response.body}"
        return fail_open_response
      end
      
      data = JSON.parse(response.body, symbolize_names: true)
      
      # Check for API errors or rate limiting
      if data[:error]
        Rails.logger.error "ipapi.co API error: #{data[:reason]}"
        return fail_open_response
      end
      
      # Return normalized response
      {
        ip: data[:ip],
        city: data[:city],
        region: data[:region],
        country: data[:country_name],
        country_code: data[:country_code],
        continent: data[:continent_code],
        latitude: data[:latitude],
        longitude: data[:longitude],
        timezone: data[:timezone],
        currency: data[:currency],
        detected: true
      }
      
    rescue Net::ReadTimeout => e
      Rails.logger.error "ipapi.co timeout: #{e.message}"
      fail_open_response
    rescue => e
      Rails.logger.error "IP geolocation error: #{e.message}"
      Rails.logger.error e.backtrace.join("\n")
      fail_open_response
    end
  end
  
  private
  
  # Fail open - return default location if API fails
  def self.fail_open_response
    {
      city: 'Athens',
      country: 'Greece',
      country_code: 'GR',
      detected: false,
      error: 'Location detection unavailable'
    }
  end
end

# ============================================
# FILE: app/controllers/api/signups_controller.rb
# ============================================
class Api::SignupsController < ApplicationController
  skip_before_action :verify_authenticity_token
  
  def create
    # Extract parameters
    email = params[:email]
    country = params[:country]
    city = params[:city]
    category = params[:category]
    tiktok_data = params[:tiktok_data]
    
    # Validate required fields
    if email.blank? || country.blank? || city.blank? || category.blank?
      render json: { 
        success: false, 
        error: 'Missing required fields' 
      }, status: 400
      return
    end
    
    # Validate email with Abstract API
    email_validation = EmailValidator.validate(email)
    
    unless email_validation[:valid]
      render json: {
        success: false,
        error: email_validation[:errors].first[:message],
        suggestion: email_validation[:suggestion],
        field: 'email'
      }, status: 400
      return
    end
    
    # Check for duplicate TikTok account
    existing_account = User.find_by(tiktok_username: tiktok_data[:username])
    
    if existing_account
      render json: {
        success: false,
        type: 'account_exists',
        error: "This TikTok account (@#{tiktok_data[:username]}) is already registered.",
        action: 'login'
      }, status: 409
      return
    end
    
    # Check for duplicate email
    existing_email = User.find_by(email: email)
    
    if existing_email
      render json: {
        success: false,
        type: 'email_exists',
        error: "This email address is already in use.",
        action: 'login'
      }, status: 409
      return
    end
    
    # Generate verification token
    verification_token = SecureRandom.urlsafe_base64(32)
    
    # Create user
    user = User.create!(
      email: email,
      country: country,
      city: city,
      category: category,
      tiktok_username: tiktok_data[:username],
      tiktok_id: tiktok_data[:tiktok_id],
      display_name: tiktok_data[:display_name],
      avatar: tiktok_data[:avatar],
      bio: tiktok_data[:bio],
      followers: tiktok_data[:followers],
      following: tiktok_data[:following],
      likes: tiktok_data[:likes],
      videos: tiktok_data[:videos],
      verified: tiktok_data[:verified],
      email_verified: false,
      email_quality_score: email_validation[:metadata][:quality_score],
      verification_token: verification_token,
      verification_sent_at: Time.now
    )
    
    # Send verification email
    UserMailer.verification_email(user).deliver_later
    
    # Return success
    render json: {
      success: true,
      message: 'Account created! Please check your email to verify.'
    }, status: 201
    
  rescue ActiveRecord::RecordInvalid => e
    render json: {
      success: false,
      error: e.message
    }, status: 422
  rescue => e
    Rails.logger.error "Signup error: #{e.message}"
    Rails.logger.error e.backtrace.join("\n")
    
    render json: {
      success: false,
      error: 'An unexpected error occurred. Please try again.'
    }, status: 500
  end
end

# ============================================
# FILE: app/services/email_validator.rb
# ============================================
require 'net/http'
require 'json'

class EmailValidator
  ABSTRACT_API_KEY = ENV['ABSTRACT_API_KEY']
  API_URL = 'https://emailvalidation.abstractapi.com/v1/'
  
  def self.validate(email)
    begin
      # Make API request
      uri = URI(API_URL)
      uri.query = URI.encode_www_form({
        api_key: ABSTRACT_API_KEY,
        email: email
      })
      
      response = Net::HTTP.get_response(uri)
      
      unless response.is_a?(Net::HTTPSuccess)
        Rails.logger.error "Abstract API error: #{response.code} - #{response.body}"
        return fail_open_response
      end
      
      data = JSON.parse(response.body, symbolize_names: true)
      
      # Check for API errors
      if data[:error]
        Rails.logger.error "Abstract API error: #{data[:error]}"
        return fail_open_response
      end
      
      # Build validation result
      result = {
        valid: true,
        errors: [],
        warnings: [],
        suggestion: data[:autocorrect].presence,
        metadata: {
          quality_score: data[:quality_score],
          is_free_email: data[:is_free_email]&.dig(:value),
          is_disposable: data[:is_disposable_email]&.dig(:value),
          is_role: data[:is_role_email]&.dig(:value),
          deliverability: data[:deliverability]
        }
      }
      
      # Critical validation checks
      if data[:is_disposable_email]&.dig(:value) == true
        result[:valid] = false
        result[:errors] << {
          field: 'email',
          message: 'Temporary email addresses are not allowed. Please use a permanent email address like Gmail, Outlook, or your personal/work email.'
        }
      end
      
      if data[:is_role_email]&.dig(:value) == true
        result[:valid] = false
        result[:errors] << {
          field: 'email',
          message: 'Please use a personal email address, not a generic company address (like info@, admin@, support@).'
        }
      end
      
      if data[:deliverability] == 'UNDELIVERABLE'
        result[:valid] = false
        result[:errors] << {
          field: 'email',
          message: 'This email address does not exist or cannot receive emails. Please check for typos.'
        }
      end
      
      if data[:is_valid_format]&.dig(:value) == false
        result[:valid] = false
        result[:errors] << {
          field: 'email',
          message: 'Please enter a valid email address.'
        }
      end
      
      # Warnings (don't block signup)
      if data[:is_catchall_email]&.dig(:value) == true
        result[:warnings] << {
          field: 'email',
          message: 'This domain accepts all emails. We cannot verify if this specific address exists.'
        }
      end
      
      if data[:quality_score] && data[:quality_score] < 0.7
        result[:warnings] << {
          field: 'email',
          message: 'This email address may have issues receiving emails.'
        }
      end
      
      result
      
    rescue => e
      Rails.logger.error "Email validation error: #{e.message}"
      Rails.logger.error e.backtrace.join("\n")
      return fail_open_response
    end
  end
  
  private
  
  # Fail open - allow signup if API fails
  # Better to allow a few bad emails than block all signups
  def self.fail_open_response
    {
      valid: true,
      errors: [],
      warnings: [{
        field: 'email',
        message: 'Unable to fully validate email. Proceeding with signup.'
      }],
      metadata: {}
    }
  end
end

# ============================================
# FILE: app/controllers/api/verifications_controller.rb
# ============================================
class Api::VerificationsController < ApplicationController
  skip_before_action :verify_authenticity_token
  
  def verify
    token = params[:token]
    email = params[:email]
    
    if token.blank?
      redirect_to "#{ENV['FRONTEND_URL']}/verify/error?reason=invalid_token"
      return
    end
    
    user = User.find_by(verification_token: token, email: email)
    
    if user.nil?
      redirect_to "#{ENV['FRONTEND_URL']}/verify/error?reason=invalid_token"
      return
    end
    
    if user.email_verified
      redirect_to "#{ENV['FRONTEND_URL']}/verify/already_verified"
      return
    end
    
    # Check if token expired (24 hours)
    if user.verification_sent_at < 24.hours.ago
      redirect_to "#{ENV['FRONTEND_URL']}/verify/error?reason=expired"
      return
    end
    
    # Verify email
    user.update!(
      email_verified: true,
      email_verified_at: Time.now,
      verification_token: nil
    )
    
    # Redirect to success page
    redirect_to "#{ENV['FRONTEND_URL']}/verify/success?username=#{user.tiktok_username}"
  end
end

# ============================================
# FILE: app/mailers/user_mailer.rb
# ============================================
class UserMailer < ApplicationMailer
  default from: 'Boostt <noreply@boostt.io>'
  
  def verification_email(user)
    @user = user
    @verification_url = "#{ENV['API_URL']}/api/verify?token=#{user.verification_token}&email=#{CGI.escape(user.email)}"
    
    mail(
      to: user.email,
      subject: '✅ Verify your email - Boostt'
    )
  end
end

# ============================================
# FILE: app/views/user_mailer/verification_email.html.erb
# ============================================
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email - Boostt</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #6366f1 100%); padding: 40px; text-align: center;">
              <h1 style="color: #ffffff; font-size: 32px; margin: 0 0 10px 0;">Boostt</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 0;">Greek TikTok Creators Directory</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="font-size: 24px; color: #111827; margin: 0 0 10px 0;">Hey <%= @user.display_name %>! 👋</h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0;">
                Your TikTok profile is ready to go live in the Athens directory! 🎉
              </p>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                <strong>One last step:</strong> Click the button below to verify your email address and activate your profile.
              </p>
              
              <!-- Benefits -->
              <div style="background-color: #f9fafb; border-left: 4px solid #ec4899; padding: 20px; margin: 0 0 30px 0;">
                <p style="font-weight: bold; color: #111827; margin: 0 0 15px 0;">✨ What you'll unlock after verification:</p>
                <p style="margin: 0 0 10px 0; color: #4b5563;"><span style="color: #ec4899;">💬</span> <strong>Direct messaging</strong> with 1,247+ creators in Athens</p>
                <p style="margin: 0 0 10px 0; color: #4b5563;"><span style="color: #ec4899;">💼</span> <strong>Brand collaboration alerts</strong> when opportunities match your profile</p>
                <p style="margin: 0 0 10px 0; color: #4b5563;"><span style="color: #ec4899;">🔍</span> <strong>Premium directory placement</strong> - appear higher in search results</p>
                <p style="margin: 0; color: #4b5563;"><span style="color: #ec4899;">📊</span> <strong>Profile analytics</strong> - see who's viewing your listing</p>
              </div>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="<%= @verification_url %>" style="display: inline-block; background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Verify My Email
                </a>
              </div>
              
              <!-- Expiry Notice -->
              <div style="background-color: #fef3c7; border: 1px solid #fbbf24; border-radius: 6px; padding: 12px; margin: 20px 0;">
                <p style="font-size: 14px; color: #92400e; margin: 0;">
                  ⏰ <strong>This link expires in 24 hours</strong> for security reasons. Make sure to verify soon!
                </p>
              </div>
              
              <!-- Alternative Link -->
              <div style="margin-top: 20px;">
                <p style="font-size: 14px; color: #6b7280; margin: 0 0 10px 0;"><strong>Button not working?</strong></p>
                <p style="font-size: 12px; color: #6b7280; word-break: break-all; margin: 0;">
                  Copy and paste this link: <%= @verification_url %>
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center;">
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 20px 0;">
                You're receiving this email because you signed up for the Boostt TikTok Creators Directory.
              </p>
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 15px 0;">
                <strong>Your profile:</strong> <a href="<%= ENV['FRONTEND_URL'] %>/creator/<%= @user.tiktok_username %>" style="color: #ec4899; text-decoration: none;">boostt.io/creator/<%= @user.tiktok_username %></a>
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                Boostt • Athens, Greece
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>

# ============================================
# FILE: db/migrate/XXXXXX_create_users.rb
# ============================================
class CreateUsers < ActiveRecord::Migration[7.0]
  def change
    create_table :users do |t|
      # Authentication
      t.string :email, null: false
      t.boolean :email_verified, default: false
      t.datetime :email_verified_at
      t.string :verification_token
      t.datetime :verification_sent_at
      t.decimal :email_quality_score, precision: 3, scale: 2
      
      # Location
      t.string :country, null: