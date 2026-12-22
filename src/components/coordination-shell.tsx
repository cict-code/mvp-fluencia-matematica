"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { Icon, type IconName } from "@/components/icons";
import { MunicipalFrame, StaffIdentity } from "@/components/municipal-frame";

const baseNav: { href: string; label: string; icon: IconName }[] = [
  { href: "/coordenacao", label: "Visão geral", icon: "home" },
  { href: "/coordenacao/relatorios", label: "Relatórios", icon: "chart" },
  { href: "/coordenacao/alertas", label: "Alertas", icon: "activities" },
  { href: "/coordenacao/usuarios", label: "Usuários", icon: "users" },
  { href: "/coordenacao/turmas", label: "Turmas", icon: "classes" },
];

export function CoordinationShell({
  pilot,
  children,
  firstName,
  lastName,
  schoolName,
}: {
  pilot: boolean;
  children: React.ReactNode;
  firstName: string;
  lastName: string;
  schoolName: string;
}) {
  return (
    <div className="coord-shell">
      <MunicipalFrame
        home="/coordenacao"
        area="Gestão escolar"
        school={schoolName}
        account={
          <StaffIdentity
            firstName={firstName}
            lastName={lastName}
            role="Coordenação"
          />
        }
        navigation={
          <Suspense
            fallback={<CoordNav pilot={pilot} mobile={false} activePath="" />}
          >
            <ActiveCoordNav pilot={pilot} mobile={false} />
          </Suspense>
        }
        mobile={
          <Suspense fallback={<CoordNav pilot={pilot} mobile activePath="" />}>
            <ActiveCoordNav pilot={pilot} mobile />
          </Suspense>
        }
      >
        {children}
      </MunicipalFrame>
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

function ActiveCoordNav({
  pilot,
  mobile,
}: {
  pilot: boolean;
  mobile: boolean;
}) {
  const pathname = usePathname();
  return <CoordNav pilot={pilot} mobile={mobile} activePath={pathname} />;
}

function CoordNav({
  pilot,
  mobile,
  activePath,
}: {
  pilot: boolean;
  mobile: boolean;
  activePath: string;
}) {
  const navigation = pilot
    ? [
        ...baseNav,
        {
          href: "/coordenacao/matriz-curricular",
          label: "Matriz curricular",
          icon: "calendar" as const,
        },
      ]
    : baseNav;
  return (
    <nav
      data-pilot={pilot || undefined}
      className={mobile ? "coord-mobile-nav" : "coord-nav"}
      aria-label={
        mobile
          ? "Navegação da coordenação no celular"
          : "Navegação da coordenação"
      }
    >
      {navigation.map((item) => {
        const active =
          item.href === "/coordenacao"
            ? activePath === item.href
            : activePath.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              mobile
                ? active
                  ? "active"
                  : ""
                : `coord-nav-link ${active ? "active" : ""}`
            }
            aria-current={active ? "page" : undefined}
          >
            <Icon name={item.icon} size={mobile ? 20 : 19} />
            <span>
              {mobile && item.icon === "calendar" ? "Matriz" : item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
