CREATE TABLE IF NOT EXISTS forms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'My Form',
  fields JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

INSERT INTO forms (id, title, fields)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'My Form',
  '{
    "field1": {"id": "field1", "type": "text", "label": "Name"},
    "field2": {"id": "field2", "type": "email", "label": "Email"}
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE forms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all operations on forms" ON forms;
DROP POLICY IF EXISTS "Allow public read on forms" ON forms;
DROP POLICY IF EXISTS "Allow authenticated write on forms" ON forms;

CREATE POLICY "Allow public read on forms"
ON forms
FOR SELECT
USING (true);

CREATE POLICY "Allow authenticated write on forms"
ON forms
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


DROP TRIGGER IF EXISTS update_forms_updated_at ON forms;

CREATE TRIGGER update_forms_updated_at
BEFORE UPDATE ON forms
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();


CREATE TABLE IF NOT EXISTS form_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  form_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);


ALTER TABLE form_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all operations on form_submissions" ON form_submissions;
DROP POLICY IF EXISTS "Allow public insert on form_submissions" ON form_submissions;
DROP POLICY IF EXISTS "Allow authenticated read on form_submissions" ON form_submissions;

CREATE POLICY "Allow public insert on form_submissions"
ON form_submissions
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow authenticated read on form_submissions"
ON form_submissions
FOR SELECT
USING (auth.role() = 'authenticated');


CREATE INDEX IF NOT EXISTS idx_form_submissions_form_id ON form_submissions(form_id);
CREATE INDEX IF NOT EXISTS idx_form_submissions_created_at ON form_submissions(created_at);

