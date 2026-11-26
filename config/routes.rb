Rails.application.routes.draw do
  get "/up", to: proc { [200, { "content-type" => "text/plain" }, ["ok"]] }

  namespace :api do
    resources :employees, only: %i[index show create update destroy]
    get "insights", to: "insights#show"
    get "metadata", to: "metadata#show"
  end
end
