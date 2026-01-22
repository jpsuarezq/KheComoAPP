-- ============================================
-- Tragacoins Reward System
-- ============================================

-- Function to reward tragacoins when a review is processed
CREATE OR REPLACE FUNCTION reward_tragacoins_on_review()
RETURNS TRIGGER AS $$
BEGIN
  -- If status changes to 'processed'
  IF (TG_OP = 'UPDATE' AND OLD.status != 'processed' AND NEW.status = 'processed') THEN
    UPDATE profiles
    SET tragacoins_balance = tragacoins_balance + NEW.earned_tragacoins
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to execute the function after update on reviews
CREATE OR REPLACE TRIGGER trigger_reward_tragacoins
AFTER UPDATE ON reviews
FOR EACH ROW
EXECUTE FUNCTION reward_tragacoins_on_review();
