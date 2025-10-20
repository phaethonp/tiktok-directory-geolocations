# ============================================
# JOB: DailyLocationAggregationJob
# ============================================
# app/jobs/daily_location_aggregation_job.rb
class DailyLocationAggregationJob < ApplicationJob
  queue_as :default
  
  def perform
    Rails.logger.info "Starting daily location aggregation..."
    
    LocationAnalytic.aggregate_yesterday
    
    Rails.logger.info "Daily location aggregation complete"
  rescue => e
    Rails.logger.error "Location aggregation failed: #{e.message}"
    Rails.logger.error e.backtrace.join("\n")
    raise
  end
end

# ============================================
# JOB: WeeklyLocationReportJob
# ============================================
# app/jobs/weekly_location_report_job.rb
class WeeklyLocationReportJob < ApplicationJob
  queue_as :default
  
  def perform
    report = generate_weekly_report
    
    # Send to admin emails
    AdminMailer.weekly_location_report(report).deliver_now
    
    # Store report
    Report.create!(
      name: 'Weekly Location Analytics',
      data: report,
      report_type: 'location',
      generated_at: Time.now
    )
  end
  
  private
  
  def generate_weekly_report
    date_range = 7.days.ago..Time.now
    
    {
      period: "#{7.days.ago.to_date} to #{Date.today}",
      summary: LocationAnalyticsService.summary_stats(date_range),
      top_countries: LocationAnalyticsService.country_breakdown(date_range).first(5),
      top_cities: LocationAnalyticsService.city_breakdown(date_range, 10),
      best_performers: LocationAnalyticsService.top_performing_locations(date_range, 5),
      growth_highlights: growth_highlights(date_range)
    }
  end
  
  def growth_highlights(date_range)
    this_week = LocationAnalyticsService.summary_stats(date_range)
    last_week = LocationAnalyticsService.summary_stats((date_range.begin - 7.days)..(date_range.end - 7.days))
    
    {
      signup_growth: calculate_growth(this_week[:total_signups], last_week[:total_signups]),
      visitor_growth: calculate_growth(this_week[:total_visitors], last_week[:total_visitors]),
      verification_rate_change: this_week[:global_verification_rate] - last_week[:global_verification_rate]
    }
  end
  
  def calculate_growth(current, previous)
    return 0 if previous.zero?
    ((current - previous).to_f / previous * 100).round(2)
  end
end

# ============================================
# SCHEDULER: Setup (using whenever gem or similar)
# ============================================
# config/schedule.rb (if using whenever gem)
# Run: whenever --update-crontab

# Daily aggregation at 1 AM
every 1.day, at: '1:00 am' do
  runner "DailyLocationAggregationJob.perform_later"
end

# Weekly report every Monday at 9 AM
every :monday, at: '9:00 am' do
  runner "WeeklyLocationReportJob.perform_later"
end

# ============================================
# MAILER: AdminMailer
# ============================================
# app/mailers/admin_mailer.rb
class AdminMailer < ApplicationMailer
  def weekly_location_report(report)
    @report = report
    
    mail(
      to: ENV['ADMIN_EMAILS']&.split(',') || 'admin@boostt.io',
      subject: "Weekly Location Analytics Report - #{Date.today}"
    )
  end
end

# ============================================
# VIEW: Weekly Report Email
# ============================================
# app/views/admin_mailer/weekly_location_report.html.erb
<h1>Weekly Location Analytics Report</h1>
<p><strong>Period:</strong> <%= @report[:period] %></p>

<h2>Summary</h2>
<ul>
  <li>Total Visitors: <%= number_with_delimiter(@report[:summary][:total_visitors]) %></li>
  <li>Total Signups: <%= number_with_delimiter(@report[:summary][:total_signups]) %></li>
  <li>Signup Rate: <%= @report[:summary][:global_signup_rate] %>%</li>
  <li>Verification Rate: <%= @report[:summary][:global_verification_rate] %>%</li>
  <li>Countries: <%= @report[:summary][:unique_countries] %></li>
  <li>Cities: <%= @report[:summary][:unique_cities] %></li>
</ul>

<h2>Growth</h2>
<ul>
  <li>Signup Growth: <%= @report[:growth_highlights][:signup_growth] %>%</li>
  <li>Visitor Growth: <%= @report[:growth_highlights][:visitor_growth] %>%</li>
</ul>

<h2>Top Countries</h2>
<table>
  <tr>
    <th>Country</th>
    <th>Visitors</th>
    <th>Signups</th>
    <th>Signup Rate</th>
  </tr>
  <% @report[:top_countries].each do |country| %>
    <tr>
      <td><%= country[:country] %></td>
      <td><%= number_with_delimiter(country[:visitors]) %></td>
      <td><%= number_with_delimiter(country[:signups]) %></td>
      <td><%= country[:signup_rate] %>%</td>
    </tr>
  <% end %>
</table>

<h2>Top Cities</h2>
<table>
  <tr>
    <th>City</th>
    <th>Country</th>
    <th>Visitors</th>
    <th>Signups</th>
    <th>Signup Rate</th>
  </tr>
  <% @report[:top_cities].each do |city| %>
    <tr>
      <td><%= city[:city] %></td>
      <td><%= city[:country] %></td>
      <td><%= number_with_delimiter(city[:visitors]) %></td>
      <td><%= number_with_delimiter(city[:signups]) %></td>
      <td><%= city[:signup_rate] %>%</td>
    </tr>
  <% end %>
</table>

<h2>Best Performers (Highest Conversion)</h2>
<table>
  <tr>
    <th>Location</th>
    <th>Signup Rate</th>
    <th>Signups</th>
  </tr>
  <% @report[:best_performers].each do |location| %>
    <tr>
      <td><%= location[:city] %>, <%= location[:country] %></td>
      <td><%= location[:signup_rate] %>%</td>
      <td><%= location[:signups] %></td>
    </tr>
  <% end %>
</table>
