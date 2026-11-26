require "date"

employee_count = 10_000
batch_size = 1_000
first_names = File.readlines(Rails.root.join("db", "first_names.txt"), chomp: true).reject(&:blank?)
last_names = File.readlines(Rails.root.join("db", "last_names.txt"), chomp: true).reject(&:blank?)

raise "Name lists must not be empty" if first_names.empty? || last_names.empty?

countries = [
  ["United States", "USD"],
  ["Canada", "CAD"],
  ["United Kingdom", "GBP"],
  ["India", "INR"],
  ["Australia", "AUD"]
].freeze
roles = [
  ["Software Engineer", "Engineering"],
  ["Senior Software Engineer", "Engineering"],
  ["Product Manager", "Product"],
  ["HR Manager", "People"],
  ["Data Analyst", "Analytics"],
  ["Sales Representative", "Sales"],
  ["Finance Analyst", "Finance"],
  ["UX Designer", "Design"]
].freeze
base_salary = [72_000, 98_000, 90_000, 65_000, 78_000]
now = Time.current

Employee.transaction do
  (0...employee_count).step(batch_size) do |offset|
    rows = (offset...[offset + batch_size, employee_count].min).map do |index|
      country_index = index % countries.length
      job_title, department = roles[(index / countries.length) % roles.length]
      salary = base_salary[country_index] + ((index * 7919) % 55_000)

      {
        employee_number: format("EMP%05d", index + 1),
        full_name: "#{first_names[index % first_names.length]} #{last_names[(index * 37) % last_names.length]}",
        job_title: job_title,
        department: department,
        country: countries[country_index][0],
        salary: salary,
        currency_code: countries[country_index][1],
        hire_date: Date.new(2017, 1, 1) + ((index * 13) % 3_500),
        email: "employee#{index + 1}@example.org",
        created_at: now,
        updated_at: now
      }
    end

    Employee.upsert_all(rows, unique_by: :index_employees_on_employee_number)
  end
end

puts "Seeded #{employee_count} employees in batches of #{batch_size}."
