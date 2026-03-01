import React from 'react';
import { cn } from '@/lib/utils';
import { Label } from './label';
import { Input } from './input';
import { Textarea } from './textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Checkbox } from './checkbox';
import { Switch } from './switch';

interface FormFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  required,
  className,
  children,
}) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      {children}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

interface TextFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'datetime-local';
  disabled?: boolean;
  readOnly?: boolean;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  error,
  required,
  className,
  placeholder,
  value,
  onChange,
  type = 'text',
  disabled,
  readOnly,
}) => {
  return (
    <FormField label={label} error={error} required={required} className={className}>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        className={cn(
          'transition-all duration-200',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          disabled && 'bg-gray-50 cursor-not-allowed'
        )}
      />
    </FormField>
  );
};

interface TextAreaFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  disabled?: boolean;
  readOnly?: boolean;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  error,
  required,
  className,
  placeholder,
  value,
  onChange,
  rows = 4,
  disabled,
  readOnly,
}) => {
  return (
    <FormField label={label} error={error} required={required} className={className}>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        readOnly={readOnly}
        className={cn(
          'transition-all duration-200 resize-none',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          disabled && 'bg-gray-50 cursor-not-allowed'
        )}
      />
    </FormField>
  );
};

interface SelectFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  disabled?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  error,
  required,
  className,
  placeholder,
  value,
  onValueChange,
  options,
  disabled,
}) => {
  return (
    <FormField label={label} error={error} required={required} className={className}>
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger
          className={cn(
            'transition-all duration-200',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
            disabled && 'bg-gray-50 cursor-not-allowed'
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
};

interface FileFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  accept?: string;
  multiple?: boolean;
  onChange: (files: FileList | null) => void;
  disabled?: boolean;
}

export const FileField: React.FC<FileFieldProps> = ({
  label,
  error,
  required,
  className,
  accept,
  multiple,
  onChange,
  disabled,
}) => {
  return (
    <FormField label={label} error={error} required={required} className={className}>
      <Input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => onChange(e.target.files)}
        disabled={disabled}
        className={cn(
          'transition-all duration-200 cursor-pointer',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          disabled && 'bg-gray-50 cursor-not-allowed'
        )}
      />
    </FormField>
  );
};

interface CheckboxFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  label,
  error,
  required,
  className,
  checked,
  onCheckedChange,
  disabled,
}) => {
  return (
    <FormField label={label} error={error} required={required} className={className}>
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
        />
        <Label className="text-sm font-normal">{label}</Label>
      </div>
    </FormField>
  );
};

interface SwitchFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const SwitchField: React.FC<SwitchFieldProps> = ({
  label,
  error,
  required,
  className,
  checked,
  onCheckedChange,
  disabled,
}) => {
  return (
    <FormField label={label} error={error} required={required} className={className}>
      <div className="flex items-center space-x-2">
        <Switch
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
        />
        <Label className="text-sm font-normal">{label}</Label>
      </div>
    </FormField>
  );
};

interface MultiSelectFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
  options: Array<{ value: string; label: string }>;
  selectedValues: string[];
  onChange: (values: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const MultiSelectField: React.FC<MultiSelectFieldProps> = ({
  label,
  error,
  required,
  className,
  options,
  selectedValues,
  onChange,
  disabled,
  placeholder = 'Select options...',
}) => {
  const toggleValue = (value: string) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter(v => v !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  return (
    <FormField label={label} error={error} required={required} className={className}>
      <div className="space-y-2">
        <div className="text-sm text-gray-600">
          {selectedValues.length === 0 ? placeholder : `${selectedValues.length} selected`}
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto border rounded-md p-2">
          {options.map((option) => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                checked={selectedValues.includes(option.value)}
                onCheckedChange={() => toggleValue(option.value)}
                disabled={disabled}
              />
              <Label className="text-sm font-normal">{option.label}</Label>
            </div>
          ))}
        </div>
      </div>
    </FormField>
  );
}; 