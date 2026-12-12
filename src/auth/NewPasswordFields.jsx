import { Field } from './Field.jsx';

/** New password + confirm inputs, shared by the reset flow (UC2) and account settings (UC9). */
export default function NewPasswordFields({ values, errors, onChange, idPrefix = '' }) {
  const id = (name) => (idPrefix ? `${idPrefix}${name[0].toUpperCase()}${name.slice(1)}` : name);
  return (
    <>
      <Field
        id={id('password')}
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        value={values.password}
        onChange={(e) => onChange({ password: e.target.value })}
        error={errors.password}
      />
      <Field
        id={id('confirm')}
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        value={values.confirm}
        onChange={(e) => onChange({ confirm: e.target.value })}
        error={errors.confirm}
      />
    </>
  );
}
