"use client";

import * as React from "react";

import { AuthBlock } from "@/components/blocks/auth/page";
import { DashboardBlock } from "@/components/blocks/dashboard/page";
import { FooterBlock } from "@/components/blocks/footer/page";
import { AppHeaderBlock } from "@/components/blocks/header/page";
import { MasterDetailBlock } from "@/components/blocks/master-detail/page";
import { NavbarBlock } from "@/components/blocks/navbar/page";
import {
  PublicContactPage,
  PublicPageLayout,
  PublicUnsubscribePage,
} from "@/components/blocks/public-pages/page";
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
  publicPages: {
    navLabel: "Public pages",
    metaUpdatedPrefix: "Updated:",
    metaEffectivePrefix: "Effective:",
    metaVersionPrefix: "Version:",
    contactNameLabel: "Name",
    contactEmailLabel: "Email",
    contactMessageLabel: "Message",
    contactSubmitLabel: "Send message",
    unsubscribeEmailLabel: "Email",
    unsubscribeSubmitLabel: "Request removal",
    unsubscribeConfirmLabel: "Confirm removal",
    unsubscribeConfirmPrompt: "Confirm you want to stop receiving these emails.",
    unsubscribeInvalidMessage: "This removal link is invalid.",
    unsubscribeExpiredMessage: "This removal link expired. Request a new one.",
    unsubscribeSuccessMessage: "Your removal was processed successfully.",
    unsubscribeErrorMessage: "We could not process the request. Please try again.",
  },
  masterDetail: {
    searchPlaceholder: "Search…",
    searchLabel: "Search items",
    emptyResultsTitle: "No results",
    emptyResultsDescription: "No items for «{query}».",
    clearSearch: "Clear search",
    selectItem: "Select an item",
    selectItemDescription: "Choose an item from the list to see its details.",
  },
  dashboard: {
    pageTitle: "Overview",
    pageDescription: "Team activity summary.",
    monthLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    chartTitle: "Monthly revenue",
    chartPeriodsLabel: "{title}: {count} periods",
    goalLabel: "{label}: {current} of {target}",
    goalProgress: "{current} of {target}",
    activityTitle: "Recent activity",
    viewAll: "View all",
    invoicesTitle: "Latest invoices",
    recentInvoices: "{count} recent",
    tableInvoice: "Invoice",
    tableCustomer: "Customer",
    tableStatus: "Status",
    tableDate: "Date",
    tableAmount: "Amount",
    statusPaid: "Paid",
    statusPending: "Pending",
    statusOverdue: "Overdue",
  },
};

export function I18nBlockMessagesDemo() {
  const [english, setEnglish] = React.useState(false);
  const [showDashboard, setShowDashboard] = React.useState(false);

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

      <div data-i18n-public-pages className="grid gap-4 rounded-lg border border-border p-3">
        <PublicPageLayout
          nav={[{ id: "contact", label: "Contacto", href: "#contact" }]}
          meta={{ updatedAt: "2026-12-27" }}
          messages={english ? EN.publicPages : undefined}
        >
          <p className="text-sm">Contenido</p>
        </PublicPageLayout>
        <PublicContactPage
          onSubmit={() => undefined}
          messages={english ? EN.publicPages : undefined}
        />
        <PublicUnsubscribePage
          state="valid"
          onConfirm={() => undefined}
          messages={english ? EN.publicPages : undefined}
        />
      </div>

      <div data-i18n-master-detail className="h-72 overflow-hidden rounded-lg border border-border">
        <MasterDetailBlock
          items={[{ id: "a", title: "Item A" }]}
          onSelect={() => undefined}
          renderDetail={(item) => <p className="text-sm">Detalle de {item.title}</p>}
          messages={english ? EN.masterDetail : undefined}
        />
      </div>

      <div className="grid gap-2 rounded-lg border border-border p-3">
        <div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowDashboard((value) => !value)}
          >
            {showDashboard ? "Ocultar dashboard" : "Probar dashboard"}
          </Button>
        </div>
        {showDashboard ? (
          <div data-i18n-dashboard>
            <DashboardBlock
              data={{
                kpis: [],
                series: [{ label: "X", value: 10 }],
                activity: [],
              }}
              messages={english ? EN.dashboard : undefined}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
