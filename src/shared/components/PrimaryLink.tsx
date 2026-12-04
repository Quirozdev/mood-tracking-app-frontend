import type React from "react";
import { Link } from "react-router";

interface Props extends React.ComponentProps<"a"> {
  href: string;
}

export function PrimaryLink({ href, children }: Props) {
  return (
    <Link
      to={href}
      className="text-preset-5 text-neutral-0 rounded-10 flex justify-center bg-blue-600 px-8 py-3 text-center not-disabled:cursor-pointer hover:bg-blue-700 focus:shadow-[0px_0px_0px_3px_var(--color-neutral-0),0px_0px_0px_5px_var(--color-blue-600)] disabled:bg-blue-200"
    >
      {children}
    </Link>
  );
}
