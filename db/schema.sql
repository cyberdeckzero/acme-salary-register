CREATE TABLE IF NOT EXISTS public.employees (
  id text PRIMARY KEY,
  name text NOT NULL,
  country text NOT NULL,
  department text NOT NULL,
  currency char(3) NOT NULL,
  salary bigint NOT NULL CHECK (salary BETWEEN 1 AND 99999999999),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0)
);

CREATE TABLE IF NOT EXISTS public.salary_changes (
  employee_id text NOT NULL REFERENCES public.employees(id),
  version integer NOT NULL,
  previous_salary bigint NOT NULL,
  new_salary bigint NOT NULL CHECK (new_salary <> previous_salary),
  reason text NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 240),
  changed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (employee_id, version)
);
