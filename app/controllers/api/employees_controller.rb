module Api
  class EmployeesController < ApplicationController
    EMPLOYEE_FIELDS = %i[
      id employee_number full_name job_title department country salary currency_code hire_date email
    ].freeze
    PERMITTED_FIELDS = EMPLOYEE_FIELDS - [:id]

    def index
      employees = Employee.all
      employees = employees.where(country: params[:country]) if params[:country].present?
      employees = employees.where(job_title: params[:job_title]) if params[:job_title].present?
      employees = employees.search(params[:q])

      total_count = employees.count
      per_page = params.fetch(:per_page, 25).to_i.clamp(1, 100)
      total_pages = (total_count.to_f / per_page).ceil
      page = params.fetch(:page, 1).to_i.clamp(1, [total_pages, 1].max)

      render json: {
        employees: employees.order(:full_name, :id)
          .limit(per_page)
          .offset((page - 1) * per_page)
          .map { |employee| employee_json(employee) },
        meta: {
          page: page,
          per_page: per_page,
          total_count: total_count,
          total_pages: total_pages
        }
      }
    end

    def show
      render json: employee_json(Employee.find(params[:id]))
    end

    def create
      employee = Employee.new(employee_params)

      if employee.save
        render json: employee_json(employee), status: :created
      else
        render json: { errors: employee.errors.to_hash }, status: :unprocessable_entity
      end
    end

    def update
      employee = Employee.find(params[:id])

      if employee.update(employee_params)
        render json: employee_json(employee)
      else
        render json: { errors: employee.errors.to_hash }, status: :unprocessable_entity
      end
    end

    def destroy
      Employee.find(params[:id]).destroy!
      head :no_content
    end

    private

    def employee_params
      params.require(:employee).permit(*PERMITTED_FIELDS)
    end

    def employee_json(employee)
      employee.as_json(only: EMPLOYEE_FIELDS).tap do |attributes|
        attributes["salary"] = employee.salary.to_f
      end
    end
  end
end
