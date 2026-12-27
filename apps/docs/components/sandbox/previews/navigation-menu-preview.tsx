"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { SandboxProps } from "../types";
import { asNumber, asString } from "./shared";

export function NavigationMenuPreview(props: SandboxProps) {
  return (
    <NavigationMenu
      orientation={asString(props, "orientation", "horizontal") === "vertical" ? "vertical" : "horizontal"}
      delayDuration={asNumber(props, "delayDuration", 200)}
    >
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Producto</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1 p-2">
              <li>
                <NavigationMenuLink href="#componentes" className="block rounded-md p-2 text-sm hover:bg-accent">
                  Componentes
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#bloques" className="block rounded-md p-2 text-sm hover:bg-accent">
                  Bloques
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#precios" className="inline-flex h-9 items-center rounded-md px-3 text-sm font-medium hover:bg-accent">
            Precios
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
