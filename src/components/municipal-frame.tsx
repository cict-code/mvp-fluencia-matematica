import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { MunicipalBrand } from "./municipal-brand";
import { LogoutButton } from "./logout-button";

type FrameProps = {
  home: string;
  area: string;
  contentId?: string;
  school: string;
  navigation: ReactNode;
  mobile: ReactNode;
  account: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

export function MunicipalFrame({
  home,
  area,
  contentId = "conteudo",
  school,
  navigation,
  mobile,
  account,
  footer,
  children,
}: FrameProps) {
  return (
    <>
      <a className="skip-main" href={`#${contentId}`}>
        Ir para o conteúdo
      </a>
      <aside className="municipal-rail">
        <Link href={home} aria-label={`Fluência Matemática, início · ${area}`}>
          <MunicipalBrand />
        </Link>
        <div className="municipal-area">{area}</div>
        {navigation}
        <div className="municipal-foot">
          {footer ?? <LogoutButton className="municipal-exit" />}
        </div>
      </aside>
      <div className="municipal-frame">
        <header className="municipal-bar">
          <Link className="compact-brand" href={home}>
            <MunicipalBrand />
          </Link>
          <span className="municipal-unit">
            <Icon name="school" size={19} />
            {school}
          </span>
          <div className="municipal-account">
            {account}
            {!footer && <LogoutButton className="municipal-exit" />}
          </div>
        </header>
        <main id={contentId} tabIndex={-1} className="municipal-content">
          {children}
        </main>
      </div>
      {mobile}
    </>
  );
}

export function StaffIdentity({
  firstName,
  lastName,
  role,
}: {
  firstName: string;
  lastName: string;
  role: string;
}) {
  return (
    <span className="staff">
      <span aria-hidden="true">
        {firstName[0]}
        {lastName[0]}
      </span>
      <span>
        <strong>
          {firstName} {lastName}
        </strong>
        <small>{role}</small>
      </span>
    </span>
  );
}
