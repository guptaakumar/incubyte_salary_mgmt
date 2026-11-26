require "test_helper"

class EmployeeTest < ActiveSupport::TestCase
  test "requires a valid currency code and non-negative salary" do
    employee = Employee.new(
      employee_number: "EMP00001",
      full_name: "Alex Morgan",
      job_title: "Engineer",
      country: "Canada",
      currency_code: "CAD",
      salary: 90_000
    )

    assert employee.valid?

    employee.currency_code = "cad"
    employee.salary = -1

    assert_not employee.valid?
    assert_includes employee.errors.attribute_names, :currency_code
    assert_includes employee.errors.attribute_names, :salary
  end
end
