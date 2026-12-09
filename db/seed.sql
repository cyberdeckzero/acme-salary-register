WITH markets(country, currency, baseline, market) AS (
  VALUES ('India','INR',1250000,0), ('United States','USD',85000,1),
         ('United Kingdom','GBP',52000,2), ('Germany','EUR',61000,3),
         ('Canada','CAD',79000,4)
)
INSERT INTO public.employees(id, name, country, department, currency, salary)
SELECT 'EMP-' || lpad(i::text,5,'0'),
  (ARRAY['Avery','Sofia','Arjun','Maya','Emma','Liam','Noah','Amara','Nora','Leo','Isha','Ravi','Alex'])[1 + i % 13]
  || ' ' ||
  (ARRAY['Roy','Singh','Khan','Martin','Weber','Chen','Brooks','Kaur','Baker','Shah','Ali'])[1 + (i/13) % 11],
  country,
  (ARRAY['Engineering','Finance','Operations','People','Sales','Marketing'])[1 + (i/5) % 6],
  currency, baseline::bigint * (75 + ((i * 37) % 100))
FROM generate_series(1,10000) AS i
JOIN markets ON market = (i-1) % 5
ON CONFLICT (id) DO NOTHING;
