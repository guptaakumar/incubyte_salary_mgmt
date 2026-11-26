class Employee < ApplicationRecord
  validates :employee_number, presence: true, uniqueness: true
  validates :full_name, presence: true, length: { maximum: 120 }
  validates :job_title, :country, :currency_code, presence: true
  validates :job_title, :country, length: { maximum: 100 }
  validates :currency_code, format: { with: /\A[A-Z]{3}\z/ }
  validates :salary, numericality: { greater_than_or_equal_to: 0 }

  def self.search(query)
    return all if query.blank?

    pattern = "%#{sanitize_sql_like(query.strip)}%"
    where(
      "full_name ILIKE :pattern OR employee_number ILIKE :pattern " \
      "OR job_title ILIKE :pattern OR department ILIKE :pattern OR email ILIKE :pattern",
      pattern: pattern
    )
  end
end
