-- Fix list_restaurants_ranked_v2 so fixed_rank = 1 (and any active override slot)
-- is not collided with by unpinned natural_ordered top-2 rows (u_seq <= 2).

CREATE OR REPLACE FUNCTION public.list_restaurants_ranked_v2(
  p_discovery_region text DEFAULT NULL,
  p_is_open boolean DEFAULT NULL,
  p_is_featured boolean DEFAULT NULL,
  p_min_rating double precision DEFAULT NULL,
  p_sort text DEFAULT 'composite',
  p_limit integer DEFAULT 20,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  owner_id uuid,
  name text,
  description text,
  phone text,
  email text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  postal_code text,
  rating double precision,
  review_count integer,
  delivery_fee numeric,
  minimum_order numeric,
  estimated_delivery_time integer,
  is_open boolean,
  is_featured boolean,
  is_verified boolean,
  created_at timestamptz,
  updated_at timestamptz,
  image text,
  logo_url text,
  cover_image_url text,
  wilaya text,
  is_new boolean,
  home_food boolean,
  latitude double precision,
  longitude double precision,
  instagram text,
  facebook text,
  tiktok text,
  opening_hours jsonb,
  closing_hours jsonb,
  delivery_zones jsonb,
  vacation_starts_at timestamptz,
  vacation_returns_at timestamptz,
  vacation_note text,
  order_count integer,
  menu_item_count integer,
  rank_score double precision
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH params AS (
    SELECT
      nullif(trim(p_discovery_region), '') AS region,
      CASE
        WHEN p_limit IS NULL OR p_limit <= 0 THEN NULL
        ELSE greatest(p_limit, 1)
      END AS safe_limit,
      greatest(coalesce(p_offset, 0), 0) AS safe_offset,
      lower(coalesce(nullif(trim(p_sort), ''), 'composite')) AS sort_key
  ),
  order_counts AS (
    SELECT
      o.restaurant_id,
      count(*)::integer AS metric_order_count
    FROM public.orders o
    WHERE o.restaurant_id IS NOT NULL
      AND coalesce(o.status::text, '') NOT IN ('cancelled', 'rejected')
    GROUP BY o.restaurant_id
  ),
  available_menu_counts AS (
    SELECT
      mi.restaurant_id,
      count(*)::integer AS metric_available_menu_item_count
    FROM public.menu_items mi
    WHERE mi.restaurant_id IS NOT NULL
      AND coalesce(mi.is_available, true) = true
    GROUP BY mi.restaurant_id
  ),
  catalog_menu_counts AS (
    SELECT
      mi.restaurant_id,
      count(*)::integer AS metric_catalog_menu_item_count
    FROM public.menu_items mi
    WHERE mi.restaurant_id IS NOT NULL
      AND nullif(btrim(coalesce(mi.image, '')), '') IS NOT NULL
    GROUP BY mi.restaurant_id
  ),
  review_rollup AS (
    SELECT
      rr.restaurant_id,
      count(*)::integer AS live_review_count,
      avg(rr.rating)::double precision AS live_rating
    FROM public.restaurant_reviews rr
    WHERE rr.restaurant_id IS NOT NULL
    GROUP BY rr.restaurant_id
  ),
  ranked AS (
    SELECT
      r.*,
      coalesce(oc.metric_order_count, 0) AS metric_order_count,
      coalesce(amc.metric_available_menu_item_count, 0) AS metric_available_menu_item_count,
      coalesce(cmc.metric_catalog_menu_item_count, 0) AS metric_catalog_menu_item_count,
      coalesce(rv.live_review_count, r.review_count, 0) AS metric_review_count,
      coalesce(rv.live_rating, r.rating, 0)::double precision AS metric_rating,
      (
        CASE WHEN coalesce(r.is_open, false) THEN 1000000000 ELSE 0 END
        + coalesce(oc.metric_order_count, 0) * 100000
        + coalesce(cmc.metric_catalog_menu_item_count, 0) * 1000
        + coalesce(rv.live_review_count, r.review_count, 0) * 10
        + coalesce(rv.live_rating, r.rating, 0)
      )::double precision AS metric_rank_score
    FROM public.restaurants r
    CROSS JOIN params p
    LEFT JOIN order_counts oc ON oc.restaurant_id = r.id
    LEFT JOIN available_menu_counts amc ON amc.restaurant_id = r.id
    LEFT JOIN catalog_menu_counts cmc ON cmc.restaurant_id = r.id
    LEFT JOIN review_rollup rv ON rv.restaurant_id = r.id
    WHERE coalesce(r.home_food, false) = false
      AND (
        p.region IS NULL
        OR lower(coalesce(r.wilaya, '')) = lower(p.region)
        OR lower(coalesce(r.state, '')) = lower(p.region)
      )
      AND (p_is_open IS NULL OR r.is_open = p_is_open)
      AND (p_is_featured IS NULL OR r.is_featured = p_is_featured)
      AND (p_min_rating IS NULL OR coalesce(rv.live_rating, r.rating, 0) >= p_min_rating)
  ),
  natural_ordered AS (
    SELECT
      ranked.*,
      row_number() OVER (
        ORDER BY
          coalesce(ranked.is_open, false) DESC,
          CASE
            WHEN (SELECT sort_key FROM params) IN ('composite', 'orders')
              THEN ranked.metric_order_count
            ELSE 0
          END DESC,
          CASE
            WHEN (SELECT sort_key FROM params) IN ('composite', 'menu_items')
              THEN ranked.metric_catalog_menu_item_count
            ELSE 0
          END DESC,
          CASE
            WHEN (SELECT sort_key FROM params) IN ('composite', 'reviews')
              THEN ranked.metric_review_count
            ELSE 0
          END DESC,
          CASE
            WHEN (SELECT sort_key FROM params) IN ('composite', 'rating', 'reviews')
              THEN ranked.metric_rating
            ELSE 0
          END DESC,
          coalesce(ranked.is_featured, false) DESC,
          ranked.created_at DESC,
          ranked.id
      ) AS natural_pos
    FROM ranked
  ),
  active_overrides AS (
    SELECT
      o.restaurant_id,
      o.fixed_rank
    FROM public.restaurant_rank_overrides o
    CROSS JOIN params p
    WHERE o.active
      AND o.scope_type = 'wilaya'
      AND p.region IS NOT NULL
      AND lower(o.scope_value) = lower(p.region)
      AND EXISTS (SELECT 1 FROM ranked r WHERE r.id = o.restaurant_id)
  ),
  override_stats AS (
    SELECT
      count(*)::integer AS override_count,
      coalesce(max(fixed_rank), 0)::integer AS max_fixed_rank
    FROM active_overrides
  ),
  unpinned AS (
    SELECT
      no.*,
      row_number() OVER (ORDER BY no.natural_pos) AS u_seq
    FROM natural_ordered no
    WHERE NOT EXISTS (
      SELECT 1
      FROM active_overrides ao
      WHERE ao.restaurant_id = no.id
    )
  ),
  free_slots AS (
    SELECT
      gs AS slot_pos,
      row_number() OVER (ORDER BY gs) AS slot_idx
    FROM generate_series(
      1,
      (SELECT count(*)::integer FROM natural_ordered) + (SELECT max_fixed_rank FROM override_stats)
    ) AS gs
    WHERE NOT EXISTS (
      SELECT 1
      FROM active_overrides ao
      WHERE ao.fixed_rank = gs
    )
  ),
  position_map AS (
    SELECT
      ao.restaurant_id AS id,
      ao.fixed_rank AS final_pos
    FROM active_overrides ao

    UNION ALL

    SELECT
      u.id,
      fs.slot_pos AS final_pos
    FROM unpinned u
    JOIN free_slots fs ON fs.slot_idx = u.u_seq
  ),
  merged AS (
    SELECT
      no.*,
      pm.final_pos
    FROM natural_ordered no
    JOIN position_map pm ON pm.id = no.id
  )
  SELECT
    merged.id,
    merged.owner_id,
    merged.name,
    merged.description,
    merged.phone,
    merged.email,
    merged.address_line1,
    merged.address_line2,
    merged.city,
    merged.state,
    merged.postal_code,
    merged.metric_rating AS rating,
    merged.metric_review_count AS review_count,
    merged.delivery_fee,
    merged.minimum_order,
    merged.estimated_delivery_time,
    merged.is_open,
    merged.is_featured,
    merged.is_verified,
    merged.created_at,
    merged.updated_at,
    merged.image,
    merged.logo_url,
    merged.cover_image_url,
    merged.wilaya,
    merged.is_new,
    merged.home_food,
    merged.latitude,
    merged.longitude,
    merged.instagram,
    merged.facebook,
    merged.tiktok,
    merged.opening_hours,
    merged.closing_hours,
    merged.delivery_zones,
    merged.vacation_starts_at,
    merged.vacation_returns_at,
    merged.vacation_note,
    merged.metric_order_count AS order_count,
    merged.metric_available_menu_item_count AS menu_item_count,
    CASE
      WHEN (SELECT override_count FROM override_stats) > 0 THEN
        (10000000000 - merged.final_pos)::double precision
      ELSE merged.metric_rank_score
    END AS rank_score
  FROM merged
  CROSS JOIN params p
  CROSS JOIN override_stats os
  ORDER BY
    CASE WHEN os.override_count > 0 THEN merged.final_pos END ASC NULLS LAST,
    coalesce(merged.is_open, false) DESC,
    CASE WHEN p.sort_key IN ('composite', 'orders') THEN merged.metric_order_count ELSE 0 END DESC,
    CASE
      WHEN p.sort_key IN ('composite', 'menu_items')
        THEN merged.metric_catalog_menu_item_count
      ELSE 0
    END DESC,
    CASE WHEN p.sort_key IN ('composite', 'reviews') THEN merged.metric_review_count ELSE 0 END DESC,
    CASE WHEN p.sort_key IN ('composite', 'rating', 'reviews') THEN merged.metric_rating ELSE 0 END DESC,
    coalesce(merged.is_featured, false) DESC,
    merged.created_at DESC,
    merged.id
  LIMIT (SELECT safe_limit FROM params)
  OFFSET (SELECT safe_offset FROM params);
$$;
