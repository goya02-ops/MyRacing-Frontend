import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import { useId } from 'react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

interface AppSelectProps {
  readonly id?: string;
  readonly name?: string;
  readonly label: string;
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly SelectOption[];
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly size?: 'small' | 'medium';
}

export function AppSelect({
  id,
  name,
  label,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  required,
  size = 'small',
}: Readonly<AppSelectProps>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = `${selectId}-label`;
  const safeValue =
    !value || options.some((opt) => opt.value === value) ? value : '';

  const handleChange = (event: SelectChangeEvent<string>) => {
    onValueChange(event.target.value);
  };

  return (
    <FormControl fullWidth size={size} disabled={disabled} required={required}>
      <InputLabel
        component="span"
        id={labelId}
        shrink
        sx={{
          position: 'static',
          transform: 'none',
          mb: 0.5,
          fontSize: '0.8rem',
          display: 'block',
        }}
      >
        {label}
      </InputLabel>
      <Select
        id={selectId}
        labelId={labelId}
        aria-label={label}
        name={name}
        value={safeValue}
        displayEmpty={Boolean(placeholder)}
        onChange={handleChange}
        renderValue={(selected) => {
          if (!selected && placeholder) {
            return <span style={{ opacity: 0.6 }}>{placeholder}</span>;
          }
          const matched = options.find((opt) => opt.value === selected);
          return matched ? matched.label : selected;
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
