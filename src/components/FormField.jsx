const formatCurrencyInput = (value) => {
  // Campo vazio fica vazio: "0,00" daria a impressão de um valor informado.
  if (value === "" || value == null) return "";
  const amount = Number(value);
  return (Number.isFinite(amount) ? amount : 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export function MoneyInput({
  value,
  onChange,
  className = "form-control",
  ...props
}) {
  const handleChange = (event) => {
    const digits = event.target.value.replace(/\D/g, "");
    const decimalValue = digits ? String(Number(digits) / 100) : "";
    onChange({ target: { value: decimalValue } });
  };

  return (
    <input
      placeholder="0,00"
      {...props}
      className={className}
      type="text"
      inputMode="numeric"
      value={formatCurrencyInput(value)}
      onChange={handleChange}
      onFocus={(event) => event.target.select()}
    />
  );
}

export default function FormField({ label, hint, suffix, ...props }) {
  const isMoney = props.type === "number" && suffix === "R$";
  return (
    <label className="form-field">
      <span className="form-label">{label}</span>
      <div className="input-group">
        {isMoney && <span className="input-group-text">R$</span>}
        {isMoney ? (
          <MoneyInput {...props} />
        ) : (
          <input
            className="form-control"
            inputMode={props.type === "number" ? "decimal" : undefined}
            {...props}
          />
        )}
        {suffix && suffix !== "R$" && (
          <span className="input-group-text">{suffix}</span>
        )}
      </div>
      {hint && <small className="form-hint">{hint}</small>}
    </label>
  );
}
