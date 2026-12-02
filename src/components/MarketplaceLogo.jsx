import { siShopee, siTiktok } from "simple-icons";

const ICONS = {
  tiktok: siTiktok,
  shopee: siShopee,
};

export default function MarketplaceLogo({
  channelId,
  marketplace,
  className = "",
}) {
  const icon = ICONS[channelId];

  return (
    <span
      className={`marketplace-logo marketplace-logo-${channelId} ${className}`}
      style={{ background: marketplace.color, color: marketplace.textColor }}
      aria-hidden="true"
    >
      {icon ? (
        <svg viewBox="0 0 24 24" focusable="false">
          <path d={icon.path} fill="currentColor" />
        </svg>
      ) : channelId === "mercadoLivre" ? (
        <svg
          className="mercado-livre-mark"
          viewBox="0 0 32 24"
          focusable="false"
        >
          <ellipse
            cx="16"
            cy="12"
            rx="14"
            ry="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="m5.5 10.2 5-3 3 1.2-3.4 3.2 2 1.8 3-2.7 5.8 5.1c.8.8.8 1.8.1 2.5-.7.7-1.7.6-2.4-.1l-1-.9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m26.5 10.2-5-3-3 1.2 2.4 2.3M8.8 13.2l5.3 4.8c.7.7 1.7.7 2.3 0 .4-.4.5-.9.3-1.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span className="shein-mark">S</span>
      )}
    </span>
  );
}
