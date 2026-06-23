import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Cpu,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  X,
  Wrench,
  Printer,
  Monitor,
  Zap,
  AlertTriangle,
  Edit2,
  ChevronDown,
  Settings2,
  Power,
  CalendarClock,
} from "lucide-react";

/* ----------------- Date helpers ----------------- */

function formatDateTime(v) {
  try {
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString();
  } catch {
    return "";
  }
}

// datetime-local value => string MySQL friendly (YYYY-MM-DD HH:mm:ss) or null
// IMPORTANT: avoid ISO "Z" that breaks MySQL DATETIME parsing sometimes.
function dtLocalToMysql(dtLocal) {
  if (!dtLocal) return null;
  const d = new Date(dtLocal);
  if (Number.isNaN(d.getTime())) return null;

  const pad = (n) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

// string date => datetime-local string (YYYY-MM-DDTHH:mm) for input default
function isoToDtLocal(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  } catch {
    return "";
  }
}

function parseDate(v) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Statut calculé basé sur maintenance_from / maintenance_until
 *
 * - scheduled: maintenance_from > now => machine DISPONIBLE (maintenance programmée)
 * - inMaintenance: now >= from && (until null || now < until) => EN MAINTENANCE
 * - ended: until && now >= until => DISPONIBLE
 * - no dates: fallback to is_active
 */
function getMachineComputedStatus(machine, now = new Date()) {
  const from = parseDate(machine.maintenance_from);
  const until = parseDate(machine.maintenance_until);

  const hasFrom = !!from;
  const hasUntil = !!until;

  const nowMs = now.getTime();
  const fromMs = from?.getTime();
  const untilMs = until?.getTime();

  const scheduledMaintenance = hasFrom && nowMs < fromMs;

  const inMaintenance =
    hasFrom && nowMs >= fromMs && (!hasUntil || nowMs < untilMs);

  const maintenanceEnded = hasUntil && nowMs >= untilMs;

  let isAvailableNow;
  if (hasFrom || hasUntil) {
    // Dates présentes => on se base sur les dates
    if (inMaintenance) isAvailableNow = false;
    else isAvailableNow = true; // scheduled OR ended OR between windows
  } else {
    // pas de dates => fallback is_active
    isAvailableNow = !!machine.is_active;
  }

  return {
    isAvailableNow,
    inMaintenance,
    scheduledMaintenance,
    maintenanceEnded,
    from,
    until,
  };
}

/* ----------------- UI helpers ----------------- */

function MachineIcon({ name, color }) {
  const n = (name || "").toLowerCase();
  if (
    n.includes("imprimante") ||
    n.includes("prusa") ||
    n.includes("ultimaker") ||
    n.includes("3d")
  )
    return <Printer size={20} color={color} />;
  if (n.includes("laser") || n.includes("trotec") || n.includes("epilog"))
    return <Zap size={20} color={color} />;
  if (n.includes("cnc") || n.includes("shapeoko"))
    return <Cpu size={20} color={color} />;
  if (n.includes("soudure") || n.includes("électronique"))
    return <Wrench size={20} color={color} />;
  return <Monitor size={20} color={color} />;
}

function StatusBadge({ machine }) {
  const st = getMachineComputedStatus(machine);

  // Disponible
  if (st.isAvailableNow) {
    // Disponible mais maintenance programmée
    if (st.scheduledMaintenance) {
      return (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 800,
            background: "#eff6ff",
            color: "#2563eb",
            border: "1px solid #bfdbfe",
            flexWrap: "wrap",
          }}
        >
          <CheckCircle2 size={12} /> Disponible
          <span style={{ fontWeight: 900, marginLeft: 4 }}>
            • maintenance à partir du {formatDateTime(machine.maintenance_from)}
          </span>
        </span>
      );
    }

    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: "4px 10px",
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 800,
          background: "#ecfdf5",
          color: "#16a34a",
          border: "1px solid #bbf7d0",
        }}
      >
        <CheckCircle2 size={12} /> Disponible
      </span>
    );
  }

  // Maintenance en cours
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 800,
        background: "#fff7ed",
        color: "#ea580c",
        border: "1px solid #fed7aa",
        flexWrap: "wrap",
      }}
    >
      <AlertTriangle size={12} /> Maintenance
      {machine.maintenance_from ? (
        <span style={{ fontWeight: 900, marginLeft: 4 }}>
          • depuis {formatDateTime(machine.maintenance_from)}
        </span>
      ) : null}
      {machine.maintenance_until ? (
        <span style={{ fontWeight: 900, marginLeft: 4 }}>
          • jusqu’au {formatDateTime(machine.maintenance_until)}
        </span>
      ) : (
        <span style={{ fontWeight: 900, marginLeft: 4 }}>• fin non précisée</span>
      )}
    </span>
  );
}

