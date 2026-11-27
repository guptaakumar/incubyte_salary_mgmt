require_relative "boot"

require "rails"
require "active_model/railtie"
require "active_record/railtie"
require "action_controller/railtie"
require "action_view/railtie"
require "rails/test_unit/railtie"

Bundler.require(*Rails.groups)

module SalaryManagement
  class Application < Rails::Application
    config.load_defaults 8.1
    config.api_only = true
    config.eager_load_paths << Rails.root.join("app", "services")
    config.secret_key_base = ENV.fetch(
      "SECRET_KEY_BASE",
      "development-only-secret-key-for-salary-management-application"
    )
    config.active_record.schema_format = :ruby
    config.generators.system_tests = nil
  end
end
