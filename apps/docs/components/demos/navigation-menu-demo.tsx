"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

/** Code-split: Radix NavigationMenu is ~10 kB gzip that only this page renders. */
export function NavigationMenuDemo() {
  return (
    <NavigationMenu className="w-full">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Producto</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-80 gap-1 p-2">
              {[
                { title: "Componentes", href: "#componentes", text: "35 primitivos con contratos." },
                { title: "Bloques", href: "#bloques", text: "Pantallas completas listas." },
                { title: "Tokens", href: "#tokens", text: "OKLCH con contraste verificado." },
              ].map((item) => (
                <li key={item.title}>
                  <NavigationMenuLink
                    href={item.href}
                    className="block rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="text-sm font-medium">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">{item.text}</span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Recursos</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1 p-2">
              <li>
                <NavigationMenuLink href="#docs" className="block rounded-md p-2 text-sm hover:bg-accent">
                  Documentación
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#changelog" className="block rounded-md p-2 text-sm hover:bg-accent">
                  Changelog
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            href="#precios"
            className="inline-flex h-9 items-center rounded-md px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Precios
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
