import TextField from '../../../components/ui/TextField';
import { parseAmountInput } from '../../../utils/currency';

type AmountInputProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
};

function AmountInput({ label, value, onChangeText }: AmountInputProps) {
  return (
    <TextField
      label={label}
      value={value}
      onChangeText={onChangeText}
      keyboardType="decimal-pad"
      placeholder="0.00"
      invalid={value.trim() !== '' && parseAmountInput(value) === null}
    />
  );
}

export default AmountInput;
