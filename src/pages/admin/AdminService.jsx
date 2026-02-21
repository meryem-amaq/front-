import AdminLayout from "./AdminLayout";
import {
  Globe, Database, Folder, Mail, ShieldCheck, Activity,
  BarChart3, Wrench, GitBranch,
  CheckCircle2, XCircle, AlertTriangle,
} from "lucide-react";

// ── Status config ──────────────────────────────────────────────────────────
const STATUS = {
  active:      { label: "Actif",       color: "#16a34a", bg: "#ecfdf5", border: "#bbf7d0", dot: "#22c55e" },
  inactive:    { label: "Inactif",     color: "#64748b", bg: "#f1f5f9", border: "#e2e8f0", dot: "#94a3b8" },
  maintenance: { label: "Maintenance", color: "#d97706", bg: "#fff7ed", border: "#fed7aa", dot: "#f59e0b" },
  error:       { label: "Erreur",      color: "#dc2626", bg: "#fff1f2", border: "#fecaca", dot: "#ef4444" },
};

// ── Category meta ──────────────────────────────────────────────────────────
const CAT_META = {
  Domaine:        { icon: Globe,       accent: "#2563eb", accentBg: "#eff6ff" },
  Databases:      { icon: Database,    accent: "#d97706", accentBg: "#fff7ed" },
  Fichiers:       { icon: Folder,      accent: "#2563eb", accentBg: "#eff6ff" },
  Email:          { icon: Mail,        accent: "#7c3aed", accentBg: "#f5f3ff" },
  Sécurité:       { icon: ShieldCheck, accent: "#16a34a", accentBg: "#ecfdf5" },
  Automatisation: { icon: Activity,    accent: "#d97706", accentBg: "#fff7ed" },
  Logiciels:      { icon: GitBranch,   accent: "#2563eb", accentBg: "#eff6ff" },
  Métriques:      { icon: BarChart3,   accent: "#d97706", accentBg: "#fff7ed" },
};

const DEFAULT_META = { icon: Wrench, accent: "#64748b", accentBg: "#f1f5f9" };

// ── Données statiques ──────────────────────────────────────────────────────
const SERVICES = [
  // Domaine
  { id: 1,  name: "DNS Primaire",          category: "Domaine",        description: "Résolution des noms de domaine interne",         status: "active"      },
  { id: 2,  name: "DNS Secondaire",        category: "Domaine",        description: "Serveur DNS de secours",                         status: "active"      },
  { id: 3,  name: "Active Directory",      category: "Domaine",        description: "Annuaire LDAP & authentification centrale",       status: "active"      },
  { id: 4,  name: "DHCP",                  category: "Domaine",        description: "Attribution dynamique des adresses IP",          status: "active"      },
  // Databases
  { id: 5,  name: "MySQL 8.0",             category: "Databases",      description: "Base de données relationnelle principale",        status: "active"      },
  { id: 6,  name: "PostgreSQL 15",         category: "Databases",      description: "Base de données analytique",                     status: "inactive"      },
  { id: 7,  name: "phpMyAdmin",            category: "Databases",      description: "Interface web pour MySQL",                    status: "active"      },
  { id: 8,  name: "MongoDB",               category: "Databases",      description: "Stockage documents NoSQL",                       status: "active"    },
  // Fichiers
  { id: 9,  name: "Serveur FTP",           category: "Fichiers",       description: "Transfert de fichiers FTP/SFTP",                 status: "active"      },
  { id: 10, name: "Samba / SMB",           category: "Fichiers",       description: "Partage réseau Windows/Linux",                   status: "active"      },
  { id: 11, name: "Nextcloud",             category: "Fichiers",       description: "Stockage cloud collaboratif",                    status: "maintenance" },
  { id: 12, name: "Sauvegarde Bacula",     category: "Fichiers",       description: "Sauvegardes automatiques planifiées",            status: "inactive"      },
  // Email
  { id: 13, name: "Postfix SMTP",          category: "Email",          description: "Envoi des emails sortants",                      status: "active"      },
  { id: 14, name: "Dovecot IMAP",          category: "Email",          description: "Accès aux boîtes mail IMAP/POP3",                status: "active"      },
  { id: 15, name: "SpamAssassin",          category: "Email",          description: "Filtrage anti-spam",                             status: "active"      },
  { id: 16, name: "Forwarders",            category: "Email",          description: "Interface webmail utilisateurs",                 status: "error"       },
  // Sécurité
  { id: 17, name: "Pare-feu UFW",          category: "Sécurité",       description: "Règles de filtrage réseau",                      status: "active"      },
  { id: 18, name: "Fail2ban",              category: "Sécurité",       description: "Protection contre les attaques brute-force",     status: "active"      },
  { id: 19, name: "OpenVPN",               category: "Sécurité",       description: "Tunnel VPN sécurisé",                            status: "inactive"      },
  { id: 20, name: "ClamAV",               category: "Sécurité",       description: "Antivirus serveur",                              status: "active"    },
  // Automatisation
  { id: 21, name: "n8n",             category: "Automatisation", description: "Tâches planifiées système",                      status: "active"      },
  { id: 22, name: "Laravel Scheduler",    category: "Automatisation", description: "Tâches planifiées application",                  status: "inactive"      },
  { id: 23, name: "Laravel Queue Worker", category: "Automatisation", description: "Traitement des jobs en arrière-plan",             status: "inactive"      },
  { id: 24, name: "Webhook Dispatcher",   category: "Automatisation", description: "Envoi des webhooks externes",                    status: "maintenance" },
  // Logiciels
  { id: 25, name: "Nginx Web Server",     category: "Logiciels",      description: "Serveur HTTP principal (reverse proxy)",          status: "active"      },
  { id: 26, name: "PHP-FPM 8.2",          category: "Logiciels",      description: "Moteur PHP FastCGI",                             status: "active"      },
  { id: 27, name: "Node.js / PM2",        category: "Logiciels",      description: "Runtime JavaScript & gestionnaire de processus", status: "active"      },
  { id: 28, name: "Docker Engine",        category: "Logiciels",      description: "Conteneurisation des applications",              status: "active"      },
  // Métriques
  { id: 29, name: "Prometheus",           category: "Métriques",      description: "Collecte des métriques système",                 status: "inactive"      },
  { id: 30, name: "Grafana",              category: "Métriques",      description: "Tableaux de bord de monitoring",                 status: "inactive"      },
  { id: 31, name: "Node Exporter",        category: "Métriques",      description: "Exposition des métriques matérielles",           status: "inactive"      },
  { id: 32, name: "Loki (logs)",          category: "Métriques",      description: "Agrégation et indexation des logs",              status: "maintenance" },
];

