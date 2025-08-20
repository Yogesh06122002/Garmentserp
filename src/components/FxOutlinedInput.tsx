import { FormControl, FormHelperText, FormLabel, OutlinedInput, OutlinedInputProps } from '@mui/material'
import React from 'react'

interface FxOutlinedInputProps extends OutlinedInputProps {
  label?: string,
  helperText?: string
}
export const FxOutlinedInput = React.memo(({
  label,
  helperText,
  ...outlinedInputProps
}: FxOutlinedInputProps
) => {
  return (
    <FormControl fullWidth
      error={outlinedInputProps.error}
    >
      {label && <FormLabel>{label}</FormLabel>}
      <OutlinedInput
        {...outlinedInputProps}
      />
      <FormHelperText
        sx={{
          color:
            helperText
              ? "error.main"
              : "text.secondary",
        }}
      >
        {helperText}
      </FormHelperText>
    </FormControl>
  )
})
