import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { RiEyeFill, RiEyeOffFill, RiSearchLine } from '@remixicon/react';
import { useState } from 'react';

type AppTextFieldProps = Omit<TextFieldProps, 'error'> & {
  readonly hasError?: boolean;
};

export function AppTextField({
  type,
  hasError,
  size = 'small',
  slotProps,
  ...props
}: Readonly<AppTextFieldProps>) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const isSearch = type === 'search';

  let resolvedType = type;
  if (isPassword) {
    resolvedType = showPassword ? 'text' : 'password';
  }

  let endAdornment;
  if (isPassword) {
    endAdornment = (
      <InputAdornment position="end">
        <IconButton
          aria-label="Change password visibility"
          size="small"
          edge="end"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? (
            <RiEyeOffFill aria-hidden="true" size={18} />
          ) : (
            <RiEyeFill aria-hidden="true" size={18} />
          )}
        </IconButton>
      </InputAdornment>
    );
  }

  let startAdornment;
  if (isSearch) {
    startAdornment = (
      <InputAdornment position="start">
        <RiSearchLine aria-hidden="true" size={18} />
      </InputAdornment>
    );
  }

  return (
    <TextField
      fullWidth
      size={size}
      type={resolvedType}
      error={hasError}
      slotProps={{
        ...slotProps,
        inputLabel: {
          required: false,
          ...(typeof slotProps?.inputLabel === 'object'
            ? slotProps.inputLabel
            : {}),
        },
        input: {
          startAdornment,
          endAdornment,
          ...slotProps?.input,
        },
      }}
      {...props}
    />
  );
}
