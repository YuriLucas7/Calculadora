export default function FormField({ label, hint, suffix, ...props }) {
  return (
    <label className="form-field">
      <span className="form-label">{label}</span>
      <div className="input-group">
        {props.type === "number" && suffix === "R$" && (
          <span className="input-group-text">R$</span>
        )}
        <input
          className="form-control"
          inputMode={props.type === "number" ? "decimal" : undefined}
          {...props}
        />
        {suffix && suffix !== "R$" && (
          <span className="input-group-text">{suffix}</span>
        )}
      </div>
      {hint && <small className="form-hint">{hint}</small>}
    </label>
  );
}
