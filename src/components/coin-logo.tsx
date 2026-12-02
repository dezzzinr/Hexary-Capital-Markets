"use client";

import { useState } from "react";

const iconCodes: Record<string, string> = {
  BTC: "btc",
  ETH: "eth",
  SOL: "sol",
  BNB: "bnb",
  AVAX: "avax",
  LINK: "link",
  ADA: "ada",
  DOGE: "doge",
};

/** Color coin marks from the CC0 cryptocurrency-icons collection. */
export default function CoinLogo({ symbol, size = 24, className = "" }: { symbol: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const code = iconCodes[symbol.toUpperCase()];
  if (!code || failed) return <span className={`coin-logo-fallback ${className}`} style={{ width: size, height: size }} aria-hidden="true">{symbol.slice(0, 1)}</span>;
  return <img className={`coin-logo ${className}`} src={`https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/${code}.svg`} width={size} height={size} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={() => setFailed(true)}/>;
}
