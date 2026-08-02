-- PostgreSQL-compatible quality and experiment checks
SELECT trip_id, COUNT(*) FROM trip_events GROUP BY 1 HAVING COUNT(*) > 1;
SELECT city, variant, COUNT(*) AS requests,
  ROUND(100.0 * AVG((trip_outcome = 'completed')::int),2) AS completion_rate_pct,
  ROUND(100.0 * AVG((trip_outcome = 'rider_cancelled')::int),2) AS cancellation_rate_pct
FROM trip_events GROUP BY 1,2 ORDER BY 1,2;
SELECT severity, check_name, COUNT(*) FROM data_quality_exceptions GROUP BY 1,2 ORDER BY 1,2;
