export default function SelectField({ label, value, onChange, options }) {
  const handleChange = (e) => {
    if (typeof onChange === 'function') {
      // Pass raw value (not event) when called from updateClass pattern
      onChange(e.target.value)
    }
  }
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <select value={value} onChange={handleChange} className="field-input" style={{ cursor: 'pointer' }}>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  )
}
