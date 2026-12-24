import React from "react";

/** Block-alphabet wordmark (908 × 100). Source files live in /brand. */
function Logo({ className, width = 220, "aria-label": ariaLabel = "LOXIONCODE" }) {
  return (
    <img
      className={className}
      src={`${process.env.PUBLIC_URL}/images/logo.svg`}
      alt={ariaLabel}
      width={width}
      height={Math.round((width * 100) / 908)}
      style={{ display: "block", maxWidth: "100%", height: "auto" }}
    />
  );
}

export default Logo;
