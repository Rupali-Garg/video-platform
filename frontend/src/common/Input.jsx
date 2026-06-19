const Input = ({
  label, name, type = 'text', value,
  onChange, placeholder, error, required = false
}) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label htmlFor={name}
        className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <input
      id={name} name={name} type={type}
      value={value} onChange={onChange}
      placeholder={placeholder} required={required}
      className={`input-field ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
    />
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
)
export default Input