"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { Icon, type IconName } from "@/components/icons";
import { LogoutButton } from "@/components/logout-button";

const baseNav: { href: string; label: string; icon: IconName }[] = [
  { href: "/coordenacao", label: "Visão geral", icon: "home" },
  { href: "/coordenacao/relatorios", label: "Relatórios", icon: "chart" },
  { href: "/coordenacao/alertas", label: "Alertas", icon: "activities" },
  { href: "/coordenacao/usuarios", label: "Usuários", icon: "users" },
  { href: "/coordenacao/turmas", label: "Turmas", icon: "classes" },
];

export function CoordinationShell({ pilot, children, firstName, lastName, schoolName }: { pilot: boolean; children: React.ReactNode; firstName: string; lastName: string; schoolName: string }) {
  return <div className="coord-shell">
    <aside className="coord-sidebar">
      <Link className="coord-brand" href="/coordenacao" aria-label="Fluência Matemática, coordenação">
        <span className="coord-brand-icon">✦</span><span><strong>Fluência</strong><strong>Matemática</strong><small>GESTÃO ESCOLAR</small></span>
      </Link>
      <div className="coord-school-tag"><span className="coord-school-symbol"><Icon name="school" size={19}/></span><span><small>UNIDADE ESCOLAR</small><strong>{schoolName}</strong></span></div>
      <div className="coord-nav-label">NAVEGAÇÃO</div>
      <Suspense fallback={<CoordNav pilot={pilot} mobile={false} activePath=""/>}><ActiveCoordNav pilot={pilot} mobile={false}/></Suspense>
      <div className="coord-sidebar-bottom"><div className="coord-help"><span>✦</span><strong>Uma escola mais conectada.</strong><p>Dados claros para apoiar cada decisão.</p></div><LogoutButton className="coord-exit" /></div>
    </aside>
    <div className="coord-main-frame">
      <header className="coord-topbar"><div className="coord-mobile-brand"><span className="coord-brand-icon">✦</span><span><strong>Fluência Matemática</strong><small>Coordenação</small></span></div><div className="coord-top-school"><Icon name="school" size={17}/>{schoolName}</div><div className="coord-top-actions"><span className="coord-demo-chip">Dados da escola</span><span className="coord-admin-avatar" aria-hidden="true">{firstName[0]}{lastName[0]}</span><span className="coord-admin-name"><strong>{firstName} {lastName}</strong><small>Coordenação</small></span></div></header>
      <main className="coord-content">{children}</main>
    </div>
    <Suspense fallback={<CoordNav pilot={pilot} mobile activePath=""/>}><ActiveCoordNav pilot={pilot} mobile/></Suspense>
    <Toaster position="top-right" richColors closeButton />
  </div>;
}

function ActiveCoordNav({ pilot, mobile }: { pilot: boolean; mobile: boolean }) {
  const pathname = usePathname();
  return <CoordNav pilot={pilot} mobile={mobile} activePath={pathname}/>;
}

function CoordNav({ pilot, mobile, activePath }: { pilot: boolean; mobile: boolean; activePath: string }) {
  const navigation = pilot ? [...baseNav, { href: "/coordenacao/matriz-curricular", label: "Matriz curricular", icon: "calendar" as const }] : baseNav;
  return <nav data-pilot={pilot || undefined} className={mobile ? "coord-mobile-nav" : "coord-nav"} aria-label={mobile ? "Navegação da coordenação no celular" : "Navegação da coordenação"}>
    {navigation.map((item) => {
      const active = item.href === "/coordenacao" ? activePath === item.href : activePath.startsWith(item.href);
      return <Link key={item.href} href={item.href} className={mobile ? active ? "active" : "" : `coord-nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}><Icon name={item.icon} size={mobile ? 20 : 19}/><span>{mobile && item.icon === "calendar" ? "Matriz" : item.label}</span>{!mobile && <Icon name="chevron" size={15} className="coord-nav-arrow"/>}</Link>;
    })}
  </nav>;
}
