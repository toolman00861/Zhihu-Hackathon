CREATE OR REPLACE FUNCTION cv_reject_round(
  p_round_id text,
  p_expected_version integer,
  p_operation_id text,
  p_command_type text,
  p_payload_hash text,
  p_result_code text,
  p_message text,
  p_response jsonb
) RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  current_version integer;
BEGIN
  SELECT state_version INTO current_version
  FROM cv_rounds
  WHERE round_id = p_round_id
  FOR UPDATE;

  IF current_version IS DISTINCT FROM p_expected_version THEN
    RETURN false;
  END IF;

  INSERT INTO cv_operation_receipts (
    round_id, operation_id, command_type, payload_hash,
    expected_state_version, result_state_version, receipt_status,
    result_code, message, response_snapshot
  ) VALUES (
    p_round_id, p_operation_id, p_command_type, p_payload_hash,
    p_expected_version, p_expected_version, 'REJECTED',
    p_result_code, p_message, p_response
  );

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.cv_reject_round(
  text, integer, text, text, text, text, text, jsonb
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.cv_reject_round(
  text, integer, text, text, text, text, text, jsonb
) TO service_role;

GRANT USAGE, SELECT ON SEQUENCE public.cv_cp_snapshots_id_seq TO service_role;
