"use client";
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const SIDEBAR_KEYBOARD_SHORTCUT = "b";

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const mql = window.matchMedia("(max-width: 767px)");
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return isMobile;
}

type SidebarContextValue = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (v: boolean | ((v: boolean) => boolean)) => void;
  toggle: () => void;
  isMobile: boolean;
};
const SidebarContext = React.createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar debe usarse dentro de <SidebarProvider>");
  return ctx;
}

function SidebarProvider({ defaultOpen = true, children }: { defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpenState] = React.useState(defaultOpen);
  const isMobile = useIsMobile();

  const setOpen = React.useCallback((v: boolean | ((v: boolean) => boolean)) => {
    setOpenState((prev) => {
      const next = typeof v === "function" ? v(prev) : v;
      document.cookie = `sidebar_state=${next}; path=/; max-age=604800`;
      return next;
    });
  }, []);
  const toggle = React.useCallback(() => setOpen((v) => !v), [setOpen]);

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === SIDEBAR_KEYBOARD_SHORTCUT && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [toggle]);

  const state = open ? "expanded" : "collapsed";
  return (
    <SidebarContext.Provider value={{ state, open, setOpen, toggle, isMobile }}>
      <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
    </SidebarContext.Provider>
  );
}

function Sidebar({ className, children, ...props }: React.ComponentProps<"div">) {
  const { state, isMobile, open, setOpen } = useSidebar();

  if (isMobile) {
    return (
      <div className={cn("fixed inset-0 z-(--z-modal) md:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
        <div
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-background/80 backdrop-blur-sm transition-opacity", open ? "opacity-100" : "opacity-0")}
        />
        <div
          data-slot="sidebar"
          className={cn(
            "absolute inset-y-0 left-0 flex w-(--sidebar-width) flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div data-slot="sidebar-wrapper" data-state={state} className="group peer hidden md:block">
      <div className={cn("relative h-svh bg-transparent transition-[width] duration-200 ease-linear", "w-(--sidebar-width) group-data-[state=collapsed]:w-(--sidebar-width-icon)")} />
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-(--z-sticky) hidden h-svh flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-linear md:flex",
          "w-(--sidebar-width) group-data-[state=collapsed]:w-(--sidebar-width-icon)",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border px-4 group-data-[state=collapsed]:justify-center group-data-[state=collapsed]:px-0", className)}
      {...props}
    />
  );
}
function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-auto py-4 group-data-[state=collapsed]:items-center", className)}
      {...props}
    />
  );
}
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="sidebar-footer" className={cn("mt-auto shrink-0 border-t border-sidebar-border p-2", className)} {...props} />
  );
}
function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" className={cn("grid gap-1 px-2", className)} {...props} />;
}
function SidebarGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="sidebar-group-label" className={cn("px-2 text-xs font-medium tracking-wide text-muted-foreground uppercase group-data-[state=collapsed]:hidden", className)} {...props} />
  );
}
function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("grid gap-1", className)} {...props} />;
}
function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={className} {...props} />;
}

const sidebarMenuButtonVariants = cva(
  "flex w-full items-center gap-2 overflow-hidden rounded-md px-2 py-1.5 text-sm outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 group-data-[state=collapsed]:justify-center group-data-[state=collapsed]:px-0"
);

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; isActive?: boolean; tooltip?: string }) {
  const Comp = asChild ? Slot : "button";
  const { state, isMobile } = useSidebar();
  const button = (
    <Comp data-slot="sidebar-menu-button" data-active={isActive || undefined} className={cn(sidebarMenuButtonVariants(), className)} {...props} />
  );
  if (tooltip && state === "collapsed" && !isMobile) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="right">{tooltip}</TooltipContent>
      </Tooltip>
    );
  }
  return button;
}

function SidebarTrigger({ className, onClick, ...props }: React.ComponentProps<typeof Button>) {
  const { toggle } = useSidebar();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      className={cn("size-8", className)}
      aria-label="Alternar sidebar"
      onClick={(e) => { onClick?.(e); toggle(); }}
      {...props}>
      <PanelLeft />
    </Button>
  );
}

function SidebarInset({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-inset" className={cn("relative flex min-w-0 flex-1 flex-col bg-background", className)} {...props} />;
}

export {
  SidebarProvider,
  useSidebar,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
};
