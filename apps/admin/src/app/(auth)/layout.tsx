import type { ReactNode } from "react";

type AuthLayoutProps = {
  children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex flex-1 items-center justify-center bg-sidebar p-4">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
