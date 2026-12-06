CREATE OR REPLACE FUNCTION cv_commit_round(
  p_round_id text,
  p_expected_version integer,
  p_lifecycle text,
  p_next_version integer,
  p_sim_state jsonb,
  p_baseline jsonb,
  p_snapshots jsonb,
  p_operation_id text,
  p_command_type text,
  p_payload_hash text,
  p_result_code text,
  p_message text,
  p_response jsonb
) RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  updated_row cv_rounds%ROWTYPE;
  snap jsonb;
BEGIN
  UPDATE cv_rounds
  SET lifecycle = p_lifecycle,
      state_version = p_next_version,
      sim_state = p_sim_state,
      baseline_result = p_baseline,
      updated_at = NOW()
  WHERE round_id = p_round_id AND state_version = p_expected_version
  RETURNING * INTO updated_row;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('conflict', true);
  END IF;

  FOR snap IN SELECT value FROM jsonb_array_elements(COALESCE(p_snapshots, '[]'::jsonb))
  LOOP
    INSERT INTO cv_cp_snapshots (round_id, day, checkpoint, snapshot_data)
    VALUES (
      p_round_id,
      (snap->>'day')::integer,
      snap->>'checkpoint',
      snap->'snapshot_data'
    )
    ON CONFLICT (round_id, day, checkpoint) DO NOTHING;
  END LOOP;

  INSERT INTO cv_operation_receipts (
    round_id, operation_id, command_type, payload_hash,
    expected_state_version, result_state_version, receipt_status,
    result_code, message, response_snapshot
  ) VALUES (
    p_round_id, p_operation_id, p_command_type, p_payload_hash,
    p_expected_version, p_next_version, 'COMMITTED',
    p_result_code, p_message, p_response
  );

  RETURN jsonb_build_object('conflict', false, 'round', to_jsonb(updated_row));
END;
$$;

REVOKE ALL ON FUNCTION public.cv_commit_round(
  text, integer, text, integer, jsonb, jsonb, jsonb, text, text, text, text, text, jsonb
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.cv_commit_round(
  text, integer, text, integer, jsonb, jsonb, jsonb, text, text, text, text, text, jsonb
) TO service_role;
