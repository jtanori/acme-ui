"use client";

import * as React from "react";

import { AuthBlock } from "@/components/blocks/auth/page";
import { FooterBlock } from "@/components/blocks/footer/page";
import { AppHeaderBlock } from "@/components/blocks/header/page";
import { NavbarBlock } from "@/components/blocks/navbar/page";
import { AppSidebar } from "@/components/blocks/shell/app-sidebar";
import { SiteHeader } from "@/components/blocks/shell/site-header";
import { Button } from "@/components/ui/button";
import { SidebarProvider } from "@/components/ui/sidebar";

const EN = {
  auth: {
    loginTitle: "Sign in",
    loginDescription: "Enter your email and password to continue.",
    loginSubmitLabel: "Sign in",
  },
  header: {
    openNavigation: "Open navigation",
    search: "Search",
    notifications: "Notifications",
    notificationsWithCount: "{label} ({count})",
    account: "Account of {name}",
  },
  navbar: { navLabel: "Site navigation", openMenu: "Open menu" },
  footer: {
    newsletterLabel: "Get updates",
    newsletterErrorMessage: "Could not subscribe. Try again.",
    newsletterPlaceholder: "you@company.com",
    newsletterSubmit: "Subscribe",
    newsletterPending: "Sending…",
    newsletterSuccess: "Done: check your email to confirm.",
    newsletterIdle: "One email a month. No noise.",
  },
  shell: {
    toggleLabel: "Toggle sidebar",
    toggleTitle: "Toggle sidebar (⌘B / Ctrl+B)",
    homeCrumb: "Home",
    searchLabel: "Search…",
    account: "Account of {name}",
  },
};

export function I18nBlockMessagesDemo() {
  const [english, setEnglish] = React.useState(false);

  return (
    <div data-i18n-block-demo className="grid gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Bloques de chrome con defaults ES y <code>messages</code> en EN.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setEnglish((value) => !value)}
        >
          {english ? "Ver copy ES bloques" : "Ver copy EN bloques"}
        </Button>
      </div>

      <div data-i18n-auth className="rounded-lg border border-border p-3">
        <AuthBlock
          mode="login"
          onSubmit={() => undefined}
          messages={english ? EN.auth : undefined}
        />
      </div>

      <div data-i18n-header className="overflow-hidden rounded-lg border border-border">
        <AppHeaderBlock
          user={{ name: "Ada", initials: "AD" }}
          onOpenSidebar={() => undefined}
          onOpenSearch={() => undefined}
          messages={english ? EN.header : undefined}
        />
      </div>

      <div data-i18n-navbar className="overflow-hidden rounded-lg border border-border">
        <NavbarBlock
          brand="ACME"
          items={[{ label: "Docs", href: "/docs" }]}
          ctaLabel="Start"
          ctaHref="/docs"
          messages={english ? EN.navbar : undefined}
        />
      </div>

      <div data-i18n-footer className="overflow-hidden rounded-lg border border-border">
        <FooterBlock
          columns={[{ title: "Docs", links: [{ label: "Guides", href: "/docs" }] }]}
          socials={[]}
          legal="Legal"
          onSubscribe={() => undefined}
          messages={english ? EN.footer : undefined}
        />
      </div>

      <div data-i18n-shell className="grid gap-3 overflow-hidden rounded-lg border border-border p-3">
        <SidebarProvider defaultOpen={false}>
          <SiteHeader
            pathname="/docs"
            onSearchClick={() => undefined}
            messages={english ? EN.shell : undefined}
          />
        </SidebarProvider>
        <SidebarProvider defaultOpen={false}>
          <AppSidebar
            user={{ name: "Ada", initials: "AD" }}
            userMenuItems={[{ type: "item", label: "Perfil", onSelect: () => undefined }]}
            messages={english ? EN.shell : undefined}
          />
        </SidebarProvider>
      </div>
    </div>
  );
}
