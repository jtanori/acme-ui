"use client";

import * as React from "react";

import { AuthBlock } from "@/components/blocks/auth/page";
import { CrudPage } from "@/components/blocks/crud/page";
import { DashboardBlock } from "@/components/blocks/dashboard/page";
import { EmptyFirstPage } from "@/components/blocks/empty-first/page";
import { FooterBlock } from "@/components/blocks/footer/page";
import { AppHeaderBlock } from "@/components/blocks/header/page";
import { MasterDetailBlock } from "@/components/blocks/master-detail/page";
import { NavbarBlock } from "@/components/blocks/navbar/page";
import { SettingsBlock } from "@/components/blocks/settings/page";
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
  crud: {
    pageTitle: "Users",
    pageDescription: "{total} team members.",
    inviteUser: "Invite user",
    searchPlaceholder: "Search users…",
    searchLabel: "Search users",
    filterLabel: "Filter by status",
    statusAll: "All",
    statusActive: "Active",
    statusInactive: "Inactive",
    statusPending: "Pending",
    statusBadgeActive: "Active",
    statusBadgeInactive: "Inactive",
    statusBadgePending: "Pending",
    roleAdmin: "Admin",
    roleMember: "Member",
    roleViewer: "Read only",
    emptyResultsTitle: "No results",
    emptySearchDescription: "No users for current search{query}.",
    clearFilters: "Clear filters",
    emptyTitle: "No users",
    emptyDescription: "Invite the first member of your team.",
    inviteFirst: "Invite user",
    selectAll: "Select all",
    tableUser: "User",
    tableEmail: "Email",
    tableRole: "Role",
    tableStatus: "Status",
    tableAmount: "Amount",
    tableActions: "Actions",
    selectUser: "Select {name}",
    actionsFor: "Actions for {name}",
    edit: "Edit",
    archive: "Archive",
    delete: "Delete",
    paginationLabel: "Pagination",
    previous: "Previous",
    next: "Next",
    showing: "Showing {from}–{to} of {total} users",
    selectedCount: "{count} selected",
    clearSelection: "Clear selection",
    deleteTitle: "Delete {count} user(s)",
    deleteDescription: "This action is irreversible and will delete the selected users.",
    cancel: "Cancel",
    deleteConfirm: "Delete permanently",
  },
  settings: {
    pageTitle: "Settings",
    pageDescription: "Manage general workspace information.",
    profileLabel: "Profile",
    profileDescription: "Your name, email and role visible to the team.",
    changeAvatar: "Change avatar",
    remove: "Remove",
    nameLabel: "Name",
    emailLabel: "Email",
    roleLabel: "Role / Title",
    rolePlaceholder: "Administrator",
    bioLabel: "Bio",
    bioPlaceholder: "Tell us about yourself or the workspace…",
    accountLabel: "Account",
    accountDescription: "Access email and role in the workspace.",
    accountEmailLabel: "Account email",
    accountEmailHint: "Used for security notifications.",
    currentRoleLabel: "Current role",
    noRolePlaceholder: "No role assigned",
    notificationsLabel: "Notifications",
    notificationsDescription: "Choose which emails you want to receive.",
    notificationEmailTitle: "Email updates",
    notificationEmailDescription: "Important workspace and plan changes.",
    notificationMentionsTitle: "Mentions",
    notificationMentionsDescription: "When someone mentions you in a comment.",
    notificationDigestTitle: "Weekly digest",
    notificationDigestDescription: "A Monday email with team activity.",
    appearanceLabel: "Appearance",
    appearanceDescription: "Interface visual theme.",
    appearanceAria: "Appearance theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    densityLabel: "Interface density",
    densityHint: "Vertical space left by each table and list row.",
    densityValue: "{value}% density",
    billingLabel: "Billing",
    billingDescription: "Current plan and billing email.",
    planName: "Pro plan",
    planMeta: "Monthly renewal · 48 users",
    planBadge: "Pro",
    storageLabel: "Storage",
    storageValue: "6.4 GB of 10 GB",
    storageAria: "Plan storage: 6.4 GB of 10 GB (64%)",
    storageHint: "Attachments from the last 90 days count toward the quota.",
    billingEmailLabel: "Billing email",
    dangerLabel: "Danger zone",
    dangerDescription: "Deleting the workspace is irreversible.",
    deleteWorkspace: "Delete workspace",
    deleteWorkspaceTitle: "Delete workspace?",
    deleteWorkspaceDescription: "This action is irreversible. All projects and associated data will be deleted.",
    cancel: "Cancel",
    deleteConfirm: "Delete permanently",
  },
  emptyFirst: {
    title: "Projects",
    description: "Manage your team's projects.",
    createLabel: "New project",
    emptyTitle: "Create your first project",
    emptyDescription: "Projects group tasks, documents and conversations for your team.",
    docsLabel: "View documentation",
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
  const [showDataBlocks, setShowDataBlocks] = React.useState(false);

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
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowDashboard((value) => !value)}
          >
            {showDashboard ? "Ocultar dashboard" : "Probar dashboard"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowDataBlocks((value) => !value)}
          >
            {showDataBlocks ? "Ocultar data blocks" : "Probar data blocks"}
          </Button>
        </div>
        {showDataBlocks ? (
          <div className="grid gap-4">
            <div data-i18n-crud className="rounded-lg border border-border p-2">
              <CrudPage
                users={[{ id: "u1", name: "Ada Lovelace", email: "ada@example.com", role: "admin", status: "active" }]}
                messages={english ? EN.crud : undefined}
              />
            </div>
            <div data-i18n-settings-block className="rounded-lg border border-border p-2">
              <SettingsBlock
                initialValues={{ name: "Ada Lovelace", description: "Bio", email: "ada@example.com", role: "admin" }}
                onSave={() => undefined}
                onAvatarChange={() => undefined}
                messages={english ? EN.settings : undefined}
              />
            </div>
            <div data-i18n-empty-first className="rounded-lg border border-border p-2">
              <EmptyFirstPage
                projects={[]}
                messages={english ? EN.emptyFirst : undefined}
              />
            </div>
          </div>
        ) : null}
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
