"use client";

import * as React from "react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Eye, EyeOff, Italic, Mail, Plus, Search, Underline } from "lucide-react";
import { toast } from "sonner";
import { KitchenSinkSection } from "../kitchen-sink-section";
import { meta } from "./meta";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const BUTTON_VARIANTS = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;
export function FormsActionsKitchenSink() {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("editor");
  const [notify, setNotify] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);
  const [fontScale, setFontScale] = React.useState([100]);
  const [priceRange, setPriceRange] = React.useState([120, 480]);

  const submitInvitation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success("Invitación enviada", {
      description: email ? `${email} recibirá acceso como ${role}.` : "Añade un correo para invitar.",
    });
  };

  return (
    <div className="mt-8 grid gap-6" aria-label="Kitchen sink de forms and actions">
      <KitchenSinkSection {...meta("forms-actions", 0)} description="Matriz de botones, badges, spinners, avatares y atajos de teclado.">
        <div className="grid gap-6">
          <div className="grid gap-3">
            {BUTTON_VARIANTS.map((variant) => (
              <div key={variant} className="flex flex-wrap items-center gap-2">
                <span className="w-24 font-mono text-xs text-muted-foreground">{variant}</span>
                <Button variant={variant} size="sm">Pequeño</Button>
                <Button variant={variant} size="default">Por defecto</Button>
                <Button variant={variant} size="lg">Grande</Button>
                <Button variant={variant} size="icon" aria-label={`Añadir (${variant})`}>
                  <Plus aria-hidden="true" />
                </Button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button loading>Guardando…</Button>
              <Button variant="outline" disabled>Deshabilitado</Button>
            </div>
          </div>
          <Separator />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Badges</h3>
              <div className="flex flex-wrap gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="successSoft">Pagada</Badge>
                <Badge variant="warningSoft">Pendiente</Badge>
                <Badge variant="destructiveSoft">Vencida</Badge>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Spinners</h3>
              <div className="flex flex-wrap items-center gap-3 text-primary">
                <Spinner className="size-4" />
                <Spinner className="size-5" />
                <Spinner className="size-6" />
                <Button loading variant="outline" size="sm">Cargando</Button>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Avatares</h3>
              <div className="flex items-center gap-2">
                <Avatar>
                  <AvatarFallback className="bg-primary/10 text-primary-soft-foreground">
                    AC
                  </AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarFallback className="bg-success/10 text-success-soft-foreground">
                    JT
                  </AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarFallback className="bg-muted text-muted-foreground">+3</AvatarFallback>
                </Avatar>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Atajos</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Kbd>⌘K</Kbd>
                <span className="text-xs text-muted-foreground">Buscar</span>
              </div>
            </div>
          </div>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("forms-actions", 1)} description="Controles de formulario y formulario compuesto de invitación.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="grid gap-4">
            <div className="grid gap-3">
              <InputGroup>
                <InputGroupAddon>
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  placeholder="Buscar componentes…"
                  aria-label="Buscar componentes"
                />
                <InputGroupAddon align="end">
                  <Kbd>⌘K</Kbd>
                </InputGroupAddon>
              </InputGroup>
              <InputGroup>
                <InputGroupInput
                  type={showPassword ? "text" : "password"}
                  defaultValue="acme-ui"
                  autoComplete="current-password"
                  aria-label="Contraseña"
                />
                <InputGroupAddon align="end">
                  <InputGroupButton
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </div>
            <FormField label="Correo electrónico" hint="Usaremos este correo solo para avisos." required>
              <Input type="email" placeholder="tu@empresa.com" />
            </FormField>
            <FormField label="Mensaje" hint="Máximo 280 caracteres.">
              <Textarea placeholder="Cuéntanos en qué podemos ayudarte…" />
            </FormField>
            <div className="flex items-center gap-2">
              <Checkbox id="ks-checkbox" defaultChecked />
              <Label htmlFor="ks-checkbox">Acepto los términos del servicio</Label>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
              <div>
                <Label htmlFor="ks-switch">Notificaciones por email</Label>
                <p className="text-xs text-muted-foreground">Resumen semanal de actividad</p>
              </div>
              <Switch id="ks-switch" checked={notify} onCheckedChange={setNotify} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ks-select">Rol</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="ks-select" aria-label="Rol">
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Invitar a un miembro</CardTitle>
              <CardDescription>Formulario compuesto con FormField, Input, Select y Button.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4" onSubmit={submitInvitation}>
                <FormField label="Correo del invitado" required>
                  <Input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="compañero@empresa.com"
                  />
                </FormField>
                <FormField label="Rol inicial">
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger aria-label="Rol inicial">
                      <SelectValue placeholder="Selecciona un rol" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
                <Button type="submit">
                  <Mail aria-hidden="true" />
                  Enviar invitación
                </Button>
              </form>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              El invitado recibirá un enlace válido durante 7 días.
            </CardFooter>
          </Card>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("forms-actions", 2)} description="Toggle de estado persistente, grupos de opciones excluyentes o múltiples y sliders de rango. Todos los controles son botones reales: el estado se anuncia, no se adivina.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-foreground">Toggle</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Toggle aria-label="Negrita" size="sm">
                  <Bold aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Cursiva" size="sm">
                  <Italic aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Subrayado" size="sm" defaultPressed>
                  <Underline aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Negrita (deshabilitada)" size="sm" disabled>
                  <Bold aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Silenciar notificaciones">
                  <Mail aria-hidden="true" />
                  Silenciar
                </Toggle>
              </div>
            </div>
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-foreground">Toggle con borde</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Toggle aria-label="Negrita" variant="outline" size="sm">
                  <Bold aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Cursiva" variant="outline" size="sm">
                  <Italic aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Subrayado" variant="outline" size="sm" defaultPressed>
                  <Underline aria-hidden="true" />
                </Toggle>
                <Toggle aria-label="Negrita (deshabilitada)" variant="outline" size="sm" disabled>
                  <Bold aria-hidden="true" />
                </Toggle>
              </div>
            </div>
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-foreground">ToggleGroup segmentado</h3>
              <ToggleGroup
                type="single"
                defaultValue="left"
                aria-label="Alineación del texto"
              >
                <ToggleGroupItem value="left" aria-label="Izquierda">
                  <AlignLeft aria-hidden="true" />
                </ToggleGroupItem>
                <ToggleGroupItem value="center" aria-label="Centro">
                  <AlignCenter aria-hidden="true" />
                </ToggleGroupItem>
                <ToggleGroupItem value="right" aria-label="Derecha">
                  <AlignRight aria-hidden="true" />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-foreground">ToggleGroup múltiple</h3>
              <ToggleGroup
                type="multiple"
                defaultValue={["bold", "italic"]}
                aria-label="Formato de texto"
              >
                <ToggleGroupItem value="bold" aria-label="Negrita">
                  <Bold aria-hidden="true" />
                </ToggleGroupItem>
                <ToggleGroupItem value="italic" aria-label="Cursiva">
                  <Italic aria-hidden="true" />
                </ToggleGroupItem>
                <ToggleGroupItem value="underline" aria-label="Subrayado">
                  <Underline aria-hidden="true" />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-foreground">ToggleGroup con borde</h3>
              <ToggleGroup
                type="single"
                variant="outline"
                defaultValue="pendiente"
                aria-label="Filtrar por estado"
              >
                <ToggleGroupItem value="todas">Todas</ToggleGroupItem>
                <ToggleGroupItem value="pendiente">Pendientes</ToggleGroupItem>
                <ToggleGroupItem value="pagada">Pagadas</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
          <div className="grid gap-5">
            <div className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <Label htmlFor="ks-font-scale">Tamaño de texto base</Label>
                <span className="tabular-nums text-muted-foreground">{fontScale[0]}%</span>
              </div>
              <Slider
                id="ks-font-scale"
                value={fontScale}
                onValueChange={setFontScale}
                min={80}
                max={140}
                step={5}
                aria-label="Tamaño de texto base"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <span>Rango de precio</span>
                <span className="tabular-nums text-muted-foreground">
                  {priceRange[0]}–{priceRange[1]} €
                </span>
              </div>
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                min={0}
                max={600}
                step={20}
                thumbLabels={["Precio mínimo", "Precio máximo"]}
              />
            </div>
            <div className="grid gap-2">
              <span className="text-sm">Slider deshabilitado</span>
              <Slider defaultValue={[40]} disabled aria-label="Volumen (deshabilitado)" />
            </div>
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-foreground">FormField con Slider</h3>
              {/* `role="slider"` no admite `aria-required`: la obligatoriedad se
                  anuncia con el texto "Campo obligatorio" que `FormField`
                  describe en el thumb, no con un atributo inerte. */}
              <FormField
                label="Nivel de compresión"
                hint="Se comprime la imagen antes de subirla."
                required
              >
                <Slider defaultValue={[40]} aria-label="Nivel de compresión" />
              </FormField>
            </div>
          </div>
        </div>
      </KitchenSinkSection>
    </div>
  );
}
