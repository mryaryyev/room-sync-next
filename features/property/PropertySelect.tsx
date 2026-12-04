import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useWords } from '@/lib/useWords';

interface Props {
  properties: { id: string; name: string }[];
  value: string | undefined;
  onChange: (id: string) => void;
}

export function PropertySelect({ properties, value, onChange }: Props) {
  const { t } = useWords();
  return (
    <TextField
      select
      size="small"
      label={t('app.property')}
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
