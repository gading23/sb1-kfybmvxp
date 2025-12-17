/*
  # Seed Initial Categories

  1. Data
    - Insert 3 initial categories: Teknologi, Pendidikan, and Literasi
    - These categories match the navigation structure of the application
  
  2. Notes
    - Uses INSERT ... ON CONFLICT DO NOTHING to safely run multiple times
    - Categories are needed for the application navigation to work properly
*/

INSERT INTO categories (name, slug) VALUES
  ('Teknologi', 'teknologi'),
  ('Pendidikan', 'pendidikan'),
  ('Literasi', 'literasi')
ON CONFLICT (slug) DO NOTHING;