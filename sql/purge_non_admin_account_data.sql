CREATE OR REPLACE FUNCTION public.purge_non_admin_account_data(target_user_ids uuid[])
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
    expected_ids uuid[] := ARRAY[
        '4df3439e-60f0-4a8a-b083-2ec0b318650e'::uuid,
        'a4141d3a-9d89-44be-b26f-339f526b69a2'::uuid,
        '11e77ef2-e3b5-4111-8444-bf572fee8e66'::uuid,
        'e3067b3e-2c2c-4760-b8e6-24931adaee66'::uuid,
        '4744a4c3-c811-450e-ab8e-10d0f7565100'::uuid
    ];
    supplied_ids uuid[];
    expected_sorted_ids uuid[];
    target_id uuid;
    expected_role text;
    actual_role text;
    fk record;
    delete_item record;
    join_condition text;
    changed_rows integer;
    loop_iterations integer := 0;
    deleted_rows integer;
    total_deleted bigint := 0;
    delete_counts jsonb := '{}'::jsonb;
BEGIN
    IF COALESCE(auth.role(), '') <> 'service_role' THEN
        RAISE EXCEPTION 'service_role is required';
    END IF;

    IF target_user_ids IS NULL OR cardinality(target_user_ids) <> 5 THEN
        RAISE EXCEPTION 'Exactly the five approved target IDs are required';
    END IF;

    SELECT array_agg(id ORDER BY id)
    INTO supplied_ids
    FROM (SELECT DISTINCT unnest(target_user_ids) AS id) supplied;

    SELECT array_agg(id ORDER BY id) INTO expected_sorted_ids FROM unnest(expected_ids) AS ids(id);

    IF supplied_ids IS DISTINCT FROM expected_sorted_ids THEN
        RAISE EXCEPTION 'The supplied IDs do not match the approved non-Admin deletion allowlist';
    END IF;

    FOR target_id IN SELECT unnest(expected_ids)
    LOOP
        expected_role := CASE target_id
            WHEN '4df3439e-60f0-4a8a-b083-2ec0b318650e'::uuid THEN 'company'
            WHEN 'a4141d3a-9d89-44be-b26f-339f526b69a2'::uuid THEN 'company'
            WHEN '11e77ef2-e3b5-4111-8444-bf572fee8e66'::uuid THEN 'freelancer'
            ELSE 'partner'
        END;

        SELECT role INTO actual_role
        FROM public.profiles
        WHERE id = target_id;

        IF FOUND AND NOT (actual_role = expected_role OR (expected_role = 'partner' AND actual_role = 'factory')) THEN
            RAISE EXCEPTION 'Role mismatch for approved target %; refusing deletion', target_id;
        END IF;
    END LOOP;

    DROP TABLE IF EXISTS pg_temp.dakshyani_purge_rows;
    CREATE TEMP TABLE dakshyani_purge_rows (
        relid oid NOT NULL,
        row_ctid tid NOT NULL,
        depth integer NOT NULL,
        PRIMARY KEY (relid, row_ctid)
    ) ON COMMIT DROP;

    INSERT INTO pg_temp.dakshyani_purge_rows (relid, row_ctid, depth)
    SELECT p.tableoid, p.ctid, 0
    FROM public.profiles AS p
    WHERE p.id = ANY(expected_ids);

    LOOP
        loop_iterations := loop_iterations + 1;
        IF loop_iterations > 1000 THEN
            RAISE EXCEPTION 'Foreign-key dependency graph did not stabilize; no dependent rows were deleted';
        END IF;
        changed_rows := 0;

        FOR fk IN
            SELECT c.oid, c.conrelid, c.confrelid, c.conkey, c.confkey
            FROM pg_constraint AS c
            JOIN pg_class AS child_class ON child_class.oid = c.conrelid
            JOIN pg_namespace AS child_ns ON child_ns.oid = child_class.relnamespace
            JOIN pg_class AS parent_class ON parent_class.oid = c.confrelid
            JOIN pg_namespace AS parent_ns ON parent_ns.oid = parent_class.relnamespace
            WHERE c.contype = 'f'
              AND child_ns.nspname = 'public'
              AND parent_ns.nspname = 'public'
              AND c.conrelid <> 'public.profiles'::regclass
              AND child_class.relkind IN ('r', 'p')
              AND parent_class.relkind IN ('r', 'p')
        LOOP
            SELECT string_agg(format('child.%I = parent.%I', child_att.attname, parent_att.attname), ' AND ' ORDER BY child_key.ord)
            INTO join_condition
            FROM unnest(fk.conkey) WITH ORDINALITY AS child_key(attnum, ord)
            JOIN unnest(fk.confkey) WITH ORDINALITY AS parent_key(attnum, ord)
              ON parent_key.ord = child_key.ord
            JOIN pg_attribute AS child_att
              ON child_att.attrelid = fk.conrelid AND child_att.attnum = child_key.attnum
            JOIN pg_attribute AS parent_att
              ON parent_att.attrelid = fk.confrelid AND parent_att.attnum = parent_key.attnum;

            IF join_condition IS NULL THEN
                CONTINUE;
            END IF;

            EXECUTE format(
                'INSERT INTO pg_temp.dakshyani_purge_rows AS existing (relid, row_ctid, depth) '
                'SELECT child.tableoid, child.ctid, parent_rows.depth + 1 '
                'FROM %s AS child '
                'JOIN %s AS parent ON %s '
                'JOIN pg_temp.dakshyani_purge_rows AS parent_rows '
                'ON parent_rows.relid = parent.tableoid AND parent_rows.row_ctid = parent.ctid '
                'ON CONFLICT (relid, row_ctid) DO UPDATE '
                'SET depth = GREATEST(existing.depth, EXCLUDED.depth) '
                'WHERE EXCLUDED.depth > existing.depth',
                fk.conrelid::regclass,
                fk.confrelid::regclass,
                join_condition
            );
            GET DIAGNOSTICS changed_rows = ROW_COUNT;
            -- Repeat until all reachable rows have their deepest dependency level.
            IF changed_rows > 0 THEN
                EXIT;
            END IF;
        END LOOP;

        EXIT WHEN changed_rows = 0;
    END LOOP;

    FOR delete_item IN
        SELECT relid, depth
        FROM pg_temp.dakshyani_purge_rows
        WHERE relid <> 'public.profiles'::regclass::oid
        GROUP BY relid, depth
        ORDER BY depth DESC, relid
    LOOP
        EXECUTE format(
            'DELETE FROM %s AS victim USING pg_temp.dakshyani_purge_rows AS queued '
            'WHERE queued.relid = %s::oid AND queued.depth = %s AND victim.ctid = queued.row_ctid',
            delete_item.relid::regclass,
            delete_item.relid,
            delete_item.depth
        );
        GET DIAGNOSTICS deleted_rows = ROW_COUNT;
        total_deleted := total_deleted + deleted_rows;
        delete_counts := delete_counts || jsonb_build_object(delete_item.relid::regclass::text, deleted_rows);
    END LOOP;

    RETURN jsonb_build_object(
        'success', true,
        'target_profiles_preserved_for_auth_delete', 5,
        'dependent_rows_deleted', total_deleted,
        'deleted_rows_by_table', delete_counts,
        'auth_users_deleted_by_api_after_this_transaction', true
    );
END;
$$;

REVOKE ALL ON FUNCTION public.purge_non_admin_account_data(uuid[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purge_non_admin_account_data(uuid[]) FROM anon;
REVOKE ALL ON FUNCTION public.purge_non_admin_account_data(uuid[]) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.purge_non_admin_account_data(uuid[]) TO service_role;
