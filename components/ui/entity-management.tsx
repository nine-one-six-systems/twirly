"use client"

import type React from "react"
import { useState } from "react"
import { Plus, Trash2, Link2, X } from "lucide-react"
import type { Entity, Connection, Layer } from "@/lib/ecosystem-data"

interface EntityManagementProps {
  entities: Entity[]
  connections: Connection[]
  layers: Layer[]
  onClose: () => void
  onAddEntity: (entity: Omit<Entity, "id"> & { layerIndex: string }) => void
  onEditEntity: (id: string, entity: Partial<Entity>) => void
  onDeleteEntity: (id: string) => void
  onAddConnection: (connection: Connection) => void
  onShowToast: (type: "success" | "error" | "info", title: string, description?: string) => void
  onConfirm: (title: string, description: string, onConfirm: () => void) => void
}

export function EntityManagement({
  entities,
  connections,
  layers,
  onClose,
  onAddEntity,
  onEditEntity,
  onDeleteEntity,
  onAddConnection,
  onShowToast,
  onConfirm,
}: EntityManagementProps) {
  const [isAddingEntity, setIsAddingEntity] = useState(false)
  const [isAddingConnection, setIsAddingConnection] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [entityForm, setEntityForm] = useState({
    name: "",
    description: "",
    sector: "",
    layerIndex: "",
    angle: "0",
    radius: "0.5",
    isProject: false,
    isPotential: false,
  })

  const [connectionForm, setConnectionForm] = useState({
    from: "",
    to: "",
    type: "data" as const,
    strength: 0.8,
  })

  const validateEntityForm = () => {
    const newErrors: Record<string, string> = {}

    if (!entityForm.name.trim()) {
      newErrors.name = "Name is required"
    } else if (entityForm.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!entityForm.description.trim()) {
      newErrors.description = "Description is required"
    }

    if (!entityForm.sector) {
      newErrors.sector = "Service type is required"
    }

    if (!entityForm.layerIndex) {
      newErrors.layerIndex = "Layer is required"
    }

    const angle = Number.parseFloat(entityForm.angle)
    if (isNaN(angle) || angle < 0 || angle > 360) {
      newErrors.angle = "Angle must be between 0 and 360"
    }

    const radius = Number.parseFloat(entityForm.radius)
    if (isNaN(radius) || radius < 0 || radius > 1) {
      newErrors.radius = "Radius must be between 0 and 1"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAddEntity = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateEntityForm()) {
      onShowToast("error", "Validation Error", "Please fix the errors in the form")
      return
    }

    setIsAddingEntity(true)

    try {
      await onAddEntity({
        name: entityForm.name.trim(),
        description: entityForm.description.trim(),
        sector: entityForm.sector,
        angle: Number.parseFloat(entityForm.angle),
        radius: Number.parseFloat(entityForm.radius),
        isProject: entityForm.isProject,
        isPotential: entityForm.isPotential,
        layerIndex: entityForm.layerIndex,
      } as any)

      onShowToast("success", "Entity Added", `"${entityForm.name}" has been added successfully`)

      setEntityForm({
        name: "",
        description: "",
        sector: "",
        layerIndex: "",
        angle: "0",
        radius: "0.5",
        isProject: false,
        isPotential: false,
      })
      setErrors({})
    } catch (error) {
      onShowToast("error", "Failed to Add Entity", "An error occurred while adding the entity")
    } finally {
      setIsAddingEntity(false)
    }
  }

  const handleAddConnection = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!connectionForm.from || !connectionForm.to) {
      onShowToast("error", "Validation Error", "Please select both entities")
      return
    }

    if (connectionForm.from === connectionForm.to) {
      onShowToast("error", "Invalid Connection", "Cannot connect an entity to itself")
      return
    }

    setIsAddingConnection(true)

    try {
      await onAddConnection({
        from: connectionForm.from,
        to: connectionForm.to,
        type: connectionForm.type,
        strength: connectionForm.strength,
      })

      onShowToast("success", "Connection Added", "Connection has been created successfully")

      setConnectionForm({
        from: "",
        to: "",
        type: "data",
        strength: 0.8,
      })
    } catch (error) {
      onShowToast("error", "Failed to Add Connection", "An error occurred while creating the connection")
    } finally {
      setIsAddingConnection(false)
    }
  }

  const handleDeleteEntity = (entity: Entity) => {
    onConfirm(
      "Delete Entity",
      `Are you sure you want to delete "${entity.name}"? This action cannot be undone.`,
      () => {
        onDeleteEntity(entity.id)
        onShowToast("success", "Entity Deleted", `"${entity.name}" has been removed`)
      },
    )
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
        role="presentation"
        aria-hidden="true"
      />

      <div
        className="fixed right-0 top-0 bottom-0 w-[500px] bg-card border-l border-border z-50 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entity-management-title"
      >
        <div className="sticky top-0 bg-card/95 backdrop-blur-xl border-b border-border p-4 flex items-center justify-between">
          <h2 id="entity-management-title" className="text-lg font-semibold text-foreground">
            Entity Management
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Close entity management panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Add Entity Form */}
          <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add New Entity
            </h3>

            <form onSubmit={handleAddEntity} className="space-y-4" noValidate>
              <div>
                <label htmlFor="entity-name" className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Name <span className="text-destructive">*</span>
                </label>
                <input
                  id="entity-name"
                  type="text"
                  placeholder="Enter entity name"
                  value={entityForm.name}
                  onChange={(e) => {
                    setEntityForm({ ...entityForm, name: e.target.value })
                    if (errors.name) setErrors({ ...errors, name: "" })
                  }}
                  className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors ${
                    errors.name ? "border-destructive focus:ring-destructive/50" : "border-border focus:ring-primary/50"
                  }`}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "entity-name-error" : undefined}
                  required
                />
                {errors.name && (
                  <p id="entity-name-error" className="text-xs text-destructive mt-1" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="entity-description" className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Description <span className="text-destructive">*</span>
                </label>
                <textarea
                  id="entity-description"
                  placeholder="Brief description of the entity"
                  value={entityForm.description}
                  onChange={(e) => {
                    setEntityForm({ ...entityForm, description: e.target.value })
                    if (errors.description) setErrors({ ...errors, description: "" })
                  }}
                  rows={2}
                  className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors resize-none ${
                    errors.description
                      ? "border-destructive focus:ring-destructive/50"
                      : "border-border focus:ring-primary/50"
                  }`}
                  aria-invalid={!!errors.description}
                  aria-describedby={errors.description ? "entity-description-error" : undefined}
                  required
                />
                {errors.description && (
                  <p id="entity-description-error" className="text-xs text-destructive mt-1" role="alert">
                    {errors.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="entity-sector" className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Service <span className="text-destructive">*</span>
                  </label>
                  <select
                    id="entity-sector"
                    value={entityForm.sector}
                    onChange={(e) => {
                      setEntityForm({ ...entityForm, sector: e.target.value })
                      if (errors.sector) setErrors({ ...errors, sector: "" })
                    }}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors ${
                      errors.sector
                        ? "border-destructive focus:ring-destructive/50"
                        : "border-border focus:ring-primary/50"
                    }`}
                    aria-invalid={!!errors.sector}
                    required
                  >
                    <option value="">Select service...</option>
                    <option value="core">Core Infrastructure</option>
                    <option value="partner">Strategic Partners</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="fintech">FinTech</option>
                    <option value="home-services">Home Services</option>
                    <option value="missions">Non-Profit</option>
                    <option value="agriculture">Agriculture</option>
                    <option value="client">Clients</option>
                  </select>
                  {errors.sector && (
                    <p className="text-xs text-destructive mt-1" role="alert">
                      {errors.sector}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="entity-layer" className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Layer <span className="text-destructive">*</span>
                  </label>
                  <select
                    id="entity-layer"
                    value={entityForm.layerIndex}
                    onChange={(e) => {
                      setEntityForm({ ...entityForm, layerIndex: e.target.value })
                      if (errors.layerIndex) setErrors({ ...errors, layerIndex: "" })
                    }}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors ${
                      errors.layerIndex
                        ? "border-destructive focus:ring-destructive/50"
                        : "border-border focus:ring-primary/50"
                    }`}
                    aria-invalid={!!errors.layerIndex}
                    required
                  >
                    <option value="">Select layer...</option>
                    {layers.map((layer, index) => (
                      <option key={index} value={index}>
                        {layer.name}
                      </option>
                    ))}
                  </select>
                  {errors.layerIndex && (
                    <p className="text-xs text-destructive mt-1" role="alert">
                      {errors.layerIndex}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="entity-angle" className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Angle (0-360°)
                  </label>
                  <input
                    id="entity-angle"
                    type="number"
                    min="0"
                    max="360"
                    step="1"
                    value={entityForm.angle}
                    onChange={(e) => {
                      setEntityForm({ ...entityForm, angle: e.target.value })
                      if (errors.angle) setErrors({ ...errors, angle: "" })
                    }}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors ${
                      errors.angle
                        ? "border-destructive focus:ring-destructive/50"
                        : "border-border focus:ring-primary/50"
                    }`}
                    aria-invalid={!!errors.angle}
                  />
                  {errors.angle && (
                    <p className="text-xs text-destructive mt-1" role="alert">
                      {errors.angle}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="entity-radius" className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Radius (0-1)
                  </label>
                  <input
                    id="entity-radius"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={entityForm.radius}
                    onChange={(e) => {
                      setEntityForm({ ...entityForm, radius: e.target.value })
                      if (errors.radius) setErrors({ ...errors, radius: "" })
                    }}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors ${
                      errors.radius
                        ? "border-destructive focus:ring-destructive/50"
                        : "border-border focus:ring-primary/50"
                    }`}
                    aria-invalid={!!errors.radius}
                  />
                  {errors.radius && (
                    <p className="text-xs text-destructive mt-1" role="alert">
                      {errors.radius}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={entityForm.isProject}
                    onChange={(e) => setEntityForm({ ...entityForm, isProject: e.target.checked })}
                    className="rounded border-border focus:ring-2 focus:ring-primary/50"
                  />
                  <span>Project</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={entityForm.isPotential}
                    onChange={(e) => setEntityForm({ ...entityForm, isPotential: e.target.checked })}
                    className="rounded border-border focus:ring-2 focus:ring-primary/50"
                  />
                  <span>Potential Client</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isAddingEntity}
                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 flex items-center justify-center gap-2"
              >
                {isAddingEntity ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add Entity
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Entity List */}
          <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
            <h3 className="text-sm font-semibold mb-4">Manage Entities ({entities.length})</h3>

            {entities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No entities yet</p>
                <p className="text-xs mt-1">Add your first entity using the form above</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {entities.map((entity) => (
                  <div
                    key={entity.id}
                    className="p-3 bg-background rounded-lg border border-border/50 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="font-medium text-sm">{entity.name}</div>
                          {entity.isProject && (
                            <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-600 rounded">Project</span>
                          )}
                          {entity.isPotential && (
                            <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-600 rounded">
                              Potential
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 truncate">{entity.description}</div>
                      </div>
                      <button
                        onClick={() => handleDeleteEntity(entity)}
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded hover:bg-destructive/20 transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
                        aria-label={`Delete ${entity.name}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Connection Form */}
          <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Link2 className="w-4 h-4" /> Add Connection
            </h3>

            <form onSubmit={handleAddConnection} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="connection-from" className="block text-xs font-medium text-muted-foreground mb-1.5">
                    From <span className="text-destructive">*</span>
                  </label>
                  <select
                    id="connection-from"
                    value={connectionForm.from}
                    onChange={(e) => setConnectionForm({ ...connectionForm, from: e.target.value })}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                    disabled={entities.length === 0}
                  >
                    <option value="">Select entity...</option>
                    {entities.map((entity) => (
                      <option key={entity.id} value={entity.id}>
                        {entity.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="connection-to" className="block text-xs font-medium text-muted-foreground mb-1.5">
                    To <span className="text-destructive">*</span>
                  </label>
                  <select
                    id="connection-to"
                    value={connectionForm.to}
                    onChange={(e) => setConnectionForm({ ...connectionForm, to: e.target.value })}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                    disabled={entities.length === 0}
                  >
                    <option value="">Select entity...</option>
                    {entities.map((entity) => (
                      <option key={entity.id} value={entity.id}>
                        {entity.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="connection-type" className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Connection Type
                </label>
                <select
                  id="connection-type"
                  value={connectionForm.type}
                  onChange={(e) => setConnectionForm({ ...connectionForm, type: e.target.value as any })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="data">Data</option>
                  <option value="services">Services</option>
                  <option value="financial">Financial</option>
                  <option value="community">Community</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isAddingConnection || entities.length < 2}
                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 flex items-center justify-center gap-2"
              >
                {isAddingConnection ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" />
                    Add Connection
                  </>
                )}
              </button>

              {entities.length < 2 && (
                <p className="text-xs text-muted-foreground text-center">
                  Add at least 2 entities to create connections
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
