ActiveRecord::Schema[7.2].define(version: 2026_11_26_000000) do
  enable_extension "plpgsql"

  create_table "employees", force: :cascade do |t|
    t.string "employee_number", null: false
    t.string "full_name", null: false
    t.string "job_title", null: false
    t.string "department"
    t.string "country", null: false
    t.decimal "salary", precision: 12, scale: 2, null: false
    t.string "currency_code", limit: 3, null: false
    t.date "hire_date"
    t.string "email"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["country"], name: "index_employees_on_country"
    t.index ["country", "job_title"], name: "index_employees_on_country_and_job_title"
    t.index ["employee_number"], name: "index_employees_on_employee_number", unique: true
    t.index ["job_title"], name: "index_employees_on_job_title"
  end
end
