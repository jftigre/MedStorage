"use client";

import { useEffect, useState } from "react";

const TAMANHO_INICIAL = 16;
const TAMANHO_MINIMO = 12;
const TAMANHO_MAXIMO = 24;
const INCREMENTO = 2;

export function AjusteFonte() {
  const [tamanhoFonte, setTamanhoFonte] = useState(TAMANHO_INICIAL);

  useEffect(() => {
    document.documentElement.style.fontSize = `${tamanhoFonte}px`;
  }, [tamanhoFonte]);

  useEffect(
    () => () => {
      document.documentElement.style.removeProperty("font-size");
    },
    []
  );

  return (
    <div
      role="group"
      aria-label="Opções de acessibilidade"
      className="inline-flex items-center gap-1 rounded-full bg-mist px-2 py-1"
    >
      <button
        type="button"
        title="Diminuir fonte"
        aria-label="Diminuir fonte"
        disabled={tamanhoFonte <= TAMANHO_MINIMO}
        onClick={() =>
          setTamanhoFonte((atual) =>
            Math.max(TAMANHO_MINIMO, atual - INCREMENTO)
          )
        }
        className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-brand-800 transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        A-
      </button>
      <button
        type="button"
        title="Aumentar fonte"
        aria-label="Aumentar fonte"
        disabled={tamanhoFonte >= TAMANHO_MAXIMO}
        onClick={() =>
          setTamanhoFonte((atual) =>
            Math.min(TAMANHO_MAXIMO, atual + INCREMENTO)
          )
        }
        className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-brand-800 transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        A+
      </button>
    </div>
  );
}