/* ----------------- Machine card ----------------- */

function MachineCard({ machine, onRemove, onEdit, onToggle }) {
  const st = getMachineComputedStatus(machine);
  const isAvailable = st.isAvailableNow;

  const [hover, setHover] = useState(false);
  const iconColor = isAvailable ? "#2563eb" : "#94a3b8";
  const iconBg = isAvailable ? "#eff6ff" : "#f1f5f9";

  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        border: hover ? "1px solid #bfdbfe" : "1px solid #e8eef8",
        boxShadow: hover
          ? "0 8px 32px rgba(37,99,235,0.10)"
          : "0 1px 4px rgba(15,23,42,0.05)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "all 150ms",
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ padding: "18px 18px 12px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: iconBg,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <MachineIcon name={machine.name} color={iconColor} />
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 2,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 900,
                    color: "#94a3b8",
                    background: "#f1f5f9",
                    border: "1px solid #e2e8f0",
                    borderRadius: 5,
                    padding: "1px 6px",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                 
                </span>
              </div>

              <div
                style={{
                  fontWeight: 900,
                  fontSize: 15,
                  color: "#0f172a",
                  lineHeight: 1.2,
                }}
              >
                {machine.name}
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  fontWeight: 600,
                  marginTop: 2,
                }}
              >
                {machine.category?.name || "Sans catégorie"}
              </div>
            </div>
          </div>

          <StatusBadge machine={machine} />
        </div>

        <p
          style={{
            fontSize: 13,
            color: "#475569",
            lineHeight: 1.65,
            fontWeight: 500,
            margin: 0,
            minHeight: 42,
          }}
        >
          {machine.description || "Aucune description disponible."}
        </p>

        {(st.inMaintenance || st.scheduledMaintenance) && (
          <div
            style={{
              marginTop: 12,
              display: "grid",
              gap: 6,
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid #fed7aa",
              background: "#fff7ed",
              color: "#9a3412",
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CalendarClock size={14} />
              {st.scheduledMaintenance ? (
                <span>
                  Maintenance programmée à partir du{" "}
                  <span style={{ fontWeight: 900 }}>
                    {formatDateTime(machine.maintenance_from)}
                  </span>
                </span>
              ) : (
                <span>
                  Maintenance en cours depuis{" "}
                  <span style={{ fontWeight: 900 }}>
                    {formatDateTime(machine.maintenance_from)}
                  </span>
                </span>
              )}
            </div>

            {machine.maintenance_until ? (
              <div style={{ paddingLeft: 22 }}>
                Jusqu’au{" "}
                <span style={{ fontWeight: 900 }}>
                  {formatDateTime(machine.maintenance_until)}
                </span>
              </div>
            ) : (
              <div style={{ paddingLeft: 22, color: "#a16207" }}>
                Fin non précisée
              </div>
            )}
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: "auto",
          borderTop: "1px solid #f1f5f9",
          padding: "10px 14px",
          display: "flex",
          gap: 8,
        }}
      >
        <button
          onClick={() => onEdit(machine)}
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "9px 0",
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            background: "white",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 13,
            color: "#374151",
            transition: "all 100ms",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#eff6ff";
            e.currentTarget.style.borderColor = "#2563eb";
            e.currentTarget.style.color = "#2563eb";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white";
            e.currentTarget.style.borderColor = "#e5e7eb";
            e.currentTarget.style.color = "#374151";
          }}
        >
          <Edit2 size={14} /> Modifier
        </button>

        {/* Toggle active / maintenance */}
        <button
          onClick={() => onToggle(machine)}
          title={isAvailable ? "Mettre en maintenance" : "Remettre disponible"}
          style={{
            width: 38,
            height: 38,
            display: "grid",
            placeItems: "center",
            border: isAvailable ? "1px solid #fed7aa" : "1px solid #bbf7d0",
            borderRadius: 10,
            background: "white",
            cursor: "pointer",
            color: isAvailable ? "#ea580c" : "#16a34a",
            transition: "all 100ms",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = isAvailable ? "#fff7ed" : "#ecfdf5";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white";
          }}
        >
          <Power size={15} />
        </button>

        <button
          onClick={() => {
            if (window.confirm(`Supprimer "${machine.name}" ?`))
              onRemove(machine.id);
          }}
          style={{
            width: 38,
            height: 38,
            display: "grid",
            placeItems: "center",
            border: "1px solid #fecaca",
            borderRadius: 10,
            background: "white",
            cursor: "pointer",
            color: "#dc2626",
            transition: "all 100ms",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#fff1f2")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

/* ----------------- Maintenance modal (FROM + UNTIL) ----------------- */

function MaintenanceModal({ machine, onClose, onConfirm }) {
  // default: NOW for from, empty for until
  const [fromDt, setFromDt] = useState(() =>
    isoToDtLocal(new Date().toISOString())
  );
  const [untilDt, setUntilDt] = useState("");

  const inp = {
    border: "1.5px solid #e5e7eb",
    borderRadius: 10,
    padding: "10px 13px",
    outline: "none",
    fontWeight: 700,
    fontSize: 14,
    width: "100%",
    boxSizing: "border-box",
    fontFamily: "inherit",
  };

  const hint = { fontSize: 12, color: "#94a3b8", fontWeight: 700 };

  const label = {
    fontSize: 12,
    fontWeight: 800,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  };

  const invalidRange =
    fromDt &&
    untilDt &&
    new Date(untilDt).getTime() < new Date(fromDt).getTime();

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.55)",
        display: "grid",
        placeItems: "center",
        zIndex: 400,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{
          width: "min(560px,100%)",
          background: "white",
          borderRadius: 18,
          boxShadow: "0 24px 64px rgba(15,23,42,0.22)",
          overflow: "hidden",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "18px 20px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 18, color: "#0f172a" }}>
            Mettre en maintenance
          </div>
          <button
            style={{
              border: "1px solid #e5e7eb",
              background: "white",
              padding: 6,
              borderRadius: 8,
              cursor: "pointer",
              lineHeight: 0,
            }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "20px", display: "grid", gap: 14 }}>
          <div style={{ fontWeight: 900, color: "#0f172a" }}>{machine.name}</div>
          <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>
            Choisis la période de maintenance : <strong>début</strong> obligatoire,{" "}
            <strong>fin</strong> optionnelle.
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <label style={label}>Maintenance depuis</label>
            <input
              type="datetime-local"
              style={inp}
              value={fromDt}
              onChange={(e) => setFromDt(e.target.value)}
            />
            <div style={hint}>Début de maintenance (obligatoire).</div>
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <label style={label}>Maintenance jusqu’au</label>
            <input
              type="datetime-local"
              style={inp}
              value={untilDt}
              onChange={(e) => setUntilDt(e.target.value)}
              min={fromDt || undefined}
            />
            <div style={hint}>Optionnel (tu peux laisser vide).</div>
          </div>

          {invalidRange && (
            <div
              style={{
                padding: 10,
                borderRadius: 12,
                border: "1px solid #fecaca",
                background: "#fff1f2",
                color: "#be123c",
                fontWeight: 900,
                fontSize: 12,
              }}
            >
              La date de fin doit être après (ou égale à) la date de début.
            </div>
          )}
        </div>

        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
          }}
        >
          <button
            type="button"
            style={{
              border: "1px solid #e5e7eb",
              background: "white",
              padding: "10px 16px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
            }}
            onClick={onClose}
          >
            Annuler
          </button>

          <button
            type="button"
            disabled={!fromDt || invalidRange}
            onClick={() =>
              onConfirm({
                maintenance_from: dtLocalToMysql(fromDt),
                maintenance_until: dtLocalToMysql(untilDt),
              })
            }
            style={{
              border: "none",
              background: !fromDt || invalidRange ? "#94a3b8" : "#ea580c",
              color: "white",
              padding: "10px 16px",
              borderRadius: 10,
              cursor: !fromDt || invalidRange ? "not-allowed" : "pointer",
              fontWeight: 900,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              boxShadow:
                !fromDt || invalidRange
                  ? "none"
                  : "0 8px 20px rgba(234,88,12,0.22)",
            }}
          >
            <AlertTriangle size={16} /> Confirmer maintenance
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------- Categories management modal ----------------- */

