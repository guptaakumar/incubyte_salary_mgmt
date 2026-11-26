class CreateEmployees < ActiveRecord::Migration[7.2]
  def change
    create_table :employees do |t|
      t.string :employee_number, null: false
      t.string :full_name, null: false
      t.string :job_title, null: false
      t.string :department
      t.string :country, null: false
      t.decimal :salary, precision: 12, scale: 2, null: false
      t.string :currency_code, limit: 3, null: false
      t.date :hire_date
      t.string :email

      t.timestamps
    end

    add_index :employees, :employee_number, unique: true
    add_index :employees, %i[country job_title]
    add_index :employees, :country
    add_index :employees, :job_title
  end
end
