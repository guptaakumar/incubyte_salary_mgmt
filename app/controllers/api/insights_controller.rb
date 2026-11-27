module Api
  class InsightsController < ApplicationController
    def show
      country = params.require(:country)
      employees = Employee.where(country: country)
      employees = employees.where(job_title: params[:job_title]) if params[:job_title].present?

      salary_summary = employees.group(:currency_code).pluck(
        :currency_code,
        Arel.sql("COUNT(*)"),
        Arel.sql("MIN(salary)"),
        Arel.sql("MAX(salary)"),
        Arel.sql("AVG(salary)")
      ).map do |currency_code, headcount, minimum, maximum, average|
        {
          currency_code: currency_code,
          headcount: headcount,
          minimum_salary: minimum.to_f,
          maximum_salary: maximum.to_f,
          average_salary: average.to_f.round(2)
        }
      end

      title_averages = employees.group(:job_title, :currency_code)
        .order(:job_title, :currency_code)
        .average(:salary)
        .map do |(job_title, currency_code), average|
          {
            job_title: job_title,
            currency_code: currency_code,
            average_salary: average.to_f.round(2)
          }
        end

      if params[:job_title].present?
        title_averages.select! { |row| row[:job_title] == params[:job_title] }
      end

      render json: {
        country: country,
        total_employees: employees.count,
        salary_summary: salary_summary,
        job_title_averages: title_averages
      }
    end
  end
end