function CategoriesModal({ categories, onClose, onCreate, onUpdate, onDelete }) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const inp = {
    border: "1.5px solid #e5e7eb",
    borderRadius: 10,
    padding: "10px 13px",
    outline: "none",
    fontWeight: 700,
    fontSize: 14,
    width: "100%",
    boxSizing: "border-box",
    fontFamily: "inherit",
  };

  const btnPrimary = {
    border: "none",
    background: "#2563eb",
    color: "white",
    padding: "10px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 900,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    boxShadow: "0 8px 20px rgba(37,99,235,0.18)",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.55)",
        display: "grid",
        placeItems: "center",
        zIndex: 350,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{
          width: "min(720px,100%)",
          background: "white",
          borderRadius: 18,
          boxShadow: "0 24px 64px rgba(15,23,42,0.22)",
          overflow: "hidden",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "18px 20px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              fontWeight: 900,
              fontSize: 18,
              color: "#0f172a",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Settings2 size={18} /> Gestion des catégories
          </div>
          <button
            style={{
              border: "1px solid #e5e7eb",
              background: "white",
              padding: 6,
              borderRadius: 8,
              cursor: "pointer",
              lineHeight: 0,
            }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "20px", display: "grid", gap: 16 }}>
          <div
            style={{
              background: "#f8fafc",
              borderRadius: 12,
              padding: "12px 12px",
              border: "1px solid #e8eef8",
              display: "grid",
              gap: 10,
            }}
          >
            <div style={{ fontWeight: 900, color: "#0f172a", fontSize: 13 }}>
              Ajouter une catégorie
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input
                style={{ ...inp, flex: 1 }}
                placeholder="Ex: Impression 3D"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <button
                type="button"
                style={{
                  ...btnPrimary,
                  background: newName.trim() ? "#2563eb" : "#94a3b8",
                  cursor: newName.trim() ? "pointer" : "not-allowed",
                }}
                disabled={!newName.trim()}
                onClick={() => {
                  onCreate(newName.trim());
                  setNewName("");
                }}
              >
                <Plus size={16} /> Ajouter
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            {categories.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: 18,
                  color: "#94a3b8",
                  fontWeight: 800,
                }}
              >
                Aucune catégorie.
              </div>
            )}

            {categories.map((c) => {
              const isEditing = editingId === c.id;

              return (
                <div
                  key={c.id}
                  style={{
                    border: "1px solid #e8eef8",
                    borderRadius: 14,
                    padding: 12,
                    background: "white",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    {!isEditing ? (
                      <>
                        <div style={{ fontWeight: 900, color: "#0f172a" }}>
                          {c.name}
                        </div>
                        {c.description ? (
                          <div
                            style={{
                              fontSize: 12,
                              color: "#64748b",
                              fontWeight: 700,
                              marginTop: 2,
                            }}
                          >
                            {c.description}
                          </div>
                        ) : null}
                      </>
                    ) : (
                      <input
                        style={inp}
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                      />
                    )}
                  </div>

                  {!isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditingName(c.name);
                        }}
                        style={{
                          border: "1px solid #e5e7eb",
                          background: "white",
                          padding: "9px 12px",
                          borderRadius: 10,
                          cursor: "pointer",
                          fontWeight: 900,
                          color: "#0f172a",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#eff6ff";
                          e.currentTarget.style.borderColor = "#2563eb";
                          e.currentTarget.style.color = "#2563eb";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "white";
                          e.currentTarget.style.borderColor = "#e5e7eb";
                          e.currentTarget.style.color = "#0f172a";
                        }}
                      >
                        <Edit2 size={14} /> Modifier
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(`Supprimer la catégorie "${c.name}" ?`)
                          )
                            onDelete(c.id);
                        }}
                        style={{
                          width: 40,
                          height: 40,
                          display: "grid",
                          placeItems: "center",
                          border: "1px solid #fecaca",
                          borderRadius: 10,
                          background: "white",
                          cursor: "pointer",
                          color: "#dc2626",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#fff1f2";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "white";
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const name = editingName.trim();
                          if (!name) return;
                          onUpdate(c.id, { name });
                          setEditingId(null);
                          setEditingName("");
                        }}
                        style={{
                          border: "none",
                          background: "#2563eb",
                          color: "white",
                          padding: "10px 14px",
                          borderRadius: 10,
                          cursor: "pointer",
                          fontWeight: 900,
                          boxShadow: "0 8px 20px rgba(37,99,235,0.18)",
                        }}
                      >
                        Enregistrer
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditingName("");
                        }}
                        style={{
                          border: "1px solid #e5e7eb",
                          background: "white",
                          padding: "10px 14px",
                          borderRadius: 10,
                          cursor: "pointer",
                          fontWeight: 900,
                        }}
                      >
                        Annuler
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            style={{
              border: "1px solid #e5e7eb",
              background: "white",
              padding: "10px 16px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 900,
            }}
            onClick={onClose}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------- Edit Modal (machine) ----------------- */

