-- Nfs l-table li kant f Supabase (customers), bla RLS/policies
-- (dok kanu khassin b Supabase, daba l-API hiya li katḥkm).

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  face_shape text NOT NULL CHECK (face_shape IN ('Round', 'Square', 'Oval', 'Heart', 'Oblong', 'Diamond')),
  confidence numeric DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  photo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at DESC);
