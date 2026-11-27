require "test_helper"

module Api
  class EmployeesControllerTest < ActionDispatch::IntegrationTest
    setup do
      @employee = Employee.create!(
        employee_number: "EMP00001",
        full_name: "Alex Morgan",
        job_title: "Software Engineer",
        department: "Engineering",
        country: "Canada",
        salary: 90_000,
        currency_code: "CAD",
        hire_date: Date.new(2022, 1, 15),
        email: "alex@example.org"
      )
    end

    test "lists employees with pagination metadata and filters" do
      get api_employees_url, params: { country: "Canada", q: "alex", per_page: 1 }

      assert_response :success
      response_body = response.parsed_body
      assert_equal 1, response_body.dig("meta", "total_count")
      assert_equal "Alex Morgan", response_body.dig("employees", 0, "full_name")
      assert_equal 90_000.0, response_body.dig("employees", 0, "salary")
    end

    test "clamps a page beyond the last result to the last page" do
      get api_employees_url, params: { page: 10 }

      assert_response :success
      assert_equal 1, response.parsed_body.dig("meta", "page")
      assert_equal 1, response.parsed_body.fetch("employees").length
    end

    test "creates, updates, and deletes an employee" do
      assert_difference("Employee.count", 1) do
        post api_employees_url, params: {
          employee: {
            employee_number: "EMP00002",
            full_name: "Jamie Lee",
            job_title: "Designer",
            country: "Canada",
            salary: 80_000,
            currency_code: "CAD"
          }
        }, as: :json
      end

      assert_response :created
      employee_id = response.parsed_body.fetch("id")

      patch api_employee_url(employee_id), params: {
        employee: { job_title: "Senior Designer" }
      }, as: :json
      assert_response :success
      assert_equal "Senior Designer", response.parsed_body.fetch("job_title")

      assert_difference("Employee.count", -1) do
        delete api_employee_url(employee_id)
      end
      assert_response :no_content
    end

    test "returns validation errors for invalid employees" do
      post api_employees_url, params: {
        employee: {
          employee_number: "EMP00002",
          full_name: "",
          job_title: "Designer",
          country: "Canada",
          salary: -1,
          currency_code: "CAD"
        }
      }, as: :json

      assert_response :unprocessable_entity
      assert_includes response.parsed_body.fetch("errors").keys, "full_name"
      assert_includes response.parsed_body.fetch("errors").keys, "salary"
    end

    test "summarizes salary by currency and job title" do
      Employee.create!(
        employee_number: "EMP00002",
        full_name: "Jordan Lee",
        job_title: "Software Engineer",
        country: "Canada",
        salary: 110_000,
        currency_code: "CAD"
      )

      get api_insights_url, params: { country: "Canada", job_title: "Software Engineer" }

      assert_response :success
      result = response.parsed_body
      assert_equal 2, result.fetch("total_employees")
      assert_equal 100_000.0, result.dig("salary_summary", 0, "average_salary")
      assert_equal 1, result.fetch("job_title_averages").length
      assert_equal "CAD", result.dig("job_title_averages", 0, "currency_code")
    end

    test "applies the job title filter to salary insights" do
      Employee.create!(
        employee_number: "EMP00002",
        full_name: "Jordan Lee",
        job_title: "Designer",
        country: "Canada",
        salary: 70_000,
        currency_code: "CAD"
      )

      get api_insights_url, params: { country: "Canada", job_title: "Software Engineer" }

      assert_response :success
      result = response.parsed_body
      assert_equal 1, result.fetch("total_employees")
      assert_equal 90_000.0, result.dig("salary_summary", 0, "average_salary")
      assert_equal "Software Engineer", result.dig("job_title_averages", 0, "job_title")
    end
  end
end