// Catégories dans l'ordre d'apparition
const CATEGORIES = [...new Set(SERVICES.map((s) => s.category))];

// Stats globales
const STATS = {
  total:       SERVICES.length,
  active:      SERVICES.filter((s) => s.status === "active").length,
  inactive:    SERVICES.filter((s) => s.status === "inactive").length,
  maintenance: SERVICES.filter((s) => s.status === "maintenance").length,
  error:       SERVICES.filter((s) => s.status === "error").length,
};

// ── StatusBadge ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cfg = STATUS[status] || STATUS.inactive;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 800,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 999, background: cfg.dot, display: "inline-block" }} />
      {cfg.label}
    </span>
  );
}

// ── ProgressBar ────────────────────────────────────────────────────────────
function ProgressBar({ value, max }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div style={{ width: 64, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: "#22c55e", borderRadius: 999 }} />
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────
export default function AdminService() {
  return (
    <AdminLayout title="Services" subtitle="Gestion des services du serveur HPE Gen10">

      {/* ── Stats ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 22 }}>
        {[
          { label: "Actifs",      value: STATS.active,      color: "#16a34a", bg: "#ecfdf5", icon: CheckCircle2  },
          { label: "Inactifs",    value: STATS.inactive,    color: "#64748b", bg: "#f1f5f9", icon: XCircle       },
          { label: "Maintenance", value: STATS.maintenance, color: "#d97706", bg: "#fff7ed", icon: AlertTriangle  },
          { label: "Erreurs",     value: STATS.error,       color: "#dc2626", bg: "#fff1f2", icon: XCircle       },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={{ background: "white", borderRadius: 14, border: "1px solid #e8eef8", padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 1px 2px rgba(15,23,42,0.04)" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Icon size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: s.color, lineHeight: 1, marginTop: 2 }}>{s.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Categories ── */}
      <div style={{ display: "grid", gap: 14 }}>
        {CATEGORIES.map((cat) => {
          const meta     = CAT_META[cat] || DEFAULT_META;
          const CatIcon  = meta.icon;
          const catSvcs  = SERVICES.filter((s) => s.category === cat);
          const catActive = catSvcs.filter((s) => s.status === "active").length;

          return (
            <div key={cat} style={{ background: "white", borderRadius: 16, border: "1px solid #e8eef8", overflow: "hidden", boxShadow: "0 2px 8px rgba(15,23,42,0.05)" }}>

              {/* Header */}
              <div style={{ background: "linear-gradient(90deg,#0b1220 0%,#0d1a30 100%)", padding: "13px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `3px solid ${meta.accent}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: meta.accentBg, display: "grid", placeItems: "center" }}>
                    <CatIcon size={16} color={meta.accent} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 13, color: "white", letterSpacing: 0.5 }}>{cat}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>
                      {catActive}/{catSvcs.length} actifs
                    </div>
                  </div>
                </div>
                <ProgressBar value={catActive} max={catSvcs.length} />
              </div>

              {/* Service rows */}
              <div>
                {catSvcs.map((svc, idx) => {
                  const active = svc.status === "active";
                  return (
                    <div
                      key={svc.id}
                      style={{
                        display: "flex", alignItems: "center", gap: 12,
                        padding: "12px 18px",
                        borderBottom: idx === catSvcs.length - 1 ? "none" : "1px solid #f1f5f9",
                      }}
                    >
                      {/* Icon */}
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: active ? meta.accentBg : "#f1f5f9", display: "grid", placeItems: "center", flexShrink: 0 }}>
                        <Wrench size={16} color={active ? meta.accent : "#94a3b8"} />
                      </div>

                      {/* Name + description */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 13, color: "#0f172a" }}>{svc.name}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{svc.description}</div>
                      </div>

                      {/* Badge */}
                      <StatusBadge status={svc.status} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}