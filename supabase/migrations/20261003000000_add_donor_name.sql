-- Add donor_name column to donation_requests
ALTER TABLE donation_requests ADD COLUMN donor_name TEXT;

-- Add validation trigger to ensure name exists if not anonymous
CREATE OR REPLACE FUNCTION validate_donation_request_name()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.anonymous = false AND (NEW.donor_name IS NULL OR TRIM(NEW.donor_name) = '') THEN
    RAISE EXCEPTION 'Nama donatur wajib diisi untuk donasi non-anonim';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_donation_request_name_trigger
BEFORE INSERT ON donation_requests
FOR EACH ROW EXECUTE FUNCTION validate_donation_request_name();
