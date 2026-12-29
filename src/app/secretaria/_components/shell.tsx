"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  Suspense,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { MunicipalFrame } from "@/components/municipal-frame";
import { Icon } from "@/components/icons";
import { defaultFilters, snapshot, type Filters } from "../_lib/data";
import { SecIcon, type SecIconName } from "./ui-icons";

const navigation: {
  href: string;
  name: string;
  compact: string;
  icon: SecIconName;
}[] = [
  { href: "/secretaria", name: "Visão geral", compact: "Início", icon: "overview" },
  { href: "/secretaria/escolas", name: "Escolas", compact: "Escolas", icon: "school" },
  {
    href: "/secretaria/aprendizagem",
    name: "Aprendizagem",
    compact: "Aprender",
    icon: "chart",
  },
  {
    href: "/secretaria/acessos",
    name: "Uso e acessos",
    compact: "Acessos",
    icon: "pulse",
  },
  {
    href: "/secretaria/alertas",
    name: "Central de alertas",
    compact: "Alertas",
    icon: "bell",
  },
  {
    href: "/secretaria/avaliacoes",
    name: "Avaliações de fluência",
    compact: "Avaliações",
    icon: "book",
  },
  {
    href: "/secretaria/relatorios",
    name: "Relatórios",
    compact: "Relatórios",
    icon: "activities",
  },
];

const FilterContext = createContext({
  filters: defaultFilters,
  setFilters: (_filters: Filters) => {
    void _filters;
  },
});
export const useFilters = () => useContext(FilterContext);

const alertStorageKey = "fluencia-sec-demo:alerts:v1";
const alertStorageEvent = "fluencia-sec-alerts";
let fallbackReviewed = "[]";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(alertStorageEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(alertStorageEvent, listener);
  };
}

function getReviewed() {
  try {
    return window.localStorage.getItem(alertStorageKey) ?? fallbackReviewed;
  } catch {
    return fallbackReviewed;
  }
}

export function useReviewedAlerts() {
  const data = useSyncExternalStore(subscribe, getReviewed, () => "[]");
  const reviewed = new Set<string>();
  try {
    const parsed: unknown = JSON.parse(data);
    if (Array.isArray(parsed)) {
      for (const id of parsed) if (typeof id === "string") reviewed.add(id);
    }
  } catch {
    /* A demonstração volta à lista inicial se o armazenamento estiver corrompido. */
  }
  return {
    reviewed,
    toggle(id: string) {
      if (reviewed.has(id)) reviewed.delete(id);
      else reviewed.add(id);
      fallbackReviewed = JSON.stringify([...reviewed]);
      try {
        window.localStorage.setItem(alertStorageKey, fallbackReviewed);
      } catch {
        /* O estado em memória mantém a triagem disponível. */
      }
      window.dispatchEvent(new Event(alertStorageEvent));
    },
  };
}

function NavLinks({ path }: { path: string }) {
  return navigation.map((item) => {
    const active =
      item.href === "/secretaria"
        ? path === item.href
        : path === item.href || path.startsWith(`${item.href}/`);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={active ? "sec-nav-active" : undefined}
        aria-current={
          active ? (item.href === path ? "page" : "location") : undefined
        }
      >
        <SecIcon name={item.icon} size={19} />
        <span className="sec-nav-full">{item.name}</span>
        <span className="sec-nav-compact">{item.compact}</span>
      </Link>
    );
  });
}

function ActiveNav() {
  return <NavLinks path={usePathname()} />;
}

export function SecretaryShell({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  return (
    <FilterContext.Provider value={{ filters, setFilters }}>
      <div className="sec-shell">
        <MunicipalFrame
          home="/secretaria"
          contentId="sec-content"
          area="Rede municipal"
          school="Secretaria de Educação"
          navigation={
            <nav className="sec-nav" aria-label="Navegação da Secretaria">
              <Suspense fallback={<NavLinks path="" />}>
                <ActiveNav />
              </Suspense>
            </nav>
          }
          footer={
            <div className="sec-sidebar-footer">
              <Icon name="calendar" size={18} />
              <span>
                <strong>Base demonstrativa</strong>
                <small>Dados até {snapshot}</small>
              </span>
            </div>
          }
          account={
            <div className="sec-top-actions">
              <span className="sec-demo">
                <i /> Demonstração
              </span>
              <Link
                className="sec-icon-button sec-top-bell"
                href="/secretaria/alertas"
                aria-label="Abrir central de alertas"
              >
                <SecIcon name="bell" size={19} />
              </Link>
              <span className="sec-profile">
                <span className="sec-avatar" aria-hidden="true">
                  SE
                </span>
                <span className="sec-profile-name">
                  <strong>Secretaria</strong>
                  <small>Portal demonstrativo</small>
                </span>
              </span>
            </div>
          }
          mobile={
            <nav
              className="sec-mobile-nav"
              aria-label="Navegação da Secretaria no celular"
            >
              <Suspense fallback={<NavLinks path="" />}>
                <ActiveNav />
              </Suspense>
            </nav>
          }
        >
          {children}
        </MunicipalFrame>
      </div>
    </FilterContext.Provider>
  );
}
