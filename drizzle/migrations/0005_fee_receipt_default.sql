-- receipt_no is filled by the fee_payments_set_receipt trigger; a default makes inserts simpler.
ALTER TABLE public.fee_payments ALTER COLUMN receipt_no SET DEFAULT '';