module Api
  class MetadataController < ApplicationController
    def show
      render json: {
        countries: Employee.distinct.order(:country).pluck(:country),
        job_titles: Employee.distinct.order(:job_title).pluck(:job_title)
      }
    end
  end
end