function EditModal({ machine, categories, onClose, onSave }) {
  const [form, setForm] = useState({
    name: machine.name || "",
    category_id: machine.category_id ?? machine.category?.id ?? "",
    is_active: !!machine.is_active,
    description: machine.description || "",
  });

  const inp = {
    border: "1.5px solid #e5e7eb",
    borderRadius: 9,
    padding: "9px 12px",
    outline: "none",
    fontWeight: 600,
    fontSize: 13,
    width: "100%",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 120ms",
  };
  const fo = (e) => (e.target.style.borderColor = "#2563eb");
  const bl = (e) => (e.target.style.borderColor = "#e5e7eb");
  const lbl = {
    fontSize: 13,
    fontWeight: 800,
    color: "#0f172a",
    display: "block",
    marginBottom: 6,
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.55)",
        display: "grid",
        placeItems: "center",
        zIndex: 300,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{
          width: "min(600px,100%)",
          background: "white",
          borderRadius: 20,
          boxShadow: "0 32px 80px rgba(15,23,42,0.28)",
          overflow: "hidden",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "22px 24px 16px",
            borderBottom: "1px solid #f1f5f9",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontSize: 21, fontWeight: 900, color: "#0f172a" }}>
                Modifier la machine
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "#64748b",
                  marginTop: 3,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 900,
                    color: "#94a3b8",
                    background: "#f1f5f9",
                    border: "1px solid #e2e8f0",
                    borderRadius: 5,
                    padding: "1px 6px",
                  }}
                >
                  #{machine.id}
                </span>
                {machine.name}
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                color: "#64748b",
                padding: 4,
                lineHeight: 0,
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div
          style={{
            padding: "20px 24px",
            overflowY: "auto",
            flex: 1,
            display: "grid",
            gap: 18,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            <div>
              <label style={lbl}>
                Nom <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <input
                style={inp}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nom de la machine"
                required
                onFocus={fo}
                onBlur={bl}
              />
            </div>

            <div>
              <label style={lbl}>Catégorie</label>
              <div style={{ position: "relative" }}>
                <select
                  style={{
                    ...inp,
                    appearance: "none",
                    cursor: "pointer",
                    paddingRight: 32,
                  }}
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category_id: e.target.value ? Number(e.target.value) : "",
                    })
                  }
                  onFocus={fo}
                  onBlur={bl}
                >
                  <option value="">Sélectionner...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "#94a3b8",
                  }}
                />
              </div>
            </div>
          </div>

          <div>
            <label style={lbl}>Statut</label>
            <div style={{ position: "relative" }}>
              <select
                style={{
                  ...inp,
                  appearance: "none",
                  cursor: "pointer",
                  paddingRight: 32,
                  background: form.is_active ? "#f0fdf4" : "#fff7ed",
                  color: form.is_active ? "#16a34a" : "#ea580c",
                  borderColor: form.is_active ? "#bbf7d0" : "#fed7aa",
                  fontWeight: 700,
                }}
                value={form.is_active ? "active" : "inactive"}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.value === "active" })
                }
              >
                <option value="active">✅ Disponible</option>
                <option value="inactive">⚠️ En maintenance</option>
              </select>
              <ChevronDown
                size={14}
                style={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                  color: "#94a3b8",
                }}
              />
            </div>
          </div>

          <div>
            <label style={lbl}>Description</label>
            <textarea
              style={{ ...inp, minHeight: 80, resize: "vertical" }}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Description de la machine..."
              onFocus={fo}
              onBlur={bl}
            />
          </div>
        </div>

        <div
          style={{
            padding: "14px 24px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            flexShrink: 0,
          }}
        >
          <button
            onClick={onClose}
            style={{
              border: "1px solid #e5e7eb",
              background: "white",
              padding: "10px 18px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            Annuler
          </button>
          <button
            onClick={() => onSave(form)}
            style={{
              border: "none",
              background: "#2563eb",
              color: "white",
              padding: "10px 22px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 13,
              boxShadow: "0 4px 12px rgba(37,99,235,0.25)",
            }}
          >
            Enregistrer les modifications
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------- Main page ----------------- */

export default function AdminMachines() {
  const [machines, setMachines] = useState([]);
  const [categories, setCategories] = useState([]);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [openCreate, setOpenCreate] = useState(false);
  const [editMachine, setEditMachine] = useState(null);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("");
  const [groupByCategory, setGroupByCategory] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category_id: "",
    is_active: true,
  });

  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);

  const [openCats, setOpenCats] = useState(false);

  // maintenance toggle
  const [maintenanceMachine, setMaintenanceMachine] = useState(null);

  // ✅ tick pour que l’UI se mette à jour quand l’heure arrive (sans refresh)
  const [nowTick, setNowTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setNowTick((v) => v + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  const loadAll = async () => {
    const [mRes, cRes] = await Promise.all([
      api.get("/admin/machines"),
      api.get("/admin/categories"),
    ]);
    setMachines(mRes.data || []);
    setCategories(cRes.data || []);
  };

  useEffect(() => {
    loadAll().catch((e) => setErr(e?.response?.data?.message || "Erreur"));
  }, []);

  /* --------- actions --------- */

  const create = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    try {
      const payload = {
        name: form.name,
        description: form.description,
        is_active: form.is_active,
        category_id: form.category_id ? Number(form.category_id) : null,
      };

      await api.post("/admin/machines", payload);

      setForm({ name: "", description: "", category_id: "", is_active: true });
      setNewCatName("");
      await loadAll();

      setMsg("Machine ajoutée");
      setOpenCreate(false);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur création");
    }
  };

  const saveEdit = async (fd) => {
    setMsg("");
    setErr("");
    try {
      const payload = {
        ...fd,
        category_id: fd.category_id ? Number(fd.category_id) : null,
      };
      await api.put(`/admin/machines/${editMachine.id}`, payload);
      await loadAll();
      setMsg("Machine modifiée");
      setEditMachine(null);
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur modification");
    }
  };

  const remove = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.delete(`/admin/machines/${id}`);
      await loadAll();
      setMsg("Machine supprimée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur");
    }
  };

  // Toggle active / maintenance (payload supports maintenance_from + maintenance_until)
  const toggleMachine = async (machine, payload = null) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`/admin/machines/${machine.id}/toggle-active`, payload || {});
      await loadAll();

      const st = getMachineComputedStatus(machine);
      // si elle était dispo => on la met en maintenance ; sinon on la remet dispo
      setMsg(st.isAvailableNow ? "Machine mise en maintenance" : "Machine réactivée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur changement statut");
    }
  };

  const onToggleRequest = (machine) => {
    const st = getMachineComputedStatus(machine);
    if (st.isAvailableNow) {
      setMaintenanceMachine(machine);
    } else {
      toggleMachine(machine, {});
    }
  };

  // Ajout catégorie depuis modal create
  const addCategoryFromCreateModal = async () => {
    const name = newCatName.trim();
    if (!name) return;

    setAddingCat(true);
    setMsg("");
    setErr("");

    try {
      const res = await api.post("/admin/categories", { name });
      const created = res.data?.category;

      if (created?.id) {
        setCategories((prev) => {
          const exists = prev.some((c) => c.id === created.id);
          return exists
            ? prev
            : [...prev, created].sort((a, b) =>
                String(a.name).localeCompare(String(b.name))
              );
        });
        setForm((f) => ({ ...f, category_id: String(created.id) }));
        setNewCatName("");
        setMsg("Catégorie ajoutée");
      } else {
        await loadAll();
      }
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur ajout catégorie");
    } finally {
      setAddingCat(false);
    }
  };

  // Gestion catégories (modal)
  const createCategory = async (name) => {
    setMsg("");
    setErr("");
    try {
      await api.post("/admin/categories", { name });
      await loadAll();
      setMsg("Catégorie ajoutée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur ajout catégorie");
    }
  };

  const updateCategory = async (id, data) => {
    setMsg("");
    setErr("");
    try {
      await api.put(`/admin/categories/${id}`, data);
      await loadAll();
      setMsg("Catégorie modifiée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur modification catégorie");
    }
  };

  const deleteCategory = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.delete(`/admin/categories/${id}`);
      await loadAll();
      setMsg("Catégorie supprimée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur suppression catégorie");
    }
  };

  /* --------- stats / filters --------- */

  const stats = useMemo(() => {
    const now = new Date();
    const total = machines.length;

    const available = machines.filter((m) =>
      getMachineComputedStatus(m, now).isAvailableNow
    ).length;

    const maintenance = machines.filter((m) =>
      getMachineComputedStatus(m, now).inMaintenance
    ).length;

    const scheduled = machines.filter((m) =>
      getMachineComputedStatus(m, now).scheduledMaintenance
    ).length;

    return { total, available, maintenance, scheduled };
  }, [machines, nowTick]);

  const filtered = useMemo(() => {
    const q2 = q.trim().toLowerCase();
    const now = new Date();

    return machines.filter((m) => {
      const mQ =
        !q2 ||
        (m.name || "").toLowerCase().includes(q2) ||
        (m.description || "").toLowerCase().includes(q2);

      const st = getMachineComputedStatus(m, now);

      const mS =
        !statusFilter ||
        (statusFilter === "active" && st.isAvailableNow) ||
        (statusFilter === "inactive" && st.inMaintenance);

      const mC =
        !categoryFilter ||
        String(m.category_id ?? m.category?.id ?? "") === String(categoryFilter);

      return mQ && mS && mC;
    });
  }, [machines, q, statusFilter, categoryFilter, nowTick]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const m of filtered) {
      const key = m.category?.name || "Sans catégorie";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  /* --------- styles --------- */

  const btnPrimary = {
    border: "none",
    background: "#2563eb",
    color: "white",
    padding: "10px 18px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 800,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    boxShadow: "0 8px 20px rgba(37,99,235,0.22)",
  };

  const btnGhost = {
    border: "1px solid #e5e7eb",
    background: "white",
    color: "#0f172a",
    padding: "10px 14px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 900,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
  };

  const alertS = (v) => ({
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    fontWeight: 800,
    border: v === "ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
    background: v === "ok" ? "#ecfdf5" : "#fff1f2",
    color: v === "ok" ? "#166534" : "#be123c",
  });

  const inp2 = {
    border: "1.5px solid #e5e7eb",
    borderRadius: 10,
    padding: "10px 13px",
    outline: "none",
    fontWeight: 600,
    fontSize: 14,
    transition: "border-color 120ms",
  };

  return (
    <AdminLayout title="" subtitle="">
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 20,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "#0f172a", margin: 0 }}>
            Fiches Machines
          </h1>
          <p style={{ margin: "6px 0 0", color: "#64748b", fontWeight: 600 }}>
            Administration — Gestion complète des machines
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button style={btnGhost} onClick={() => setOpenCats(true)}>
            <Settings2 size={16} /> Gérer catégories
          </button>
          <button style={btnPrimary} onClick={() => setOpenCreate(true)}>
            <Plus size={16} /> Ajouter une machine
          </button>
        </div>
      </div>

      {msg && <div style={alertS("ok")}>{msg}</div>}
      {err && <div style={alertS("err")}>{err}</div>}

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Total machines", value: stats.total, color: "#2563eb", bg: "#eff6ff", icon: Cpu },
          { label: "Disponibles", value: stats.available, color: "#16a34a", bg: "#ecfdf5", icon: CheckCircle2 },
          { label: "En maintenance (maintenant)", value: stats.maintenance, color: "#ea580c", bg: "#fff7ed", icon: AlertTriangle },
          { label: "Maintenance programmée", value: stats.scheduled, color: "#2563eb", bg: "#eff6ff", icon: CalendarClock },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              style={{
                background: "white",
                borderRadius: 14,
                border: "1px solid #e8eef8",
                padding: "16px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
              }}
            >
              <div>
                <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: s.color, lineHeight: 1, marginTop: 4 }}>
                  {s.value}
                </div>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "grid", placeItems: "center" }}>
                <Icon size={20} color={s.color} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260, display: "flex", alignItems: "center", gap: 10, border: "1px solid #e5e7eb", borderRadius: 12, padding: "10px 14px", background: "white" }}>
          <Search size={16} color="#94a3b8" />
          <input
            style={{ border: "none", outline: "none", width: "100%", fontWeight: 600, fontSize: 14 }}
            placeholder="Rechercher une machine..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <select
          style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "10px 14px", fontWeight: 700, background: "white", fontSize: 14 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Toutes les machines</option>
          <option value="active">Disponibles (inclut programmées)</option>
          <option value="inactive">En maintenance (maintenant)</option>
        </select>

        <select
          style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "10px 14px", fontWeight: 700, background: "white", fontSize: 14 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setGroupByCategory((v) => !v)}
          style={{
            border: "1px solid #e5e7eb",
            background: groupByCategory ? "#eff6ff" : "white",
            color: groupByCategory ? "#2563eb" : "#0f172a",
            padding: "10px 14px",
            borderRadius: 12,
            cursor: "pointer",
            fontWeight: 800,
            fontSize: 14,
          }}
        >
          {groupByCategory ? "Groupé" : "Grouper par catégorie"}
        </button>
      </div>

      {/* List */}
      {!groupByCategory && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
          {filtered.map((m) => (
            <MachineCard key={m.id} machine={m} onRemove={remove} onEdit={setEditMachine} onToggle={onToggleRequest} />
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 48, color: "#94a3b8", fontWeight: 700 }}>
              Aucune machine trouvée.
            </div>
          )}
        </div>
      )}

      {/* Grouped view */}
      {groupByCategory && (
        <div style={{ display: "grid", gap: 16 }}>
          {grouped.map(([catName, items]) => (
            <div key={catName} style={{ background: "white", borderRadius: 16, border: "1px solid #e8eef8", padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontWeight: 900, fontSize: 16, color: "#0f172a" }}>{catName}</div>
                <div style={{ fontWeight: 800, color: "#64748b" }}>{items.length} machine(s)</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
                {items.map((m) => (
                  <MachineCard key={m.id} machine={m} onRemove={remove} onEdit={setEditMachine} onToggle={onToggleRequest} />
                ))}
              </div>
            </div>
          ))}
          {grouped.length === 0 && (
            <div style={{ textAlign: "center", padding: 48, color: "#94a3b8", fontWeight: 700 }}>
              Aucune machine trouvée.
            </div>
          )}
        </div>
      )}

      {/* Edit modal */}
      {editMachine && (
        <EditModal
          machine={editMachine}
          categories={categories}
          onClose={() => setEditMachine(null)}
          onSave={saveEdit}
        />
      )}

      {/* Maintenance modal */}
      {maintenanceMachine && (
        <MaintenanceModal
          machine={maintenanceMachine}
          onClose={() => setMaintenanceMachine(null)}
          onConfirm={(payload) => {
            toggleMachine(maintenanceMachine, payload);
            setMaintenanceMachine(null);
          }}
        />
      )}

      {/* Categories modal */}
      {openCats && (
        <CategoriesModal
          categories={categories}
          onClose={() => setOpenCats(false)}
          onCreate={createCategory}
          onUpdate={updateCategory}
          onDelete={deleteCategory}
        />
      )}

      {/* Create modal */}
      {openCreate && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.50)",
            display: "grid",
            placeItems: "center",
            zIndex: 200,
            padding: 16,
          }}
          onMouseDown={() => setOpenCreate(false)}
        >
          <div
            style={{
              width: "min(520px,100%)",
              background: "white",
              borderRadius: 18,
              boxShadow: "0 24px 64px rgba(15,23,42,0.22)",
              overflow: "hidden",
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div style={{ padding: "18px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 900, fontSize: 18, color: "#0f172a" }}>Nouvelle machine</div>
              <button
                style={{ border: "1px solid #e5e7eb", background: "white", padding: 6, borderRadius: 8, cursor: "pointer", lineHeight: 0 }}
                onClick={() => setOpenCreate(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={create}>
              <div style={{ padding: "20px", display: "grid", gap: 14 }}>
                {[
                  ["Nom de la machine", "name", "text", "Ex: Prusa i3 MK3S+"],
                  ["Description", "description", "textarea", "Description courte..."],
                ].map(([lbl, key, type, ph]) => (
                  <div key={key} style={{ display: "grid", gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>
                      {lbl}
                    </label>
                    {type === "textarea" ? (
                      <textarea
                        style={{ ...inp2, minHeight: 80, resize: "vertical", fontFamily: "inherit" }}
                        value={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        placeholder={ph}
                        onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                        onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                      />
                    ) : (
                      <input
                        style={inp2}
                        value={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        placeholder={ph}
                        required={key === "name"}
                        onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                        onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                      />
                    )}
                  </div>
                ))}

                <div style={{ display: "grid", gap: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>
                    Catégorie
                  </label>
                  <select
                    style={{ ...inp2, cursor: "pointer", background: "white" }}
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  >
                    <option value="">Sélectionner...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ background: "#f8fafc", borderRadius: 12, padding: "12px 12px", border: "1px solid #e8eef8", display: "grid", gap: 10 }}>
                  <div style={{ fontWeight: 900, color: "#0f172a", fontSize: 13 }}>Ajouter une nouvelle catégorie</div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      style={{ ...inp2, flex: 1 }}
                      placeholder="Ex: Découpe laser"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                      onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                    />
                    <button
                      type="button"
                      onClick={addCategoryFromCreateModal}
                      disabled={addingCat || !newCatName.trim()}
                      style={{
                        border: "none",
                        background: addingCat || !newCatName.trim() ? "#94a3b8" : "#2563eb",
                        color: "white",
                        padding: "10px 14px",
                        borderRadius: 10,
                        cursor: addingCat || !newCatName.trim() ? "not-allowed" : "pointer",
                        fontWeight: 900,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        boxShadow: "0 8px 20px rgba(37,99,235,0.18)",
                      }}
                    >
                      <Plus size={16} /> Ajouter
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>
                    Après l’ajout, la catégorie sera sélectionnée automatiquement.
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f8fafc", borderRadius: 12, padding: "12px 16px", border: "1px solid #e8eef8" }}>
                  <div>
                    <div style={{ fontWeight: 800, color: "#0f172a", fontSize: 14 }}>Machine disponible</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Inactive = En maintenance</div>
                  </div>
                  <div
                    onClick={() => setForm({ ...form, is_active: !form.is_active })}
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 999,
                      cursor: "pointer",
                      background: form.is_active ? "#2563eb" : "#e2e8f0",
                      position: "relative",
                      transition: "background 200ms",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 3,
                        left: form.is_active ? 23 : 3,
                        width: 18,
                        height: 18,
                        borderRadius: 999,
                        background: "white",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                        transition: "left 200ms",
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ padding: "14px 20px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  style={{ border: "1px solid #e5e7eb", background: "white", padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}
                  onClick={() => setOpenCreate(false)}
                >
                  Annuler
                </button>
                <button type="submit" style={btnPrimary}>
                  <Plus size={16} /> Créer la machine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}