import { ChevronDown, ListFilter, Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const countries = [
  "Canada",
  "Germany",
  "India",
  "United Kingdom",
  "United States",
];
const departments = [
  "Engineering",
  "Finance",
  "Marketing",
  "Operations",
  "People",
  "Sales",
];

function FilterSelect({
  label,
  name,
  value,
  options,
  all,
}: {
  label: string;
  name: string;
  value: string;
  options: string[];
  all: string;
}) {
  return (
    <label>
      {label}
      <span className="control-icon select-control">
        <select name={name} defaultValue={value}>
          <option value="">{all}</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" size={15} />
      </span>
    </label>
  );
}

export function RegisterFilters({
  q,
  country,
  department,
}: {
  q: string;
  country: string;
  department: string;
}) {
  return (
    <form className="filters" action="/">
      <label>
        Employee search
        <span className="control-icon search-control">
          <Search size={16} aria-hidden="true" />
          <Input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name or employee ID"
            maxLength={120}
          />
        </span>
      </label>
      <FilterSelect
        label="Country"
        name="country"
        value={country}
        options={countries}
        all="All countries"
      />
      <FilterSelect
        label="Department"
        name="department"
        value={department}
        options={departments}
        all="All departments"
      />
      <div className="filter-actions">
        <Button>
          <ListFilter />
          Apply filters
        </Button>
        <a className="quiet-link" href="/">
          Reset
        </a>
      </div>
    </form>
  );
}
