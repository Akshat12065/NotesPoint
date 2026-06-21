export default function FormField({ label, name, type = 'text', placeholder, value, onChange }) {
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="field-input"
      />
    </div>
  )
}
