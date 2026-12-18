export default function LoginInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  inputClassName,
  children,
}) {
  return (
    <div className="login-field">
      <label htmlFor={id}>{label}</label>
      <div className="login-input-wrap">
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={inputClassName}
          required
        />
        {children}
      </div>
    </div>
  );
}
