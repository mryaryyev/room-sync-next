import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

interface Props {
  properties: { id: string; name: string }[];
  value: string | undefined;
  onChange: (id: string) => void;
}

export function PropertySelect({ properties, value, onChange }: Props) {
  return (
    <TextField
      select
      size="small"
      label="Tesis"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: 160, maxWidth: '100%' }}
    >
      {properties.map((p) => (
        <MenuItem key={p.id} value={p.id}>
          {p.name}
        </MenuItem>
      ))}
    </TextField>
  );
}
