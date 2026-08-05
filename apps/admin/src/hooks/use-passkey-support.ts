"use client";

import { useEffect, useState } from "react";

export function usePasskeySupport() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window.PublicKeyCredential === "function");
  }, []);

  return supported;
}
